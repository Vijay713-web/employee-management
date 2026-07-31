import { useRef, useMemo, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion'
import {
  Shield,
  Users,
  Calendar,
  FileText,
  BarChart3,
  Lock,
  Zap,
  ArrowRight,
  Star,
  ChevronDown,
  Building2,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FeatureCard {
  icon: React.ReactNode
  title: string
  description: string
  gradient: string
}

interface StatItem {
  value: number
  suffix: string
  label: string
  icon: React.ReactNode
  color: string
}

// ─── Particle Sphere (Three.js / R3F) ─────────────────────────────────────────

function ParticleSphere() {
  const pointsRef = useRef<THREE.Points>(null!)
  const { mouse, viewport } = useThree()

  const [positions, colors] = useMemo(() => {
    const count = 2000
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const indigoColor = new THREE.Color('#6366f1')
    const violetColor = new THREE.Color('#8b5cf6')
    const emeraldColor = new THREE.Color('#34d399')

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5)
      const radius = 2.2 + (Math.random() - 0.5) * 0.3
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = radius * Math.cos(phi)

      const t = Math.random()
      const blended =
        t < 0.5
          ? indigoColor.clone().lerp(violetColor, t * 2)
          : violetColor.clone().lerp(emeraldColor, (t - 0.5) * 2)

      col[i * 3] = blended.r
      col[i * 3 + 1] = blended.g
      col[i * 3 + 2] = blended.b
    }

    return [pos, col]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.getElapsedTime()
    pointsRef.current.rotation.y = time * 0.08
    pointsRef.current.rotation.x = time * 0.04
    const targetX = (mouse.y * viewport.height) / 80
    const targetY = (mouse.x * viewport.width) / 80
    pointsRef.current.rotation.x += (targetX - pointsRef.current.rotation.x) * 0.05
    pointsRef.current.rotation.y += (targetY - pointsRef.current.rotation.y) * 0.05
  })

  return (
    <Points ref={pointsRef} positions={positions} colors={colors} stride={3}>
      <PointMaterial
        transparent
        vertexColors
        size={0.025}
        sizeAttenuation
        depthWrite={false}
        opacity={0.85}
      />
    </Points>
  )
}

function ParticleCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.5} />
      <ParticleSphere />
    </Canvas>
  )
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({
  value,
  suffix,
  duration = 2,
}: {
  value: number
  suffix: string
  duration?: number
}) {
  const motionValue = useMotionValue(0)
  const rounded = useTransform(motionValue, (v) => {
    if (value >= 1000) return `${(v / 1000).toFixed(1)}K`
    if (suffix === 'star') return v.toFixed(1)
    return Math.round(v).toString()
  })
  const [display, setDisplay] = useState('0')

  useEffect(() => {
    const unsubscribe = rounded.on('change', setDisplay)
    return unsubscribe
  }, [rounded])

  const ref = useRef<HTMLSpanElement>(null!)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (inView) {
      animate(motionValue, value, { duration, ease: 'easeOut' })
    }
  }, [inView, motionValue, value, duration])

  return (
    <span ref={ref}>
      {display}
      {suffix === 'star' ? '\u2605' : suffix}
    </span>
  )
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass border-b border-white/10 shadow-2xl' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold gradient-text">EMS Pro</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {['Features', 'About', 'Contact'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm text-slate-400 hover:text-white transition-colors duration-200"
            >
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="btn-secondary text-sm px-5 py-2.5"
          >
            Login
          </button>
          <button
            onClick={() => navigate('/login')}
            className="btn-primary text-sm px-5 py-2.5 flex items-center gap-2"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.nav>
  )
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const STATS: StatItem[] = [
  {
    value: 500,
    suffix: '+',
    label: 'Companies Trust Us',
    icon: <Building2 className="w-6 h-6" />,
    color: 'from-indigo-500 to-indigo-700',
  },
  {
    value: 50000,
    suffix: '+',
    label: 'Employees Managed',
    icon: <Users className="w-6 h-6" />,
    color: 'from-violet-500 to-violet-700',
  },
  {
    value: 99.9,
    suffix: '%',
    label: 'Uptime Guaranteed',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-emerald-500 to-emerald-700',
  },
  {
    value: 4.9,
    suffix: 'star',
    label: 'Average Rating',
    icon: <Star className="w-6 h-6" />,
    color: 'from-amber-500 to-amber-700',
  },
]

