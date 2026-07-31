import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '../store/authStore'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Eye, EyeOff, Loader2, Sparkles, ArrowRight } from 'lucide-react'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'

const signupSchema = z
  .object({
    fullName: z
      .string()
      .min(1, 'Full name is required')
      .min(2, 'Name must be at least 2 characters'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
    terms: z.literal(true, {
      message: 'You must accept the terms',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type SignupForm = z.infer<typeof signupSchema>

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  const { signup } = useAuthStore()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false as any,
    },
  })

  const passwordValue = watch('password')

  const strength = useMemo(() => {
    if (!passwordValue) return 0
    let points = 0
    if (passwordValue.length >= 8) points++
    if (/[A-Z]/.test(passwordValue)) points++
    if (/[0-9]/.test(passwordValue)) points++
    if (/[^a-zA-Z0-9]/.test(passwordValue)) points++
    return points
  }, [passwordValue])

  const strengthBarColors = [
    'bg-white/10',
    'bg-white/30',
    'bg-white/60',
    'bg-white',
  ]

  const strengthLabel = ['Very weak', 'Weak', 'Good', 'Strong'][strength - 1] || ''

  const onSubmit = async (data: SignupForm) => {
    setLoading(true)
    try {
      await signup({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        role: 'EMPLOYEE',
      })
      toast.success('Account created successfully. Please sign in.')
      navigate('/login')
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden px-4 py-12">
      {/* Animated Geometric Background */}
      <div className="geometric-ring-wrapper">
        <div className="geometric-ring" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10 my-auto"
      >
        <LuxuryCard className="p-8 sm:p-10" hover={false}>
          {/* Header */}
          <div className="flex flex-col items-center mb-10 space-y-6">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center rounded-2xl shadow-lg">
              <Sparkles className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-2">
              <h1 className="font-display text-2xl font-medium text-white tracking-[-0.02em]">
                Create account
              </h1>
              <p className="text-sm text-white/40 font-light">
                Request access to your enterprise workspace
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-luxury-label block">Legal Name</label>
              <input
                type="text"
                {...register('fullName')}
                className="input-luxury w-full"
                placeholder="John Doe"
              />
              <AnimatePresence>
                {errors.fullName && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-red-400 mt-1"
                  >
                    {errors.fullName.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-luxury-label block">Corporate Email</label>
              <input
                type="email"
                {...register('email')}
                className="input-luxury w-full font-mono text-sm"
                placeholder="you@technova.com"
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-red-400 mt-1"
                  >
                    {errors.email.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-luxury-label block">Secure Password</label>
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="input-luxury w-full pr-11 font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/60 transition-colors duration-300 outline-none focus:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Strength bars */}
              {passwordValue && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-2"
                >
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-0.5 flex-1 rounded-full transition-all duration-500 ease-out ${
                          i < strength
                            ? strengthBarColors[strength - 1]
                            : 'bg-white/[0.06]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-white/40 mt-1.5 font-mono tracking-widest uppercase">
                    {strengthLabel}
                  </p>
                </motion.div>
              )}

              <AnimatePresence>
                {errors.password && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-red-400 mt-1"
                  >
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="text-luxury-label block">Confirm Password</label>
              <div className="relative group">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  className="input-luxury w-full pr-11 font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/60 transition-colors duration-300 outline-none focus:text-white"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <AnimatePresence>
                {errors.confirmPassword && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-red-400 mt-1"
                  >
                    {errors.confirmPassword.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer select-none group pt-2 pb-2">
              <div className="relative flex items-center justify-center mt-0.5">
                <input
                  type="checkbox"
                  {...register('terms')}
                  className="peer sr-only"
                />
                <div className="w-4 h-4 rounded border border-white/20 bg-white/10 backdrop-blur-md peer-checked:bg-white peer-checked:border-white transition-all duration-300 shrink-0" />
                <svg
                  className="absolute w-3 h-3 text-black opacity-0 peer-checked:opacity-100 transition-opacity duration-300 pointer-events-none"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                </svg>
              </div>
              <span className="text-xs text-white/40 leading-relaxed group-hover:text-white/60 transition-colors duration-300 font-light">
                I agree to the Terms of Service and Privacy Policy
              </span>
            </label>
            <AnimatePresence>
              {errors.terms && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-red-400 -mt-2"
                >
                  {errors.terms.message}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Submit */}
            <LuxuryButton
              disabled={loading}
              type="submit"
              className="w-full mt-2"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin h-4 w-4" /> Provisioning...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  Create account <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </LuxuryButton>
          </form>

          {/* Sign in link */}
          <div className="mt-8 text-center">
            <p className="text-sm text-white/40 font-light">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-white hover:text-white/80 transition-colors duration-300 font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </LuxuryCard>
      </motion.div>
    </div>
  )
}

export default Signup
