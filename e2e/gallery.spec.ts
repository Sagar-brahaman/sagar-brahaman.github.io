import { test, expect } from '@playwright/test'
import { catalog } from '../src/data/catalog'

test('root hosts the original navigation and component collection', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#home-title')).toBeVisible()
  await page.goto('/#buttons')
  await expect(page.locator('.playground-main')).toBeVisible()
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveText('Button')
  await expect(page.locator('.playground-main')).toContainText('Button')
})
test('all catalog entries have a working root hash route', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  for (const item of catalog) {
    await page.evaluate(id => { location.hash = id }, item.id)
    await expect(page.locator('.sidebar-link[aria-current="location"]'), item.id).toHaveAttribute('href', '#' + item.id)
    await expect(page.locator('.playground-main'), item.id).toContainText(item.title)
    await expect(page.locator('.preview-example > *').first(), item.id).toBeAttached()
  }
  expect(errors).toEqual([])
})
test('documentation and all Markdown API sources are published at root', async ({ page, request }) => {
  await page.goto('/#docs')
  await expect(page.locator('#docs-api')).toBeVisible()
  const links = await page.locator('#docs-api a[href^="/docs/components/"]').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')!))
  expect(links.length).toBe(51)
  for (const url of links) {
    const response = await request.get(url)
    expect(response.ok(), url).toBe(true)
    expect(await response.text(), url).toMatch(/^#|^---/)
  }
})
test('modal and drawer routes use the independent adapter and native dialog', async ({ page }) => {
  for (const id of ['overlays', 'drawer']) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    const buttons = page.locator('.playground-main button')
    const open = buttons.filter({ hasText: /^(Открыть|Open)/ }).first()
    await expect(open).toBeVisible()
    await open.click()
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})

test('Vanilla dialog and drawer are selectable, keep the same guard, and export independent JavaScript', async ({ page }) => {
  for (const id of ['overlays', 'drawer']) {
    await page.goto('/?renderer=vanilla#' + id)
    const preview = page.locator('[data-renderer="vanilla"]')
    await expect(preview).toBeVisible()
    await preview.getByRole('button').first().click()
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toHaveCount(1)
    if (id === 'drawer') await expect(dialog).toHaveAttribute('data-side', 'right')
    await expect(dialog.getByRole('textbox')).toBeFocused()
    await dialog.getByRole('textbox').fill('Vanilla project')
    await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('mountModalHost')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
  await page.goto('/?renderer=vanilla&preventClose=true#overlays')
  await page.locator('[data-renderer="vanilla"] button').first().click()
  const guarded = page.locator('dialog[open]')
  await expect(guarded).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(guarded).toHaveCount(1)
})
