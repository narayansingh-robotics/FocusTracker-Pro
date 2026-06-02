import { useEffect } from 'react'
import { useFocusStore } from '@renderer/stores/focusStore'
import { formatDuration, formatDateTime } from '@renderer/lib/format'

export function SessionsPage(): JSX.Element {
  const { sessions, loadSessions } = useFocusStore()

  useEffect(() => {
    void loadSessions()
  }, [loadSessions])

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-white">Sessions</h2>
        <p className="mt-1 text-slate-400">Your focus session history.</p>
      </header>

      <div className="card overflow-hidden p-0">
        {sessions.length === 0 ? (
          <p className="p-6 text-center text-slate-400">No sessions yet. Start your first focus session!</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-700/50 bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 font-medium text-slate-400">Title</th>
                <th className="px-6 py-3 font-medium text-slate-400">Started</th>
                <th className="px-6 py-3 font-medium text-slate-400">Duration</th>
                <th className="px-6 py-3 font-medium text-slate-400">Category</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id} className="border-b border-slate-700/30 last:border-0">
                  <td className="px-6 py-4 text-white">{session.title}</td>
                  <td className="px-6 py-4 text-slate-300">{formatDateTime(session.started_at)}</td>
                  <td className="px-6 py-4 font-mono text-slate-300">
                    {formatDuration(session.duration_seconds)}
                  </td>
                  <td className="px-6 py-4 text-slate-400">{session.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
