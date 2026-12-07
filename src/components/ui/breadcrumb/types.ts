import type { Component } from 'vue'
export interface BreadcrumbProps { label?: string }
export interface BreadcrumbLinkProps { href?: string; as?: 'a' | Component }
