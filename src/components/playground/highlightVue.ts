import { createHighlighterCoreSync, type ThemeRegistration } from '@shikijs/core'
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript'
import vue from '@shikijs/langs/vue'
import javascript from '@shikijs/langs/javascript'

const theme: ThemeRegistration = {
  name: 'palm',
  type: 'dark',
  fg: 'var(--palm-color-text-secondary)',
  bg: 'transparent',
  settings: [
    { scope: ['keyword', 'storage'], settings: { foreground: 'var(--palm-color-tone-accent-text)' } },
    { scope: ['entity.name.tag', 'entity.name.function', 'entity.name.type'], settings: { foreground: 'var(--palm-color-tone-blue-text)' } },
    { scope: 'entity.other.attribute-name', settings: { foreground: 'var(--palm-color-tone-yellow-text)' } },
    { scope: 'string', settings: { foreground: 'var(--palm-color-tone-green-text)' } },
    { scope: ['constant.numeric', 'constant.language'], settings: { foreground: 'var(--palm-color-tone-yellow-text)' } },
    { scope: 'comment', settings: { foreground: 'var(--palm-color-text-muted)' } },
  ],
}

const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine(),
  langs: [vue, javascript],
  themes: [theme],
})

export function highlightVue(source: string, language: 'vue' | 'javascript' = 'vue') {
  const lines = highlighter.codeToTokensBase(source, { lang: language, theme: 'palm' })
  return lines.flatMap((line, index) => index === 0 ? line : [{ content: '\n', offset: -1 }, ...line])
}
