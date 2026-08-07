'use client'

import { useState } from 'react'

export function useToggle(defaultOn = false) {
  const [on, setOn] = useState(defaultOn)
  const toggle = () => setOn((v) => !v)
  return { on, setOn, toggle } as const
}
