import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Plus, MapPin, Calendar, HelpCircle } from 'lucide-react'
import api from '../api/axios'
import { Shift } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'

const ShiftManagement = () => {
  const { user } = useAuthStore()

  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)

  // Add Form state
  const [name, setName] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('17:30')
  const [description, setDescription] = useState('')

  useEffect(() => {
    fetchShifts()
  }, [])

  const fetchShifts = async () => {
    setLoading(true)
    try {
      const res = await api.get('/shifts')
      setShifts(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load shift rosters.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitShift = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Shift name is required.')
      return
    }

    try {
      const payload = {
        name,
        startTime: startTime + ':00',
        endTime: endTime + ':00',
        description
      }
      await api.post('/shifts', payload)
      toast.success('Shift roster created successfully!')
      setShowAddModal(false)
      setName('')
      setDescription('')
      fetchShifts()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create shift.')
    }
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')

  return (
    <div className="space-y-6">
      
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Shift Rosters
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Verify employee shift timings, rosters, and assignments.</p>
        </div>

        {isHR && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Create Shift
          </button>
        )}
      </div>

      {/* Main Shifts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-xs text-muted-foreground">Loading shifts rosters...</div>
        ) : shifts.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-xs text-muted-foreground">No shift rosters found.</div>
        ) : (
          shifts.map((s) => (
            <div key={s.id} className="bg-[#13131A] border border-white/5 p-6 rounded-2xl space-y-4 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl"></div>
              
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">{s.name}</h3>
                  <p className="text-xs text-muted-foreground">{s.description || 'General operational shift'}</p>
                </div>
                <div className="p-3 bg-primary/10 text-primary border border-primary/20 rounded-xl">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="w-full bg-white/5 border border-white/5 rounded-xl p-4 text-xs font-semibold flex justify-around font-mono text-white">
                <div>
                  <span className="text-[10px] text-muted-foreground block mb-1">Start Time</span>
                  <span>{s.startTime.slice(0, 5)}</span>
                </div>
                <div className="border-l border-white/10"></div>
                <div>
                  <span className="text-[10px] text-muted-foreground block mb-1">End Time</span>
                  <span>{s.endTime.slice(0, 5)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Shift Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-5 h-5 text-primary" /> Create Shift Roster
            </h3>
            <form onSubmit={handleSubmitShift} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Shift Name</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="GENERAL, NIGHT" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Start Time</label>
                  <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">End Time</label>
                  <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Description</label>
                <input value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="Standard daytime shift" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition">
                  Create Shift
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-white text-xs font-bold px-4 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  )
}

export default ShiftManagement
