import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ClipboardList, Search, Download, Shield, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import api from '../api/axios'
import { ActivityLog as LogType } from '../types'
import { toast } from 'sonner'

const ActivityLog = () => {
  const [logs, setLogs] = useState<LogType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')

  useEffect(() => { fetchLogs() }, [])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const res = await api.get('/audit-logs')
      setLogs(res.data.data || [])
    } catch {
      toast.error('Failed to load audit activity logs.')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csv = ['Email,Action,Details,Timestamp']
    logs.forEach(l => csv.push(`"${l.userEmail}","${l.action}","${l.oldValue || l.newValue || ''}","${l.timestamp}"`))
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'audit_logs.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Audit logs exported!')
  }

  const actionTypes = [...new Set(logs.map(l => l.action))]

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.userEmail?.toLowerCase().includes(search.toLowerCase()) || log.action?.toLowerCase().includes(search.toLowerCase()) || log.oldValue?.toLowerCase().includes(search.toLowerCase()) || log.newValue?.toLowerCase().includes(search.toLowerCase())
    const matchesAction = !actionFilter || log.action === actionFilter
    return matchesSearch && matchesAction
  })

  const getActionStyle = (action: string) => {
    const a = action?.toLowerCase()
    if (a?.includes('login') || a?.includes('auth')) return { cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: Shield }
    if (a?.includes('delete') || a?.includes('remove')) return { cls: 'bg-red-500/10 text-red-400 border-red-500/20', icon: AlertTriangle }
    if (a?.includes('create') || a?.includes('add') || a?.includes('register')) return { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle }
    return { cls: 'bg-white/5 text-muted-foreground border-white/10', icon: Info }
  }

  const formatTimestamp = (ts: string) => {
    if (!ts) return '—'
    const d = new Date(ts)
    return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Audit Logs</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Real-time audit trail of all system actions, logins and data changes.</p>
        </div>
        <button onClick={handleExport} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: logs.length, icon: ClipboardList, color: 'text-white' },
          { label: 'Logins / Auth', value: logs.filter(l => l.action?.toLowerCase().includes('login') || l.action?.toLowerCase().includes('auth')).length, icon: Shield, color: 'text-blue-400' },
          { label: 'Creates', value: logs.filter(l => l.action?.toLowerCase().includes('create') || l.action?.toLowerCase().includes('add')).length, icon: CheckCircle, color: 'text-emerald-400' },
          { label: 'Deletions', value: logs.filter(l => l.action?.toLowerCase().includes('delete')).length, icon: AlertTriangle, color: 'text-red-400' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-[#13131A] border border-white/5 rounded-2xl p-4 text-center">
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-[#13131A] border border-white/5 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center">
        <div className="flex items-center bg-white/5 rounded-xl px-4 py-2 border border-white/5 flex-1 transition-all focus-within:border-primary">
          <Search className="w-4 h-4 text-muted-foreground mr-2" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search email, action, or details..."
            className="bg-transparent border-none outline-none text-xs w-full text-white" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setActionFilter('')} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${!actionFilter ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>All</button>
          {actionTypes.slice(0, 5).map(a => (
            <button key={a} onClick={() => setActionFilter(a)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${actionFilter === a ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-[#13131A] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-muted-foreground font-semibold text-xs bg-white/[0.01]">
                <th className="p-4 pl-6">#</th>
                <th className="p-4">User</th>
                <th className="p-4">Action</th>
                <th className="p-4">Details</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-white font-medium">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">Loading audit logs...</td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">No logs found.</td></tr>
              ) : (
                filteredLogs.map((log, idx) => {
                  const style = getActionStyle(log.action)
                  const Icon = style.icon
                  return (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.01 }}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="p-4 pl-6 font-mono text-muted-foreground">{idx + 1}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[9px] font-bold uppercase">
                            {log.userEmail?.charAt(0) || '?'}
                          </div>
                          <div>
                            <div className="text-white">{log.userEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${style.cls}`}>
                          <Icon className="w-3 h-3" />
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground max-w-xs truncate">{log.oldValue || log.newValue || '—'}</td>
                      <td className="p-4 font-mono text-muted-foreground whitespace-nowrap">{formatTimestamp(log.timestamp)}</td>
                    </motion.tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/5 p-4 flex justify-between items-center text-xs text-muted-foreground">
          <span>Showing <span className="text-white font-bold">{filteredLogs.length}</span> of <span className="text-white font-bold">{logs.length}</span> events</span>
          <span>Real-time audit trail</span>
        </div>
      </div>
    </div>
  )
}

export default ActivityLog
