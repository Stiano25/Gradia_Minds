import { useEffect, useRef, ReactNode } from 'react'
import { gsap } from '@/lib/gsap'

interface StaggeredEntryProps {
  children: ReactNode
  delay?: number
  className?: string
  /** Render at full opacity immediately, no entry animation. */
  instant?: boolean
}

export const StaggeredEntry = ({ children, delay = 0.1, className = '', instant = false }: StaggeredEntryProps) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (instant || !containerRef.current) return

    const children = containerRef.current.children
    gsap.fromTo(
      children,
      {
        opacity: 0,
        y: 20,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: delay,
        ease: 'power3.out',
      }
    )
  }, [delay, instant])

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}

