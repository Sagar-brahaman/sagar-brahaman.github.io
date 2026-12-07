import Plyr from 'plyr'
import 'plyr/dist/plyr.css'

type ExternalProvider = 'youtube' | 'vimeo'
type ProviderWindow = Window & {
  YT?: { Player?: unknown }
  Vimeo?: { Player?: unknown }
}

const sdkUrls = {
  youtube: 'https://www.youtube.com/iframe_api',
  vimeo: 'https://player.vimeo.com/api/player.js',
} satisfies Record<ExternalProvider, string>
const sdkRequests = new WeakMap<Document, Map<ExternalProvider, Promise<boolean>>>()

export function loadProviderSdk(provider: ExternalProvider, document: Document): Promise<boolean> {
  const window = document.defaultView as ProviderWindow | null
  if (!window) return Promise.resolve(false)
  const ready = () => typeof (provider === 'youtube' ? window.YT?.Player : window.Vimeo?.Player) === 'function'
  if (ready()) return Promise.resolve(true)

  const requests = sdkRequests.get(document) ?? new Map<ExternalProvider, Promise<boolean>>()
  sdkRequests.set(document, requests)
  const existing = requests.get(provider)
  if (existing) return existing

  const request = new Promise<boolean>(resolve => {
    const script = document.createElement('script')
    const finish = (loaded: boolean) => {
      window.clearInterval(check)
      window.clearTimeout(timeout)
      script.onerror = null
      if (!loaded) script.remove()
      resolve(loaded)
    }
    const check = window.setInterval(() => { if (ready()) finish(true) }, 50)
    const timeout = window.setTimeout(() => finish(false), 5000)
    script.src = sdkUrls[provider]
    script.async = true
    script.onerror = () => finish(false)
    document.head.append(script)
  })
  requests.set(provider, request)
  void request.then(loaded => { if (!loaded) requests.delete(provider) })
  return request
}

export { Plyr }
