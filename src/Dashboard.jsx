import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ACCENT, ACCENT2, ACCENT3 } from './constants'
import { calculateStats, generateWeeklyReport, getCoachingTip, getPersonalRecords } from './utils'

function StatCard({ label, value, unit, goal, color }) {
  const pct = goal ? Math.min(100, Math.round((Number(value || 0) / goal) * 100)) : null
  return (
    <div className="card" style={s.statCard}>
      <div style={s.statTop}>
        <span style={{ ...s.statDot, background: color }} />
        {pct !== null && <span style={{ ...s.percent, color, background: color + '18' }}>{pct}%</span>}
      </div>
      <p style={s.statValue}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
      <p style={s.statUnit}>{unit}</p>
      <p style={s.statLabel}>{label}</p>
      {pct !== null && (
        <div style={s.progressTrack}>
          <div style={{ ...s.progressFill, width: `${pct}%`, background: color }} />
        </div>
      )}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={s.tooltip}>
      <p style={s.tooltipLabel}>{label}</p>
      {payload.map(item => (
        <p key={item.name} style={{ color: item.color, fontSize: 13, fontWeight: 800 }}>
          {item.name}: {Number(item.value).toLocaleString()}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard({ logs, goals, profile }) {
  const today = new Date().toISOString().split('T')[0]
  const todayLogs = logs.filter(log => log.date === today)
  const todayStats = todayLogs.reduce(
    (acc, log) => ({
      steps: acc.steps + Number(log.steps || 0),
      calories: acc.calories + Number(log.calories || 0),
      duration: acc.duration + Number(log.duration || 0),
      distance: acc.distance + Number(log.distance || 0),
      water: acc.water + Number(log.water || 0),
    }),
    { steps: 0, calories: 0, duration: 0, distance: 0, water: 0 }
  )

  const weekly = generateWeeklyReport(logs)
  const weekStats = calculateStats(logs, 7)
  const records = getPersonalRecords(logs)
  const tip = getCoachingTip({ todayStats, weekStats, goals, logs })
  const weeklyCompletion = Math.min(100, Math.round((weekStats.totalSessions / goals.workouts) * 100))

  const exerciseDist = Object.entries(logs.reduce((acc, log) => {
    acc[log.exercise] = (acc[log.exercise] || 0) + 1
    return acc
  }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const distColors = [ACCENT, ACCENT2, ACCENT3, '#7c3aed', '#dc2626']

  return (
    <div style={{ paddingBottom: 40 }}>
      <section style={s.coachCard} className="card dashboard-coach">
        <div>
          <p style={s.kicker}>Coach insight</p>
          <h2 style={s.coachTitle}>Hi {profile.name || 'Athlete'}, stay on target.</h2>
          <p style={s.coachText}>{tip}</p>
        </div>
        <div style={s.weekGoal}>
          <span style={s.weekGoalValue}>{weeklyCompletion}%</span>
          <span style={s.weekGoalLabel}>weekly goal</span>
        </div>
      </section>

      <h2 style={s.sectionTitle}>Today's Summary</h2>
      <div className="dashboard-stats-grid" style={s.statsGrid}>
        <StatCard label="Steps" value={todayStats.steps} unit={`${goals.steps.toLocaleString()} goal`} goal={goals.steps} color={ACCENT} />
        <StatCard label="Calories" value={todayStats.calories} unit={`${goals.calories} kcal goal`} goal={goals.calories} color={ACCENT3} />
        <StatCard label="Minutes" value={todayStats.duration} unit={`${goals.duration} min goal`} goal={goals.duration} color={ACCENT2} />
        <StatCard label="Distance" value={todayStats.distance.toFixed(1)} unit={`${goals.distance} km goal`} goal={goals.distance} color="#7c3aed" />
        <StatCard label="Water" value={todayStats.water.toFixed(1)} unit={`${goals.water} L goal`} goal={goals.water} color="#0891b2" />
      </div>

      <h2 style={s.sectionTitle}>Weekly Trends</h2>
      <div className="dashboard-chart-grid" style={s.chartGrid}>
        <div style={s.chartCard} className="card">
          <ChartHeader label="Calories" value={`${weekStats.totalCalories.toLocaleString()} kcal`} color={ACCENT3} />
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={weekly} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ACCENT3} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={ACCENT3} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="dayName" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="calories" name="Calories" stroke={ACCENT3} strokeWidth={2.5} fill="url(#calGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={s.chartCard} className="card">
          <ChartHeader label="Steps" value={`${weekStats.totalSteps.toLocaleString()} steps`} color={ACCENT} />
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={weekly} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="dayName" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="steps" name="Steps" radius={[6, 6, 0, 0]}>
                {weekly.map((_, index) => <Cell key={index} fill={index === 6 ? ACCENT : ACCENT + '88'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={s.chartCard} className="card">
          <ChartHeader label="Distance and minutes" value={`${weekStats.totalDistance.toFixed(1)} km`} color={ACCENT2} />
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={weekly} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="dayName" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="duration" name="Minutes" stroke={ACCENT2} strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="distance" name="Distance" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <h2 style={s.sectionTitle}>Personal Records</h2>
      <div className="dashboard-records-grid" style={s.recordsGrid}>
        <Record title="Longest workout" log={records?.longestWorkout} value={records?.longestWorkout ? `${records.longestWorkout.duration} min` : '--'} />
        <Record title="Biggest burn" log={records?.biggestBurn} value={records?.biggestBurn ? `${records.biggestBurn.calories} kcal` : '--'} />
        <Record title="Most steps" log={records?.mostSteps} value={records?.mostSteps ? Number(records.mostSteps.steps || 0).toLocaleString() : '--'} />
        <Record title="Longest distance" log={records?.longestDistance} value={records?.longestDistance ? `${Number(records.longestDistance.distance || 0).toFixed(1)} km` : '--'} />
      </div>

      {exerciseDist.length > 0 && (
        <>
          <h2 style={s.sectionTitle}>Activity Breakdown</h2>
          <div style={s.chartCard} className="card">
            {exerciseDist.map(([name, count], index) => {
              const pct = Math.round((count / exerciseDist[0][1]) * 100)
              return (
                <div key={name} style={{ marginBottom: index < exerciseDist.length - 1 ? 14 : 0 }}>
                  <div style={s.breakdownTop}>
                    <span style={s.breakdownName}>{name}</span>
                    <span style={s.breakdownCount}>{count} session{count > 1 ? 's' : ''}</span>
                  </div>
                  <div style={s.breakdownTrack}>
                    <div style={{ ...s.breakdownFill, width: `${pct}%`, background: distColors[index] }} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function ChartHeader({ label, value, color }) {
  return (
    <div style={s.chartHead}>
      <span style={s.chartLabel}>{label}</span>
      <span style={{ ...s.chartValue, color }}>{value}</span>
    </div>
  )
}

function Record({ title, value, log }) {
  return (
    <div style={s.recordCard} className="card">
      <p style={s.recordTitle}>{title}</p>
      <p style={s.recordValue}>{value}</p>
      <p style={s.recordMeta}>{log ? `${log.exercise} on ${log.date}` : 'No data yet'}</p>
    </div>
  )
}

const axisTick = { fontSize: 11, fill: 'var(--text-muted)' }

const s = {
  coachCard: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 16,
    padding: 'clamp(20px, 4vw, 26px)',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    justifyContent: 'space-between',
    gap: 18,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  kicker: { color: 'var(--accent-primary)', fontSize: 11, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 7 },
  coachTitle: { color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif', fontSize: 'clamp(20px, 4vw, 28px)', fontWeight: 800 },
  coachText: { color: 'var(--text-secondary)', fontSize: 14, marginTop: 8, maxWidth: 560, lineHeight: 1.5 },
  weekGoal: {
    width: 110,
    height: 110,
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    alignContent: 'center',
    border: '10px solid rgba(22, 163, 74, 0.18)',
    background: 'var(--bg-primary)',
  },
  weekGoalValue: { fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--accent-primary)' },
  weekGoalLabel: { color: 'var(--text-muted)', fontSize: 10, fontWeight: 800, textTransform: 'uppercase' },
  sectionTitle: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 14,
    fontWeight: 800,
    color: 'var(--text-secondary)',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 16,
    marginTop: 30,
  },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 },
  statCard: {
    background: 'var(--bg-secondary)',
    borderRadius: 14,
    padding: 18,
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)',
  },
  statTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  statDot: { width: 12, height: 12, borderRadius: '50%' },
  percent: { fontSize: 11, fontWeight: 900, padding: '3px 8px', borderRadius: 20 },
  statValue: { fontSize: 28, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)', lineHeight: 1 },
  statUnit: { fontSize: 12, color: 'var(--text-muted)', marginTop: 5, fontWeight: 700 },
  statLabel: { fontSize: 12, fontWeight: 800, color: 'var(--text-secondary)', marginTop: 9 },
  progressTrack: { marginTop: 12, height: 5, background: 'var(--border-color)', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5, transition: 'width 0.5s ease' },
  chartGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 },
  chartCard: {
    background: 'var(--bg-secondary)',
    borderRadius: 16,
    padding: '18px 16px 14px',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)',
  },
  chartHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10 },
  chartLabel: { fontSize: 12, color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6 },
  chartValue: { fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800 },
  tooltip: { background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 10, padding: '10px 12px', boxShadow: 'var(--shadow-md)' },
  tooltipLabel: { color: 'var(--text-muted)', fontSize: 12, marginBottom: 6, fontWeight: 800 },
  recordsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 },
  recordCard: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 14,
    padding: 16,
    boxShadow: 'var(--shadow-sm)',
  },
  recordTitle: { color: 'var(--text-muted)', fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.6 },
  recordValue: { color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, marginTop: 8 },
  recordMeta: { color: 'var(--text-secondary)', fontSize: 12, marginTop: 6, fontWeight: 600 },
  breakdownTop: { display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 7 },
  breakdownName: { fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' },
  breakdownCount: { fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 },
  breakdownTrack: { height: 8, background: 'var(--border-color)', borderRadius: 8, overflow: 'hidden' },
  breakdownFill: { height: '100%', borderRadius: 8, transition: 'width 0.5s ease' },
}
