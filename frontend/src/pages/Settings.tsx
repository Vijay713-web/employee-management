import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Save, Key, ShieldAlert, User, Mail, Shield } from 'lucide-react'
import api from '../api/axios'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'
import PillBadge from '../components/ui/PillBadge'

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const Settings = () => {
  const { user } = useAuthStore()

  // Password reset form
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/reset-password', {
        token: localStorage.getItem('token'),
        password: newPassword
      })
      toast.success('Password updated successfully!')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 pb-16">
      
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5"
      >
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
          Portal Settings
        </h1>
        <p className="text-white/30 text-sm">
          Verify workspace preferences, reset credentials, and audit security.
        </p>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start"
      >
        
        {/* ─── Profile Overview Card ─── */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-8 space-y-8" hover={false}>
            <div className="flex items-center gap-4 border-b border-white/[0.04] pb-6">
              <div className="w-14 h-14 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/80 text-xl font-display uppercase">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  Account Overview
                </h3>
                <p className="text-xs text-white/30">Active session details</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="flex flex-col gap-1.5">
                <span className="text-luxury-label flex items-center gap-2">
                  <User className="w-3.5 h-3.5" /> Registered Full Name
                </span>
                <div className="text-sm text-white/90 font-medium ml-5">{user?.fullName}</div>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-luxury-label flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> Corporate Email
                </span>
                <div className="text-sm text-white/70 font-mono ml-5">{user?.email}</div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-luxury-label flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" /> Active Roster Role
                </span>
                <div className="ml-5">
                  <PillBadge active>{user?.role || 'USER'}</PillBadge>
                </div>
              </div>
            </div>
          </LuxuryCard>
        </motion.div>

        {/* ─── Change Password Card ─── */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-8 space-y-8" hover={false}>
            <div className="flex items-center gap-3 border-b border-white/[0.04] pb-6">
              <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
                <Key className="w-4 h-4 text-white/50" />
              </div>
              <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                Update Password
              </h3>
            </div>
            
            <form onSubmit={handleChangePassword} className="space-y-5">
              <div className="space-y-2">
                <label className="text-luxury-label block">Current Secure Password</label>
                <input 
                  type="password"
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  className="input-luxury w-full font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-luxury-label block">New Secure Password</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="input-luxury w-full font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-luxury-label block">Confirm New Password</label>
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="input-luxury w-full font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="pt-2">
                <LuxuryButton 
                  type="submit"
                  disabled={loading}
                  className="w-full"
                >
                  Save Credentials
                </LuxuryButton>
              </div>
            </form>
          </LuxuryCard>
        </motion.div>

      </motion.div>
    </div>
  )
}

export default Settings
