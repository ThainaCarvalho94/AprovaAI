import type { ComponentType } from 'react'
import type { LucideProps } from 'lucide-react'

export type SettingsRow = {
  label: string
  desc?: string
  icon: ComponentType<LucideProps>
  toggle?: boolean
  on?: boolean
  value?: string
}

export type SettingsGroup = {
  title: string
  rows: SettingsRow[]
}
