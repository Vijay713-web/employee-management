import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion'
import {
  Users, Settings, BarChart3, Shield, Menu, X, Quote,
  Zap, TrendingUp, Lock, Clock
} from 'lucide-react'
import LuxuryButton from '../components/ui/LuxuryButton'
import LuxuryCard from '../components/ui/LuxuryCard'

/* ─── Animated Counter ─── */
const Counter = ({ target, suffix = '' }: { target: number; suffix?: string }) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const count = useMotionValue(0)
  const rounded = useTransform(count, (v) => {
    if (target >= 1000) return Math.floor(v).toLocaleString()
    if (target % 1 !== 0) return v.toFixed(2)
    return Math.floor(v).toString()
  })

  useEffect(() => {
    if (isInView) {
      animate(count, target, { duration: 2, ease: [0.16, 1, 0.3, 1] })
    }
  }, [isInView, count, target])

  return (
    <span ref={ref}>
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  )
}

/* ─── Animations ─── */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } },
}

/* ─── Feature Data ─── */
const features = [
  {
    num: '01',
    icon: Users,
    title: 'Employee Intelligence',
    desc: 'Complete employee profiles with AI-powered insights and predictive analytics for smarter decisions.',
    color: 'from-indigo-500/20 to-violet-500/20',
    border: 'hover:border-indigo-400/40',
    iconColor: 'text-indigo-400',
  },
  {
    num: '02',
    icon: Zap,
    title: 'Automated Operations',
    desc: 'Attendance, leaves, and payroll fully automated with enterprise-grade precision and compliance.',
    color: 'from-violet-500/20 to-purple-500/20',
    border: 'hover:border-violet-400/40',
    iconColor: 'text-violet-400',
  },
  {
    num: '03',
    icon: TrendingUp,
    title: 'Performance Matrix',
    desc: 'Data-driven performance reviews, promotion tracking, and career development pathways.',
    color: 'from-purple-500/20 to-indigo-500/20',
    border: 'hover:border-purple-400/40',
    iconColor: 'text-purple-400',
  },
  {
    num: '04',
    icon: Shield,
    title: 'Security First',
    desc: 'SOC2 compliant, fully encrypted, role-based access with enterprise-scale zero-trust security.',
    color: 'from-cyan-500/20 to-indigo-500/20',
    border: 'hover:border-cyan-400/40',
    iconColor: 'text-cyan-400',
  },
]

const stats = [
  { value: 10000, suffix: '+', label: 'Companies' },
  { value: 1, suffix: 'M+', label: 'Employees' },
  { value: 99.99, suffix: '%', label: 'Uptime' },
  { value: 24, suffix: '/7', label: 'Support' },
]

const highlights = [
  { icon: Clock, text: 'Save 20+ hours per week on HR tasks' },
  { icon: BarChart3, text: 'Real-time workforce analytics' },
  { icon: Lock, text: 'Enterprise-grade security' },
  { icon: Settings, text: 'Seamless payroll automation' },
]

