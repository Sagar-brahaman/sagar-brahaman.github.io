export const inspectorFieldStyle = { appearance: 'borderless', size: 'sm' } as const

/** Inspector controls select a concrete value; clearing/search are preview-only features. */
export const inspectorSelectProps = {
  ...inspectorFieldStyle, variant: 'alternative',
  searchable: false, clearable: false, nullable: false, toggleSelect: false,
} as const
