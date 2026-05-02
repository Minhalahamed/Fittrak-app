import { useEffect, useState } from 'react'
import Dashboard from './Dashboard'
import LogWorkout from './LogWorkout'
import History from './History'
import Goals from './Goals'
import { DEFAULT_GOALS, DEFAULT_PROFILE, SEED_LOGS } from './constants'
import { exportToCSV, exportToJSON } from './utils'

const STORAGE_KEY = 'fittrack_logs'
const DARK_MODE_KEY = 'fittrack_darkmode'
const GOALS_KEY = 'fittrack_goals'
const PROFILE_KEY = 'fittrack_profile'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'DB' },
  { id: 'log', label: 'Log', icon: '+' },
  { id: 'history', label: 'History', icon: 'HI' },
  { id: 'goals', label: 'Goals', icon: 'GO' },
]

const readStored = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? { ...fallback, ...JSON.parse(saved) } : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [editingLog, setEditingLog] = useState(null)
  const [showMenu, setShowMenu] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(DARK_MODE_KEY) || 'false')
    } catch {
      return false
    }
  })
  const [goals, setGoals] = useState(() => readStored(GOALS_KEY, DEFAULT_GOALS))
  const [profile, setProfile] = useState(() => readStored(PROFILE_KEY, DEFAULT_PROFILE))
  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : SEED_LOGS
    } catch {
      return SEED_LOGS
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark-mode', darkMode)
    localStorage.setItem(DARK_MODE_KEY, JSON.stringify(darkMode))
  }, [darkMode])

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(logs)), [logs])
  useEffect(() => localStorage.setItem(GOALS_KEY, JSON.stringify(goals)), [goals])
  useEffect(() => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)), [profile])

  const addLog = (entry) => {
    if (editingLog) {
      setLogs(prev => prev.map(log => log.id === editingLog.id ? { ...entry, id: editingLog.id } : log))
      setEditingLog(null)
    } else {
      setLogs(prev => [{ ...entry, id: Date.now() }, ...prev])
    }
    setTab('dashboard')
  }

  const startEdit = (log) => {
    setEditingLog(log)
    setTab('log')
  }

  const duplicateLog = (log) => {
    setLogs(prev => [{ ...log, id: Date.now(), date: new Date().toISOString().split('T')[0] }, ...prev])
  }

  const importJSON = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!Array.isArray(parsed)) throw new Error('Expected an array of workouts')
        setLogs(parsed.map((log, index) => ({ ...log, id: log.id ?? Date.now() + index })))
        setShowMenu(false)
      } catch (error) {
        alert(`Import failed: ${error.message}`)
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const handleReset = () => {
    if (window.confirm('Reset workouts, goals, and profile to sample data?')) {
      setLogs(SEED_LOGS)
      setGoals(DEFAULT_GOALS)
      setProfile(DEFAULT_PROFILE)
      setEditingLog(null)
      setShowMenu(false)
    }
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div style={s.app}>
      <div className="app-container" style={s.container}>
        <header className="app-header" style={s.header}>
          <div className="app-header-left" style={s.headerLeft}>
            <p style={s.kicker}>Fitness tracker</p>
            <h1 style={s.appName}>FitTrack</h1>
            <p style={s.date}>{today} - {profile.target}</p>
          </div>
          <div className="app-header-actions" style={s.headerRight}>
            <div style={s.streak}>
              <span style={s.streakIcon}>ST</span>
              <div>
                <p style={s.streakNum}>{calcStreak(logs)}</p>
                <p style={s.streakLbl}>day streak</p>
              </div>
            </div>
            <button style={s.iconBtn} onClick={() => setDarkMode(!darkMode)} title="Toggle theme">
              {darkMode ? 'SUN' : 'MOON'}
            </button>
            <div style={s.menuContainer}>
              <button style={s.iconBtn} onClick={() => setShowMenu(!showMenu)} title="More options">
                ...
              </button>
              {showMenu && (
                <div style={s.dropdown}>
                  <button style={s.dropdownItem} onClick={() => { exportToJSON(logs, `fittrack-${dateStamp()}.json`); setShowMenu(false) }}>Export JSON</button>
                  <button style={s.dropdownItem} onClick={() => { exportToCSV(logs, `fittrack-${dateStamp()}.csv`); setShowMenu(false) }}>Export CSV</button>
                  <label style={s.dropdownItem}>
                    Import JSON
                    <input type="file" accept="application/json" onChange={importJSON} style={{ display: 'none' }} />
                  </label>
                  <div style={s.dropdownDivider} />
                  <button style={{ ...s.dropdownItem, color: 'var(--accent-danger)' }} onClick={handleReset}>Reset App</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <nav className="app-nav" style={s.nav}>
          {TABS.map(item => (
            <button
              key={item.id}
              className="nav-btn"
              style={{ ...s.navBtn, ...(tab === item.id ? s.navBtnActive : {}) }}
              onClick={() => {
                if (item.id !== 'log') setEditingLog(null)
                setTab(item.id)
              }}
            >
              <span style={s.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <main>
          {tab === 'dashboard' && <Dashboard logs={logs} goals={goals} profile={profile} />}
          {tab === 'log' && (
            <LogWorkout
              onAdd={addLog}
              profile={profile}
              editingLog={editingLog}
              onCancelEdit={() => {
                setEditingLog(null)
                setTab('history')
              }}
            />
          )}
          {tab === 'history' && (
            <History
              logs={logs}
              onDelete={(id) => setLogs(prev => prev.filter(log => log.id !== id))}
              onEdit={startEdit}
              onDuplicate={duplicateLog}
            />
          )}
          {tab === 'goals' && (
            <Goals
              goals={goals}
              profile={profile}
              onSaveGoals={setGoals}
              onSaveProfile={setProfile}
            />
          )}
        </main>
      </div>
    </div>
  )
}

function dateStamp() {
  return new Date().toISOString().split('T')[0]
}

function calcStreak(logs) {
  if (!logs.length) return 0
  const dates = [...new Set(logs.map(log => log.date))].sort().reverse()
  let streak = 0
  let current = new Date()
  current.setHours(0, 0, 0, 0)

  for (const date of dates) {
    const logDate = new Date(date + 'T00:00:00')
    const diff = Math.round((current - logDate) / 86400000)
    if (diff === 0 || diff === 1) {
      streak += 1
      current = logDate
    } else {
      break
    }
  }
  return streak
}

const s = {
  app: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    backgroundImage: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-soft) 100%)',
    transition: 'background-color 0.3s ease',
  },
  container: {
    maxWidth: 920,
    margin: '0 auto',
    padding: 'clamp(16px, 5vw, 32px) clamp(16px, 3vw, 24px) 80px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'clamp(24px, 5vw, 32px)',
    gap: 16,
    flexWrap: 'wrap',
  },
  headerLeft: { flex: 1, minWidth: 220 },
  headerRight: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  kicker: {
    color: 'var(--accent-primary)',
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  appName: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 'clamp(32px, 7vw, 46px)',
    fontWeight: 800,
    color: 'var(--text-primary)',
    lineHeight: 1,
  },
  date: { fontSize: 13, color: 'var(--text-muted)', marginTop: 8, fontWeight: 600 },
  streak: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 12,
    padding: '10px 14px',
    boxShadow: 'var(--shadow-sm)',
  },
  streakIcon: {
    background: 'rgba(245, 158, 11, 0.14)',
    color: '#b45309',
    borderRadius: 8,
    padding: '7px 6px',
    fontSize: 10,
    fontWeight: 900,
  },
  streakNum: { fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#f59e0b', lineHeight: 1 },
  streakLbl: { fontSize: 10, color: 'var(--text-muted)', marginTop: 3, fontWeight: 700 },
  iconBtn: {
    minWidth: 46,
    height: 42,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 12,
    color: 'var(--text-secondary)',
    fontSize: 11,
    fontWeight: 800,
    boxShadow: 'var(--shadow-sm)',
  },
  menuContainer: { position: 'relative' },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 12,
    boxShadow: 'var(--shadow-lg)',
    zIndex: 20,
    minWidth: 170,
    marginTop: 8,
    overflow: 'hidden',
  },
  dropdownItem: {
    display: 'block',
    width: '100%',
    padding: '12px 16px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 700,
    textAlign: 'left',
    cursor: 'pointer',
  },
  dropdownDivider: { height: 1, background: 'var(--border-color)', margin: '4px 0' },
  nav: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    background: 'var(--bg-secondary)',
    borderRadius: 14,
    padding: 6,
    marginBottom: 24,
    gap: 6,
    boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--border-color)',
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 44,
    borderRadius: 10,
    border: 'none',
    background: 'transparent',
    color: 'var(--text-muted)',
    fontWeight: 800,
    fontSize: 12,
  },
  navIcon: { fontSize: 10, fontWeight: 900 },
  navBtnActive: {
    background: 'rgba(22, 163, 74, 0.14)',
    color: 'var(--accent-primary)',
  },
}
