import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Sparkles } from 'lucide-react'
import api from '../api/axios'
import { Leave } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const Leaves = () => {
  const { user } = useAuthStore()
  
  const [personalLeaves, setPersonalLeaves] = useState<Leave[]>([])
  const [pendingRequests, setPendingRequests] = useState<Leave[]>([])

  // Leave Form
  const [leaveType, setLeaveType] = useState('CASUAL')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  // Quick Stats
  const [balances, setBalances] = useState({
    sickTaken: 0,
    casualTaken: 0,
    annualTaken: 0
  })

  // Leave Recommendations (simulated AI)
  const [recommendations, setRecommendations] = useState<any[]>([])

  useEffect(() => {
    fetchLeaveLogs()
  }, [user?.id])

  const fetchLeaveLogs = async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      // 1. Personal requests
      const persRes = await api.get(`/leaves/employee/${user.id}`)
      const persList: Leave[] = persRes.data.data || []
      setPersonalLeaves(persList)

      // Compute taken balances
      let sick = 0, casual = 0, annual = 0
      persList.forEach(l => {
        if (l.status?.toUpperCase() === 'APPROVED') {
          if (l.leaveType?.toUpperCase() === 'SICK') sick += l.totalDays
          else if (l.leaveType?.toUpperCase() === 'CASUAL') casual += l.totalDays
          else if (l.leaveType?.toUpperCase() === 'ANNUAL') annual += l.totalDays
        }
      })
      setBalances({ sickTaken: sick, casualTaken: casual, annualTaken: annual })

      // 2. Pending Requests (Admin/HR/Manager role)
      if (['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')) {
        const pendRes = await api.get('/leaves/pending')
        setPendingRequests(pendRes.data.data || [])
      }

      // 3. AI Leave Recommendations
      const aiRes = await api.get(`/ai/leave-recommendations/${user.id}`)
      setRecommendations(aiRes.data.data || [])

    } catch (err) {
      toast.error('Failed to load leave records.')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!startDate || !endDate || !reason.trim()) {
      toast.error('Please fill all form inputs.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/leaves/apply', {
        employeeId: user?.id,
        leaveType,
        startDate,
        endDate,
        reason
      })
      toast.success('Leave applied successfully!')
      setStartDate('')
      setEndDate('')
      setReason('')
      fetchLeaveLogs()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Insufficient balance or request failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async (id: number) => {
    try {
      await api.put(`/leaves/${id}/approve`, null, { params: { remarks: 'Approved' } })
      toast.success('Leave approved.')
      fetchLeaveLogs()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed.')
    }
  }

  const handleReject = async (id: number) => {
    try {
      await api.put(`/leaves/${id}/reject`, null, { params: { remarks: 'Rejected' } })
      toast.success('Leave rejected.')
      fetchLeaveLogs()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed.')
    }
  }

  const isHR = ['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')

  const TableSkeleton = () => (
    <>
      {[...Array(3)].map((_, i) => (
        <tr key={i}>
          <td className="py-4"><div className="skeleton-luxury h-4 w-24 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-32 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-16 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-32 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-5 w-16 rounded-full" /></td>
        </tr>
      ))}
    </>
  )

  return (
    <div className="space-y-8 pb-12">
      
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5"
      >
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
          Leave Management
        </h1>
        <p className="text-white/30 text-sm">
          Verify allowances balance, file requests, and check calendars.
        </p>
      </motion.div>

      {/* ─── Row 1: Balance Cards ─── */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Sick Leave */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-6 flex items-center justify-between" hover={false}>
            <div className="space-y-2">
              <span className="text-luxury-label">Sick Leave</span>
              <div className="text-3xl font-display font-medium text-white">
                {balances.sickTaken} <span className="text-sm text-white/30 font-sans">/ 12 taken</span>
              </div>
              <div className="text-xs text-white/50 font-mono">
                {12 - balances.sickTaken} Days Remaining
              </div>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-2xl">
              <Calendar className="w-5 h-5 text-white/40" strokeWidth={1.5} />
            </div>
          </LuxuryCard>
        </motion.div>

        {/* Casual Leave */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-6 flex items-center justify-between" hover={false}>
            <div className="space-y-2">
              <span className="text-luxury-label">Casual Leave</span>
              <div className="text-3xl font-display font-medium text-white">
                {balances.casualTaken} <span className="text-sm text-white/30 font-sans">/ 8 taken</span>
              </div>
              <div className="text-xs text-white/50 font-mono">
                {8 - balances.casualTaken} Days Remaining
              </div>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-2xl">
              <Calendar className="w-5 h-5 text-white/40" strokeWidth={1.5} />
            </div>
          </LuxuryCard>
        </motion.div>

        {/* Annual Leave */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-6 flex items-center justify-between" hover={false}>
            <div className="space-y-2">
              <span className="text-luxury-label">Annual Leave</span>
              <div className="text-3xl font-display font-medium text-white">
                {balances.annualTaken} <span className="text-sm text-white/30 font-sans">/ 15 taken</span>
              </div>
              <div className="text-xs text-white/50 font-mono">
                {15 - balances.annualTaken} Days Remaining
              </div>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-2xl">
              <Calendar className="w-5 h-5 text-white/40" strokeWidth={1.5} />
            </div>
          </LuxuryCard>
        </motion.div>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        
        {/* ─── Left: Apply Leave Form ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-1">
          <LuxuryCard className="p-6 space-y-6" hover={false}>
            <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
              File Request Form
            </h3>
            
            <form onSubmit={handleApply} className="space-y-5">
              <div className="space-y-2">
                <label className="text-luxury-label block">Leave Allocation</label>
                <select 
                  value={leaveType}
                  onChange={e => setLeaveType(e.target.value)}
                  className="input-luxury w-full"
                >
                  <option value="SICK">SICK LEAVE (12 days max)</option>
                  <option value="CASUAL">CASUAL LEAVE (8 days max)</option>
                  <option value="ANNUAL">ANNUAL LEAVE (15 days max)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-luxury-label block">Start Date</label>
                  <input 
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="input-luxury w-full font-mono text-sm"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-luxury-label block">End Date</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="input-luxury w-full font-mono text-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-luxury-label block">Reason for absence</label>
                <textarea 
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  className="input-luxury w-full h-24 resize-none"
                  placeholder="Brief reason details..."
                  required
                />
              </div>

              <LuxuryButton 
                type="submit" 
                disabled={submitting} 
                className="w-full"
              >
                Submit Application
              </LuxuryButton>
            </form>
          </LuxuryCard>
        </motion.div>

        {/* ─── Right: History & Approvals ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-2 space-y-6">
          
          {/* AI Leave Recommendations */}
          {recommendations.length > 0 && (
            <LuxuryCard className="p-5 border-white/[0.08]" hover={false}>
              <h4 className="text-xs font-medium uppercase tracking-wider text-white/80 flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-white/40" /> AI Recommendations
              </h4>
              <div className="space-y-3">
                {recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-white/[0.02] rounded-xl border border-white/[0.02]">
                    <div className="w-1.5 h-1.5 rounded-full bg-white/40 mt-1.5" />
                    <div>
                      <p className="text-sm text-white/70 leading-relaxed">{rec.recommendation}</p>
                      <p className="text-xs text-white/30 font-mono mt-1">Conflict score: {rec.conflictScore}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </LuxuryCard>
          )}

          {/* Pending Approvals Table for HR */}
          {isHR && pendingRequests.length > 0 && (
            <LuxuryCard className="p-6 space-y-6" hover={false}>
              <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                Pending Approvals
              </h3>
              
              <div className="overflow-x-auto">
                <table className="table-luxury w-full text-left">
                  <thead>
                    <tr>
                      <th className="pl-4">Employee</th>
                      <th>Type</th>
                      <th>Duration</th>
                      <th>Days</th>
                      <th className="pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.map((l) => (
                      <tr key={l.id}>
                        <td className="pl-4 font-medium text-white/90">{l.employeeName}</td>
                        <td className="text-white/60">{l.leaveType}</td>
                        <td className="font-mono text-sm text-white/40">{l.startDate} ~ {l.endDate}</td>
                        <td className="font-mono text-sm text-white/80">{l.totalDays}</td>
                        <td className="pr-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleApprove(l.id)}
                              className="px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border border-white/[0.06] rounded-full text-xs font-medium transition-all"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(l.id)}
                              className="px-3 py-1.5 bg-white/[0.02] hover:bg-white/[0.04] text-white/50 border border-white/[0.04] rounded-full text-xs transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </LuxuryCard>
          )}

          {/* Personal History */}
          <LuxuryCard className="p-6 space-y-6" hover={false}>
            <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
              My Leave Logs
            </h3>
            
            <div className="overflow-x-auto">
              <table className="table-luxury w-full text-left">
                <thead>
                  <tr>
                    <th className="pl-4">Type</th>
                    <th>Duration</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th className="pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableSkeleton />
                  ) : personalLeaves.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-sm text-white/20">
                        No leave logs found.
                      </td>
                    </tr>
                  ) : (
                    personalLeaves.map((l) => (
                      <tr key={l.id}>
                        <td className="pl-4 text-white/80">{l.leaveType}</td>
                        <td className="font-mono text-sm text-white/40">
                          {l.startDate} <span className="text-white/20 px-1">→</span> {l.endDate}
                        </td>
                        <td className="font-mono text-sm text-white/80">{l.totalDays}</td>
                        <td className="text-white/50 text-sm max-w-[200px] truncate">
                          "{l.reason}"
                        </td>
                        <td className="pr-4">
                          <span className={`badge-luxury ${l.status === 'APPROVED' ? 'badge-luxury-active' : ''}`}>
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </LuxuryCard>

        </motion.div>

      </motion.div>
    </div>
  )
}

export default Leaves
