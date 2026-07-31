import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { FileText, Download, Sparkles, Printer, User } from 'lucide-react'
import api from '../api/axios'
import { Employee } from '../types'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'
import { useReactToPrint } from 'react-to-print'

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const IDCardGeneration = () => {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const componentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees')
      const list = res.data.data || []
      setEmployees(list)
      if (list.length > 0) {
        setSelectedId(list[0].id.toString())
        setSelectedEmp(list[0])
      }
    } catch (err) {
      toast.error('Failed to load employees for ID cards.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value
    setSelectedId(id)
    const emp = employees.find(emp => emp.id.toString() === id)
    setSelectedEmp(emp || null)
  }

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `ID_Card_${selectedEmp?.employeeCode || 'Employee'}`,
    onAfterPrint: () => toast.success('Print job completed successfully.'),
  })

  return (
    <div className="space-y-8 pb-16">
      
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5"
      >
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white flex items-center gap-2">
          Identity Provisioning
        </h1>
        <p className="text-white/30 text-sm">
          Render and export physical access credentials and ID badges.
        </p>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start"
      >
        
        {/* ─── Controls Area ─── */}
        <motion.div variants={fadeUp}>
          <LuxuryCard className="p-8 space-y-8" hover={false}>
            <div className="flex items-center gap-3 border-b border-white/[0.04] pb-6">
              <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl flex-shrink-0">
                <User className="w-5 h-5 text-white/50" />
              </div>
              <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                Select Profile
              </h3>
            </div>
            
            {loading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-white/[0.04] rounded w-1/4" />
                <div className="h-12 bg-white/[0.02] rounded-xl w-full" />
                <div className="h-12 bg-white/[0.04] rounded-xl w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-luxury-label block">Target Employee Record</label>
                  <div className="relative">
                    <select 
                      value={selectedId}
                      onChange={handleSelectChange}
                      className="input-luxury w-full appearance-none pr-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LCAyNTUsIDI1NSwgMC40KSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwb2x5bGluZSBwb2ludHM9IjYgOSAxMiAxNSAxOCA5Ii8+PC9zdmc+')] bg-no-repeat bg-[length:16px] bg-[right_16px_center]"
                    >
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id} className="bg-[#0a0a0a] text-white">
                          {emp.firstName} {emp.lastName} — {emp.employeeCode}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <LuxuryButton 
                    onClick={handlePrint}
                    className="w-full"
                    disabled={!selectedEmp}
                  >
                    <Printer className="w-4 h-4 mr-2" /> Print Access Badge
                  </LuxuryButton>
                </div>
              </div>
            )}
          </LuxuryCard>
        </motion.div>

        {/* ─── Preview Area ─── */}
        <motion.div variants={fadeUp} className="flex justify-center">
          {selectedEmp ? (
            <div className="relative group">
              {/* Outer decorative glow */}
              <div className="absolute -inset-1 bg-white/[0.02] blur-xl rounded-[2rem] group-hover:bg-white/[0.04] transition-colors duration-500" />
              
              {/* Actual Printable Card Container */}
              <div ref={componentRef} className="print:p-0 print:m-0 print:w-fit print:mx-auto">
                {/* Print styling wrapper to ensure styles persist during print */}
                <style type="text/css" media="print">
                  {`
                    @page { size: auto; margin: 0mm; }
                    body { background: white !important; -webkit-print-color-adjust: exact; }
                  `}
                </style>
                <div 
                  className="w-[320px] h-[500px] bg-white rounded-3xl p-8 relative overflow-hidden flex flex-col items-center shadow-2xl mx-auto"
                >
                  {/* Subtle top gradient decoration */}
                  <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/5 to-transparent pointer-events-none" />
                  
                  {/* Company Header */}
                  <div className="flex flex-col items-center mb-8 relative z-10 w-full pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 bg-black rounded-lg flex items-center justify-center">
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="font-display font-bold text-black tracking-widest text-sm uppercase">TechNova</span>
                    </div>
                    <div className="h-[1px] w-12 bg-black/10 mt-3" />
                  </div>

                  {/* Profile Avatar */}
                  <div className="w-28 h-28 rounded-full bg-white border border-black/10 shadow-xl flex items-center justify-center font-display text-4xl uppercase text-black mb-6 relative z-10 z-10 p-1">
                    <div className="w-full h-full rounded-full bg-black/5 flex items-center justify-center">
                      {selectedEmp.firstName.charAt(0)}{selectedEmp.lastName.charAt(0)}
                    </div>
                  </div>

                  {/* Bio Details */}
                  <div className="text-center space-y-1.5 mb-8 w-full relative z-10">
                    <h4 className="font-display text-xl font-medium text-black tracking-tight leading-none">
                      {selectedEmp.firstName} {selectedEmp.lastName}
                    </h4>
                    <p className="text-sm text-black/60 font-medium">{selectedEmp.designation}</p>
                    <p className="text-[10px] text-black/40 font-mono tracking-widest uppercase mt-2">{selectedEmp.department}</p>
                  </div>

                  <div className="mt-auto w-full pt-6 border-t border-black/5 flex flex-col items-center space-y-4 relative z-10">
                    {/* Mock QR Code */}
                    <svg className="w-16 h-16 text-black" viewBox="0 0 100 100">
                      <path d="M10 10 h25 v25 h-25 z M15 15 h15 v15 h-15 z M65 10 h25 v25 h-25 z M70 15 h15 v15 h-15 z M10 65 h25 v25 h-25 z M15 70 h15 v15 h-15 z M65 65 h10 v10 h-10 z M80 65 h10 v10 h-10 z M75 75 h15 v15 h-15 z M65 80 h10 v10 h-10 z M45 10 h10 v80 h-10 z M10 45 h80 v10 h-80 z" fill="currentColor"/>
                    </svg>
                    <span className="text-[11px] font-medium text-black/60 font-mono tracking-[0.2em]">{selectedEmp.employeeCode || 'EMP-00000'}</span>
                  </div>

                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] w-72 border border-dashed border-white/5 rounded-3xl mx-auto">
              <User className="w-8 h-8 text-white/10 mb-3" strokeWidth={1.5} />
              <p className="text-white/30 text-sm">Select employee to preview</p>
            </div>
          )}
        </motion.div>

      </motion.div>
    </div>
  )
}

export default IDCardGeneration
