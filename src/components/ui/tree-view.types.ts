import type { Component } from 'vue'

export interface TreeNode {
  id: string
  label: string
  description?: string
  icon?: Component
  disabled?: boolean
  hasChildren?: boolean
  children?: readonly TreeNode[]
}

export type TreeSelectionMode = 'none' | 'single' | 'multiple' | 'check'

export interface TreeViewLabels {
  search: string
  empty: string
  noResults: string
  loading: string
  loadError: string
  retry: string
}

export interface TreeViewProps {
  items: readonly TreeNode[]
  label?: string
  selectionMode?: TreeSelectionMode
  searchable?: boolean
  defaultExpandedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  defaultCheckedKeys?: readonly string[]
  loadChildren?: (node: TreeNode) => Promise<readonly TreeNode[]>
  labels?: Partial<TreeViewLabels>
  /** Enables windowed rendering within a scroll area of at most this height in pixels. */
  virtual?: { height: number }
}
