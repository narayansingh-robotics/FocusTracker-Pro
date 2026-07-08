import { Routes, Route } from 'react-router-dom'
import { Layout } from '@renderer/components/Layout'
import { DashboardPage } from '@renderer/pages/DashboardPage'
import { CalendarPage } from '@renderer/pages/CalendarPage'
import { AnalyticsPage } from '@renderer/pages/AnalyticsPage'
import { AchievementsPage } from '@renderer/pages/AchievementsPage'
import { CGPAPage } from '@renderer/pages/CGPAPage'
import { GoalsPage } from '@renderer/pages/GoalsPage'
import { EnglishTrackerPage } from '@renderer/pages/EnglishTrackerPage'
import { RoboticsAIPage } from '@renderer/pages/RoboticsAIPage'
import { FitnessTrackerPage } from '@renderer/pages/FitnessTrackerPage'
import { PomodoroPage } from '@renderer/pages/PomodoroPage'
import { AttendanceTrackerPage } from '@renderer/pages/AttendanceTrackerPage'
import { AssignmentManagerPage } from '@renderer/pages/AssignmentManagerPage'
import { SettingsPage } from '@renderer/pages/SettingsPage'

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="cgpa" element={<CGPAPage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="english" element={<EnglishTrackerPage />} />
        <Route path="robotics" element={<RoboticsAIPage />} />
        <Route path="fitness" element={<FitnessTrackerPage />} />
        <Route path="pomodoro" element={<PomodoroPage />} />
        <Route path="attendance" element={<AttendanceTrackerPage />} />
        <Route path="assignments" element={<AssignmentManagerPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
