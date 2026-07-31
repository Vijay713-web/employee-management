import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Plus, Calendar, Users, Award, Download, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import api from '../api/axios'
import { Training as TrainingType } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'

const Training = () => {
  const { user } = useAuthStore()
  const [trainings, setTrainings] = useState<TrainingType[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [trainer, setTrainer] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => { fetchTrainings() }, [])

  const fetchTrainings = async () => {
    setLoading(true)
    try {
      const res = await api.get('/trainings')
      setTrainings(res.data.data || [])
    } catch {
      toast.error('Failed to load training programs.')
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async (trainingId: number) => {
    try {
      await api.put(`/trainings/${trainingId}/enroll/${user?.id}`)
      toast.success('Successfully enrolled in course!')
      fetchTrainings()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Enrollment failed.')
    }
  }

  const handleSubmitTraining = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !trainer.trim()) { toast.error('Required fields are missing.'); return }
    try {
      await api.post('/trainings', { title, description, trainer, startDate, endDate })
      toast.success('Training course created!')
      setShowAddModal(false)
      setTitle(''); setDescription(''); setTrainer(''); setStartDate(''); setEndDate('')
      fetchTrainings()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create training.')
    }
  }

  const handleExport = () => {
    const csv = ['Title,Trainer,Start Date,End Date,Enrolled,Status']
    trainings.forEach(t => csv.push(`"${t.title}","${t.trainer}","${t.startDate}","${t.endDate}","${t.enrolledCount}","${t.completionStatus}"`))
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'training_programs.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Training data exported!')
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')

  const filtered = trainings.filter(t => {
    const matchesSearch = t.title?.toLowerCase().includes(search.toLowerCase()) || t.trainer?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = !statusFilter || t.completionStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusStyle = (status: string) => {
    if (status === 'COMPLETED') return { bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle }
    if (status === 'IN_PROGRESS') return { bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: Clock }
    return { bg: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: AlertCircle }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Training & Enablement</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Professional courses, certifications and employee skill development programs.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2">
            <Download className="w-4 h-4" /> Export
          </button>
          {isHR && (
            <button onClick={() => setShowAddModal(true)} className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Create Course
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-white">{trainings.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Courses</p>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-blue-400">{trainings.filter(t => t.completionStatus === 'IN_PROGRESS').length}</p>
          <p className="text-xs text-muted-foreground mt-1">In Progress</p>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-400">{trainings.filter(t => t.completionStatus === 'COMPLETED').length}</p>
          <p className="text-xs text-muted-foreground mt-1">Completed</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#13131A] border border-white/5 p-4 rounded-2xl flex flex-col sm:flex-row gap-4">
        <div className="flex items-center bg-white/5 border border-white/5 rounded-xl px-4 py-2 flex-1">
          <Search className="w-4 h-4 text-muted-foreground mr-2" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses or trainers..." className="bg-transparent border-none outline-none text-xs w-full text-white" />
        </div>
        <div className="flex gap-2">
          {['', 'IN_PROGRESS', 'PLANNED', 'COMPLETED'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${statusFilter === s ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
              {s === '' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-xs text-muted-foreground">Loading courses...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-xs text-muted-foreground">No courses found.</div>
        ) : (
          filtered.map((t) => {
            const isEnrolled = t.enrolledEmployeeIds?.includes(user?.id || 0)
            const statusStyle = getStatusStyle(t.completionStatus)
            const StatusIcon = statusStyle.icon
            return (
              <div key={t.id} className="bg-[#13131A] border border-white/5 p-6 rounded-2xl space-y-4 shadow-xl flex flex-col justify-between hover:border-primary/20 transition-colors">
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="p-2 bg-primary/10 text-primary border border-primary/20 rounded-xl flex-shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusStyle.bg}`}>
                      <StatusIcon className="w-3 h-3" />
                      {t.completionStatus?.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{t.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{t.description || 'No description provided.'}</p>

                  <div className="border-t border-white/5 pt-3 space-y-1.5 text-[10px] font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{t.startDate} → {t.endDate}</div>
                    <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{t.enrolledCount} enrolled</div>
                    <div className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5" />Trainer: {t.trainer}</div>
                  </div>
                </div>

                <div className="pt-2">
                  {isEnrolled ? (
                    <div className="w-full text-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" /> Enrolled
                    </div>
                  ) : t.completionStatus === 'COMPLETED' ? (
                    <div className="w-full text-center bg-white/5 border border-white/5 text-muted-foreground py-2 rounded-xl text-xs font-bold">
                      Course Completed
                    </div>
                  ) : (
                    <button onClick={() => handleEnroll(t.id)} className="w-full bg-primary hover:bg-primary/95 text-white py-2 rounded-xl text-xs font-bold transition">
                      Enroll in Course
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-5 h-5 text-primary" /> Create Training Program
            </h3>
            <form onSubmit={handleSubmitTraining} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Course Title *</label>
                <input value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. AWS Cloud Architect" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Trainer *</label>
                <input value={trainer} onChange={e => setTrainer(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="Trainer name" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Start Date</label>
                  <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">End Date</label>
                  <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono" required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 h-16 text-xs text-white resize-none" placeholder="Course overview..." />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-5 py-2 rounded-lg hover:bg-primary/90 transition">Create</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-white text-xs font-bold px-5 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Training
