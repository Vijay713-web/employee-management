import { useState } from 'react'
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

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

const Login = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { login } = useAuthStore()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    try {
      await login({ email: data.email, password: data.password })
      toast.success('Authentication successful.')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || 'Authentication failed. Please verify credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden px-4">
      {/* Animated Geometric Background */}
      <div className="geometric-ring-wrapper">
        <div className="geometric-ring" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <LuxuryCard className="p-8 sm:p-10" hover={false}>
          {/* Header */}
          <div className="flex flex-col items-center mb-10 space-y-6">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center rounded-2xl shadow-lg">
              <Sparkles className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-2">
              <h1 className="font-display text-2xl font-medium text-white tracking-[-0.02em]">
                Welcome back
              </h1>
              <p className="text-sm text-white/40 font-light">
                Sign in to your enterprise workspace
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-luxury-label block">Corporate Email</label>
              <input
                type="email"
                {...register('email')}
                className="input-luxury w-full font-mono text-sm"
                placeholder="you@technova.com"
                autoComplete="email"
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
              <div className="flex justify-between items-center">
                <label className="text-luxury-label block">Secure Password</label>
                <Link to="#" className="text-[10px] text-white/30 hover:text-white/60 transition-colors uppercase tracking-widest">
                  Reset
                </Link>
              </div>
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="input-luxury w-full pr-11 font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                  autoComplete="current-password"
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

            {/* Remember me */}
            <label className="flex items-center gap-3 cursor-pointer select-none group pt-2 pb-4">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  className="peer sr-only"
                />
                <div className="w-4 h-4 rounded border border-white/20 bg-white/10 backdrop-blur-md peer-checked:bg-white peer-checked:border-white transition-all duration-300" />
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
              <span className="text-sm text-white/40 group-hover:text-white/60 transition-colors duration-300 font-light">
                Keep me signed in
              </span>
            </label>

            {/* Submit */}
            <LuxuryButton
              disabled={loading}
              type="submit"
              className="w-full"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin h-4 w-4" /> Authenticating...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  Sign in securely <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </LuxuryButton>
          </form>

          {/* Sign up link */}
          <div className="mt-8 text-center">
            <p className="text-sm text-white/40 font-light">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-white hover:text-white/80 transition-colors duration-300 font-medium"
              >
                Request access
              </Link>
            </p>
          </div>
          
        </LuxuryCard>
        
        {/* Demo credentials overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 flex justify-center"
        >
          <div className="px-4 py-2 bg-white/[0.03] backdrop-blur-md border border-white/[0.06] rounded-full text-[10px] text-white/30 flex items-center gap-3 font-mono tracking-widest uppercase">
            <span>Demo: admin@technova.com</span>
            <div className="w-1 h-1 rounded-full bg-white/20" />
            <span>Admin@123</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Login
