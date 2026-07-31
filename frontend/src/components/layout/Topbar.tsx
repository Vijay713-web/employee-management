import { useAuthStore } from '../../store/authStore'
import { Search, Bell } from 'lucide-react'

interface TopbarProps {
  pageTitle: string
}

const Topbar = ({ pageTitle }: TopbarProps) => {
  const { user } = useAuthStore()

  const userInitials = user?.fullName
    ? user.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <header className="h-[68px] sticky top-0 z-20 bg-[#070D1A]/80 backdrop-blur-xl border-b border-indigo-500/[0.08] flex items-center justify-between px-8">
      {/* Page Title */}
      <h1 className="font-bold text-lg text-white tracking-tight">{pageTitle}</h1>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-slate-800/50 border border-indigo-500/[0.1] rounded-full pl-9 pr-4 py-2 text-sm text-slate-300 placeholder:text-slate-600 outline-none focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10 transition-all duration-300 w-[200px]"
          />
        </div>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg hover:bg-indigo-500/[0.08] transition-colors duration-200">
          <Bell className="w-5 h-5 text-slate-500 hover:text-indigo-400 transition-colors duration-200" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-400 rounded-full shadow-sm shadow-indigo-400/50" />
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20 cursor-pointer hover:scale-105 transition-transform duration-200">
          <span className="text-xs font-bold text-white">{userInitials}</span>
        </div>
      </div>
    </header>
  )
}

export default Topbar
