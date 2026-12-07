import type { ChoiceChipOption } from '../ui'

export function choiceChipsExample(disableBounce: boolean): ChoiceChipOption[] {
  return [
    { value: 'spring', label: 'Spring' },
    { value: 'glide', label: 'Glide' },
    { value: 'bounce', label: 'Bounce', disabled: disableBounce || undefined },
    { value: 'decay', label: 'Decay' },
  ]
}
