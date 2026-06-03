export type InsightPriority = 'low' | 'medium' | 'high'

export interface Insight {
    title: string
    message: string
    priority: InsightPriority
}

export interface CoachSignals {
    productivityScore: number
    missionProbability: number
    focusScore: number
    taskScore: number
    englishScore: number
    roboticsScore: number
    cgpaScore: number
    goalScore: number
    currentStreak: number
    totalTasks: number
    completedTasks: number
    totalGoals: number
    completedGoals: number
    overdueGoals: number
    atRiskGoals: number
    totalPomodoros: number
    focusHoursToday: number
    dailyFocusGoal: number
    activeCGPA: number
}

const getAreaLabel = (label: string, value: number): string => `${label} (${value}%)`

export function generateDailyInsight(signals: CoachSignals): Insight {
    if (signals.productivityScore < 40) {
        return {
            title: 'Refocus on the essentials',
            message: 'Your productivity score is low today. Start with one Pomodoro session and close a high-impact task to regain momentum.',
            priority: 'high'
        }
    }

    if (signals.overdueGoals > 0) {
        return {
            title: 'Overdue goals need attention',
            message: `You have ${signals.overdueGoals} overdue goal${signals.overdueGoals === 1 ? '' : 's'}. Reprioritize them before adding new work.`,
            priority: 'high'
        }
    }

    if (signals.focusScore < 50) {
        return {
            title: 'Build a focus block',
            message: 'A short Pomodoro today will improve your focus score and make other goals easier to complete.',
            priority: 'medium'
        }
    }

    if (signals.taskScore < 70) {
        return {
            title: 'Finish your top task',
            message: 'Completing a critical task today will raise your task score and unlock stronger weekly momentum.',
            priority: 'medium'
        }
    }

    return {
        title: 'On track for the day',
        message: 'You are showing consistent progress. Keep the same pace and let the AI Coach watch your momentum.',
        priority: 'low'
    }
}

export function generateWeeklyInsight(signals: CoachSignals): Insight {
    if (signals.currentStreak <= 1 && signals.focusScore < 50) {
        return {
            title: 'Recover your streak',
            message: 'Your weekly momentum is fragile. Focus on one goal and one Pomodoro session to rebuild streak consistency.',
            priority: 'high'
        }
    }

    if (signals.productivityScore >= 80) {
        return {
            title: 'Strong weekly pace',
            message: 'Your productivity is healthy. Keep prioritizing meaningful work and protect your streak.',
            priority: 'medium'
        }
    }

    if (signals.englishScore < 60) {
        return {
            title: 'English rhythm needs consistency',
            message: 'Schedule a short reading or vocabulary session this week to strengthen your English score.',
            priority: 'medium'
        }
    }

    if (signals.roboticsScore > 70) {
        return {
            title: 'Robotics growth is progressing',
            message: 'Your Robotics progress is strong. Keep building on that momentum with consistent practice.',
            priority: 'low'
        }
    }

    if (signals.atRiskGoals > 0) {
        return {
            title: 'Goals are at risk',
            message: `You have ${signals.atRiskGoals} goal${signals.atRiskGoals === 1 ? '' : 's'} near deadline. Focus on those first this week.`,
            priority: 'high'
        }
    }

    return {
        title: 'Maintain steady execution',
        message: 'Your week is progressing. Keep closing tasks and sustaining focus to improve trend direction.',
        priority: 'low'
    }
}

export function generateAchievementHighlight(signals: CoachSignals): Insight {
    if (signals.completedGoals > 0) {
        return {
            title: 'Goal completion momentum',
            message: `You have completed ${signals.completedGoals} goal${signals.completedGoals === 1 ? '' : 's'}. Use that momentum to hit the next milestone.`,
            priority: 'low'
        }
    }

    if (signals.currentStreak >= 7) {
        return {
            title: 'Power streak unlocked',
            message: `A ${signals.currentStreak}-day streak is a strong foundation for focused work. Keep it going.`,
            priority: 'medium'
        }
    }

    if (signals.roboticsScore >= 85) {
        return {
            title: 'Robotics progress is a strength',
            message: 'Your Robotics score is high. This consistency gives you an edge in technical growth.',
            priority: 'low'
        }
    }

    if (signals.englishScore >= 85) {
        return {
            title: 'English progress is solid',
            message: 'Strong English scores mean your learning and communication habits are paying off.',
            priority: 'low'
        }
    }

    return {
        title: 'Steady building phase',
        message: 'You are laying the groundwork for stronger progress. Keep tracking and refining your daily focus.',
        priority: 'low'
    }
}

