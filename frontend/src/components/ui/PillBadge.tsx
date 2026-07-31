import { ReactNode } from 'react'

interface PillBadgeProps {
  children: ReactNode
  active?: boolean
  className?: string
}

const PillBadge = ({ children, active = false, className = '' }: PillBadgeProps) => {
  return (
    <span
      className={`
        inline-flex items-center text-xs font-medium rounded-full px-3 py-1 tracking-wide
        ${active
          ? 'bg-white/[0.08] text-white/80'
          : 'bg-white/[0.04] text-white/60'
        }
        ${className}
      `}
    >
      {children}
    </span>
  )
}

export default PillBadge
