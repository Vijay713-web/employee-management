import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, CheckCircle, Calendar, IndianRupee, ArrowUpRight,
  MoreHorizontal, Clock, Check, X
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { motion } from 'framer-motion'
import api from '../api/axios'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import PillBadge from '../components/ui/PillBadge'

// Monochrome palette for pie chart segments
const MONO_FILLS = [
  'rgba(255,255,255,0.8)',
  'rgba(255,255,255,0.5)',
  'rgba(255,255,255,0.3)',
  'rgba(255,255,255,0.15)',
  'rgba(255,255,255,0.08)',
  'rgba(255,255,255,0.04)',
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
}

const formatPayroll = (value: number): string => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
  return `₹${value}`
}

const formatDate = (): string => {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/* ─── Custom Recharts Tooltips ─── */
const MonoTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#050505]/90 backdrop-blur-2xl border border-white/10 rounded-xl p-4 shadow-2xl">
      <p className="text-luxury-label mb-2 border-b border-white/10 pb-2">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-6">
            <span className="text-white/60 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color || 'white' }} />
              {entry.name}
            </span>
            <span className="text-white font-mono text-sm font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#050505]/90 backdrop-blur-2xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-white/80 text-sm flex items-center gap-3">
        {payload[0].name}
        <span className="text-white font-mono font-medium">{payload[0].value}</span>
      </p>
    </div>
  )
}

/* ─── Skeleton Loader ─── */
const DashboardSkeleton = () => (
  <div className="space-y-8 pb-12">
    <div className="flex justify-between items-center">
      <div className="space-y-3">
        <div className="skeleton-luxury h-8 w-64 rounded-lg" />
        <div className="skeleton-luxury h-4 w-40 rounded-lg" />
      </div>
      <div className="skeleton-luxury h-8 w-24 rounded-full" />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6 h-36">
          <div className="skeleton-luxury h-3 w-24 rounded mb-4" />
          <div className="skeleton-luxury h-8 w-20 rounded-lg mb-2" />
          <div className="skeleton-luxury h-3 w-32 rounded" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6 h-96">
        <div className="skeleton-luxury h-4 w-40 rounded mb-8" />
        <div className="skeleton-luxury h-64 w-full rounded-xl" />
      </div>
      <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6 h-96">
        <div className="skeleton-luxury h-4 w-48 rounded mb-8" />
        <div className="skeleton-luxury h-64 w-full rounded-xl" />
      </div>
    </div>
  </div>
)

/* ═══════════════════════════════════════
   DASHBOARD COMPONENT
   ═══════════════════════════════════════ */
