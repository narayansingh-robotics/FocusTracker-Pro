import { Routes, Route } from 'react-router-dom'
import { Layout } from '@renderer/components/Layout'
import { DashboardPage } from '@renderer/pages/DashboardPage'
import { CalendarPage } from '@renderer/pages/CalendarPage'
import { AnalyticsPage } from '@renderer/pages/AnalyticsPage'
import { CGPAPage } from '@renderer/pages/CGPAPage'
import { EnglishTrackerPage } from '@renderer/pages/EnglishTrackerPage'
import { RoboticsAIPage } from '@renderer/pages/RoboticsAIPage'
import { FitnessTrackerPage } from '@renderer/pages/FitnessTrackerPage'
import { PomodoroPage } from '@renderer/pages/PomodoroPage'

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="cgpa" element={<CGPAPage />} />
        <Route path="english" element={<EnglishTrackerPage />} />
        <Route path="robotics" element={<RoboticsAIPage />} />
        <Route path="fitness" element={<FitnessTrackerPage />} />
        <Route path="pomodoro" element={<PomodoroPage />} />
      </Route>
    </Routes>
  )
}
