import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HardDrive, Plus, CheckCircle, RefreshCw, XCircle, ArrowUpRight } from 'lucide-react'
import api from '../api/axios'
import { Asset } from '../types'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner'

const AssetManagement = () => {
  const { user } = useAuthStore()

  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)

  // Forms
  const [assetCode, setAssetCode] = useState('')
  const [assetType, setAssetType] = useState('LAPTOP')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null)
  const [assigneeId, setAssigneeId] = useState('')

  useEffect(() => {
    fetchAssets()
  }, [])

  const fetchAssets = async () => {
    setLoading(true)
    try {
      const res = await api.get('/assets')
      setAssets(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load asset details.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAsset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assetCode.trim() || !make.trim() || !model.trim()) {
      toast.error('Required fields are missing.')
      return
    }

    try {
      const payload = {
        assetCode,
        assetType,
        make,
        model,
        serialNumber,
        status: 'AVAILABLE'
      }
      await api.post('/assets', payload)
      toast.success('Asset record created successfully!')
      setShowAddModal(false)
      setAssetCode('')
      setMake('')
      setModel('')
      setSerialNumber('')
      fetchAssets()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create asset.')
    }
  }

  const handleOpenAssign = (assetId: number) => {
    setSelectedAssetId(assetId)
    setShowAssignModal(true)
  }

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAssetId || !assigneeId) return
    try {
      await api.put(`/assets/${selectedAssetId}/assign/${assigneeId}`)
      toast.success('Asset assigned successfully!')
      setShowAssignModal(false)
      setAssigneeId('')
      fetchAssets()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Assignment failed.')
    }
  }

  const handleReturnAsset = async (id: number) => {
    if (!window.confirm('Mark this asset as returned to inventory?')) return
    try {
      await api.put(`/assets/${id}/return`, null, { params: { condition: 'GOOD' } })
      toast.success('Asset returned successfully!')
      fetchAssets()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Return failed.')
    }
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')

  return (
    <div className="space-y-6">
      
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Asset Inventory
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Track hardware allocation status, device codes, and return details.</p>
        </div>

        {isHR && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Add Asset
          </button>
        )}
      </div>

      {/* Main Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-xs text-muted-foreground">Loading asset logs...</div>
        ) : assets.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-xs text-muted-foreground">No asset records logged.</div>
        ) : (
          assets.map((a) => (
            <div key={a.id} className="bg-[#13131A] border border-white/5 p-6 rounded-2xl space-y-4 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white leading-snug">{a.make} {a.model}</h3>
                    <div className="text-[10px] font-bold text-primary uppercase tracking-wider font-mono">Code: {a.assetCode}</div>
                  </div>
                  <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 rounded-xl">
                    <HardDrive className="w-5 h-5" />
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 space-y-2 text-[10px] font-semibold text-muted-foreground">
                  <div>Type: <strong className="text-white">{a.assetType}</strong></div>
                  <div>Serial: <strong className="text-white font-mono">{a.serialNumber || 'N/A'}</strong></div>
                  {a.assignedToName ? (
                    <div className="p-2 bg-primary/5 border border-primary/10 rounded-lg text-xs font-semibold text-white mt-1">
                      Assigned to: {a.assignedToName} (on {a.assignedDate})
                    </div>
                  ) : (
                    <div className="text-[#00CEC9]">Available in inventory</div>
                  )}
                </div>
              </div>

              {isHR && (
                <div className="pt-4 border-t border-white/5 flex gap-2">
                  {a.status === 'AVAILABLE' ? (
                    <button 
                      onClick={() => handleOpenAssign(a.id)}
                      className="w-full bg-primary hover:bg-primary/95 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      Assign Hardware <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleReturnAsset(a.id)}
                      className="w-full bg-white/5 hover:bg-white/10 text-white py-2 rounded-xl text-xs font-bold transition border border-white/5 flex items-center justify-center gap-1.5"
                    >
                      Mark Returned
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-5 h-5 text-primary" /> Create Asset Record
            </h3>
            <form onSubmit={handleSubmitAsset} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Asset Code</label>
                <input value={assetCode} onChange={e => setAssetCode(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono" placeholder="AST-1002" required />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Hardware Type</label>
                <select value={assetType} onChange={e => setAssetType(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white">
                  <option value="LAPTOP" className="bg-[#13131A]">Laptop</option>
                  <option value="MONITOR" className="bg-[#13131A]">Monitor</option>
                  <option value="MOUSE" className="bg-[#13131A]">Mouse</option>
                  <option value="PHONE" className="bg-[#13131A]">Phone</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Make/Brand</label>
                  <input value={make} onChange={e => setMake(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="Apple, Dell" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-semibold">Model</label>
                  <input value={model} onChange={e => setModel(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="MacBook Pro" required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Serial Number</label>
                <input value={serialNumber} onChange={e => setSerialNumber(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono" placeholder="S/N: C02...." />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition">
                  Create Record
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-white text-xs font-bold px-4 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-[#0A0A0F]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-[#13131A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white uppercase tracking-wider">Assign Device</h3>
            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-muted-foreground font-semibold">Employee Database ID</label>
                <input type="number" value={assigneeId} onChange={e => setAssigneeId(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. 1" required />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition">
                  Assign
                </button>
                <button type="button" onClick={() => setShowAssignModal(false)} className="bg-white/5 text-white text-xs font-bold px-4 py-2 rounded-lg border border-white/5 hover:bg-white/10 transition">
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

export default AssetManagement
