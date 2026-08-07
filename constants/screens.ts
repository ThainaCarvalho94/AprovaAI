import type { Screen } from '@/types'

export const AUTH_SCREENS: Screen[] = ['splash', 'login', 'signup']

export const ONBOARDING_SCREENS: Screen[] = ['onboarding']

export const FULLSCREEN_SCREENS: Screen[] = [
  ...AUTH_SCREENS,
  ...ONBOARDING_SCREENS,
  'contest-catalog',
  'contest-detail',
  'contest-config',
]

export const INITIAL_SCREEN: Screen = 'splash'
