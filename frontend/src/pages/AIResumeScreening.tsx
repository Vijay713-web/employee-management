import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Cpu, Award, Sparkles, FileText, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react'
import api from '../api/axios'
import { toast } from 'sonner'

const AIResumeScreening = () => {
  const [file, setFile] = useState<File | null>(null)
  const [targetRole, setTargetRole] = useState('Senior Java Engineer')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.name.endsWith('.pdf')) {
      setFile(selectedFile)
    } else {
      toast.error('Please upload a valid PDF resume file.')
    }
  }

  const handleScreening = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      toast.error('Please select a PDF resume file.')
      return
    }

    setLoading(true)
    setResult(null)
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('targetRole', targetRole)

    try {
      const res = await api.post('/ai/screen-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setResult(res.data.data)
      toast.success('Resume screened successfully!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Screening request failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          AI Candidate Resume Screening
        </h1>
        <p className="text-muted-foreground mt-1 text-sm font-medium">Screen applicant PDF resumes, parse text blocks, and evaluate role matching metrics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Upload Panel */}
        <div className="bg-[#13131A] border border-white/5 p-6 rounded-2xl space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white uppercase tracking-wider">Candidate Details</h3>
          
          <form onSubmit={handleScreening} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground font-semibold">Target Roster Role</label>
              <input 
                value={targetRole} 
                onChange={e => setTargetRole(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white" 
                placeholder="Senior Java Engineer"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground font-semibold">Upload Resume (PDF)</label>
              <div 
                onClick={() => document.getElementById('resume-file')?.click()}
                className="border-2 border-dashed border-white/10 hover:border-primary/50 transition duration-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer space-y-3"
              >
                <input 
                  type="file" 
                  id="resume-file" 
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden" 
                />
                <FileText className="w-8 h-8 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-white">Choose Resume PDF</p>
                  <p className="text-[9px] text-muted-foreground">PDF max 5MB</p>
                </div>
              </div>
            </div>

            {file && (
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs flex items-center justify-between">
                <span className="text-white truncate max-w-[150px]">{file.name}</span>
                <span className="text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={loading || !file}
              className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 disabled:opacity-70"
            >
              {loading ? 'Screening...' : 'Run Screening'} <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Side: Screening Results */}
        <div className="lg:col-span-2">
          {result ? (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#13131A] border border-[#A855F7]/30 p-6 rounded-2xl space-y-6 shadow-xl ring-1 ring-[#A855F7]/10"
            >
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-[#A855F7] animate-pulse" /> Screening report
                  </h3>
                  <p className="text-xs text-muted-foreground">Candidate profile matched against: <strong>{targetRole}</strong></p>
                </div>
                <div className="flex items-center gap-1 bg-[#A855F7]/10 text-[#A855F7] border border-[#A855F7]/20 px-3 py-1.5 rounded-xl text-sm font-bold font-mono">
                  Score: {result.matchPercentage}%
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-[#A855F7] h-full" style={{ width: `${result.matchPercentage}%` }}></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-2">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Matched Skills Found</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.matchedSkills.map((s: string) => (
                      <span key={s} className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Missing Skills Needed</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.missingSkills.map((s: string) => (
                      <span key={s} className="px-2.5 py-0.5 rounded-full text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 font-bold">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* parsed info */}
              <div className="space-y-2 text-xs border-t border-white/5 pt-4">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">AI Recommendation Remarks</span>
                <p className="text-white leading-relaxed font-sans">{result.recommendation}</p>
              </div>
            </motion.div>
          ) : (
            <div className="h-full bg-white/[0.01] border border-white/5 rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-3">
              <Cpu className="w-10 h-10 text-muted-foreground animate-pulse" />
              <p className="text-sm font-semibold text-white">Awaiting Screening Run</p>
              <p className="text-xs text-muted-foreground max-w-sm">Upload a candidate resume PDF and specify the target position above.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

export default AIResumeScreening
