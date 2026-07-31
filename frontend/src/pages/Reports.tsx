import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, BarChart3, Users, FileText, ArrowDownToLine, Shield, BookOpen, Award } from 'lucide-react'
import api from '../api/axios'
import { toast } from 'sonner'

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const Reports = () => {
  const [downloading, setDownloading] = useState<string | null>(null)

  const handleDownload = async (reportType: string, apiUrl: string, filename: string) => {
    setDownloading(reportType)
    try {
      const res = await api.get(apiUrl, { responseType: 'blob' })
      const blob = new Blob([res.data])
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`${reportType} downloaded successfully!`)
    } catch (err: any) {
      toast.error(`Export failed: ${err?.response?.data?.message || 'Server error'}`)
    } finally {
      setTimeout(() => setDownloading(null), 1200)
    }
  }

  const handleClientExport = async (reportType: string, apiUrl: string, filename: string) => {
    setDownloading(reportType)
    try {
      const res = await api.get(apiUrl)
      const data = res.data?.data || []
      let csv = ''
      if (data.length > 0) {
        csv = Object.keys(data[0]).join(',') + '\n'
        data.forEach((row: any) => {
          csv += Object.values(row).map((v: any) => `"${v ?? ''}"`).join(',') + '\n'
        })
      } else {
        csv = 'No data available'
      }
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
      URL.revokeObjectURL(url)
      toast.success(`${reportType} exported successfully!`)
    } catch (err: any) {
      toast.error(`Export failed: ${err?.response?.data?.message || 'Server error'}`)
    } finally {
      setTimeout(() => setDownloading(null), 1200)
    }
  }

  const reports = [
    {
      title: 'Bank Transfer CSV Sheet',
      icon: BarChart3,
      desc: 'Generate a bank-compliant CSV with account numbers, IFSC codes, net salaries, and branch details for payroll transfer.',
      action: () => handleClientExport('Bank CSV', '/salary', 'bank_transfer.csv'),
      type: 'Bank CSV',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20'
    },
    {
      title: 'Active Headcount Report',
      icon: Users,
      desc: 'Export employee listings with codes, status, designations, departments, and salary data for HR analytics.',
      action: () => handleClientExport('Headcount', '/employees', 'headcount_report.csv'),
      type: 'Headcount',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20'
    },
    {
      title: 'Payroll Ledger',
      icon: FileText,
      desc: 'Download the comprehensive payroll ledger including allowances, deductions, PF, TDS, and net pay calculations.',
      action: () => handleClientExport('Payroll Ledger', '/salary', 'payroll_ledger.csv'),
      type: 'Payroll Ledger',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10 border-yellow-500/20'
    },
    {
      title: 'Audit Logs Export',
      icon: Shield,
      desc: 'Export full system audit trail with user actions, timestamps, and entity changes for compliance review.',
      action: () => handleClientExport('Audit Logs', '/audit-logs', 'audit_logs.csv'),
      type: 'Audit Logs',
      color: 'text-red-400',
      bg: 'bg-red-500/10 border-red-500/20'
    },
    {
      title: 'Training Programs Report',
      icon: BookOpen,
      desc: 'Export training course data including enrollment counts, trainer details, status, and completion rates.',
      action: () => handleClientExport('Training Report', '/trainings', 'training_programs.csv'),
      type: 'Training Report',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      title: 'Performance Appraisals',
      icon: Award,
      desc: 'Download all employee performance reviews with self/manager ratings, final scores, and development areas.',
      action: () => handleClientExport('Performance Report', '/performance/all', 'performance_reviews.csv'),
      type: 'Performance Report',
      color: 'text-orange-400',
      bg: 'bg-orange-500/10 border-orange-500/20'
    }
  ]

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5"
      >
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Data Exports & Reports</h1>
        <p className="text-muted-foreground text-sm font-medium">
          Export organizational analytics, audit trails, payroll sheets, and compliance ledgers as CSV files.
        </p>
      </motion.div>

      {/* Reports Grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {reports.map((report, idx) => {
          const Icon = report.icon
          const isDownloading = downloading === report.type

          return (
            <motion.div key={idx} variants={fadeUp} className="h-full">
              <div className="bg-[#13131A] border border-white/5 p-6 rounded-2xl h-full flex flex-col justify-between shadow-xl hover:border-white/10 transition-colors group">
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-3">
                    <div className={`p-3 rounded-xl border ${report.bg}`}>
                      <Icon className={`w-5 h-5 ${report.color}`} strokeWidth={1.5} />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${report.color} opacity-60`}>
                      CSV Export
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white leading-snug">
                    {report.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {report.desc}
                  </p>
                </div>

                <div className="pt-6">
                  <button
                    onClick={report.action}
                    disabled={!!downloading}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition border
                      ${isDownloading
                        ? 'bg-primary/20 border-primary/20 text-primary cursor-wait'
                        : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20'
                      }`}
                  >
                    {isDownloading ? (
                      <>
                        <motion.div animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                          <ArrowDownToLine className="w-4 h-4" />
                        </motion.div>
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" /> Export CSV
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

    </div>
  )
}

export default Reports
