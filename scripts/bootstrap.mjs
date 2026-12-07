import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'palmui-gallery-'))
const packed = join(temp, 'packages')
mkdirSync(packed)
const pins = {
  tokens: '1cf81476c9bd078bc2ac2c74eced886d48d061e4',
  styles: '98e1457aa50010d5544a4cac20fec6f3037b1bb2',
  core: '0b5cd3c0a6394499a715700f7dd76bf912f3b159',
  modal: '4e15ca4c097d232856378178185569b01178b366',
  forms: 'dcec5fb8995853f0a94271e31d5870128dc069fb',
  popover: 'edc4caaccfd750bbefdf30e3f524235dd5b8f8d4',
  select: 'd1e07d7cb0a5d8f5833c01bc9db79b76158e3d2f',
  vue: '4c483f255b9c1c037ec4d5059ccbe225ed5e2713',
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
const archive = name => join(packed, 'palmui-' + name + '-0.1.0.tgz')
function checkout(name) {
  const cwd = join(temp, name)
  mkdirSync(cwd)
  run('git', ['init', '--quiet'], cwd)
  run('git', ['remote', 'add', 'origin', 'https://github.com/palmui/' + name + '.git'], cwd)
  run('git', ['fetch', '--depth=1', 'origin', pins[name]], cwd)
  run('git', ['checkout', '--quiet', '--detach', 'FETCH_HEAD'], cwd)
  if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim() !== pins[name]) throw new Error('Unexpected dependency revision: ' + name)
  return cwd
}
function install(cwd, names = []) {
  run(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...(names.length ? ['--no-save', ...names.map(archive)] : [])], cwd)
}
function pack(cwd, name, workspace) {
  run(npm, ['pack', '--pack-destination', packed, ...(workspace ? ['--workspace', workspace] : [])], cwd)
  if (!existsSync(archive(name))) throw new Error('Missing package archive: ' + name)
}
try {
  pack(checkout('tokens'), 'tokens')
  pack(checkout('styles'), 'styles')
  const core = checkout('core')
  install(core); pack(core, 'core')
  const modal = checkout('modal')
  install(modal, ['core', 'tokens']); pack(modal, 'modal')
  const forms = checkout('forms')
  install(forms, ['core', 'tokens', 'styles']); pack(forms, 'forms')
  const popover = checkout('popover')
  install(popover, ['core', 'tokens']); pack(popover, 'popover')
  const select = checkout('select')
  install(select, ['core', 'tokens']); pack(select, 'select')
  const vue = checkout('vue')
  install(vue, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select'])
  run(npm, ['run', 'build', '--workspace', '@palmui/vue-core'], vue)
  run(npm, ['run', 'build', '--workspace', '@palmui/vue-modal'], vue)
  pack(vue, 'vue-core', '@palmui/vue-core')
  pack(vue, 'vue-modal', '@palmui/vue-modal')
  pack(vue, 'vue-primitives', '@palmui/vue-primitives')
  pack(vue, 'vue-forms', '@palmui/vue-forms')
  pack(vue, 'vue-popover', '@palmui/vue-popover')
  pack(vue, 'vue-select', '@palmui/vue-select')
  install(root, ['tokens', 'styles', 'core', 'modal', 'forms', 'popover', 'select', 'vue-core', 'vue-modal', 'vue-primitives', 'vue-forms', 'vue-popover', 'vue-select'])
  console.log('Palm UI gallery dependencies installed from pinned public commits.')
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 })
}
