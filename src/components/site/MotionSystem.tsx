'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const revealSelector = [
  'main section:not([data-motion-hero]) > div',
  'main article',
  'main figure',
  'main form',
  'main aside > div',
].join(', ')

export function MotionSystem() {
  const pathname = usePathname()

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const main = document.querySelector('main')
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>(revealSelector))

    document.documentElement.classList.add('motion-ready')

    if (main) {
      main.removeAttribute('data-page-enter')
      void main.offsetWidth
      main.setAttribute('data-page-enter', '')
    }

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.setAttribute('data-motion-visible', ''))
      return
    }

    revealItems.forEach((item) => item.setAttribute('data-motion-reveal', ''))

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.setAttribute('data-motion-visible', '')
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [pathname])

  return null
}
