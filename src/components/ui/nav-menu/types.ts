import type { Component } from 'vue'
import type { UnderlineOrigin } from '../types'

export type NavMenuIndicator = 'pill' | 'underline' | 'underline-reveal' | 'none'
export type NavMenuListStyle = 'plain' | 'icons' | 'cards' | 'bulleted' | 'numbered'
export interface NavMenuLink {
  kind?: 'link'
  value: string
  label: string
  href?: string
  icon?: Component
  description?: string
  badge?: string
  shortcut?: string
  external?: boolean
  disabled?: boolean
  selected?: boolean
  tone?: 'default' | 'danger'
  closeOnSelect?: boolean
}
export type NavMenuEntry = NavMenuLink | { kind: 'heading'; label: string } | { kind: 'separator' }
export interface NavMenuGroup { label?: string; description?: string; listStyle?: NavMenuListStyle; items: readonly NavMenuEntry[] }
export interface NavMenuPanel { layout?: 'list' | 'grid' | 'featured'; groups: readonly NavMenuGroup[]; featured?: NavMenuLink }
export interface NavMenuItem extends NavMenuLink { panel?: NavMenuPanel }
export interface NavMenuProps {
  items: readonly NavMenuItem[]
  label?: string
  indicator?: NavMenuIndicator
  underlineOrigin?: UnderlineOrigin
  viewport?: boolean
  size?: 'sm' | 'md'
  align?: 'start' | 'center' | 'end'
  mobileBreakpoint?: 'md' | 'lg' | number
  delayDuration?: number
  skipDelayDuration?: number
  modal?: boolean
  defaultOpen?: string | null
  defaultMobileOpen?: boolean
  currentPath?: string
  openLabel?: string
  closeLabel?: string
  mobileTitle?: string
}
