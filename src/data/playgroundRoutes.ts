/** Translate bookmarked demo routes into options on their canonical page. */
export function resolvePlaygroundRoute(url: URL) {
  const params = url.searchParams
  function preset(key: string, value: string) {
    if (!params.has(key)) params.set(key, value)
  }

  switch (url.hash) {
    case '#selection':
    case '#switcher': {
      const control = params.get('control')
      url.hash = control === 'checkbox' || control === 'radio' ? control : 'switcher'
      params.delete('control')
      break
    }
    case '#filter-builder':
      url.hash = 'data-filters'
      if (params.get('variant') === 'panel') params.set('variant', 'fields')
      if (params.get('variant') === 'chips') params.set('variant', 'conditions')
      params.delete('appearance')
      break
    case '#calendar-date-picker':
      url.hash = 'date-picker'
      preset('view', 'calendar')
      preset('label', 'Выбор даты')
      break
    case '#carousel':
      if (params.get('indicator') === 'false') params.set('indicator', 'none')
      if (params.get('indicator') === 'true') params.set('indicator', 'dots')
      break
    case '#video-card':
      if (params.get('variant') === 'outline') params.set('variant', 'feature')
      if (params.get('variant') === 'editorial') params.set('variant', 'poster')
      break
    case '#poster-gallery':
      url.hash = 'image-color-reveal'
      params.delete('value')
      params.delete('label')
      break
    case '#hover-expand':
      url.hash = 'expanding-gallery'
      if (['maple', 'mango', 'bay', 'leaf', 'rio'].includes(params.get('value') ?? '')) params.delete('value')
      break
    case '#faq':
      url.hash = 'accordion'
      preset('variant', 'divided')
      preset('example', 'faq')
      break
    case '#alternative-select':
      url.hash = 'select'
      preset('variant', 'alternative')
      break
    case '#input-mask':
      url.hash = 'fields'
      preset('masked', 'true')
      preset('value', '')
      preset('label', 'Код')
      preset('leading', 'none')
      break
    case '#input-effects':
      url.hash = 'fields'
      preset('variant', 'underline')
      preset('value', '')
      preset('label', 'Поиск')
      preset('leading', 'none')
      break
    case '#appearances': {
      const control = params.get('control')
      if (control === 'number') {
        url.hash = 'numbers'
        params.delete('control')
        preset('min', '')
        preset('max', '')
      } else if (control === 'select') {
        url.hash = 'select'
        params.delete('control')
        preset('value', 'design')
      } else {
        url.hash = 'fields'
        preset('value', 'Мой проект')
        preset('leading', 'none')
        preset('maxlength', '80')
      }
      break
    }
  }
}