export function generateImprovementOpportunity(signals: CoachSignals): Insight {
    if (signals.overdueGoals > 0) {
        return {
            title: 'Resolve overdue goals first',
            message: 'Clearing overdue goals will reduce friction and free up bandwidth for high-priority work.',
            priority: 'high'
        }
    }

    if (signals.productivityScore < 50) {
        return {
            title: 'Improve task completion',
            message: 'Complete one task and one focused session to raise your score quickly.',
            priority: 'high'
        }
    }

    if (signals.englishScore < 70) {
        return {
            title: 'Boost English practice',
            message: 'Add a quick vocabulary or reading session to turn your English score upward.',
            priority: 'medium'
        }
    }

    if (signals.roboticsScore < 60) {
        return {
            title: 'Deepen Robotics focus',
            message: 'Spend dedicated time on Robotics practice to improve your technical progress this week.',
            priority: 'medium'
        }
    }

    return {
        title: 'Refine your productivity mix',
        message: 'Review your top goals and tasks, then balance energy across work, learning, and focus sessions.',
        priority: 'low'
    }
}

export function generateMissionRecommendation(signals: CoachSignals): Insight {
    if (signals.productivityScore >= 95) {
        return {
            title: 'Mission Legend in sight',
            message: 'You are within striking distance of Mission Legend. Keep a clean streak and consistent goals work.',
            priority: 'medium'
        }
    }

    if (signals.missionProbability > 80) {
        return {
            title: 'Mission 9+ chances are strong',
            message: 'Your current trajectory is solid. Prioritize study and task consistency to lock it in.',
            priority: 'medium'
        }
    }

    if (signals.missionProbability < 50) {
        return {
            title: 'Mission probability needs support',
            message: 'Boost CGPA and task completion this week to improve your mission readiness.',
            priority: 'high'
        }
    }

    return {
        title: 'Balanced mission trajectory',
        message: 'You are making progress. Keep tracking focus, goals and scores to stay aligned with Mission 9+.',
        priority: 'low'
    }
}

export function getTopRecommendation(signals: CoachSignals): Insight {
    if (signals.overdueGoals > 0) {
        return {
            title: 'Handle overdue work first',
            message: `You have ${signals.overdueGoals} overdue goal${signals.overdueGoals === 1 ? '' : 's'}. Rebalancing those tasks first will improve your overall momentum.`,
            priority: 'high'
        }
    }

    if (signals.englishScore < signals.roboticsScore && signals.englishScore < 70) {
        return {
            title: 'Focus on English progress',
            message: 'Your English score is the weakest area. Schedule a reading or vocabulary session today.',
            priority: 'medium'
        }
    }

    return generateMissionRecommendation(signals)
}

export function getStrongestArea(signals: CoachSignals): string {
    const areas = [
        { label: 'Focus', value: signals.focusScore },
        { label: 'Tasks', value: signals.taskScore },
        { label: 'English', value: signals.englishScore },
        { label: 'Robotics', value: signals.roboticsScore },
        { label: 'CGPA', value: signals.cgpaScore }
    ]

    const top = areas.reduce((best, current) => (current.value >= best.value ? current : best), areas[0])
    return getAreaLabel(top.label, top.value)
}

export function getWeakestArea(signals: CoachSignals): string {
    const areas = [
        { label: 'Focus', value: signals.focusScore },
        { label: 'Tasks', value: signals.taskScore },
        { label: 'English', value: signals.englishScore },
        { label: 'Robotics', value: signals.roboticsScore },
        { label: 'CGPA', value: signals.cgpaScore }
    ]

    const bottom = areas.reduce((worst, current) => (current.value <= worst.value ? current : worst), areas[0])
    return getAreaLabel(bottom.label, bottom.value)
}

export function getMissionPrediction(signals: CoachSignals): string {
    if (signals.missionProbability >= 85) {
        return 'Mission 9+ is highly likely if you maintain current focus and goal completion.'
    }

    if (signals.missionProbability >= 60) {
        return 'Mission 9+ is possible with a stronger finish to this week.'
    }

    return 'Mission 9+ needs more momentum. Prioritize CGPA, tasks, and focus sessions immediately.'
}

export function getProductivityCommentary(signals: CoachSignals): string {
    if (signals.productivityScore >= 90) {
        return 'Your productivity is in high gear. Continue preserving streaks and goal completion.'
    }

    if (signals.productivityScore >= 70) {
        return 'Good momentum — focus on the weakest area to elevate your score into the next tier.'
    }

    return 'Your productivity needs a sharper focus. Start with overdue goals and a single Pomodoro block.'
}
