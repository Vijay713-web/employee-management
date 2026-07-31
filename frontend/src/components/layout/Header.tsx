import { useEffect, useState, useRef } from 'react'
import { Bell, Search, LogOut, Sun, Moon, Sparkles, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../../api/axios'

interface NotificationItem {
  id: number
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

const Header = () => {
  const { user, logout } = useAuthStore()
  const { theme, setTheme } = useUIStore()
  
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (user?.id) {
      fetchNotifications()
      connectSSE()
    }
    // Dropdown close listener
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [user?.id])

  const fetchNotifications = async () => {
    try {
      const res = await api.get(`/notifications/all/${user?.id}`)
      setNotifications(res.data.data || [])
    } catch (err) {
      // Ignored
    }
  }

  const connectSSE = () => {
    const sse = new EventSource(`/api/notifications/stream/${user?.id}`)

    sse.addEventListener('notification', (event) => {
      const dto = JSON.parse(event.data) as NotificationItem
      setNotifications(prev => [dto, ...prev])
      toast.success(
        <div className="flex flex-col">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#A855F7]" /> {dto.title}
          </span>
          <span className="text-xs text-muted-foreground">{dto.message}</span>
        </div>
      )
    })

    return () => sse.close()
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch (err) {
      // Ignored
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/employees?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <header className="h-16 bg-[#13131A] border-b border-white/5 flex items-center justify-between px-6 z-20 sticky top-0">
      
      {/* Global Employee Search */}
      <form onSubmit={handleSearchSubmit} className="flex items-center bg-white/5 rounded-xl px-4 py-2 border border-white/5 w-80 md:w-96 transition-all duration-300 focus-within:border-primary">
        <Search className="w-4 h-4 text-muted-foreground mr-2" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Global employee directory search..." 
          className="bg-transparent border-none outline-none text-xs w-full text-white placeholder-muted-foreground/50"
        />
      </form>
      
      <div className="flex items-center space-x-4">
        {/* Theme Toggle */}
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Panel */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-[#13131A] border border-white/10 rounded-2xl p-4 shadow-2xl z-40 space-y-3">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-xs font-extrabold uppercase text-white tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-primary" /> Alerts Feed
                </span>
                {unreadCount > 0 && <span className="text-[10px] font-bold text-primary">{unreadCount} Unread</span>}
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-muted-foreground font-semibold">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                      className={`p-2.5 rounded-xl border transition cursor-pointer text-xs space-y-1 ${
                        n.isRead 
                          ? 'bg-transparent border-transparent hover:bg-white/5 text-muted-foreground' 
                          : 'bg-primary/5 border-primary/20 hover:bg-primary/10 text-white font-medium'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold truncate">{n.title}</span>
                        {!n.isRead && <span className="w-2 h-2 bg-[#00CEC9] rounded-full mt-1 flex-shrink-0"></span>}
                      </div>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User initials block */}
        <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs uppercase border border-primary/30">
          {user?.fullName?.charAt(0) || 'U'}
        </div>
      </div>
    </header>
  )
}

export default Header
