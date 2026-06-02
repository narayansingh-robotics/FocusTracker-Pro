export function SettingsPage(): JSX.Element {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="mt-1 text-slate-400">Configure your FocusTracker Pro preferences.</p>
      </header>

      <div className="card space-y-6">
        <section>
          <h3 className="text-sm font-medium text-white">Default Session Title</h3>
          <input
            type="text"
            defaultValue="Focus Session"
            className="mt-2 w-full max-w-md rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </section>

        <section>
          <h3 className="text-sm font-medium text-white">Daily Goal (minutes)</h3>
          <input
            type="number"
            defaultValue={120}
            min={15}
            step={15}
            className="mt-2 w-full max-w-xs rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </section>
      </div>
    </div>
  )
}
