import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { generateCalendarDays, type Event, useAppStore } from '@renderer/stores/appStore'
import { AlertTriangle, Calendar as CalendarIcon, CheckCircle, Clock } from 'lucide-react'
import { ResetButton, SectionCard, StatCardPro, EmptyStateCard } from '@renderer/components/ui/PremiumComponents'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const categories = ['Study', 'English', 'Robotics', 'Fitness', 'Personal', 'Exam'] as const

const categoryColors: Record<string, string> = {
  Study: 'bg-blue-500',
  English: 'bg-purple-500',
  Robotics: 'bg-orange-500',
  Fitness: 'bg-green-500',
  Personal: 'bg-gray-500',
  Exam: 'bg-red-500'
}

const pad = (n: number) => n.toString().padStart(2, '0')
const getDateKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function CalendarPage(): JSX.Element {
  const [currentMonth, setCurrentMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => getDateKey(new Date()))
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [eventForm, setEventForm] = useState<Omit<Event, 'id'>>({
    title: '',
    description: '',
    date: getDateKey(new Date()),
    time: '09:00',
    category: 'Study',
    taskId: undefined,
    goalId: undefined
  })
  const [previewLink, setPreviewLink] = useState<{ taskId?: number; goalId?: number } | null>(null)
  const [showResetModal, setShowResetModal] = useState(false)

  const events = useAppStore((state) => state.events)
  const tasks = useAppStore((state) => state.tasks)
  const goals = useAppStore((state) => state.goals)
  const addEvent = useAppStore((state) => state.addEvent)
  const updateEvent = useAppStore((state) => state.updateEvent)
  const deleteEvent = useAppStore((state) => state.deleteEvent)
  const resetCalendar = useAppStore((state) => state.resetCalendar)

  const year = currentMonth.getFullYear()
  const monthIndex = currentMonth.getMonth()
  const monthLabel = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })
  const days = useMemo(() => generateCalendarDays(year, monthIndex), [year, monthIndex])

  const uniqueEvents = useMemo(() => Array.from(new Map(events.map(e => [e.id, e])).values()), [events])

  const selectedEvents = useMemo(
    () => {
      return uniqueEvents.filter((event) => event.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time))
    },
    [uniqueEvents, selectedDate]
  )

  const selectedTasks = useMemo(
    () => tasks.filter((task) => task.dueDate === selectedDate),
    [tasks, selectedDate]
  )

  const selectedGoals = useMemo(
    () => goals.filter((goal) => goal.deadline === selectedDate),
    [goals, selectedDate]
  )

  const selectedPreviewTask = useMemo(
    () => previewLink?.taskId ? tasks.find((task) => task.id === previewLink.taskId) : undefined,
    [previewLink, tasks]
  )

  const selectedPreviewGoal = useMemo(
    () => previewLink?.goalId ? goals.find((goal) => goal.id === previewLink.goalId) : undefined,
    [previewLink, goals]
  )

  const currentDateKey = getDateKey(new Date())
  const localTime = `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`

  const upcomingEvents = useMemo(
    () => {
      return uniqueEvents
        .filter(e => e.date > currentDateKey || (e.date === currentDateKey && e.time >= localTime))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    },
    [uniqueEvents, currentDateKey, localTime]
  )

  const selectedLabel = selectedDate === currentDateKey
    ? 'Today'
    : (() => {
      const [y, m, d] = selectedDate.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
    })();

  const openEventForm = (event?: Event): void => {
    if (event) {
      setEditingEvent(event)
      setEventForm({
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        category: event.category,
        taskId: event.taskId,
        goalId: event.goalId
      } as Omit<Event, 'id'>)
      setPreviewLink({ taskId: event.taskId, goalId: event.goalId })
    } else {
      setEditingEvent(null)
      setEventForm({
        title: '',
        description: '',
        date: selectedDate,
        time: '09:00',
        category: 'Study',
        taskId: undefined,
        goalId: undefined
      })
      setPreviewLink(null)
    }

    setIsModalOpen(true)
  }

  const handleSaveEvent = (): void => {
    // Validation
    const titleOk = !!eventForm.title.trim()
    const dateOk = !!eventForm.date && !Number.isNaN(new Date(eventForm.date).getTime())
    const timeOk = !!eventForm.time && /^\d{2}:\d{2}$/.test(eventForm.time)
    const categoryOk = !!eventForm.category
    if (!titleOk || !dateOk || !timeOk || !categoryOk) return

    if (editingEvent) {
      updateEvent({ ...editingEvent, ...eventForm })
    } else {
      addEvent(eventForm)
    }

    setIsModalOpen(false)
  }

  const isEventValid = (() => {
    const titleOk = !!eventForm.title.trim()
    const dateOk = !!eventForm.date && !Number.isNaN(new Date(eventForm.date).getTime())
    const timeOk = !!eventForm.time && /^\d{2}:\d{2}$/.test(eventForm.time)
    const categoryOk = !!eventForm.category
    return titleOk && dateOk && timeOk && categoryOk
  })()

  const handlePrevMonth = (): void => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleNextMonth = (): void => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const handleResetCalendar = () => {
    resetCalendar()
    setShowResetModal(false)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="Calendar" subtitle="Plan your month, link tasks and events, and track every deadline." />
        <ResetButton onClick={() => setShowResetModal(true)} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <StatCardPro label="Upcoming Events" value={upcomingEvents.length} icon={CalendarIcon} colorClass="text-blue-500" />
        <StatCardPro label="Today" value={selectedTasks.length} suffix="tasks" icon={CheckCircle} colorClass="text-purple-500" />
        <StatCardPro label="Active Days" value={new Set(uniqueEvents.map((event) => event.date)).size} suffix="days" icon={Clock} colorClass="text-green-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard className="lg:col-span-2">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{monthLabel}</h3>
              <p className="text-sm text-white/60">Select any day to view tasks and events.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handlePrevMonth} className="btn-ghost px-3 py-1.5 text-xs">← Prev</button>
              <button type="button" onClick={handleNextMonth} className="btn-ghost px-3 py-1.5 text-xs">Next →</button>
              <button type="button" onClick={() => openEventForm()} className="btn-primary px-3 py-1.5 text-xs">Add Event</button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-white/30">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              const dateKey = day.isCurrentMonth ? `${year}-${pad(monthIndex + 1)}-${pad(day.date)}` : ''
              const hasTask = tasks.some((task) => task.dueDate === dateKey)
              const hasGoal = goals.some((goal) => goal.deadline === dateKey)
              const selected = selectedDate === dateKey
              return (
                <button
                  key={i}
                  type="button"
                  disabled={!day.isCurrentMonth}
                  onClick={() => day.isCurrentMonth && setSelectedDate(dateKey)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-all ${!day.isCurrentMonth
                    ? 'cursor-default bg-transparent opacity-0'
                    : selected
                      ? 'bg-accent-blue/20 ring-2 ring-accent-blue/50'
                      : 'bg-white/[0.02] hover:bg-white/[0.06]'
                    }`}
                >
                  <span className={`font-medium ${day.isToday ? 'text-accent-blue' : 'text-white/70'}`}>{day.isCurrentMonth ? day.date : ''}</span>
                  <div className="absolute bottom-2 flex w-full flex-wrap items-center justify-center gap-1 px-1">
                    {uniqueEvents.filter(e => e.date === dateKey).slice(0, 3).map((e, idx) => (
                      <span key={idx} className={`h-1.5 w-1.5 rounded-full ${categoryColors[e.category] || 'bg-white/50'}`} />
                    ))}
                    {hasTask && day.isCurrentMonth && <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />}
                    {hasGoal && day.isCurrentMonth && <span className="h-1.5 w-1.5 rounded-full bg-pink-500" />}
                  </div>
                </button>
              )
            })}
          </div>
        </SectionCard>

        <SectionCard>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-widest text-white/50">Selected Day</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{selectedLabel}</h3>
            </div>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">{selectedEvents.length} events</span>
          </div>

          <div className="space-y-4">
            {selectedEvents.length === 0 ? (
              <EmptyStateCard
                icon="🗓"
                title="No events on this day"
                description="Click Add Event to schedule work, study, fitness, or personal priorities."
              />
            ) : (
              selectedEvents.map((event) => (
                <motion.div
                  key={event.id}
                  className="rounded-3xl border border-white/10 bg-white/5 p-4"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${categoryColors[event.category] || 'bg-white/50'}`} />
                        <p className="text-xs uppercase tracking-widest text-white/50">{event.category}</p>
                      </div>
                      <h4 className="mt-2 text-lg font-semibold text-white">{event.title}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEventForm(event)}
                      className="text-xs font-semibold text-accent-blue"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-white/60">{event.description}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-white/50">
                    <span>{event.time}</span>
                    <div className="flex flex-wrap gap-2">
                      {event.taskId && (
                        <span className="rounded-full bg-accent-blue/10 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-accent-blue">
                          Linked Task
                        </span>
                      )}
                      {event.goalId && (
                        <span className="rounded-full bg-accent-pink/10 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-accent-pink">
                          Linked Goal
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewLink({ taskId: event.taskId, goalId: event.goalId })
                      }}
                      className="text-xs text-accent-purple"
                    >
                      Preview links
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(event.id)}
                      className="text-xs text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-white">Goals due</h3>
            {selectedGoals.length === 0 ? (
              <p className="mt-3 text-sm text-white/50">No goals due on this day.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {selectedGoals.map((goal) => (
                  <div key={goal.id} className="rounded-3xl border border-white/10 bg-white/5 p-3">
                    <p className="font-medium text-white">{goal.title}</p>
                    <p className="text-xs text-white/50">{Math.round((goal.progress / Math.max(goal.target, 1)) * 100)}% complete</p>
                  </div>
                ))}
              </div>
            )}

            <h3 className="mt-6 text-sm font-semibold text-white">Tasks due</h3>
            {selectedTasks.length === 0 ? (
              <p className="mt-3 text-sm text-white/50">No tasks due on this day.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {selectedTasks.map((task) => {
                  const linkedGoal = goals.find((goal) => goal.id === task.goalId)
                  return (
                    <div key={task.id} className="rounded-3xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium text-white">{task.title}</p>
                        <span className={`rounded-full px-2 py-1 text-[11px] uppercase tracking-[0.2em] ${task.priority === 'high' ? 'bg-accent-pink/10 text-accent-pink' : task.priority === 'medium' ? 'bg-accent-orange/10 text-accent-orange' : 'bg-white/10 text-white/50'}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/50">{task.category}</p>
                      {linkedGoal && (
                        <p className="mt-2 text-xs text-accent-blue/80">Goal: {linkedGoal.title}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            {selectedPreviewTask && (
              <div className="mt-6 rounded-3xl border border-accent-blue/20 bg-accent-blue/5 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-accent-blue/50">Linked Task Preview</p>
                <p className="mt-2 text-lg font-semibold text-white">{selectedPreviewTask.title}</p>
                <p className="mt-1 text-xs text-white/50">{selectedPreviewTask.category} • {selectedPreviewTask.priority}</p>
              </div>
            )}
            {selectedPreviewGoal && (
              <div className="mt-6 rounded-3xl border border-accent-pink/20 bg-accent-pink/5 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-accent-pink/50">Linked Goal Preview</p>
                <p className="mt-2 text-lg font-semibold text-white">{selectedPreviewGoal.title}</p>
                <p className="mt-1 text-xs text-white/50">{Math.round((selectedPreviewGoal.progress / Math.max(selectedPreviewGoal.target, 1)) * 100)}% complete</p>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-black/95 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-white">{editingEvent ? 'Edit Event' : 'Add Event'}</h3>
                <p className="text-sm text-white/60">Schedule a study, fitness, or personal event and keep it in your planning center.</p>
              </div>
              <button type="button" className="text-white/50 hover:text-white" onClick={() => setIsModalOpen(false)}>
                Close
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-white/60">
                <span>Title</span>
                <input
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                />
              </label>

              <label className="space-y-2 text-sm text-white/60">
                <span>Category</span>
                <select
                  value={eventForm.category}
                  onChange={(e) => setEventForm({ ...eventForm, category: e.target.value as Event['category'] })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm text-white/60">
                <span>Date</span>
                <input
                  type="date"
                  value={eventForm.date}
                  onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                />
              </label>

              <label className="space-y-2 text-sm text-white/60">
                <span>Time</span>
                <input
                  type="time"
                  value={eventForm.time}
                  onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                />
              </label>

              <label className="space-y-2 text-sm text-white/60">
                <span>Link Task</span>
                <select
                  value={eventForm.taskId ?? ''}
                  onChange={(e) => setEventForm({ ...eventForm, taskId: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                >
                  <option value="">None</option>
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>{task.title}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm text-white/60">
                <span>Link Goal</span>
                <select
                  value={eventForm.goalId ?? ''}
                  onChange={(e) => setEventForm({ ...eventForm, goalId: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                >
                  <option value="">None</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>{goal.title}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-4 space-y-2 text-sm text-white/60">
              <span>Description</span>
              <textarea
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                rows={4}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
              />
            </label>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              {editingEvent && (
                <button
                  type="button"
                  className="btn-secondary px-4 py-2 text-sm text-red-400"
                  onClick={() => {
                    if (editingEvent) {
                      deleteEvent(editingEvent.id)
                      setIsModalOpen(false)
                    }
                  }}
                >
                  Delete Event
                </button>
              )}
              <button type="button" className="btn-ghost px-4 py-2 text-sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn-primary px-4 py-2 text-sm" onClick={handleSaveEvent} disabled={!isEventValid}>
                Save Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Universal Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Calendar Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset all calendar events? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={handleResetCalendar} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
