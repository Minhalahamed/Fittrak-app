export const EXERCISE_TYPES = [
  { label: 'Running', icon: 'RUN', met: 9.8, stepBased: true },
  { label: 'Cycling', icon: 'BIKE', met: 7.5, stepBased: false },
  { label: 'Swimming', icon: 'SWIM', met: 8.0, stepBased: false },
  { label: 'Weight Training', icon: 'LIFT', met: 5.0, stepBased: false },
  { label: 'Yoga', icon: 'YOGA', met: 3.0, stepBased: false },
  { label: 'HIIT', icon: 'HIIT', met: 10.0, stepBased: true },
  { label: 'Walking', icon: 'WALK', met: 3.5, stepBased: true },
  { label: 'Jump Rope', icon: 'JUMP', met: 11.0, stepBased: true },
  { label: 'Basketball', icon: 'BALL', met: 8.0, stepBased: true },
  { label: 'Football', icon: 'FOOT', met: 7.0, stepBased: true },
]

export const INTENSITY = ['Low', 'Moderate', 'High']

export const DEFAULT_GOALS = {
  steps: 10000,
  calories: 500,
  duration: 60,
  workouts: 5,
  distance: 5,
  water: 2,
}

export const DEFAULT_PROFILE = {
  name: 'Athlete',
  weightKg: 70,
  heightCm: 170,
  target: 'Build consistency',
}

export const ACCENT = '#16a34a'
export const ACCENT2 = '#2563eb'
export const ACCENT3 = '#f59e0b'
export const ACCENT4 = '#ef4444'

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

export const SEED_LOGS = [
  { id: 1, date: daysAgo(6), exercise: 'Running', duration: 35, distance: 5.2, water: 0.5, steps: 5800, calories: 340, intensity: 'High', effort: 8, notes: 'Morning run' },
  { id: 2, date: daysAgo(5), exercise: 'Weight Training', duration: 50, distance: 0, water: 0.7, steps: 1200, calories: 250, intensity: 'Moderate', effort: 7, notes: '' },
  { id: 3, date: daysAgo(4), exercise: 'Cycling', duration: 45, distance: 13.4, water: 0.6, steps: 0, calories: 310, intensity: 'Moderate', effort: 6, notes: 'Outdoor ride' },
  { id: 4, date: daysAgo(3), exercise: 'HIIT', duration: 25, distance: 1.2, water: 0.8, steps: 3200, calories: 420, intensity: 'High', effort: 9, notes: '' },
  { id: 5, date: daysAgo(2), exercise: 'Yoga', duration: 40, distance: 0, water: 0.4, steps: 500, calories: 120, intensity: 'Low', effort: 4, notes: 'Evening stretch' },
  { id: 6, date: daysAgo(1), exercise: 'Running', duration: 40, distance: 6.1, water: 0.6, steps: 6500, calories: 380, intensity: 'High', effort: 8, notes: 'Park run' },
  { id: 7, date: daysAgo(0), exercise: 'Walking', duration: 30, distance: 2.8, water: 0.3, steps: 4000, calories: 150, intensity: 'Low', effort: 3, notes: '' },
]
