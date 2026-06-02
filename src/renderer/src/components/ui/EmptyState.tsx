import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon = '○', title, description, action }: EmptyStateProps): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] text-2xl">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white/70">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-white/30">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
