import { estimatePassword } from './estimate'
import type { StrengthRequest, StrengthResponse } from './worker.types'

const scope = globalThis as unknown as { onmessage: ((event: MessageEvent<StrengthRequest>) => void) | null; postMessage(response: StrengthResponse): void }
scope.onmessage = ({ data }) => {
  try { scope.postMessage({ id: data.id, score: estimatePassword(data.value, data.userInputs) }) }
  catch { scope.postMessage({ id: data.id, error: true }) }
}
