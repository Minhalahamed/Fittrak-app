export function exportToJSON(logs, filename = 'fittrack-logs.json') {
  const dataBlob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' })
  downloadFile(dataBlob, filename)
}

export function exportToCSV(logs, filename = 'fittrack-logs.csv') {
  if (!logs.length) {
    alert('No logs to export')
    return
  }

  const headers = [
    'Date',
    'Exercise',
    'Duration (min)',
    'Distance (km)',
    'Water (L)',
    'Steps',
    'Calories',
    'Intensity',
    'Effort',
    'Notes',
  ]

  const rows = logs.map(log => [
    log.date,
    log.exercise,
    log.duration ?? 0,
    log.distance ?? 0,
    log.water ?? 0,
    log.steps ?? 0,
    log.calories ?? 0,
    log.intensity ?? '',
    log.effort ?? '',
    log.notes ? `"${String(log.notes).replace(/"/g, '""')}"` : '',
  ])

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
  downloadFile(new Blob([csvContent], { type: 'text/csv' }), filename)
}

function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function calculateStats(logs, daysBack = 7) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysBack)
  cutoffDate.setHours(0, 0, 0, 0)

  const filtered = logs.filter(log => new Date(log.date + 'T00:00:00') >= cutoffDate)
  const totalCalories = filtered.reduce((sum, log) => sum + Number(log.calories || 0), 0)
  const totalSteps = filtered.reduce((sum, log) => sum + Number(log.steps || 0), 0)
  const totalDuration = filtered.reduce((sum, log) => sum + Number(log.duration || 0), 0)
  const totalDistance = filtered.reduce((sum, log) => sum + Number(log.distance || 0), 0)
  const totalWater = filtered.reduce((sum, log) => sum + Number(log.water || 0), 0)

  return {
    totalSessions: filtered.length,
    totalCalories,
    totalSteps,
    totalDuration,
    totalDistance,
    totalWater,
    avgCalories: Math.round(totalCalories / daysBack),
    avgSteps: Math.round(totalSteps / daysBack),
    avgDuration: Math.round(totalDuration / daysBack),
  }
}

export function getPersonalRecords(logs) {
  if (!logs.length) return null

  return {
    longestWorkout: [...logs].sort((a, b) => Number(b.duration || 0) - Number(a.duration || 0))[0],
    biggestBurn: [...logs].sort((a, b) => Number(b.calories || 0) - Number(a.calories || 0))[0],
    mostSteps: [...logs].sort((a, b) => Number(b.steps || 0) - Number(a.steps || 0))[0],
    longestDistance: [...logs].sort((a, b) => Number(b.distance || 0) - Number(a.distance || 0))[0],
  }
}

export function generateWeeklyReport(logs) {
  const last7Days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayLogs = logs.filter(l => l.date === dateStr)
    last7Days.push({
      date: dateStr,
      dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(dateStr).getDay()],
      sessions: dayLogs.length,
      calories: dayLogs.reduce((s, l) => s + Number(l.calories || 0), 0),
      steps: dayLogs.reduce((s, l) => s + Number(l.steps || 0), 0),
      duration: dayLogs.reduce((s, l) => s + Number(l.duration || 0), 0),
      distance: dayLogs.reduce((s, l) => s + Number(l.distance || 0), 0),
      water: dayLogs.reduce((s, l) => s + Number(l.water || 0), 0),
    })
  }
  return last7Days
}

export function getCoachingTip({ todayStats, weekStats, goals, logs }) {
  if (!logs.length) return 'Log your first workout to unlock personalized coaching.'
  if (todayStats.duration === 0) return 'A short 15 minute walk today would keep your rhythm alive.'
  if (todayStats.water < goals.water) return 'Hydration is behind target. Add water with your next session.'
  if (weekStats.totalSessions >= goals.workouts) return 'Weekly workout goal reached. Consider a light recovery session.'
  if (todayStats.steps < goals.steps * 0.5) return 'Steps are below pace. A relaxed evening walk can close the gap.'
  return 'Nice balance today. Keep the next session consistent, not necessarily harder.'
}
