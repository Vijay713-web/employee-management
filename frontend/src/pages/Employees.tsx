import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ArrowUpRight, ArrowLeft, ArrowRight, MoreHorizontal } from 'lucide-react'
import api from '../api/axios'
import { Employee } from '../types'
import { toast } from 'sonner'
import { useAuthStore } from '../store/authStore'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

const Employees = () => {
  const [searchParams] = useSearchParams()
  const { user } = useAuthStore()

  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [deptFilter, setDeptFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    fetchEmployees()
  }, [deptFilter, statusFilter])

  const fetchEmployees = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (deptFilter) params.dept = deptFilter
      if (statusFilter) params.status = statusFilter

      const res = await api.get('/employees', { params })
      setEmployees(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load employee list.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!search.trim()) {
        fetchEmployees()
        return
      }
      const res = await api.get('/employees/search', { params: { query: search } })
      setEmployees(res.data.data || [])
    } catch (err) {
      toast.error('Search query failed.')
    } finally {
      setLoading(false)
    }
  }

  // Pagination
  const indexOfLastEmp = currentPage * pageSize
  const indexOfFirstEmp = indexOfLastEmp - pageSize
  const currentEmployees = employees.slice(indexOfFirstEmp, indexOfLastEmp)
  const totalPages = Math.ceil(employees.length / pageSize)

  /* ─── Skeleton ─── */
  const TableSkeleton = () => (
    <>
      {[...Array(6)].map((_, i) => (
        <tr key={i}>
          <td className="p-4"><div className="flex items-center gap-3"><div className="skeleton-luxury w-8 h-8 rounded-full" /><div className="space-y-1.5"><div className="skeleton-luxury h-3.5 w-28 rounded" /><div className="skeleton-luxury h-2.5 w-16 rounded" /></div></div></td>
          <td className="p-4"><div className="skeleton-luxury h-3 w-16 rounded" /></td>
          <td className="p-4"><div className="skeleton-luxury h-3 w-24 rounded" /></td>
          <td className="p-4"><div className="skeleton-luxury h-3 w-20 rounded" /></td>
          <td className="p-4"><div className="skeleton-luxury h-5 w-14 rounded-full" /></td>
          <td className="p-4"><div className="skeleton-luxury h-3 w-8 rounded ml-auto" /></td>
        </tr>
      ))}
    </>
  )

  return (
    <div className="space-y-8">
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
            Workforce Directory
          </h1>
          <p className="text-white/30 text-sm">
            {employees.length} employees across all departments
          </p>
        </div>

        {['ADMIN', 'HR'].includes(user?.role || '') && (
          <Link
            to="/csv-upload"
            className="btn-luxury-secondary text-sm px-5 py-2.5"
          >
            Bulk Import
          </Link>
        )}
      </motion.div>

      {/* ─── Filters ─── */}
      <div className="luxury-card p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center bg-white/[0.03] border border-white/[0.04] rounded-full px-4 py-2.5 w-full md:w-80 transition-all duration-300 focus-within:border-white/10"
        >
          <Search className="w-4 h-4 text-white/20 mr-2.5 flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or designation..."
            className="bg-transparent border-none outline-none text-sm w-full text-white/80 placeholder:text-white/20"
          />
        </form>

        <div className="flex flex-wrap gap-3 w-full md:w-auto justify-end">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="input-luxury rounded-xl py-2 px-3 text-sm min-w-[140px]"
          >
            <option value="">All Departments</option>
            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
            <option value="Sales">Sales</option>
            <option value="Marketing">Marketing</option>
            <option value="Operations">Operations</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-luxury rounded-xl py-2 px-3 text-sm min-w-[130px]"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="RESIGNED">Resigned</option>
            <option value="TERMINATED">Terminated</option>
          </select>
        </div>
      </div>

      {/* ─── Table ─── */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="luxury-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="table-luxury w-full text-left">
            <thead>
              <tr>
                <th className="pl-6">Employee</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th className="text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton />
              ) : currentEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-sm text-white/20">
                    No employees matching current filters
                  </td>
                </tr>
              ) : (
                currentEmployees.map((emp) => {
                  const initials = `${emp.firstName?.charAt(0) || ''}${emp.lastName?.charAt(0) || ''}`
                  return (
                    <tr key={emp.id} className="group">
                      <td className="pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.06] flex items-center justify-center text-white/60 text-xs font-medium uppercase flex-shrink-0">
                            {initials}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-white/90 text-sm font-medium truncate">
                              {emp.firstName} {emp.lastName}
                            </span>
                            <span className="text-[10px] text-white/30 font-mono">
                              {emp.employeeCode || 'EMP-00000'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="text-white/50 text-sm">{emp.department}</td>
                      <td className="text-white/50 text-sm">{emp.designation}</td>
                      <td className="text-white/40 text-sm font-mono">{emp.joiningDate || 'N/A'}</td>
                      <td>
                        <span className={`badge-luxury ${emp.status === 'ACTIVE' ? 'badge-luxury-active' : ''}`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="text-right pr-6">
                        <Link
                          to={`/employees/${emp.id}`}
                          className="inline-flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors duration-300"
                        >
                          View <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ─── Pagination ─── */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/[0.04] flex items-center justify-between">
            <span className="text-xs text-white/30 font-mono">
              {indexOfFirstEmp + 1}–{Math.min(indexOfLastEmp, employees.length)} of {employees.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-2 rounded-lg border border-white/[0.06] text-white/30 hover:text-white/60 hover:bg-white/[0.02] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs text-white/40 font-mono px-2">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-2 rounded-lg border border-white/[0.06] text-white/30 hover:text-white/60 hover:bg-white/[0.02] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default Employees
