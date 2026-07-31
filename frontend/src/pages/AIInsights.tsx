import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, TrendingDown, Clock, Activity, FileSearch, MessageSquareCode, BrainCircuit, ArrowUpRight } from 'lucide-react'
import api from '../api/axios'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import PillBadge from '../components/ui/PillBadge'

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const AIInsights = () => {
  const [loading, setLoading] = useState(true)
  const [attritionList, setAttritionList] = useState<any[]>([])

  useEffect(() => {
    fetchAttritionData()
  }, [])

  const fetchAttritionData = async () => {
    setLoading(true)
    try {
      const res = await api.get('/ai/attrition/dashboard')
      setAttritionList(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load predictive insights.')
    } finally {
      setLoading(false)
    }
  }

  const SkeletonRow = () => (
    <tr>
      <td className="py-4 pl-4"><div className="skeleton-luxury h-4 w-32 rounded" /></td>
      <td className="py-4"><div className="skeleton-luxury h-5 w-20 rounded-full" /></td>
      <td className="py-4 pr-4"><div className="skeleton-luxury h-4 w-64 rounded" /></td>
    </tr>
  )

  return (
    <div className="space-y-8 pb-16">
      
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5 flex justify-between items-start"
      >
        <div>
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white flex items-center gap-2">
            Predictive AI Insights <BrainCircuit className="w-6 h-6 text-white/40" />
          </h1>
          <p className="text-white/30 text-sm mt-1">
            Analyze attrition risks, performance patterns, and predictive HR metrics.
          </p>
        </div>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* ─── AI Hub Navigation ─── */}
        <motion.div variants={fadeUp}>
          <Link to="/ai-resume" className="block h-full group">
            <LuxuryCard className="p-6 h-full border-white/[0.04] group-hover:border-white/[0.1] transition-colors relative overflow-hidden" hover={false}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-6">
                <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/[0.04] flex-shrink-0">
                  <FileSearch className="w-5 h-5 text-white/50 group-hover:text-white transition-colors" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-white/80 transition-colors" />
              </div>
              <div>
                <h4 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  AI Resume Screening
                </h4>
                <p className="text-sm text-white/40 mt-1.5 leading-relaxed font-light">
                  Upload and parse applicant PDF resumes for job matching score recommendations and automated data extraction.
                </p>
              </div>
            </LuxuryCard>
          </Link>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Link to="/ai-chatbot" className="block h-full group">
            <LuxuryCard className="p-6 h-full border-white/[0.04] group-hover:border-white/[0.1] transition-colors relative overflow-hidden" hover={false}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-6">
                <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/[0.04] flex-shrink-0">
                  <MessageSquareCode className="w-5 h-5 text-white/50 group-hover:text-white transition-colors" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-white/80 transition-colors" />
              </div>
              <div>
                <h4 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  HR Analytics Chatbot
                </h4>
                <p className="text-sm text-white/40 mt-1.5 leading-relaxed font-light">
                  Query workforce metrics, predict retention rates, and ask natural language questions about your organization.
                </p>
              </div>
            </LuxuryCard>
          </Link>
        </motion.div>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        
        {/* ─── Attrition Risk Forecast ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <LuxuryCard className="p-6 h-full space-y-6" hover={false}>
            <div className="flex items-center gap-3 border-b border-white/[0.04] pb-4">
              <TrendingDown className="w-5 h-5 text-white/40" />
              <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                Attrition Risk Forecast
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="table-luxury w-full text-left">
                <thead>
                  <tr>
                    <th className="pl-4">Employee</th>
                    <th>Risk Level</th>
                    <th className="pr-4">Predictive Factors</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
                  ) : attritionList.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center py-10 text-sm text-white/30">
                        No high-risk personnel detected based on historical models.
                      </td>
                    </tr>
                  ) : (
                    attritionList.map((a, i) => (
                      <tr key={i}>
                        <td className="py-4 pl-4 text-white/90 font-medium">{a.employeeName}</td>
                        <td className="py-4 font-mono text-sm">
                          <span className={`px-2.5 py-1 rounded-full text-xs border ${
                            a.riskLevel === 'HIGH' ? 'bg-white/[0.04] border-white/20 text-white/90' : 
                            a.riskLevel === 'MEDIUM' ? 'bg-white/[0.02] border-white/10 text-white/60' : 'bg-white/[0.01] border-white/5 text-white/40'
                          }`}>
                            {a.riskPercentage}% {a.riskLevel}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-white/50 text-sm leading-relaxed max-w-sm">
                          {a.reason}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </LuxuryCard>
        </motion.div>

        {/* ─── AI Productivity Prompts ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-1">
          <LuxuryCard className="p-6 h-full space-y-6" hover={false}>
            <div className="flex items-center gap-3 border-b border-white/[0.04] pb-4">
              <Activity className="w-5 h-5 text-white/40" />
              <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                Automated Insights
              </h3>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-white/[0.02] rounded-2xl border border-white/[0.04] space-y-2 relative overflow-hidden group hover:border-white/[0.08] transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/[0.02] blur-xl rounded-full" />
                <span className="text-xs text-white/70 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-white/40" /> Training Need Detected
                </span>
                <p className="text-sm text-white/40 leading-relaxed font-light">
                  Roster Java developers showing average performance scores under 3.5 into course: "Advanced Performance Tuning".
                </p>
              </div>

              <div className="p-4 bg-white/[0.02] rounded-2xl border border-white/[0.04] space-y-2 relative overflow-hidden group hover:border-white/[0.08] transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/[0.02] blur-xl rounded-full" />
                <span className="text-xs text-white/70 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-white/40" /> Burnout Alert
                </span>
                <p className="text-sm text-white/40 leading-relaxed font-light">
                  Detecting high overtime hours (&gt;15 hrs/mo) for John Doe. Recommend shift swap allocations to prevent burnout.
                </p>
              </div>

              <div className="p-4 bg-white/[0.02] rounded-2xl border border-white/[0.04] space-y-2 relative overflow-hidden group hover:border-white/[0.08] transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/[0.02] blur-xl rounded-full" />
                <span className="text-xs text-white/70 flex items-center gap-2">
                  <TrendingDown className="w-3.5 h-3.5 text-white/40" /> Compensation Review
                </span>
                <p className="text-sm text-white/40 leading-relaxed font-light">
                  Market analysis indicates 3 employees in Sales department are below industry standard compensation bands.
                </p>
              </div>
            </div>
          </LuxuryCard>
        </motion.div>

      </motion.div>
    </div>
  )
}

export default AIInsights
