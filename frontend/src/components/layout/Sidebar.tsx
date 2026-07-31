import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarCheck, Calendar, DollarSign,
  BarChart3, Settings, LogOut, Award, Clock,
  BookOpen, HardDrive, Sparkles, Upload, FileText, ClipboardList
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const Sidebar = () => {
  const { user, logout } = useAuthStore()

  const allLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/employees', icon: Users, label: 'Employees', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/attendance', icon: CalendarCheck, label: 'Attendance', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/leaves', icon: Calendar, label: 'Leaves', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/payroll', icon: DollarSign, label: 'Payroll', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/performance', icon: Award, label: 'Performance', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/shift-management', icon: Clock, label: 'Shifts', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/training', icon: BookOpen, label: 'Training', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/assets', icon: HardDrive, label: 'Assets', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/holidays', icon: Calendar, label: 'Holidays', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/id-card', icon: FileText, label: 'ID Cards', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/ai-insights', icon: Sparkles, label: 'AI Insights', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
    { to: '/csv-upload', icon: Upload, label: 'CSV Upload', roles: ['ADMIN', 'HR'] },
    { to: '/audit-logs', icon: ClipboardList, label: 'Audit Logs', roles: ['ADMIN'] },
    { to: '/reports', icon: BarChart3, label: 'Reports', roles: ['ADMIN', 'HR', 'MANAGER'] },
    { to: '/settings', icon: Settings, label: 'Settings', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  ]

  const allowedLinks = allLinks.filter(link =>
    !user?.role || link.roles.includes(user.role)
  )

  const userInitials = user?.fullName
    ? user.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <aside className="w-[260px] bg-[#070D1A] border-r border-indigo-500/[0.08] flex flex-col h-screen fixed top-0 left-0 z-30">
      {/* Logo */}
      <div className="p-5 border-b border-indigo-500/[0.08]">
        <span className="font-bold text-lg text-white flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-lg shadow-indigo-500/30">
            H
          </span>
          HRMS
        </span>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5"
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(99,102,241,0.15) transparent' }}
      >
        {allowedLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium',
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/10 border border-indigo-400/25 text-indigo-200'
                  : 'text-slate-500 hover:bg-indigo-500/[0.07] hover:text-slate-300 border border-transparent',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <link.icon
                  className={[
                    'w-4 h-4 flex-shrink-0 transition-colors duration-200',
                    isActive ? 'text-indigo-400' : 'text-slate-600 group-hover:text-indigo-400',
                  ].join(' ')}
                />
                <span>{link.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-indigo-500/[0.08]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-500/20">
              <span className="text-xs font-bold text-white">{userInitials}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-slate-300 truncate font-medium">{user?.fullName || 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role || 'Role'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
