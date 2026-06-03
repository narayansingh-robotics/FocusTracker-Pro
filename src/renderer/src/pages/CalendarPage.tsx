import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { generateCalendarDays, type Event } from '@renderer/stores/appStore'
import { useAppStore } from '@renderer/stores/appStore'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const categories = ['Study', 'English', 'Robotics', 'Fitness', 'Personal'] as const

const getDateKey = (date: Date): string => date.toISOString().slice(0, 10)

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
    category: 'Study'
  })

  const events = useAppStore((state) => state.events)
  const tasks = useAppStore((state) => state.tasks)
  const goals = useAppStore((state) => state.goals)
  const addEvent = useAppStore((state) => state.addEvent)
  const updateEvent = useAppStore((state) => state.updateEvent)
  const deleteEvent = useAppStore((state) => state.deleteEvent)

  const year = currentMonth.getFullYear()
  const monthIndex = currentMonth.getMonth()
  const monthLabel = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })
  const days = useMemo(() => generateCalendarDays(year, monthIndex), [year, monthIndex])

  const selectedEvents = useMemo(
    () => events.filter((event) => event.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time)),
    [events, selectedDate]
  )

  const selectedTasks = useMemo(
    () => tasks.filter((task) => task.dueDate === selectedDate),
    [tasks, selectedDate]
  )

  const selectedGoals = useMemo(
    () => goals.filter((goal) => goal.deadline === selectedDate),
    [goals, selectedDate]
  )

  const upcomingEvents = useMemo(
    () => events
      .slice()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .slice(0, 3),
    [events]
  )

  const currentDay = new Date()
  const currentDateKey = getDateKey(currentDay)
  const selectedLabel = selectedDate === currentDateKey ? 'Today' : new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })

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
    } else {
      setEditingEvent(null)
      setEventForm({
        title: '',
        description: '',
        date: selectedDate,
        time: '09:00',
        category: 'Study'
      })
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

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Calendar" subtitle="Plan your month, link tasks and events, and track every deadline." />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <StatCard label="Upcoming Events" value={upcomingEvents.length} accent="from-accent-blue/20 to-accent-teal/20" />
        <StatCard label="Today" value={selectedTasks.length} suffix="tasks" accent="from-accent-purple/20 to-accent-blue/20" delay={0.1} />
        <StatCard label="Active Days" value={new Set(events.map((event) => event.date)).size} suffix="days" accent="from-accent-green/20 to-accent-teal/20" delay={0.2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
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
              const dateKey = day.isCurrentMonth ? new Date(year, monthIndex, day.date).toISOString().slice(0, 10) : ''
              const hasEvent = events.some((event) => event.date === dateKey)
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
                  <div className="absolute -bottom-3 flex gap-1">
                    {hasEvent && day.isCurrentMonth && (
                      <span className="h-2 w-2 rounded-full bg-accent-green" />
                    )}
                    {hasTask && day.isCurrentMonth && (
                      <span className="h-2 w-2 rounded-full bg-accent-yellow-400" />
                    )}
                    {hasGoal && day.isCurrentMonth && (
                      <span className="h-2 w-2 rounded-full bg-accent-pink" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-widest text-white/50">Selected Day</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{selectedLabel}</h3>
            </div>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">{selectedEvents.length} events</span>
          </div>

          <div className="space-y-4">
            {selectedEvents.length === 0 ? (
              <EmptyState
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
                      <p className="text-xs uppercase tracking-widest text-white/50">{event.category}</p>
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
                  <div className="mt-4 flex items-center justify-between text-sm text-white/50">
                    <span>{event.time}</span>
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
                {selectedTasks.map((task) => (
                  <div key={task.id} className="rounded-3xl border border-white/10 bg-white/5 p-3">
                    <p className="font-medium text-white">{task.title}</p>
                    <p className="text-xs text-white/50">{task.category} • {task.priority}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </GlassCard>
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
    </div>
  )
}
