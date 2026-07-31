import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Plus, Calendar, Star, TrendingUp, UserCheck, Download } from 'lucide-react'
import api from '../api/axios'
import { Performance as PerfType, Employee } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'

const Performance = () => {
  const { user } = useAuthStore()

  const [reviews, setReviews] = useState<PerfType[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState('')

  // Add Form state
  const [employeeId, setEmployeeId] = useState('')
  const [reviewCycle, setReviewCycle] = useState('2026 Q2')
  const [selfRating, setSelfRating] = useState('4')
  const [managerRating, setManagerRating] = useState('4')
  const [strengths, setStrengths] = useState('')
  const [improvements, setImprovements] = useState('')

  useEffect(() => {
    fetchReviews()
    fetchEmployees()
  }, [user?.id])

  const fetchReviews = async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const isHR = ['ADMIN', 'HR', 'MANAGER'].includes(user.role)
      const res = isHR
        ? await api.get('/performance/all')
        : await api.get(`/performance/employee/${user.id}`)
      setReviews(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load performance reviews.')
    } finally {
      setLoading(false)
    }
  }

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees')
      setEmployees(res.data.data || [])
    } catch (err) {}
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employeeId || !strengths.trim()) {
      toast.error('Please fill all required fields.')
      return
    }
    try {
      const payload = {
        employeeId: parseInt(employeeId),
        reviewCycle,
        selfRating: parseFloat(selfRating),
        managerRating: parseFloat(managerRating),
        strengths,
        improvements,
        finalScore: (parseFloat(selfRating) + parseFloat(managerRating)) / 2
      }
      await api.post('/performance', payload)
      toast.success('Performance review submitted!')
      setShowAddModal(false)
      setEmployeeId('')
      setStrengths('')
      setImprovements('')
      fetchReviews()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review.')
    }
  }

  const handleExport = () => {
    const csv = ['Employee,Cycle,Self Rating,Manager Rating,Final Score,Strengths,Improvements,Review Date']
    reviews.forEach(r => {
      csv.push(`"${r.employeeName}","${r.reviewCycle}","${r.selfRating}","${r.managerRating}","${r.finalScore}","${r.strengths}","${r.improvements || ''}","${r.reviewDate}"`)
    })
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'performance_reviews.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Performance report exported!')
  }

  const isHR = ['ADMIN', 'HR', 'MANAGER'].includes(user?.role || '')

  const filtered = reviews.filter(r =>
    r.employeeName?.toLowerCase().includes(search.toLowerCase()) ||
    r.reviewCycle?.toLowerCase().includes(search.toLowerCase())
  )

  const avgScore = reviews.length
    ? (reviews.reduce((s, r) => s + (r.finalScore || 0), 0) / reviews.length).toFixed(1)
    : '0.0'

  const getRatingColor = (score: number) => {
    if (score >= 4.5) return 'text-emerald-400'
    if (score >= 3.5) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Performance Reviews</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Appraisals, self & manager ratings, strengths and development goals.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          {isHR && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-lg shadow-primary/20"
            >
              <Plus className="w-4 h-4" /> Add Review
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl"><Award className="w-5 h-5 text-primary" /></div>
          <div><p className="text-xs text-muted-foreground">Total Reviews</p><p className="text-2xl font-bold text-white">{reviews.length}</p></div>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-xl"><Star className="w-5 h-5 text-yellow-400" /></div>
          <div><p className="text-xs text-muted-foreground">Avg Score</p><p className="text-2xl font-bold text-white">{avgScore} / 5.0</p></div>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl"><TrendingUp className="w-5 h-5 text-emerald-400" /></div>
          <div><p className="text-xs text-muted-foreground">Top Performers</p><p className="text-2xl font-bold text-white">{reviews.filter(r => r.finalScore >= 4.5).length}</p></div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-[#13131A] border border-white/5 p-4 rounded-2xl">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by employee name or review cycle..."
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white w-full outline-none focus:border-primary/50 transition"
        />
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 text-center py-12 text-xs text-muted-foreground">Loading appraisals...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-xs text-muted-foreground">No performance reviews found.</div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="bg-[#13131A] border border-white/5 p-6 rounded-2xl space-y-4 shadow-xl relative overflow-hidden group hover:border-primary/20 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl" />

              <div className="flex justify-between items-start border-b border-white/5 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold uppercase">
                      {r.employeeName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <h3 className="text-base font-bold text-white">{r.employeeName}</h3>
                  </div>
                  <div className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1 ml-10">
                    <Calendar className="w-3.5 h-3.5" /> Cycle: {r.reviewCycle}
                  </div>
                </div>
                <div className={`flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-xl text-xs font-bold font-mono ${getRatingColor(r.finalScore)}`}>
                  <Star className="w-3.5 h-3.5 fill-current" /> {r.finalScore?.toFixed(1)} / 5.0
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                  <span className="text-[10px] text-muted-foreground font-semibold">Self Rating</span>
                  <div className="font-bold text-white flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    {r.selfRating ? `${r.selfRating} / 5` : 'N/A'}
                  </div>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                  <span className="text-[10px] text-muted-foreground font-semibold">Manager Rating</span>
                  <div className="font-bold text-white flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    {r.managerRating ? `${r.managerRating} / 5` : 'N/A'}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs font-medium">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Key Strengths</span>
                  <p className="text-white mt-1 leading-relaxed">"{r.strengths}"</p>
                </div>
                {r.improvements && (
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Development Areas</span>
                    <p className="text-muted-foreground mt-1 leading-relaxed">"{r.improvements}"</p>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-muted-foreground border-t border-white/5 pt-3 flex items-center gap-1">
                <UserCheck className="w-3 h-3" />
                Reviewed by: <strong className="text-white">{r.reviewedByName}</strong> on {r.reviewDate}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Review Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-5 h-5 text-primary" /> Log Performance Appraisal
            </h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] text-muted-foreground font-semibold">Select Employee</label>
                  <select
                    value={employeeId}
                    onChange={e => setEmployeeId(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white"
                    required
                  >
                    <option value="">-- Select Employee --</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="bg-[#13131A]">
                        {emp.firstName} {emp.lastName} ({emp.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Review Cycle</label>
                  <input value={reviewCycle} onChange={e => setReviewCycle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white" placeholder="2026 Q2" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Self Score (1-5)</label>
                  <input type="number" step="0.5" min="1" max="5" value={selfRating} onChange={e => setSelfRating(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white" required />
                </div>
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Manager Score (1-5)</label>
                  <input type="number" step="0.5" min="1" max="5" value={managerRating} onChange={e => setManagerRating(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white" required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Key Strengths & Accomplishments *</label>
                <textarea value={strengths} onChange={e => setStrengths(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 h-20 text-xs text-white resize-none" placeholder="Describe key achievements..." required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Improvements & Goals</label>
                <textarea value={improvements} onChange={e => setImprovements(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 h-16 text-xs text-white resize-none" placeholder="Areas for improvement..." />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-5 py-2 rounded-lg hover:bg-primary/90 transition">Submit Review</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-white text-xs font-bold px-5 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Performance
