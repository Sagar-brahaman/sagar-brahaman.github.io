import type { Component } from 'vue'
import type { Tone } from './types'

export type ProgressVariant = 'bar' | 'segmented' | 'ring'
export type SpinnerVariant = 'ring' | 'youtube' | 'dots' | 'bars' | 'pulse' | 'orbit' | 'spokes'
export type FeedbackSize = 'sm' | 'md' | 'lg'
export type FeedbackTone = Tone | 'current'

export interface TourStep {
  id: string
  title: string
  description?: string
  target?: string | HTMLElement | (() => HTMLElement | null)
}
export type TourProgress = 'fraction' | 'dots' | 'bar' | 'none'

export interface ConsentCategory {
  id: string
  label: string
  description?: string
  required?: boolean
}
export type ConsentSelection = readonly string[]

export interface SetupChecklistItem {
  id: string
  title: string
  description?: string
  icon?: Component
  done?: boolean
  optional?: boolean
  action?: { label: string; href?: string }
  secondaryAction?: { label: string; href?: string }
}
