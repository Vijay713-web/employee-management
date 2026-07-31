import { ReactNode } from 'react'

interface LuxuryCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

const LuxuryCard = ({ children, className = '', hover = true, onClick }: LuxuryCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-slate-800/50 backdrop-blur-2xl border border-indigo-500/[0.12] rounded-2xl shadow-2xl
        ${hover ? 'transition-all duration-300 hover:bg-slate-800/80 hover:border-indigo-400/30 hover:-translate-y-1 hover:shadow-[0_30px_60px_-12px_rgba(0,0,0,0.6),0_0_40px_-10px_rgba(99,102,241,0.15)]' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

export default LuxuryCard
