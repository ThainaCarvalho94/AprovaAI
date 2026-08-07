import type { ComponentType } from 'react'
import type { LucideProps } from 'lucide-react'
import type { Screen } from './screen'

export type ProfileMenuItem = {
  label: string
  icon: ComponentType<LucideProps>
  screen?: Screen
}
