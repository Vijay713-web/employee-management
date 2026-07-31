import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Mail, Loader2, ArrowLeft, Key } from 'lucide-react'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  
  const { forgotPassword } = useAuthStore()

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await forgotPassword(email)
      setSubmitted(true)
      toast.success('Password reset instructions sent! Check the server console.')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit request. Please check email.')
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
            <div className="p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20 text-yellow-500">
              <Key className="w-8 h-8" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Reset Password</h2>
          <p className="text-muted-foreground mt-2">Recover your system account</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition placeholder-muted-foreground/50"
                  placeholder="you@company.com"
                  required
                />
              </div>
            </div>

            <button 
              disabled={loading}
              type="submit" 
              className="w-full bg-primary hover:bg-primary/95 text-white py-3.5 rounded-xl font-medium transition flex justify-center items-center mt-6 shadow-lg shadow-primary/25 disabled:opacity-75"
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Request Reset Link'}
            </button>
          </form>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500 text-sm">
              An email containing reset instructions has been sent to <strong>{email}</strong>.
            </div>
            <p className="text-xs text-muted-foreground/50">
              For local development, the reset link has been printed directly into the Spring Boot backend console log. Copy and open that link to complete the reset.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default ForgotPassword