const FEATURES: FeatureCard[] = [
  {
    icon: <Shield className="w-7 h-7 text-white" />,
    title: 'JWT Authentication',
    description:
      'Bank-grade security with JWT tokens, refresh rotation, and role-based access control built right in.',
    gradient: 'from-indigo-500 to-indigo-700',
  },
  {
    icon: <Users className="w-7 h-7 text-white" />,
    title: 'Employee Management',
    description:
      'Complete CRUD for employee profiles, departments, and organizational hierarchy with powerful search.',
    gradient: 'from-violet-500 to-violet-700',
  },
  {
    icon: <Calendar className="w-7 h-7 text-white" />,
    title: 'Attendance Tracking',
    description:
      'Real-time check-in/check-out, monthly reports, late tracking, and automated overtime calculations.',
    gradient: 'from-blue-500 to-blue-700',
  },
  {
    icon: <FileText className="w-7 h-7 text-white" />,
    title: 'Leave Management',
    description:
      'Streamlined leave applications, multi-level approval workflows, and balance tracking across leave types.',
    gradient: 'from-emerald-500 to-emerald-700',
  },
  {
    icon: <BarChart3 className="w-7 h-7 text-white" />,
    title: 'Analytics & Reports',
    description:
      'Interactive dashboards with Recharts, exportable reports, and deep workforce insights at a glance.',
    gradient: 'from-rose-500 to-rose-700',
  },
  {
    icon: <Lock className="w-7 h-7 text-white" />,
    title: 'Role-based Access',
    description:
      'Granular permission system - Admins, HR Managers, and Employees each see only what they need.',
    gradient: 'from-amber-500 to-amber-700',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' },
  }),
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

// ─── Home Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate()
  const featuresRef = useRef<HTMLElement>(null!)

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#0f172a] overflow-x-hidden">
      <Navbar />

      {/* HERO */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-mesh"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-emerald-600/8 rounded-full blur-[80px]" />
        </div>

        <div className="absolute inset-0 z-0">
          <ParticleCanvas />
        </div>

        <div
          className="absolute inset-0 z-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.8) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-24">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 glass rounded-full border border-indigo-500/30 text-sm text-slate-300"
          >
            <motion.span
              animate={{ rotate: [0, 20, -10, 20, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 2 }}
              className="text-base"
            >
              ✨
            </motion.span>
            <span>Trusted by</span>
            <span className="gradient-text font-semibold">500+ companies</span>
            <span>worldwide</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-5xl md:text-7xl font-black leading-[1.1] mb-6 tracking-tight"
          >
            <span className="text-white">Modern Employee</span>
            <br />
            <span className="gradient-text">Management System</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Streamline HR operations with a powerful, beautiful platform for managing employees,
            attendance, leaves, and organizational analytics — all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate('/login')}
              className="btn-primary text-base px-8 py-4 flex items-center gap-2 shadow-lg shadow-indigo-500/25"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={scrollToFeatures}
              className="btn-secondary text-base px-8 py-4 flex items-center gap-2"
            >
              Learn More
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-12 flex items-center justify-center gap-3"
          >
            <div className="flex -space-x-3">
              {[
                'linear-gradient(135deg,#6366f1,#8b5cf6)',
                'linear-gradient(135deg,#8b5cf6,#a855f7)',
                'linear-gradient(135deg,#10b981,#059669)',
                'linear-gradient(135deg,#f59e0b,#d97706)',
                'linear-gradient(135deg,#3b82f6,#6366f1)',
              ].map((bg, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-full border-2 border-[#0f172a] flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: bg }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-white font-semibold">2,000+</span> HR managers already onboard
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0f172a] to-transparent z-10" />
      </section>

      {/* STATS */}
      <section id="stats" className="py-20 px-6 bg-mesh">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                custom={i}
                className="stat-card text-center group"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  <div className="text-white">{stat.icon}</div>
                </div>
                <div className="text-4xl font-black gradient-text mb-1">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        ref={featuresRef}
        className="py-24 px-6 relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-violet-500/30 text-sm text-violet-300 mb-6">
              <Zap className="w-4 h-4" />
              <span>Packed with powerful features</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Everything you need to{' '}
              <span className="gradient-text">manage your team</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From hire to retire — a complete HR toolkit built for modern organisations.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                custom={i}
                className="glass rounded-2xl p-7 group hover:scale-[1.03] hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 cursor-default relative overflow-hidden"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-300 rounded-2xl`}
                />
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                <div className="mt-4 flex items-center gap-1 text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section id="about" className="py-24 px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="glass rounded-3xl p-12 relative overflow-hidden glow-border">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-violet-600/10 to-emerald-600/5 rounded-3xl" />
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-[60px]" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-violet-500/10 rounded-full blur-[60px]" />

            <div className="relative z-10">
              <motion.div
                animate={{ rotate: [0, 10, -10, 10, 0] }}
                transition={{ repeat: Infinity, duration: 3, repeatDelay: 1 }}
                className="text-5xl mb-6"
              >
                🚀
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                Ready to transform your{' '}
                <span className="gradient-text">HR operations?</span>
              </h2>
              <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
                Join hundreds of companies already using EMS Pro to manage their workforce
                efficiently and grow faster.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => navigate('/login')}
                  className="btn-primary text-base px-10 py-4 flex items-center gap-2 shadow-lg shadow-indigo-500/30"
                >
                  Start for Free
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="btn-secondary text-base px-10 py-4"
                >
                  View Demo
                </button>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                No credit card required · Free forever plan · Setup in 5 minutes
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer
        id="contact"
        className="border-t border-white/5 py-10 px-6 text-center text-slate-500 text-sm"
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-400">EMS Pro</span>
          </div>
          <p>© {new Date().getFullYear()} EMS Pro. Built with React, TypeScript &amp; ❤️</p>
          <div className="flex items-center gap-6">
            {['Privacy', 'Terms', 'Contact'].map((item) => (
              <a
                key={item}
                href="#"
                className="hover:text-slate-300 transition-colors duration-200"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
