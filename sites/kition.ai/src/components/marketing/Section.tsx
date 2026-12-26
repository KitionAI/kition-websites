import type { ReactNode } from 'react'
import { Container } from '@kition-websites/ui/components/Container'

interface SectionProps {
  children: ReactNode
  className?: string
  tone?: 'canvas' | 'soft' | 'navy'
  padded?: 'sm' | 'md' | 'lg'
  id?: string
}

const tones = {
  canvas: 'bg-canvas',
  soft: 'bg-surface-soft',
  navy: 'bg-navy text-white',
}

const paddings = {
  sm: 'py-12 md:py-16',
  md: 'py-16 md:py-24',
  lg: 'py-20 md:py-28',
}

export function Section({ children, className = '', tone = 'canvas', padded = 'md', id }: SectionProps) {
  return (
    <section id={id} className={`${tones[tone]} ${paddings[padded]} ${className}`}>
      <Container>{children}</Container>
    </section>
  )
}
