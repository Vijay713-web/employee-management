import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, AlertCircle, FileSpreadsheet, CheckCircle2, ChevronRight, X } from 'lucide-react'
import api from '../api/axios'
import { toast } from 'sonner'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'
import PillBadge from '../components/ui/PillBadge'

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const CSVUpload = () => {
  const [file, setFile] = useState<File | null>(null)
  const [parsedData, setParsedData] = useState<any[]>([])
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      processFile(droppedFile)
    } else {
      toast.error('Please upload a valid CSV file.')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      processFile(selectedFile)
    }
  }

  const processFile = (selectedFile: File) => {
    setFile(selectedFile)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      parseCSV(text)
    }
    reader.readAsText(selectedFile)
  }

  const parseCSV = (text: string) => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    if (lines.length < 2) {
      toast.error('CSV file must contain a header and at least one employee row.')
      return
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const rows = []
    const errors = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      if (values.length < headers.length) {
        errors.push(`Row ${i + 1}: Columns count mismatch.`)
        continue
      }

      const rowObj: any = {}
      headers.forEach((h, index) => {
        rowObj[h] = values[index]
      })

      // Validation
      if (!rowObj.firstname || !rowObj.lastname) {
        errors.push(`Row ${i + 1}: Missing employee names.`)
      }
      if (!rowObj.email || !rowObj.email.includes('@')) {
        errors.push(`Row ${i + 1}: Invalid or missing email address.`)
      }
      if (rowObj.basicsalary && isNaN(Number(rowObj.basicsalary))) {
        errors.push(`Row ${i + 1}: Salary must be a valid number.`)
      }

      rows.push({
        firstName: rowObj.firstname,
        lastName: rowObj.lastname,
        email: rowObj.email,
        phone: rowObj.phone || '',
        department: rowObj.department || 'IT',
        designation: rowObj.designation || 'Engineer',
        basicSalary: Number(rowObj.basicsalary || 45000),
        hra: Number(rowObj.hra || 18000),
        da: Number(rowObj.da || 5000),
        medicalAllowance: Number(rowObj.medicalallowance || 2000),
        specialAllowance: Number(rowObj.specialallowance || 5000),
        status: 'ACTIVE'
      })
    }

    setParsedData(rows)
    setValidationErrors(errors)
  }

  const handleUploadSubmit = async () => {
    if (parsedData.length === 0) return
    if (validationErrors.length > 0) {
      toast.error('Please fix validation errors before uploading.')
      return
    }

    setUploading(true)
    try {
      await api.post('/employees/bulk', parsedData)
      toast.success(`Successfully uploaded ${parsedData.length} employees in bulk!`)
      setFile(null)
      setParsedData([])
      setValidationErrors([])
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Bulk upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-8 pb-16">
      
      {/* ─── Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1.5"
      >
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
          Data Import
        </h1>
        <p className="text-white/30 text-sm">
          Import employee records in bulk via CSV.
        </p>
      </motion.div>

      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start"
      >
        
        {/* ─── Upload Area ─── */}
        <motion.div variants={fadeUp} className="xl:col-span-1">
          <LuxuryCard className="p-6 space-y-6" hover={false}>
            <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
              Upload CSV
            </h3>

            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-500 space-y-4 ${
                dragActive 
                  ? 'border-white/40 bg-white/[0.04]' 
                  : 'border-white/10 hover:border-white/30 bg-transparent'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                accept=".csv"
                className="hidden" 
              />
              <div className={`p-4 rounded-full transition-colors duration-500 ${dragActive ? 'bg-white/10' : 'bg-white/[0.02]'}`}>
                <Upload className={`w-8 h-8 transition-colors duration-500 ${dragActive ? 'text-white' : 'text-white/40'}`} strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-white/90">
                  {dragActive ? 'Drop file here' : 'Drag & drop CSV file'}
                </p>
                <p className="text-xs text-white/30">or click to browse filesystem</p>
              </div>
            </div>

            <AnimatePresence>
              {file && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl overflow-hidden"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileSpreadsheet className="w-4 h-4 text-white/40 flex-shrink-0" />
                    <span className="text-sm text-white/80 truncate font-mono">{file.name}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 pl-2">
                    <span className="text-xs text-white/30 font-mono">{(file.size / 1024).toFixed(1)} KB</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                        setParsedData([])
                        setValidationErrors([])
                      }}
                      className="p-1 text-white/40 hover:text-white/80 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {parsedData.length > 0 && validationErrors.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="pt-2"
                >
                  <LuxuryButton 
                    onClick={handleUploadSubmit}
                    disabled={uploading}
                    className="w-full"
                  >
                    Confirm Import ({parsedData.length}) <ChevronRight className="w-4 h-4 ml-1" />
                  </LuxuryButton>
                </motion.div>
              )}
            </AnimatePresence>
          </LuxuryCard>
        </motion.div>

        {/* ─── Preview Area ─── */}
        <motion.div variants={fadeUp} className="xl:col-span-2 space-y-6">
          
          <AnimatePresence>
            {validationErrors.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <LuxuryCard className="p-6 border-red-500/20 bg-red-500/[0.02]" hover={false}>
                  <h4 className="text-sm font-medium text-red-400 flex items-center gap-2 mb-4">
                    <AlertCircle className="w-4 h-4" /> CSV Validation Errors
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                    {validationErrors.map((err, i) => (
                      <div key={i} className="text-xs text-red-400/80 font-mono flex items-start gap-2">
                        <span className="mt-0.5 opacity-50">·</span> {err}
                      </div>
                    ))}
                  </div>
                </LuxuryCard>
              </motion.div>
            )}
          </AnimatePresence>

          {parsedData.length > 0 && (
            <LuxuryCard className="p-6 space-y-6" hover={false}>
              <div className="flex justify-between items-center">
                <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em]">
                  Data Preview
                </h3>
                <PillBadge active>{parsedData.length} records</PillBadge>
              </div>
              
              <div className="overflow-x-auto">
                <table className="table-luxury w-full text-left">
                  <thead>
                    <tr>
                      <th className="pl-4">Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Designation</th>
                      <th className="pr-4 text-right">Basic Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedData.slice(0, 10).map((row, i) => (
                      <tr key={i}>
                        <td className="pl-4 text-white/90 font-medium">
                          {row.firstName} {row.lastName}
                        </td>
                        <td className="font-mono text-white/60 text-sm">{row.email}</td>
                        <td className="text-white/50">{row.department}</td>
                        <td className="text-white/50">{row.designation}</td>
                        <td className="pr-4 text-right font-mono text-white/80 text-sm">
                          ₹{row.basicSalary.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedData.length > 10 && (
                <div className="text-center pt-2 text-xs text-white/30 font-mono">
                  Showing first 10 of {parsedData.length} records
                </div>
              )}
            </LuxuryCard>
          )}

          {parsedData.length === 0 && !file && (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] border border-dashed border-white/5 rounded-2xl">
              <FileSpreadsheet className="w-8 h-8 text-white/10 mb-3" strokeWidth={1.5} />
              <p className="text-white/30 text-sm">Upload a CSV file to see preview</p>
            </div>
          )}

        </motion.div>

      </motion.div>
    </div>
  )
}

export default CSVUpload