const footerCols = [
  { title: 'Product', links: ['Features', 'Pricing', 'Integrations', 'Changelog'] },
  { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
  { title: 'Resources', links: ['Documentation', 'Help Center', 'Community', 'Status'] },
  { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
]

/* ══════════════════════════════════════════════ */
const Landing = () => {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="bg-[#0B1120] text-slate-200 min-h-screen selection:bg-indigo-500/30">

      {/* ─── NAVBAR ─── */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 h-[72px] flex items-center justify-between px-6 md:px-10 transition-all duration-500 ${
          scrolled
            ? 'bg-[#0B1120]/80 backdrop-blur-2xl border-b border-indigo-500/10'
            : 'bg-transparent'
        }`}
      >
        <span className="font-bold text-xl tracking-tight text-white flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold shadow-lg shadow-indigo-500/30">H</span>
          HRMS
        </span>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800/60 backdrop-blur-md border border-indigo-500/10 rounded-full p-1 mr-4">
            {['Features', 'Solutions', 'Pricing', 'About'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="px-5 py-2 text-sm text-slate-400 hover:text-white hover:bg-indigo-500/10 rounded-full transition-all duration-300 font-medium"
              >
                {item}
              </a>
            ))}
          </div>
          <Link to="/login">
            <LuxuryButton size="sm">Get Started</LuxuryButton>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button className="md:hidden p-2 text-slate-400" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-40 bg-[#0B1120]/95 backdrop-blur-xl pt-24 px-6 md:hidden">
          <div className="flex flex-col gap-6">
            {['Features', 'Solutions', 'Pricing', 'About'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-2xl font-semibold text-slate-400 hover:text-white transition-colors"
                onClick={() => setMobileMenu(false)}
              >
                {item}
              </a>
            ))}
            <div className="mt-8">
              <Link to="/login" onClick={() => setMobileMenu(false)}>
                <LuxuryButton className="w-full">Get Started</LuxuryButton>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─── HERO SECTION ─── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-6 pt-20">

        {/* Animated Geometric Rings */}
        <div className="hero-ring-wrapper">
          <div className="hero-ring hero-ring-1" />
          <div className="hero-ring hero-ring-2" />
          <div className="hero-ring hero-ring-3" />
        </div>

        {/* Hero Radial Glow */}
        <div className="absolute inset-0 hero-radial pointer-events-none" />

        {/* Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative z-10 text-center max-w-5xl mx-auto"
        >
          {/* Top Pill */}
          <motion.div variants={fadeUp} className="mb-8">
            <span className="inline-flex items-center gap-2 font-medium text-sm text-indigo-300 bg-indigo-500/10 border border-indigo-400/20 rounded-full px-5 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Trusted by 10,000+ companies worldwide
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            variants={fadeUp}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] text-white"
          >
            Intelligent workforce
            <br />
            <span className="gradient-text">management, redefined.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="mt-8 text-lg md:text-xl text-slate-400 max-w-[580px] mx-auto leading-relaxed font-light"
          >
            AI-powered HRMS that automates payroll, attendance, and performance —
            so your team can focus on what actually matters.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login">
              <LuxuryButton size="lg" className="px-10">
                Start Free Trial →
              </LuxuryButton>
            </Link>
            <a href="#features">
              <LuxuryButton variant="secondary" size="lg" className="px-10">
                See Features
              </LuxuryButton>
            </a>
          </motion.div>

          {/* Sub-text */}
          <motion.p variants={fadeUp} className="mt-6 text-xs text-slate-500 font-light">
            No credit card required · 14-day free trial · Cancel anytime
          </motion.p>

          {/* Highlights Row */}
          <motion.div variants={fadeUp} className="mt-14 flex flex-wrap items-center justify-center gap-4 md:gap-8">
            {highlights.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-slate-400">
                <Icon className="w-4 h-4 text-indigo-400" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 flex flex-col items-center gap-3">
          <div className="w-px h-12 overflow-hidden">
            <div className="w-px h-6 bg-gradient-to-b from-indigo-500 to-transparent animate-scroll-line" />
          </div>
          <span className="text-[10px] text-slate-500 tracking-[0.2em] font-mono uppercase">
            Scroll to discover
          </span>
        </div>
      </section>

      {/* ─── STATS SECTION ─── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="bg-gradient-to-r from-slate-800/50 via-indigo-900/20 to-slate-800/50 backdrop-blur-xl border border-indigo-500/10 rounded-3xl p-10 md:p-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-0"
          >
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                variants={fadeUp}
                className={`text-center py-4 relative ${
                  i > 0 ? 'md:border-l border-indigo-500/10' : ''
                } ${i >= 2 ? 'border-t md:border-t-0 border-indigo-500/10 pt-8 md:pt-4' : ''}`}
              >
                <div className="text-4xl md:text-5xl font-bold gradient-text tracking-tight">
                  <Counter target={s.value} suffix={s.suffix} />
                </div>
                <div className="text-sm text-slate-400 font-medium mt-3 uppercase tracking-widest">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES GRID ─── */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="text-center mb-16"
        >
          <motion.p variants={fadeIn} className="text-indigo-400 font-semibold text-sm uppercase tracking-widest mb-4">
            Platform Features
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Everything your HR team needs
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-slate-400 max-w-xl mx-auto font-light">
            One platform to manage your entire workforce, from hire to retire.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {features.map((f) => (
            <motion.div
              key={f.num}
              variants={fadeUp}
              className={`
                relative overflow-hidden bg-slate-800/40 backdrop-blur-xl
                border border-indigo-500/10 ${f.border}
                rounded-2xl p-10 min-h-[340px] flex flex-col justify-between
                transition-all duration-500 group
                hover:bg-slate-800/70 hover:-translate-y-1
                hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]
              `}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

              {/* Large Number */}
              <span className="font-mono text-[90px] text-slate-700/30 group-hover:text-indigo-500/20 transition-colors duration-500 select-none leading-none -mt-4 -ml-2">
                {f.num}
              </span>

              {/* Content */}
              <div className="mt-auto relative z-10">
                <div className="icon-gradient-wrap w-12 h-12 mb-6">
                  <f.icon className={`w-5 h-5 ${f.iconColor}`} strokeWidth={2} />
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">{f.title}</h3>
                <p className="text-base text-slate-400 font-light mt-3 leading-relaxed max-w-sm">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── TESTIMONIAL ─── */}
      <section className="py-24 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-4xl mx-auto"
        >
          <LuxuryCard className="p-14 md:p-20 relative text-center" hover={false}>
            {/* Gradient glow behind card */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-600/10 via-violet-600/5 to-transparent pointer-events-none" />
            <Quote className="absolute top-10 left-1/2 -translate-x-1/2 w-12 h-12 text-indigo-500/20 rotate-180" />
            <p className="font-light text-2xl md:text-3xl text-slate-100 leading-relaxed mb-10 relative z-10">
              "We replaced four different HR systems with this platform. The automated insights and beautiful design have transformed how our entire enterprise operates."
            </p>
            <div className="flex flex-col items-center relative z-10">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white mb-4 shadow-lg shadow-indigo-500/30">
                ED
              </div>
              <h4 className="text-white font-semibold">Elena DeRousse</h4>
              <p className="text-slate-400 text-sm mt-1">CHRO, Global Enterprises Ltd</p>
            </div>

            <div className="flex items-center justify-center gap-2 mt-10">
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              <div className="w-2 h-2 rounded-full bg-slate-600" />
              <div className="w-2 h-2 rounded-full bg-slate-600" />
            </div>
          </LuxuryCard>
        </motion.div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[200px] bg-violet-600/15 rounded-full blur-[80px] pointer-events-none" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-2xl mx-auto relative z-10"
        >
          <motion.p variants={fadeIn} className="text-indigo-400 font-semibold text-sm uppercase tracking-widest mb-6">
            Ready to start?
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight"
          >
            Elevate your HR operations
            <br />
            <span className="gradient-text">starting today.</span>
          </motion.h2>

          <motion.div variants={fadeUp} className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login">
              <LuxuryButton size="lg" className="px-12">
                Get Started Free
              </LuxuryButton>
            </Link>
            <Link to="/login">
              <LuxuryButton variant="secondary" size="lg" className="px-10">
                Contact Sales
              </LuxuryButton>
            </Link>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-6 text-sm text-slate-500">
            Free 14-day trial · No credit card required · Instant setup
          </motion.p>
        </motion.div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-indigo-500/10 py-20 px-6 bg-[#070D1A]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <span className="font-bold text-xl text-white flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold shadow-lg shadow-indigo-500/30">H</span>
                HRMS
              </span>
              <p className="text-sm text-slate-500 font-light mt-4 leading-relaxed pr-8">
                Intelligent workforce management for modern enterprises.
              </p>
            </div>

            {/* Links */}
            {footerCols.map((col) => (
              <div key={col.title}>
                <h4 className="text-xs text-slate-400 font-semibold uppercase tracking-[0.1em] mb-6">
                  {col.title}
                </h4>
                <ul className="space-y-4">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-slate-500 hover:text-indigo-300 transition-colors duration-300 font-light"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom */}
          <div className="mt-20 pt-8 border-t border-indigo-500/[0.07] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600 font-light">
              © {new Date().getFullYear()} HRMS. All rights reserved.
            </div>
            <div className="flex gap-6 text-xs text-slate-600 font-light">
              <a href="#" className="hover:text-indigo-400 transition-colors">Twitter</a>
              <a href="#" className="hover:text-indigo-400 transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-indigo-400 transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
