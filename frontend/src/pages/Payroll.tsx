import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DollarSign, Percent, Download, Layers, Edit3, X, TrendingUp, ArrowDownRight } from 'lucide-react'
import api from '../api/axios'
import { Salary } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
}

const formatCurrency = (value: number): string => {
  return `₹${value.toLocaleString('en-IN')}`
}

const SkeletonRow = () => (
  <tr>
    {Array.from({ length: 7 }).map((_, i) => (
      <td key={i} className="p-4">
        <div className="skeleton-luxury h-4 rounded-lg" style={{ width: i === 0 ? '120px' : i === 6 ? '60px' : '80px' }} />
      </td>
    ))}
  </tr>
)

const Payroll = () => {
  const { user } = useAuthStore()

  const [salaries, setSalaries] = useState<Salary[]>([])
  const [loading, setLoading] = useState(true)

  // Modals
  const [showIncrementModal, setShowIncrementModal] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)

  // Form states
  const [incrementPct, setIncrementPct] = useState('5.0')
  const [incrementDept, setIncrementDept] = useState('')

  const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null)
  const [updateFormData, setUpdateFormData] = useState({
    basicSalary: 0,
    hra: 0,
    da: 0,
    medicalAllowance: 0,
    specialAllowance: 0,
    bonus: 0,
    pf: 0,
    professionalTax: 0,
    tds: 0,
    otherDeductions: 0
  })

  useEffect(() => {
    fetchSalaries()
  }, [])

  const fetchSalaries = async () => {
    setLoading(true)
    try {
      const res = await api.get('/salary/all')
      setSalaries(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load payroll details.')
    } finally {
      setLoading(false)
    }
  }

  const handleBulkIncrement = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/salary/bulk-increment', {
        percentage: parseFloat(incrementPct),
        department: incrementDept || null
      })
      toast.success(`Bulk increment of ${incrementPct}% applied!`)
      setShowIncrementModal(false)
      fetchSalaries()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Bulk increment failed.')
    }
  }

  const handleOpenUpdate = (sal: Salary) => {
    setSelectedSalary(sal)
    setUpdateFormData({
      basicSalary: sal.basicSalary,
      hra: sal.hra,
      da: sal.da,
      medicalAllowance: sal.medicalAllowance,
      specialAllowance: sal.specialAllowance,
      bonus: sal.bonus || 0,
      pf: sal.pf || 0,
      professionalTax: sal.professionalTax || 0,
      tds: sal.tds || 0,
      otherDeductions: sal.otherDeductions || 0
    })
    setShowUpdateModal(true)
  }

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSalary) return
    try {
      const payload = {
        employeeId: selectedSalary.employeeId,
        ...updateFormData
      }
      await api.put('/salary/update', payload)
      toast.success('Employee salary details updated!')
      setShowUpdateModal(false)
      fetchSalaries()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed.')
    }
  }

  const handleDownloadPayslip = (empId: number) => {
    const month = 7
    const year = 2024
    window.open(`/api/salary/payslip/${empId}/${month}/${year}`, '_blank')
  }

  const handleExportBankCSV = () => {
    window.open('/api/salary/bank-transfer', '_blank')
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')

  const totalNetPay = salaries.reduce((acc, s) => acc + s.netPay, 0)
  const avgNetPay = salaries.length > 0 ? Math.round(totalNetPay / salaries.length) : 0
  const totalAllowances = salaries.reduce((acc, s) => acc + s.hra + s.da + s.medicalAllowance + s.specialAllowance, 0)

  const statCards = [
    {
      label: 'Gross Payroll Expenses',
      value: formatCurrency(totalNetPay),
      sub: 'Active synced contracts',
      icon: DollarSign,
    },
    {
      label: 'Average Monthly Net Pay',
      value: formatCurrency(avgNetPay),
      sub: 'Per headcount metric',
      icon: Layers,
    },
    {
      label: 'Total Allowances Breakdown',
      value: formatCurrency(totalAllowances),
      sub: 'Excludes basic core pay',
      icon: Percent,
    },
  ]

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
            Compensation & Payroll
          </h1>
          <p className="text-white/30 text-sm">
            Verify structural breakdown, execute raises, and print payslips.
          </p>
        </div>

        {isHR && (
          <div className="flex flex-wrap gap-3">
            <LuxuryButton onClick={() => setShowIncrementModal(true)} className="px-5 py-2.5 text-sm">
              <TrendingUp className="w-4 h-4" /> Bulk Increment
            </LuxuryButton>
            <LuxuryButton variant="secondary" onClick={handleExportBankCSV} className="px-5 py-2.5 text-sm">
              <Download className="w-4 h-4" /> Export Bank CSV
            </LuxuryButton>
          </div>
        )}
      </motion.div>

      {/* ─── Stat Cards ─── */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {statCards.map((card, idx) => (
          <motion.div key={idx} variants={fadeUp}>
            <LuxuryCard className="p-6 flex items-start justify-between" hover={false}>
              <div className="space-y-2">
                <span className="text-luxury-label">{card.label}</span>
                <div className="font-display text-3xl font-medium text-white tracking-tight">
                  {card.value}
                </div>
                <div className="text-white/30 text-xs">{card.sub}</div>
              </div>
              <div className="p-3 bg-white/[0.02] rounded-2xl border border-white/[0.04]">
                <card.icon className="w-5 h-5 text-white/40" strokeWidth={1.5} />
              </div>
            </LuxuryCard>
          </motion.div>
        ))}
      </motion.div>

      {/* ─── Salary Table ─── */}
      <motion.div variants={fadeUp} initial="hidden" animate="show">
        <LuxuryCard className="overflow-hidden" hover={false}>
          <div className="px-6 py-5 border-b border-white/[0.04] flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-medium tracking-[-0.01em] text-white">
                Salary Register
              </h2>
              <p className="text-white/30 text-xs">
                {salaries.length} employee{salaries.length !== 1 ? 's' : ''} on payroll
              </p>
            </div>
            <span className="badge-luxury font-mono text-xs">
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="table-luxury w-full text-left">
              <thead>
                <tr>
                  <th className="pl-6">Employee</th>
                  <th>Department</th>
                  <th>Basic Pay</th>
                  <th>HRA & Allowances</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th className="pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                ) : salaries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="p-4 bg-white/[0.02] rounded-full border border-white/[0.04]">
                          <DollarSign className="w-6 h-6 text-white/20" strokeWidth={1.5} />
                        </div>
                        <p className="text-white/30 text-sm">No payroll structures populated.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  salaries.map((sal) => (
                    <tr key={sal.id} className="group">
                      <td className="pl-6">
                        <span className="text-white/90 text-sm font-medium">{sal.employeeName}</span>
                      </td>
                      <td>
                        <span className="badge-luxury">{sal.department}</span>
                      </td>
                      <td className="font-mono text-white/80 text-sm">
                        {formatCurrency(sal.basicSalary)}
                      </td>
                      <td className="font-mono text-white/50 text-sm">
                        {formatCurrency(sal.hra + sal.da + sal.medicalAllowance + sal.specialAllowance)}
                      </td>
                      <td className="font-mono text-white/40 text-sm">
                        <span className="flex items-center gap-1">
                          <ArrowDownRight className="w-3.5 h-3.5 text-white/20" />
                          {formatCurrency((sal.pf || 0) + (sal.professionalTax || 0) + (sal.tds || 0) + (sal.otherDeductions || 0))}
                        </span>
                      </td>
                      <td className="font-mono text-white/90 text-sm font-medium">
                        {formatCurrency(sal.netPay)}
                      </td>
                      <td className="pr-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleDownloadPayslip(sal.employeeId)}
                            className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/[0.04] transition-all"
                            title="Download Payslip PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {isHR && (
                            <button
                              onClick={() => handleOpenUpdate(sal)}
                              className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.06]"
                              title="Update Salary Breakup"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </LuxuryCard>
      </motion.div>

      {/* ─── Bulk Increment Modal ─── */}
      <AnimatePresence>
        {showIncrementModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50"
            onClick={() => setShowIncrementModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 space-y-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/[0.04]">
                    <TrendingUp className="w-4 h-4 text-white/50" />
                  </div>
                  <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-white">
                    Bulk Increment
                  </h3>
                </div>
                <button
                  onClick={() => setShowIncrementModal(false)}
                  className="p-2 rounded-xl text-white/30 hover:text-white hover:bg-white/[0.04] transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleBulkIncrement} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-luxury-label block">Percentage Increase</label>
                  <input
                    type="number"
                    step="0.1"
                    value={incrementPct}
                    onChange={e => setIncrementPct(e.target.value)}
                    className="input-luxury w-full font-mono text-sm"
                    placeholder="5.0"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-luxury-label block">Filter by Department</label>
                  <select
                    value={incrementDept}
                    onChange={e => setIncrementDept(e.target.value)}
                    className="input-luxury w-full"
                  >
                    <option value="">All Departments</option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Sales">Sales</option>
                  </select>
                </div>

                <div className="h-px bg-white/[0.04]" />

                <div className="flex justify-end gap-3">
                  <LuxuryButton variant="ghost" type="button" onClick={() => setShowIncrementModal(false)}>
                    Cancel
                  </LuxuryButton>
                  <LuxuryButton type="submit">
                    Apply Raises
                  </LuxuryButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Update Salary Modal ─── */}
      <AnimatePresence>
        {showUpdateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50"
            onClick={() => setShowUpdateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-lg bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 space-y-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-white">
                    Update Salary Breakup
                  </h3>
                  {selectedSalary && (
                    <p className="text-white/30 text-xs mt-1">
                      {selectedSalary.employeeName} <span className="px-1 text-white/20">·</span> {selectedSalary.department}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setShowUpdateModal(false)}
                  className="p-2 rounded-xl text-white/30 hover:text-white hover:bg-white/[0.04] transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="space-y-6">
                
                {/* Allowances Section */}
                <div className="space-y-4">
                  <p className="text-luxury-label block">Allowances</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">Basic Pay</label>
                      <input
                        type="number"
                        value={updateFormData.basicSalary}
                        onChange={e => setUpdateFormData(p => ({ ...p, basicSalary: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">HRA</label>
                      <input
                        type="number"
                        value={updateFormData.hra}
                        onChange={e => setUpdateFormData(p => ({ ...p, hra: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">DA</label>
                      <input
                        type="number"
                        value={updateFormData.da}
                        onChange={e => setUpdateFormData(p => ({ ...p, da: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">Medical</label>
                      <input
                        type="number"
                        value={updateFormData.medicalAllowance}
                        onChange={e => setUpdateFormData(p => ({ ...p, medicalAllowance: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Deductions Section */}
                <div className="space-y-4 pt-2 border-t border-white/[0.04]">
                  <p className="text-luxury-label block">Deductions</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">PF Deduct</label>
                      <input
                        type="number"
                        value={updateFormData.pf}
                        onChange={e => setUpdateFormData(p => ({ ...p, pf: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">Professional Tax</label>
                      <input
                        type="number"
                        value={updateFormData.professionalTax}
                        onChange={e => setUpdateFormData(p => ({ ...p, professionalTax: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">TDS</label>
                      <input
                        type="number"
                        value={updateFormData.tds}
                        onChange={e => setUpdateFormData(p => ({ ...p, tds: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 block">Other Deductions</label>
                      <input
                        type="number"
                        value={updateFormData.otherDeductions}
                        onChange={e => setUpdateFormData(p => ({ ...p, otherDeductions: parseInt(e.target.value) || 0 }))}
                        className="input-luxury w-full font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="h-px bg-white/[0.04]" />

                <div className="flex justify-end gap-3">
                  <LuxuryButton variant="ghost" type="button" onClick={() => setShowUpdateModal(false)}>
                    Cancel
                  </LuxuryButton>
                  <LuxuryButton type="submit">
                    Save Changes
                  </LuxuryButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Payroll
