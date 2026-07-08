import { NavLink, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { OnboardingModal } from '@renderer/components/onboarding/OnboardingModal'

const navItems = [
  { to: '/', label: 'Dashboard', icon: '◉', end: true },
  { to: '/calendar', label: 'Calendar', icon: '▦', end: false },
  { to: '/analytics', label: 'Analytics', icon: '◧', end: false },
  { to: '/achievements', label: 'Achievements', icon: '★', end: false },
  { to: '/cgpa', label: 'Mission 9+ CGPA', icon: '◎', end: false },
  { to: '/goals', label: 'Goals', icon: '✔', end: false },
  { to: '/english', label: 'English Tracker', icon: '◈', end: false },
  { to: '/robotics', label: 'Robotics & AI', icon: '◆', end: false },
  { to: '/fitness', label: 'Fitness', icon: '◇', end: false },
  { to: '/pomodoro', label: 'Pomodoro', icon: '◐', end: false },
  { to: '/attendance', label: 'Attendance Tracker', icon: '◩', end: false },
  { to: '/assignments', label: 'Assignments', icon: '▤', end: false },
  { to: '/settings', label: 'Settings', icon: '⚙', end: false }
]

export function Layout(): JSX.Element {
  return (
    <div className="flex h-screen">
      <OnboardingModal />

      <aside className="flex w-60 flex-col border-r border-glass-border bg-black/40 backdrop-blur-2xl">
        <div className="border-b border-glass-border px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-blue to-accent-purple text-sm font-bold">
              P
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">FocusTracker Pro</h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-white/30">Productivity OS V5.0</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${isActive
                  ? 'bg-white/10 text-white shadow-glass'
                  : 'text-white/40 hover:bg-white/[0.04] hover:text-white/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`text-base transition-colors ${isActive ? 'text-accent-blue' : 'text-white/30 group-hover:text-white/50'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-blue"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-glass-border p-4">
          <div className="rounded-xl bg-white/[0.03] px-3 py-2.5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-white/30">Fresh Start</p>
            <p className="text-xs text-white/50">Zero-state · No demo data</p>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col overflow-hidden">
        <motion.div
          className="flex-1 overflow-y-auto px-8 py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  )
}
