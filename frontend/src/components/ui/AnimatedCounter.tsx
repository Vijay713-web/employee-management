import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useTransform, animate, motion } from 'framer-motion'

interface AnimatedCounterProps {
  target: number
  suffix?: string
  prefix?: string
  decimals?: number
  duration?: number
  className?: string
}

const AnimatedCounter = ({
  target,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = 2,
  className = '',
}: AnimatedCounterProps) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const count = useMotionValue(0)
  const display = useTransform(count, (v) => {
    const formatted = decimals > 0 ? v.toFixed(decimals) : Math.floor(v).toLocaleString()
    return `${prefix}${formatted}${suffix}`
  })

  useEffect(() => {
    if (isInView) {
      animate(count, target, { duration, ease: [0.16, 1, 0.3, 1] })
    }
  }, [isInView, count, target, duration])

  return (
    <span ref={ref} className={className}>
      <motion.span>{display}</motion.span>
    </span>
  )
}

export default AnimatedCounter
