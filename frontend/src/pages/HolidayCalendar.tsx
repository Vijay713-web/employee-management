import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar as CalendarIcon, Plus, Download, Globe, Star } from 'lucide-react'
import api from '../api/axios'
import { Holiday } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'

const HolidayCalendar = () => {
  const { user } = useAuthStore()

  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [filter, setFilter] = useState('')

  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [type, setType] = useState('NATIONAL')
  const [description, setDescription] = useState('')

  useEffect(() => { fetchHolidays() }, [])

  const fetchHolidays = async () => {
    setLoading(true)
    try {
      const res = await api.get('/holidays')
      setHolidays(res.data.data || [])
    } catch {
      toast.error('Failed to load holiday schedules.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitHoliday = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !date) { toast.error('Required fields are missing.'); return }
    try {
      await api.post('/holidays', { name, date, type, description })
      toast.success('Holiday added successfully!')
      setShowAddModal(false)
      setName(''); setDate(''); setDescription('')
      fetchHolidays()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create holiday.')
    }
  }

  const handleExport = () => {
    const csv = ['Holiday,Date,Type,Description']
    holidays.forEach(h => csv.push(`"${h.name}","${h.date}","${h.type}","${h.description || ''}"`))
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'holidays_2026.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Holiday calendar exported!')
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')
  const filtered = holidays.filter(h =>
    !filter || h.type === filter
  )

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const getTypeStyle = (type: string) => {
    if (type === 'NATIONAL') return 'bg-primary/10 text-primary border-primary/20'
    if (type === 'OPTIONAL') return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
    return 'bg-white/10 text-white/60 border-white/10'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Holiday Calendar 2026</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">National, optional holidays and company paid leave days for 2026.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          {isHR && (
            <button onClick={() => setShowAddModal(true)} className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Add Holiday
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-white">{holidays.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Holidays</p>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-primary">{holidays.filter(h => h.type === 'NATIONAL').length}</p>
          <p className="text-xs text-muted-foreground mt-1">National Holidays</p>
        </div>
        <div className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-yellow-400">{holidays.filter(h => h.type === 'OPTIONAL').length}</p>
          <p className="text-xs text-muted-foreground mt-1">Optional Holidays</p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-[#13131A] border border-white/5 p-4 rounded-2xl flex gap-3">
        {['', 'NATIONAL', 'OPTIONAL'].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${filter === t ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
            {t === '' ? 'All' : t}
          </button>
        ))}
      </div>

      {/* Holiday Table */}
      <div className="bg-[#13131A] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-muted-foreground font-semibold text-xs bg-white/[0.01]">
                <th className="p-4 pl-6">Holiday</th>
                <th className="p-4">Date</th>
                <th className="p-4">Month</th>
                <th className="p-4">Type</th>
                <th className="p-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium text-white text-xs">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 text-xs text-muted-foreground">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-xs text-muted-foreground">No holidays found.</td></tr>
              ) : (
                filtered.map((h) => {
                  const d = new Date(h.date)
                  return (
                    <tr key={h.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Globe className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <span className="font-bold text-white">{h.name}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-muted-foreground">{h.date}</td>
                      <td className="p-4 text-muted-foreground">{months[d.getMonth()]}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getTypeStyle(h.type)}`}>
                          {h.type}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{h.description || '—'}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <CalendarIcon className="w-5 h-5 text-primary" /> Add Company Holiday
            </h3>
            <form onSubmit={handleSubmitHoliday} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Holiday Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. Diwali" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Date *</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Type</label>
                  <select value={type} onChange={e => setType(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white">
                    <option value="NATIONAL" className="bg-[#13131A]">NATIONAL</option>
                    <option value="OPTIONAL" className="bg-[#13131A]">OPTIONAL</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Description</label>
                <input value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="Optional description" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-5 py-2 rounded-lg hover:bg-primary/90 transition">Add Holiday</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-white text-xs font-bold px-5 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default HolidayCalendar
