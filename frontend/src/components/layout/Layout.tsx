import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/attendance': 'Attendance',
  '/leaves': 'Leaves',
  '/payroll': 'Payroll',
  '/performance': 'Performance',
  '/shift-management': 'Shifts',
  '/training': 'Training',
  '/assets': 'Assets',
  '/holidays': 'Holidays',
  '/id-card': 'ID Cards',
  '/ai-insights': 'AI Insights',
  '/csv-upload': 'CSV Upload',
  '/audit-logs': 'Audit Logs',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

const Layout = () => {
  const location = useLocation()

  // Derive page title from current route
  const basePath = '/' + location.pathname.split('/').filter(Boolean).slice(0, 1).join('/')
  const pageTitle = routeTitles[basePath] || 'Dashboard'

  return (
    <div className="flex min-h-screen bg-[#0B1120] text-slate-200">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="ml-[260px] flex-1 flex flex-col min-h-screen">
        {/* Sticky Topbar */}
        <Topbar pageTitle={pageTitle} />

        {/* Page Content */}
        <main
          className="flex-1 p-8 overflow-y-auto"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(99,102,241,0.15) transparent',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
