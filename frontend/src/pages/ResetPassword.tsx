import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Lock, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react'

const ResetPassword = () => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  
  const token = searchParams.get('token')
  const { resetPassword } = useAuthStore()

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }
    if (!token) {
      toast.error('Reset token is missing from the link.')
      return
    }

    setLoading(true)
    try {
      await resetPassword(token, password)
      toast.success('Password updated! You can now log in.')
      navigate('/login')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Token expired or invalid. Please request a new link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0A0F] relative overflow-hidden p-4">
      {/* Background Animated Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00CEC9]/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl z-10"
      >
        <Link to="/login" className="inline-flex items-center text-xs text-muted-foreground hover:text-white mb-6 transition">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
        </Link>

        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="p-3 bg-[#00CEC9]/10 rounded-xl border border-[#00CEC9]/20 text-[#00CEC9]">
              <ShieldCheck className="w-8 h-8" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">New Password</h2>
          <p className="text-muted-foreground mt-2">Enter your new secure password</p>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition placeholder-muted-foreground/50"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <input 
                type="password" 
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition placeholder-muted-foreground/50"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            disabled={loading}
            type="submit" 
            className="w-full bg-primary hover:bg-primary/95 text-white py-3.5 rounded-xl font-medium transition flex justify-center items-center mt-6 shadow-lg shadow-primary/25 disabled:opacity-75"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Update Password'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}

export default ResetPassword
