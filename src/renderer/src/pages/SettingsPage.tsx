import { useState, useRef } from 'react'
import { useAppStore } from '@renderer/stores/appStore'
import { usePomodoroStore } from '@renderer/stores/pomodoroStore'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { SectionCard } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, Download, Upload, Monitor, Zap } from 'lucide-react'

export function SettingsPage(): JSX.Element {
  const {
    settings,
    updateSettings,
    resetFitness,
    resetEnglish,
    resetCGPA,
    resetRobotics,
    resetGoals,
    resetCalendar,
    resetAttendance,
    resetAssignmentsAndExams,
    resetAll
  } = useAppStore()
  const resetPomodoroData = usePomodoroStore(state => state.resetPomodoroData)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [resetModal, setResetModal] = useState<{ isOpen: boolean; module: string; action: () => void } | null>(null)

  const confirmReset = (module: string, action: () => void) => {
    setResetModal({ isOpen: true, module, action })
  }

  const executeReset = () => {
    if (resetModal) {
      resetModal.action()
      setResetModal(null)
    }
  }

  const handleExport = () => {
    const data = localStorage.getItem('productivity-os-v3')
    const blob = new Blob([data || ''], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'focustracker-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      if (content) {
        localStorage.setItem('productivity-os-v3', content)
        window.location.reload()
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Global Settings" subtitle="Manage your preferences, data, and system controls." />

      <div className="grid gap-8 md:grid-cols-2">
        <SectionCard title={<span className="flex items-center gap-2"><Monitor size={20} className="text-accent-blue" /> General Preferences</span>}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white/80">Theme</span>
              <select value={settings.theme} onChange={(e) => updateSettings({ theme: e.target.value as 'dark' | 'light' | 'system' })} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white outline-none">
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="system">System</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80">Animations</span>
              <button onClick={() => updateSettings({ animations: !settings.animations })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.animations ? 'bg-accent-blue' : 'bg-white/20'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.animations ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80">Notifications</span>
              <button onClick={() => updateSettings({ notifications: !settings.notifications })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.notifications ? 'bg-accent-blue' : 'bg-white/20'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={<span className="flex items-center gap-2"><Zap size={20} className="text-accent-green" /> Data Management</span>}>
          <div className="space-y-4 text-sm">
            <button onClick={handleExport} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-white transition-colors hover:bg-white/10"><Download size={18} /> Export All Data</button>
            <button onClick={() => fileInputRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-white transition-colors hover:bg-white/10">
              <Upload size={18} /> Import Data
              <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleImport} />
            </button>
          </div>
        </SectionCard>

        <SectionCard className="md:col-span-2 border-red-500/30" title={<span className="flex items-center gap-2 text-red-400"><AlertTriangle size={20} /> Danger Zone</span>}>
          <p className="mb-6 text-sm text-white/60">Resetting data cannot be undone. Proceed with caution.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button onClick={() => confirmReset('Fitness', resetFitness)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Fitness</button>
            <button onClick={() => confirmReset('English', resetEnglish)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset English</button>
            <button onClick={() => confirmReset('CGPA', resetCGPA)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset CGPA</button>
            <button onClick={() => confirmReset('Pomodoro', resetPomodoroData)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Pomodoro</button>
            <button onClick={() => confirmReset('Robotics', resetRobotics)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Robotics</button>
            <button onClick={() => confirmReset('Goals', resetGoals)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Goals</button>
            <button onClick={() => confirmReset('Calendar', resetCalendar)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Calendar</button>
            <button onClick={() => confirmReset('Attendance', resetAttendance)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Attendance</button>
            <button onClick={() => confirmReset('Assignments & Exams', resetAssignmentsAndExams)} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">Reset Assignments & Exams</button>
            <button onClick={() => confirmReset('Entire App', () => { resetAll(); resetPomodoroData(); })} className="rounded-xl border border-red-500 bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:bg-red-500">Factory Reset App</button>
          </div>
        </SectionCard>
      </div>

      {resetModal?.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500"><AlertTriangle size={32} /></div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset {resetModal.module} Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset all {resetModal.module} data? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setResetModal(null)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={executeReset} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}