import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  suffix?: string
  icon?: ReactNode
  trend?: string
  trendUp?: boolean
  accent?: string
  delay?: number
}

export function StatCard({
  label,
  value,
  suffix,
  icon,
  trend,
  trendUp,
  accent = 'from-accent-blue/20 to-accent-purple/20',
  delay = 0
}: StatCardProps): JSX.Element {
  return (
    <motion.div
      className="glass glass-hover p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${accent} p-2.5`}>
        {icon ?? (
          <svg className="h-5 w-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        )}
      </div>
      <p className="stat-label">{label}</p>
      <p className="stat-value mt-1">
        {value}
        {suffix && <span className="ml-1 text-lg font-normal text-white/40">{suffix}</span>}
      </p>
      {trend && (
        <p className={`mt-2 text-xs font-medium ${trendUp ? 'text-accent-green' : 'text-accent-orange'}`}>
          {trend}
        </p>
      )}
    </motion.div>
  )
}
