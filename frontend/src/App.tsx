import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/layout/Layout'

// Authentication
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

// Core Modules
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import EmployeeDetail from './pages/EmployeeDetail'
import Attendance from './pages/Attendance'
import Leaves from './pages/Leaves'
import Payroll from './pages/Payroll'
import Performance from './pages/Performance'
import ShiftManagement from './pages/ShiftManagement'
import Training from './pages/Training'
import AssetManagement from './pages/AssetManagement'
import HolidayCalendar from './pages/HolidayCalendar'
import IDCardGeneration from './pages/IDCardGeneration'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

// Advanced HR Modules
import CSVUpload from './pages/CSVUpload'
import ActivityLog from './pages/ActivityLog'
import AIInsights from './pages/AIInsights'
import AIResumeScreening from './pages/AIResumeScreening'
import AIChatbot from './pages/AIChatbot'

function App() {
  return (
    <Routes>
      {/* Guest/Anonymous Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Protected Enterprise Workspace Routes */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/employees/:id" element={<EmployeeDetail />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/leaves" element={<Leaves />} />
        <Route path="/payroll" element={<Payroll />} />
        <Route path="/performance" element={<Performance />} />
        <Route path="/shift-management" element={<ShiftManagement />} />
        <Route path="/training" element={<Training />} />
        <Route path="/assets" element={<AssetManagement />} />
        <Route path="/holidays" element={<HolidayCalendar />} />
        <Route path="/id-card" element={<IDCardGeneration />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />

        {/* Advanced HR/Admin Roles */}
        <Route path="/csv-upload" element={<CSVUpload />} />
        <Route path="/audit-logs" element={<ActivityLog />} />
        <Route path="/ai-insights" element={<AIInsights />} />
        <Route path="/ai-resume" element={<AIResumeScreening />} />
        <Route path="/ai-chatbot" element={<AIChatbot />} />
      </Route>
    </Routes>
  )
}

export default App
