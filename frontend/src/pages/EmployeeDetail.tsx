import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, Edit3, Save, Trash2, FileText, User, 
  MapPin, Briefcase, DollarSign, Cpu, Download, Activity, CheckCircle, X
} from 'lucide-react'
import api from '../api/axios'
import { Employee } from '../types'
import { toast } from 'sonner'
import { useAuthStore } from '../store/authStore'
import LuxuryCard from '../components/ui/LuxuryCard'
import LuxuryButton from '../components/ui/LuxuryButton'
import PillBadge from '../components/ui/PillBadge'

const tabVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  },
  exit: { 
    opacity: 0, 
    y: -10,
    transition: { duration: 0.2 }
  }
}

const EmployeeDetail = () => {
  const { id } = useParams()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('personal')
  const [formData, setFormData] = useState<Partial<Employee>>({})

  useEffect(() => {
    fetchEmployee()
  }, [id])

  const fetchEmployee = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/employees/${id}`)
      const data = res.data.data
      setEmployee(data)
      setFormData(data)
    } catch (err) {
      toast.error('Failed to load employee profile.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    try {
      const res = await api.put(`/employees/${id}`, formData)
      setEmployee(res.data.data)
      setEditing(false)
      toast.success('Employee profile updated successfully!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update employee profile.')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to deactivate this employee?')) return
    try {
      await api.delete(`/employees/${id}`)
      toast.success('Employee status changed to INACTIVE.')
      navigate('/employees')
    } catch (err) {
      toast.error('Failed to deactivate employee.')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-white/[0.04] rounded-lg w-1/4" />
        <div className="h-32 bg-white/[0.02] border border-white/[0.04] rounded-2xl" />
        <div className="h-96 bg-white/[0.02] border border-white/[0.04] rounded-2xl" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
        <div className="p-4 bg-white/[0.02] rounded-full border border-white/[0.04]">
          <User className="w-8 h-8 text-white/20" />
        </div>
        <p className="text-white/40 text-sm">Employee profile not found or access denied.</p>
        <LuxuryButton variant="secondary" onClick={() => navigate('/employees')}>
          Return to Directory
        </LuxuryButton>
      </div>
    )
  }

  const isHR = ['ADMIN', 'HR'].includes(user?.role || '')

  const tabs = [
    { id: 'personal', label: 'Biographical', icon: User },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'bank', label: 'Compensation', icon: DollarSign },
    { id: 'skills', label: 'Skills & Education', icon: Cpu },
    { id: 'documents', label: 'Documents', icon: FileText }
  ]

  return (
    <div className="space-y-8 pb-16">
      
      {/* ─── Header & Actions ─── */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <Link 
          to="/employees" 
          className="flex items-center text-xs text-white/40 hover:text-white/80 transition-colors duration-300"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Directory
        </Link>

        {isHR && (
          <div className="flex flex-wrap gap-3">
            {editing ? (
              <>
                <LuxuryButton variant="ghost" onClick={() => { setEditing(false); setFormData(employee) }}>
                  <X className="w-4 h-4 mr-1.5" /> Cancel
                </LuxuryButton>
                <LuxuryButton onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1.5" /> Save Changes
                </LuxuryButton>
              </>
            ) : (
              <>
                <LuxuryButton variant="danger" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-1.5" /> Deactivate
                </LuxuryButton>
                <LuxuryButton variant="secondary" onClick={() => setEditing(true)}>
                  <Edit3 className="w-4 h-4 mr-1.5" /> Edit Profile
                </LuxuryButton>
              </>
            )}
          </div>
        )}
      </motion.div>

      {/* ─── Top Identity Card ─── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <LuxuryCard className="p-8 flex flex-col md:flex-row items-center gap-8" hover={false}>
          <div className="w-28 h-28 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/80 text-4xl font-display font-medium uppercase tracking-tight shadow-2xl flex-shrink-0">
            {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
          </div>
          
          <div className="space-y-3 text-center md:text-left flex-1">
            <div>
              <h2 className="text-3xl font-display font-medium text-white tracking-[-0.02em]">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-white/40 text-sm mt-1">
                {employee.designation} <span className="px-2">·</span> {employee.department}
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.02] border border-white/[0.04] rounded-full">
                <span className="text-luxury-label text-[10px]">Code</span>
                <span className="text-white font-mono text-xs">{employee.employeeCode}</span>
              </div>
              <PillBadge active={employee.status === 'ACTIVE'}>
                {employee.status}
              </PillBadge>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.02] border border-white/[0.04] rounded-full">
                <span className="text-luxury-label text-[10px]">Joined</span>
                <span className="text-white font-mono text-xs">{employee.joiningDate}</span>
              </div>
            </div>
          </div>
        </LuxuryCard>
      </motion.div>

      {/* ─── Tabbed Interface ─── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex border-b border-white/[0.04] gap-8 text-sm overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 transition-all duration-300 border-b-2 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'text-white border-white' 
                  : 'text-white/30 border-transparent hover:text-white/70'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="pt-8">
          <AnimatePresence mode="wait">
            
            {/* TAB: Personal */}
            {activeTab === 'personal' && (
              <motion.div key="personal" variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    General Identity
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">First Name</span>
                      {editing ? (
                        <input name="firstName" value={formData.firstName || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/90 font-medium">{employee.firstName}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Last Name</span>
                      {editing ? (
                        <input name="lastName" value={formData.lastName || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/90 font-medium">{employee.lastName}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Date of Birth</span>
                      {editing ? (
                        <input name="dateOfBirth" type="date" value={formData.dateOfBirth || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-sm text-white/60 font-mono">{employee.dateOfBirth || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Gender</span>
                      {editing ? (
                        <select name="gender" value={formData.gender || ''} onChange={handleInputChange} className="input-luxury w-full">
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      ) : (
                        <div className="text-sm text-white/80">{employee.gender || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Blood Group</span>
                      {editing ? (
                        <input name="bloodGroup" value={formData.bloodGroup || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/80 font-mono">{employee.bloodGroup || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Marital Status</span>
                      {editing ? (
                        <select name="maritalStatus" value={formData.maritalStatus || ''} onChange={handleInputChange} className="input-luxury w-full">
                          <option value="">Select</option>
                          <option value="Single">Single</option>
                          <option value="Married">Married</option>
                        </select>
                      ) : (
                        <div className="text-sm text-white/80">{employee.maritalStatus || '--'}</div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Contact & Emergency
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Current Address</span>
                      {editing ? (
                        <textarea name="currentAddress" value={formData.currentAddress || ''} onChange={handleInputChange} className="input-luxury w-full resize-none h-20" />
                      ) : (
                        <div className="text-sm text-white/80 leading-relaxed">{employee.currentAddress || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-4 pt-2">
                      <span className="text-luxury-label block">Emergency Contact</span>
                      {editing ? (
                        <div className="grid grid-cols-2 gap-4">
                          <input name="emergencyContactName" placeholder="Full Name" value={formData.emergencyContactName || ''} onChange={handleInputChange} className="input-luxury w-full" />
                          <input name="emergencyContactPhone" placeholder="Phone Number" value={formData.emergencyContactPhone || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                          <input name="emergencyContactRelation" placeholder="Relation" value={formData.emergencyContactRelation || ''} onChange={handleInputChange} className="input-luxury w-full col-span-2" />
                        </div>
                      ) : (
                        <div className="bg-white/[0.02] border border-white/[0.04] p-4 rounded-xl space-y-2">
                          <div className="text-sm text-white/90 font-medium">
                            {employee.emergencyContactName || '--'}
                            <span className="text-white/40 font-normal ml-2">
                              ({employee.emergencyContactRelation || 'Relation'})
                            </span>
                          </div>
                          <div className="text-xs text-white/60 font-mono flex items-center gap-2">
                            <Activity className="w-3 h-3" />
                            {employee.emergencyContactPhone || '--'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

              </motion.div>
            )}

            {/* TAB: Employment */}
            {activeTab === 'employment' && (
              <motion.div key="employment" variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Organizational Role
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Designation</span>
                      {editing ? (
                        <input name="designation" value={formData.designation || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/90 font-medium">{employee.designation}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Department</span>
                      {editing ? (
                        <input name="department" value={formData.department || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/80">{employee.department}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Employment Type</span>
                      {editing ? (
                        <select name="employmentType" value={formData.employmentType || ''} onChange={handleInputChange} className="input-luxury w-full">
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contractor">Contractor</option>
                        </select>
                      ) : (
                        <div className="text-sm text-white/80">{employee.employmentType || 'Full-time'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Reporting Manager (ID)</span>
                      {editing ? (
                        <input name="reportingManagerId" type="number" value={formData.reportingManagerId || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-sm text-white/80">{employee.reportingManagerName || '--'}</div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

              </motion.div>
            )}

            {/* TAB: Compensation */}
            {activeTab === 'bank' && (
              <motion.div key="bank" variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Compensation Structure
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Basic Salary</span>
                      {editing ? (
                        <input name="basicSalary" type="number" value={formData.basicSalary || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-lg text-white font-mono">₹{employee.basicSalary?.toLocaleString('en-IN') || 0}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">HRA Allowance</span>
                      {editing ? (
                        <input name="hra" type="number" value={formData.hra || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-lg text-white/60 font-mono">₹{employee.hra?.toLocaleString('en-IN') || 0}</div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Direct Deposit Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Bank Institution</span>
                      {editing ? (
                        <input name="bankName" value={formData.bankName || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/80">{employee.bankName || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Account Number</span>
                      {editing ? (
                        <input name="accountNumber" value={formData.accountNumber || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-sm text-white/80 font-mono">{employee.accountNumber || '--'}</div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

              </motion.div>
            )}

            {/* TAB: Skills & Education */}
            {activeTab === 'skills' && (
              <motion.div key="skills" variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Academic History
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Highest Qualification</span>
                      {editing ? (
                        <input name="highestQualification" value={formData.highestQualification || ''} onChange={handleInputChange} className="input-luxury w-full" />
                      ) : (
                        <div className="text-sm text-white/90">{employee.highestQualification || '--'}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-luxury-label block">Passing Year</span>
                      {editing ? (
                        <input name="yearOfPassing" type="number" value={formData.yearOfPassing || ''} onChange={handleInputChange} className="input-luxury w-full font-mono text-xs" />
                      ) : (
                        <div className="text-sm text-white/60 font-mono">{employee.yearOfPassing || '--'}</div>
                      )}
                    </div>
                  </div>
                </LuxuryCard>

                <LuxuryCard className="p-6 space-y-6" hover={false}>
                  <h3 className="font-display text-lg font-medium text-white tracking-[-0.01em] border-b border-white/[0.04] pb-4">
                    Core Competencies
                  </h3>
                  <div className="space-y-4">
                    <span className="text-luxury-label block">Skills Set</span>
                    {editing ? (
                      <input name="skills" placeholder="Comma separated: Java, React, Figma" value={formData.skills || ''} onChange={handleInputChange} className="input-luxury w-full" />
                    ) : (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {employee.skills ? (
                          employee.skills.split(',').map((tag) => (
                            <span key={tag.trim()} className="px-3 py-1.5 rounded-full text-xs bg-white/[0.04] border border-white/[0.08] text-white/70">
                              {tag.trim()}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-white/30 italic">No skills registered</span>
                        )}
                      </div>
                    )}
                  </div>
                </LuxuryCard>

              </motion.div>
            )}

            {/* TAB: Documents */}
            {activeTab === 'documents' && (
              <motion.div key="documents" variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { label: 'Resume / CV', key: 'resumeUrl' },
                  { label: 'Offer Letter', key: 'offerLetterUrl' },
                  { label: 'Appointment Letter', key: 'appointmentLetterUrl' },
                  { label: 'Govt ID Proof', key: 'idProofUrl' },
                  { label: 'Address Proof', key: 'addressProofUrl' }
                ].map((doc) => {
                  const url = (employee as any)[doc.key]
                  return (
                    <LuxuryCard key={doc.key} className="p-6 flex flex-col justify-between h-36" hover={false}>
                      <div className="space-y-1.5">
                        <span className="text-luxury-label">{doc.label}</span>
                        <div className="flex items-center gap-2">
                          {url ? (
                            <><CheckCircle className="w-3.5 h-3.5 text-white/40" /><span className="text-sm text-white/70">Securely stored</span></>
                          ) : (
                            <><X className="w-3.5 h-3.5 text-white/20" /><span className="text-sm text-white/30">Missing record</span></>
                          )}
                        </div>
                      </div>
                      
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors mt-4">
                          <Download className="w-3.5 h-3.5" /> Download Encrypted PDF
                        </a>
                      ) : (
                        <span className="text-[10px] text-white/20 uppercase tracking-widest mt-4 block">Pending Upload</span>
                      )}
                    </LuxuryCard>
                  )
                })}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default EmployeeDetail
