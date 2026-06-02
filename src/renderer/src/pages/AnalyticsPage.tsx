import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import {
  EMPTY_DAILY_CHART,
  EMPTY_WEEKLY_CHART,
  EMPTY_MONTHLY_CHART,
  EMPTY_YEARLY_CHART
} from '@renderer/stores/appStore'

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly'

const tabs: { id: Period; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' }
]

const tooltipStyle = {
  backgroundColor: 'rgba(28, 28, 30, 0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  backdropFilter: 'blur(20px)'
}

export function AnalyticsPage(): JSX.Element {
  const [period, setPeriod] = useState<Period>('daily')

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Analytics" subtitle="Deep insights into your productivity patterns." />

      <div className="glass inline-flex gap-1 rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPeriod(tab.id)}
            className={`relative rounded-lg px-5 py-2 text-sm font-medium transition-colors ${
              period === tab.id ? 'text-white' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {period === tab.id && (
              <motion.div
                layoutId="analytics-tab"
                className="absolute inset-0 rounded-lg bg-white/10"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={period}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {period === 'daily' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <StatCard label="Focus Hours" value={0} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" />
                <StatCard label="Tasks Done" value={0} accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
                <StatCard label="Pomodoros" value={0} accent="from-accent-purple/20 to-accent-pink/20" delay={0.2} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Focus by Hour</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={EMPTY_DAILY_CHART}>
                    <defs>
                      <linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0A84FF" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#0A84FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="value" stroke="#0A84FF" fill="url(#dailyGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'weekly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Total Focus" value={0} suffix="h" accent="from-accent-blue/20 to-accent-purple/20" />
                <StatCard label="Avg Completion" value={0} suffix="%" accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Weekly Focus Hours</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={EMPTY_WEEKLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="focus" fill="#BF5AF2" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'monthly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Total Hours" value={0} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" />
                <StatCard label="Best Week" value={0} suffix="h" accent="from-accent-orange/20 to-accent-pink/20" delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Monthly by Week</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={EMPTY_MONTHLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="week" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="hours" stroke="#30D158" strokeWidth={2} dot={{ fill: '#30D158', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'yearly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Total Hours" value={0} suffix="h" accent="from-accent-purple/20 to-accent-blue/20" />
                <StatCard label="Avg Streak" value={0} suffix="days" accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Yearly Overview</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={EMPTY_YEARLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="hours" fill="#0A84FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
