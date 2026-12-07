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

test('migrated presentation primitives render and generate package-based examples', async ({ page }) => {
  for (const [id, selector] of [
    ['avatar', '.palm-ui-avatar'],
    ['avatar-group', '.palm-ui-avatar-group'],
    ['progress', '.palm-ui-progress'],
    ['spinner', '.palm-ui-spinner'],
    ['feedback', '.palm-ui-badge'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example ' + selector).first()).toBeVisible()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
  }
})

test('shared progress styles preserve visible indeterminate state in reduced motion and forced colors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await page.goto('/?indeterminate=true#progress')
  const fill = page.locator('.preview-example .palm-ui-progress__fill').first()
  await expect(fill).toBeVisible()
  expect(await fill.evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  const ratio = await fill.evaluate(el => el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width)
  expect(ratio).toBeGreaterThan(0.3)
  expect(ratio).toBeLessThan(0.4)
  await page.goto('/?variant=spokes#spinner')
  const part = page.locator('.preview-example .palm-ui-spinner__part').first()
  await expect(part).toBeVisible()
  expect(await part.evaluate(el => getComputedStyle(el).animationName)).toBe('none')
})

test('button and breadcrumb playgrounds use independent package imports and preserve effects', async ({ page }) => {
  for (const [id, selector] of [
    ['buttons', '.palm-ui-button'],
    ['icon-buttons', '.palm-ui-button--icon'],
    ['breadcrumb', '.palm-ui-breadcrumb'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example ' + selector).first()).toBeVisible()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
  await page.goto('/?effect=fill-right#buttons')
  const button = page.locator('.preview-example button[data-effect="fill-right"]').first()
  await expect(button).toBeVisible()
  expect(await button.evaluate(el => getComputedStyle(el, '::before').content)).not.toBe('none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await button.evaluate(el => getComputedStyle(el, '::before').transitionDuration)).toBe('0s')
})

test('breadcrumb disclosure still closes on Escape and restores focus', async ({ page }) => {
  await page.goto('/?variant=dropdown#breadcrumb')
  const disclosure = page.locator('.preview-example .palm-ui-breadcrumb-disclosure')
  const trigger = disclosure.locator('summary')
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await disclosure.locator('ul a').first().focus()
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
})

test('provided Palm UI mark retains its cutouts, theme contrast and aspect ratio', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('.gallery-header .gallery-wordmark')
  await expect(logo).toBeVisible()
  expect(await logo.evaluate(el => {
    const css = getComputedStyle(el)
    return css.maskImage.includes('palm-ui-transparent-cutout') || css.maskImage.startsWith('url("data:image/svg+xml')
  })).toBe(true)
  for (const theme of ['midnight', 'graphite', 'ember', 'slate', 'carbon', 'smoke', 'porcelain', 'paper']) {
    await page.locator('.gallery-root').evaluate((el, theme) => el.setAttribute('data-palm-theme', theme), theme)
    const metrics = await logo.evaluate(el => {
      const css = getComputedStyle(el)
      const bounds = el.getBoundingClientRect()
      const canvas = getComputedStyle(document.querySelector('.gallery-header')!)
      return { ratio: bounds.width / bounds.height, foreground: css.backgroundColor, surface: canvas.backgroundColor, mask: css.maskImage }
    })
    expect(metrics.ratio).toBeCloseTo(748 / 280, 2)
    expect(metrics.foreground).not.toBe(metrics.surface)
    expect(metrics.mask).not.toBe('none')
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto('/#buttons')
  const sidebar = page.locator('.gallery-sidebar .gallery-wordmark')
  await expect(sidebar).toBeAttached()
  expect(await sidebar.evaluate(el => getComputedStyle(el).maskImage)).not.toBe('none')
})

test('form, select and popup playgrounds generate independent package imports', async ({ page }) => {
  for (const [id, name] of [
    ['fields', 'forms'], ['input-group', 'forms'], ['numbers', 'forms'],
    ['select', 'select'], ['popover', 'popover'], ['dropdown-menu', 'popover'], ['tooltip', 'popover'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example > *').first()).toBeAttached()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-' + name)
  }
})
