'use client'

import { useEffect, useState } from 'react'

export function Footer() {
  // starts with a fixed year so server and browser render the same thing,
  // then the effect swaps in whatever year it really is
  const [year, setYear] = useState(2026)

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <footer className="shrink-0 px-4 pb-3 text-center text-xs text-muted-foreground">
      © {year} Priyanshu Singh. All rights reserved.
    </footer>
  )
}
