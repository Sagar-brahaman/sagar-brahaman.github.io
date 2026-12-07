export type DisclosureHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
export type DisclosureIndicator = 'chevron' | 'plus'

export interface AccordionItem {
  value: string
  label: string
  content?: string
  disabled?: boolean
}

export type AccordionVariant = 'default' | 'divided' | 'plus' | 'circular'

export interface AccordionProps {
  items: readonly AccordionItem[]
  variant?: AccordionVariant
  indicator?: DisclosureIndicator
  headingLevel?: DisclosureHeadingLevel
  multiple?: boolean
  animate?: boolean
}
