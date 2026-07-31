import { ReactNode, ButtonHTMLAttributes } from 'react'

interface LuxuryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const variants = {
  primary:
    'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none shadow-[0_4px_20px_rgba(99,102,241,0.4)] hover:from-indigo-400 hover:to-purple-500 hover:shadow-[0_8px_30px_rgba(99,102,241,0.5)] hover:-translate-y-0.5 active:scale-[0.98]',
  secondary:
    'bg-indigo-500/10 backdrop-blur-md border border-indigo-400/25 text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-400/50 hover:text-white',
  ghost:
    'text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10',
  danger:
    'bg-transparent border border-red-500/20 text-red-400/80 hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/10',
}

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

const LuxuryButton = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  disabled,
  ...props
}: LuxuryButtonProps) => {
  return (
    <button
      className={`
        rounded-full font-medium transition-all duration-300 inline-flex items-center justify-center gap-2
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

export default LuxuryButton
