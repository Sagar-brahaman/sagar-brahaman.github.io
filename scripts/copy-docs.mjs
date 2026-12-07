import { cpSync, mkdirSync, existsSync } from 'node:fs'
const root = new URL('../', import.meta.url)
if (!existsSync(new URL('dist/index.html', root))) throw new Error('Build the gallery before copying documentation')
mkdirSync(new URL('dist/docs/', root), { recursive: true })
cpSync(new URL('docs/components/', root), new URL('dist/docs/components/', root), { recursive: true })
cpSync(new URL('THIRD_PARTY_NOTICES.md', root), new URL('dist/THIRD_PARTY_NOTICES.md', root))
cpSync(new URL('LICENSE', root), new URL('dist/LICENSE', root))
cpSync(new URL('licenses/', root), new URL('dist/licenses/', root), { recursive: true })
