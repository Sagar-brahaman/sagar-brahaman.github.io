import type { Component } from 'vue'

export interface DropdownMenuItem {
  id: string
  label: string
  icon?: Component
  shortcut?: string
  disabled?: boolean
  danger?: boolean
  /** Provide for a radio option in a single-choice menu. */
  checked?: boolean
}

export interface DropdownMenuGroup {
  id: string
  label?: string
  items: readonly DropdownMenuItem[]
}

export interface DropdownMenuProps {
  groups: readonly DropdownMenuGroup[]
  groupsFor?: (trigger: HTMLElement) => readonly DropdownMenuGroup[]
  label?: string
  align?: 'start' | 'center' | 'end'
  trigger?: boolean
  activation?: 'click' | 'context'
  disabled?: boolean
}

export interface DropdownMenuControls {
  readonly menuId: string
  isOpenFor(trigger: HTMLElement): boolean
  open(trigger: HTMLElement, focus?: 'first' | 'last'): void
  openAt?(trigger: HTMLElement, point: { x: number; y: number }): boolean
  contextEnabled?(): boolean
  close(restoreFocus?: boolean): void
}
