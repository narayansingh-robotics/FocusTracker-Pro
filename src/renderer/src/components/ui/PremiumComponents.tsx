import React from 'react'
import { RefreshCcw } from 'lucide-react'

export function SectionCard({ children, className = '', title }: { children: React.ReactNode, className?: string, title?: React.ReactNode }) {
    return (
        <div className={`rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl ${className}`}>
            {title && (
                <div className="mb-6 flex items-center gap-2 text-lg font-semibold text-white">
                    {title}
                </div>
            )}
            {children}
        </div>
    )
}

export function ProgressCard({ title, progress, subtitle, colorClass = "from-blue-500 to-purple-500" }: { title: string, progress: number, subtitle?: string, colorClass?: string }) {
    return (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white truncate mr-2">{title}</h4>
                <span className="text-sm font-bold text-white/80 shrink-0">{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full bg-gradient-to-r ${colorClass}`} style={{ width: `${progress}%` }} />
            </div>
            {subtitle && <p className="mt-3 text-xs text-white/50">{subtitle}</p>}
        </div>
    )
}

export function StatCardPro({ label, value, suffix = '', icon: Icon, colorClass = 'text-white' }: { label: string, value: string | number, suffix?: string, icon?: any, colorClass?: string }) {
    return (
        <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
                <span className="font-medium text-white/60">{label}</span>
                {Icon && <Icon className={colorClass} size={24} />}
            </div>
            <div>
                <div className={`text-3xl font-black ${colorClass}`}>{value} <span className="text-xl font-medium text-white/40">{suffix}</span></div>
            </div>
        </div>
    )
}

export function ResetButton({ onClick, label = "Reset" }: { onClick: () => void, label?: string }) {
    return (
        <button
            onClick={onClick}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-400 transition-all hover:bg-red-500/20"
        >
            <RefreshCcw size={16} /> {label}
        </button>
    )
}

export function EmptyStateCard({ icon, title, description, action }: { icon: string | React.ReactNode, title: string, description: string, action?: React.ReactNode }) {
    return (
        <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-xl">
            <div className="mb-4 text-5xl opacity-80">{icon}</div>
            <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
            <p className="mb-6 max-w-sm text-sm text-white/50">{description}</p>
            {action}
        </div>
    )
}