import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, CheckCircle } from 'lucide-react'
import api from '../api/axios'
import { Attendance as AttendanceType } from '../types'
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

const Attendance = () => {
  const { user } = useAuthStore()

  const [time, setTime] = useState(new Date())
  const [history, setHistory] = useState<AttendanceType[]>([])
  const [todayRecord, setTodayRecord] = useState<AttendanceType | null>(null)
  const [loading, setLoading] = useState(true)

  // Date filters
  const [startDate, setStartDate] = useState('2024-07-01')
  const [endDate, setEndDate] = useState('2024-07-31')

  // Team attendance view
  const [viewTeam, setViewTeam] = useState(false)
  const [teamAttendance, setTeamAttendance] = useState<AttendanceType[]>([])

  useEffect(() => {
    // Clock tick
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetchPersonalAttendance()
    if (['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')) {
      fetchTeamAttendance()
    }
  }, [startDate, endDate, user?.id])

  const fetchPersonalAttendance = async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const res = await api.get(`/attendance/${user.id}/report`, {
        params: { startDate, endDate },
      })
      const list = res.data.data || []
      setHistory(list)

      // Find if already checked in today
      const todayStr = new Date().toISOString().split('T')[0]
      const foundToday = list.find((a: any) => a.date === todayStr)
      if (foundToday) {
        setTodayRecord(foundToday)
      } else {
        setTodayRecord(null)
      }
    } catch (err) {
      toast.error('Failed to load attendance logs.')
    } finally {
      setLoading(false)
    }
  }

  const fetchTeamAttendance = async () => {
    try {
      const res = await api.get('/attendance/today')
      setTeamAttendance(res.data.data || [])
    } catch (err) {
      // Ignored
    }
  }

  const handleCheckIn = async () => {
    try {
      const res = await api.post(`/attendance/${user?.id}/check-in`)
      toast.success(res.data.message || 'Checked in successfully!')
      fetchPersonalAttendance()
      fetchTeamAttendance()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed.')
    }
  }

  const handleCheckOut = async () => {
    try {
      const res = await api.post(`/attendance/${user?.id}/check-out`)
      toast.success(res.data.message || 'Checked out successfully!')
      fetchPersonalAttendance()
      fetchTeamAttendance()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-out failed.')
    }
  }

  const formatClockTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  const formatClockDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }

  const isHR = ['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')

  const TableSkeleton = () => (
    <>
      {[...Array(5)].map((_, i) => (
        <tr key={i}>
          <td className="py-4"><div className="skeleton-luxury h-4 w-24 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-16 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-16 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-12 rounded" /></td>
          <td className="py-4"><div className="skeleton-luxury h-4 w-12 rounded" /></td>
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
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
            Time & Attendance
          </h1>
          <p className="text-white/30 text-sm">
            Roster shifts, calculate late check-ins, and overtime logs.
          </p>
        </div>

        {isHR && (
          <div className="bg-white/[0.02] border border-white/[0.04] p-1 rounded-full flex backdrop-blur-2xl">
            <button
              onClick={() => setViewTeam(false)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                !viewTeam ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/80'
              }`}
            >
              My Log
            </button>
            <button
              onClick={() => setViewTeam(true)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                viewTeam ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/80'
              }`}
            >
              Team Board Today
            </button>
          </div>
        )}
      </motion.div>

      {!viewTeam ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* ─── Live Check-In Card ─── */}
          <motion.div variants={fadeUp}>
            <LuxuryCard className="p-8 flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden h-full" hover={false}>
              
              <div className="p-4 bg-white/[0.02] text-white border border-white/[0.06] rounded-full">
                <Clock className="w-8 h-8 opacity-60" strokeWidth={1.5} />
              </div>

              <div className="space-y-2">
                <div className="text-4xl font-display font-medium text-white tracking-tight">
                  {formatClockTime(time)}
                </div>
                <div className="text-luxury-label">
                  {formatClockDate(time)}
                </div>
              </div>

              {/* Checkin state details */}
              <div className="w-full bg-white/[0.02] border border-white/[0.04] rounded-2xl p-5 flex justify-around">
                <div className="space-y-1">
                  <span className="text-luxury-label block">Checked In</span>
                  <span className="text-white font-mono text-sm">{todayRecord?.checkInTime || '--:--'}</span>
                </div>
                <div className="w-px bg-white/[0.04]"></div>
                <div className="space-y-1">
                  <span className="text-luxury-label block">Checked Out</span>
                  <span className="text-white font-mono text-sm">{todayRecord?.checkOutTime || '--:--'}</span>
                </div>
              </div>

              <div className="w-full pt-4">
                {!todayRecord ? (
                  <LuxuryButton onClick={handleCheckIn} className="w-full">
                    Log Check-In
                  </LuxuryButton>
                ) : !todayRecord.checkOutTime ? (
                  <LuxuryButton variant="secondary" onClick={handleCheckOut} className="w-full">
                    Log Check-Out
                  </LuxuryButton>
                ) : (
                  <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl text-sm text-white/60 flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Shift completed today
                  </div>
                )}
              </div>

              <p className="text-xs text-white/20 font-light mt-4">
                Check-ins after 9:30 AM register as <span className="text-white/40 font-medium">LATE</span>.
              </p>
            </LuxuryCard>
          </motion.div>

          {/* ─── Personal Log History ─── */}
          <motion.div variants={fadeUp} className="lg:col-span-2">
            <LuxuryCard className="p-8 space-y-6 h-full" hover={false}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  Attendance History
                </h3>
                <div className="flex gap-3 w-full sm:w-auto">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-luxury rounded-full py-2 px-4 text-xs max-w-[140px]"
                  />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-luxury rounded-full py-2 px-4 text-xs max-w-[140px]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="table-luxury w-full text-left">
                  <thead>
                    <tr>
                      <th className="pl-4">Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Hours</th>
                      <th>Overtime</th>
                      <th className="pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <TableSkeleton />
                    ) : history.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-12 text-sm text-white/20">
                          No attendance logs found for this period.
                        </td>
                      </tr>
                    ) : (
                      history.map((h) => (
                        <tr key={h.id}>
                          <td className="pl-4 font-mono text-sm text-white/80">{h.date}</td>
                          <td className="font-mono text-sm text-white/60">{h.checkInTime}</td>
                          <td className="font-mono text-sm text-white/60">{h.checkOutTime || '--:--'}</td>
                          <td className="font-mono text-sm text-white/40">{h.workingHours ? `${h.workingHours}h` : '--'}</td>
                          <td className="font-mono text-sm text-white/40">{h.overtimeHours ? `${h.overtimeHours}h` : '0h'}</td>
                          <td className="pr-4">
                            <span className={`badge-luxury ${h.status === 'PRESENT' ? 'badge-luxury-active' : ''}`}>
                              {h.status}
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
      ) : (
        /* ─── Team Board View ─── */
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-8 space-y-6" hover={false}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  Team Attendance Dashboard
                </h3>
                <p className="text-white/30 text-xs mt-1 font-mono">Today's active log</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="table-luxury w-full text-left">
                <thead>
                  <tr>
                    <th className="pl-4">Employee</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Hours Worked</th>
                    <th>Active Shift</th>
                    <th className="pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {teamAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-sm text-white/20">
                        No employees have logged attendance today yet.
                      </td>
                    </tr>
                  ) : (
                    teamAttendance.map((t) => {
                      const initials = t.employeeName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
                      return (
                        <tr key={t.id}>
                          <td className="pl-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.06] flex items-center justify-center text-white/60 text-xs font-medium uppercase flex-shrink-0">
                                {initials}
                              </div>
                              <span className="text-white/90 text-sm font-medium">{t.employeeName}</span>
                            </div>
                          </td>
                          <td className="font-mono text-sm text-white/60">{t.checkInTime}</td>
                          <td className="font-mono text-sm text-white/60">{t.checkOutTime || '--:--'}</td>
                          <td className="font-mono text-sm text-white/40">{t.workingHours ? `${t.workingHours} hrs` : '--'}</td>
                          <td className="text-sm text-white/40">{t.shiftName || 'GENERAL'}</td>
                          <td className="pr-4">
                            <span className={`badge-luxury ${t.status === 'PRESENT' ? 'badge-luxury-active' : ''}`}>
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </LuxuryCard>
        </motion.div>
      )}
    </div>
  )
}

export default Attendance