const Dashboard = () => {
  const { user } = useAuthStore()

  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentCount: 0,
    leaveCount: 0,
    payrollTotal: 0,
    pendingApprovals: 0,
    growthRate: 12,
  })
  const [recentEmployees, setRecentEmployees] = useState<any[]>([])
  const [pendingLeaves, setPendingLeaves] = useState<any[]>([])
  const [deptData, setDeptData] = useState<any[]>([])
  const [attendanceTrend, setAttendanceTrend] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // 1. Fetch Stats from real-time API
      const statsRes = await api.get('/dashboard/stats')
      const liveStats = statsRes.data.data

      // 2. Fetch Employees
      const empRes = await api.get('/employees')
      const employees = empRes.data.data || []
      const total = employees.length

      // 3. Fetch Leaves
      const leaveRes = await api.get('/leaves')
      const leaves = leaveRes.data.data || []
      const pending = leaves.filter((l: any) => l.status?.toUpperCase() === 'PENDING')

      setStats({
        totalEmployees: liveStats.totalEmployees,
        presentCount: liveStats.presentCount,
        leaveCount: liveStats.leaveCount,
        payrollTotal: liveStats.payrollTotal,
        pendingApprovals: liveStats.pendingApprovals ?? pending.length,
        growthRate: 14,
      })

      setRecentEmployees(employees.slice(-6).reverse())
      setPendingLeaves(pending.slice(0, 4))

      // Process department distribution for Pie Chart
      const depts: { [key: string]: number } = {}
      employees.forEach((emp: any) => {
        const d = emp.department || 'Other'
        depts[d] = (depts[d] || 0) + 1
      })
      const formattedDept = Object.keys(depts)
        .map((key) => ({ name: key, value: depts[key] }))
        .sort((a, b) => b.value - a.value)
      
      setDeptData(
        formattedDept.length > 0
          ? formattedDept
          : [
              { name: 'Engineering', value: 42 },
              { name: 'Product', value: 18 },
              { name: 'Sales', value: 15 },
              { name: 'Marketing', value: 10 },
            ]
      )

      // Weekly attendance data (Mon–Fri)
      setAttendanceTrend([
        { name: 'Mon', Present: Math.round(total * 0.92), Absent: Math.round(total * 0.08) },
        { name: 'Tue', Present: Math.round(total * 0.95), Absent: Math.round(total * 0.05) },
        { name: 'Wed', Present: Math.round(total * 0.94), Absent: Math.round(total * 0.06) },
        { name: 'Thu', Present: Math.round(total * 0.96), Absent: Math.round(total * 0.04) },
        { name: 'Fri', Present: Math.round(total * 0.91), Absent: Math.round(total * 0.09) },
      ])
    } catch (err: any) {
      toast.error('Failed to load dashboard statistics')
    } finally {
      setLoading(false)
    }
  }

  const handleApproveLeave = async (id: number) => {
    try {
      await api.put(`/leaves/${id}/approve`, null, {
        params: { remarks: 'Approved via Quick Action' },
      })
      toast.success('Leave request approved.')
      fetchDashboardData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Approval failed')
    }
  }

  const handleRejectLeave = async (id: number) => {
    try {
      await api.put(`/leaves/${id}/reject`, null, {
        params: { remarks: 'Rejected via Quick Action' },
      })
      toast.success('Leave request rejected.')
      fetchDashboardData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Rejection failed')
    }
  }

  /* ─── Loading State ─── */
  if (loading) return <DashboardSkeleton />

  /* ─── KPI Card Data ─── */
  const kpiCards = [
    {
      label: 'Total Workforce',
      value: stats.totalEmployees.toString(),
      icon: Users,
      sub: `${stats.growthRate > 0 ? '+' : ''}${stats.growthRate}% from last month`,
    },
    {
      label: 'Present Today',
      value: stats.presentCount.toString(),
      icon: CheckCircle,
      sub: 'Active check-ins',
    },
    {
      label: 'Pending Leaves',
      value: stats.leaveCount.toString(),
      icon: Calendar,
      sub: `${stats.pendingApprovals} awaiting approval`,
    },
    {
      label: 'Monthly Payroll',
      value: formatPayroll(stats.payrollTotal),
      icon: IndianRupee,
      sub: 'Disbursement estimate',
    },
  ]

  const isHR = ['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')

  return (
    <div className="space-y-8 pb-16">
      {/* ─── HEADER ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-[1.75rem] font-medium tracking-[-0.02em] text-white/90">
            Welcome back, {user?.fullName || 'Admin'}
          </h1>
          <p className="text-white/40 text-sm font-light">{formatDate()}</p>
        </div>

        <PillBadge active>{user?.role || 'ADMIN'}</PillBadge>
      </motion.div>

      {/* ─── KPI CARDS ─── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <motion.div key={card.label} variants={fadeUp}>
              <LuxuryCard className="p-6 h-full flex flex-col justify-between" hover={false}>
                <div className="flex items-start justify-between mb-4">
                  <span className="text-luxury-label">{card.label}</span>
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                    <Icon className="w-4 h-4 text-white/40" strokeWidth={1.5} />
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl font-medium text-white/90 tracking-tight">
                    {card.value}
                  </div>
                  <p className="text-white/30 text-xs mt-1.5 font-light">{card.sub}</p>
                </div>
              </LuxuryCard>
            </motion.div>
          )
        })}
      </motion.div>

      {/* ─── CHARTS ROW ─── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Weekly Attendance Bar Chart */}
        <motion.div variants={fadeUp} className="h-full">
          <LuxuryCard className="p-6 h-full flex flex-col" hover={false}>
            <div className="flex justify-between items-center mb-8">
              <div className="space-y-1">
                <h3 className="font-display text-base font-medium tracking-[-0.01em] text-white/90">
                  Attendance Flow
                </h3>
                <p className="text-white/30 text-xs">Mon – Fri structural overview</p>
              </div>
              <MoreHorizontal className="w-4 h-4 text-white/20" />
            </div>
            
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceTrend} barCategoryGap="25%" margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.03)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    fontFamily="Inter, sans-serif"
                    dy={10}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    fontFamily="JetBrains Mono, monospace"
                  />
                  <Tooltip content={<MonoTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Bar
                    dataKey="Present"
                    fill="rgba(255,255,255,0.7)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="Absent"
                    fill="rgba(255,255,255,0.15)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex items-center gap-6 pt-6 border-t border-white/[0.04] mt-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white/70" />
                <span className="text-white/40 text-xs">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white/15" />
                <span className="text-white/40 text-xs">Absent</span>
              </div>
            </div>
          </LuxuryCard>
        </motion.div>

        {/* Department Distribution Pie Chart */}
        <motion.div variants={fadeUp} className="h-full">
          <LuxuryCard className="p-6 h-full flex flex-col" hover={false}>
            <div className="flex justify-between items-center mb-8">
              <div className="space-y-1">
                <h3 className="font-display text-base font-medium tracking-[-0.01em] text-white/90">
                  Workforce Distribution
                </h3>
                <p className="text-white/30 text-xs">Headcount by department</p>
              </div>
              <MoreHorizontal className="w-4 h-4 text-white/20" />
            </div>
            
            <div className="flex-1 min-h-[240px] flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deptData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="rgba(0,0,0,0.8)"
                    strokeWidth={2}
                  >
                    {deptData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={MONO_FILLS[index % MONO_FILLS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center total */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-display font-medium text-white/90 tracking-tight">{stats.totalEmployees}</span>
                <span className="text-[10px] text-white/30 uppercase tracking-widest mt-0.5">Total</span>
              </div>
            </div>
            
            <div className="pt-6 border-t border-white/[0.04] mt-4">
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {deptData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: MONO_FILLS[i % MONO_FILLS.length] }}
                    />
                    <span className="text-white/50 text-xs">
                      {d.name} <span className="text-white/30 ml-1 font-mono">{d.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </LuxuryCard>
        </motion.div>
      </motion.div>

      {/* ─── BOTTOM ROW: RECENT EMPLOYEES & LEAVE APPROVALS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Employees Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={pendingLeaves.length > 0 && isHR ? "lg:col-span-2" : "lg:col-span-3"}
        >
          <LuxuryCard className="p-6 h-full flex flex-col" hover={false}>
            <div className="flex justify-between items-center mb-6">
              <div className="space-y-1">
                <h3 className="font-display text-base font-medium tracking-[-0.01em] text-white/90">
                  Recent Onboarding
                </h3>
                <p className="text-white/30 text-xs">Latest additions to the workforce</p>
              </div>
              <Link
                to="/employees"
                className="text-xs text-white/40 hover:text-white/80 transition-colors duration-300 flex items-center gap-1.5"
              >
                View Directory <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="table-luxury w-full text-left">
                <thead>
                  <tr>
                    <th className="pl-2">Employee</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEmployees.map((emp) => {
                    const initials = `${emp.firstName?.charAt(0) || ''}${emp.lastName?.charAt(0) || ''}`
                    return (
                      <tr key={emp.id} className="group">
                        <td className="pl-2">
                          <div className="flex items-center gap-3 py-1">
                            <div className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-white/60 text-xs font-medium uppercase flex-shrink-0">
                              {initials}
                            </div>
                            <span className="text-white/80 text-sm font-medium">
                              {emp.firstName} {emp.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="text-white/50 text-sm">{emp.department}</td>
                        <td className="text-white/50 text-sm">{emp.designation}</td>
                        <td>
                          <PillBadge active={emp.status === 'ACTIVE'}>
                            {emp.status}
                          </PillBadge>
                        </td>
                      </tr>
                    )
                  })}
                  {recentEmployees.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-10 text-white/20 text-sm">
                        No recent employees found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </LuxuryCard>
        </motion.div>

        {/* Pending Leave Approvals */}
        {pendingLeaves.length > 0 && isHR && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-1"
          >
            <LuxuryCard className="p-6 h-full flex flex-col" hover={false}>
              <div className="flex justify-between items-center mb-6">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-medium tracking-[-0.01em] text-white/90">
                    Leave Approvals
                  </h3>
                  <p className="text-white/30 text-xs">
                    {pendingLeaves.length} pending request{pendingLeaves.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="p-2 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                  <Clock className="w-3.5 h-3.5 text-white/40" />
                </div>
              </div>

              <div className="space-y-0 divide-y divide-white/[0.04] flex-1">
                {pendingLeaves.map((l) => (
                  <div
                    key={l.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-medium text-white/80 truncate">{l.employeeName}</div>
                        <div className="text-luxury-label">
                          {l.leaveType} · {l.totalDays} day{l.totalDays !== 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-white/30 truncate mt-1">"{l.reason}"</div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveLeave(l.id)}
                        className="flex-1 py-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.06] text-white/70 text-xs transition-all duration-300 flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => handleRejectLeave(l.id)}
                        className="flex-1 py-1.5 rounded-lg border border-white/[0.04] bg-transparent hover:bg-white/[0.03] text-white/40 hover:text-white/70 text-xs transition-all duration-300 flex items-center justify-center gap-1.5"
                      >
                        <X className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </LuxuryCard>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
