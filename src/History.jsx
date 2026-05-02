import { useMemo, useState } from 'react'
import { EXERCISE_TYPES } from './constants'

const INTENSITY_COLORS = {
  Low: { bg: '#dcfce7', text: '#15803d' },
  Moderate: { bg: '#fef3c7', text: '#b45309' },
  High: { bg: '#fee2e2', text: '#dc2626' },
}

const fmt = (date) => new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

export default function History({ logs, onDelete, onEdit, onDuplicate }) {
  const [filterEx, setFilterEx] = useState('All')
  const [confirmId, setConfirmId] = useState(null)
  const [sortOrder, setSortOrder] = useState('newest')
  const [query, setQuery] = useState('')

  const exercises = ['All', ...Array.from(new Set(logs.map(log => log.exercise)))]
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return logs
      .filter(log => filterEx === 'All' || log.exercise === filterEx)
      .filter(log => {
        if (!normalizedQuery) return true
        return [log.exercise, log.intensity, log.notes, log.date]
          .filter(Boolean)
          .some(value => String(value).toLowerCase().includes(normalizedQuery))
      })
      .sort((a, b) => {
        if (sortOrder === 'calories') return Number(b.calories || 0) - Number(a.calories || 0)
        if (sortOrder === 'duration') return Number(b.duration || 0) - Number(a.duration || 0)
        return sortOrder === 'newest'
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date)
      })
  }, [filterEx, logs, query, sortOrder])

  const weekTotal = useMemo(() => {
    const now = new Date()
    const weekAgo = new Date(now)
    weekAgo.setDate(now.getDate() - 7)
    return logs.filter(log => new Date(log.date + 'T00:00:00') >= weekAgo).reduce(
      (acc, log) => ({
        calories: acc.calories + Number(log.calories || 0),
        sessions: acc.sessions + 1,
        duration: acc.duration + Number(log.duration || 0),
        distance: acc.distance + Number(log.distance || 0),
      }),
      { calories: 0, sessions: 0, duration: 0, distance: 0 }
    )
  }, [logs])

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="history-week-strip" style={s.weekStrip}>
        <WeekStat value={weekTotal.sessions} label="Sessions" />
        <WeekStat value={weekTotal.calories.toLocaleString()} label="kcal burned" />
        <WeekStat value={weekTotal.duration} label="min active" />
        <WeekStat value={weekTotal.distance.toFixed(1)} label="km moved" />
      </div>

      <div className="history-toolbar" style={s.toolbar}>
        <input
          style={s.search}
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search workouts, notes, dates..."
        />
        <select style={s.sortSelect} value={sortOrder} onChange={event => setSortOrder(event.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="calories">Highest calories</option>
          <option value="duration">Longest duration</option>
        </select>
      </div>

      <div className="history-filters" style={s.filterScroll}>
        {exercises.map(exercise => (
          <button
            key={exercise}
            style={{ ...s.filterBtn, ...(filterEx === exercise ? s.filterActive : {}) }}
            onClick={() => setFilterEx(exercise)}
          >
            {exercise !== 'All' && <span style={s.filterIcon}>{getIcon(exercise)}</span>}
            {exercise}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={s.empty}>
          <p style={s.emptyTitle}>No matching workouts</p>
          <p style={s.emptyText}>Try another search or filter.</p>
        </div>
      ) : (
        <div style={s.list}>
          {filtered.map(log => {
            const colors = INTENSITY_COLORS[log.intensity] ?? { bg: '#f1f5f9', text: '#475569' }
            return (
              <article key={log.id} className="log-row" style={s.logRow}>
                <div style={s.logIcon}>{getIcon(log.exercise)}</div>
                <div style={s.logMain}>
                  <div style={s.logTop}>
                    <span style={s.logName}>{log.exercise}</span>
                    <span style={{ ...s.badge, background: colors.bg, color: colors.text }}>{log.intensity}</span>
                    {Number(log.effort) > 0 && <span style={s.effort}>Effort {log.effort}/10</span>}
                  </div>
                  <p style={s.logDate}>{fmt(log.date)}</p>
                  {log.notes && <p style={s.logNotes}>{log.notes}</p>}
                </div>

                <div style={s.logStats}>
                  <MiniStat value={log.duration} label="min" />
                  <MiniStat value={log.calories} label="kcal" highlight="#f59e0b" />
                  {Number(log.distance) > 0 && <MiniStat value={Number(log.distance).toFixed(1)} label="km" highlight="#2563eb" />}
                  {Number(log.steps) > 0 && <MiniStat value={Number(log.steps).toLocaleString()} label="steps" highlight="#16a34a" />}
                </div>

                <div style={s.actions}>
                  <button style={s.actionBtn} onClick={() => onEdit(log)}>Edit</button>
                  <button style={s.actionBtn} onClick={() => onDuplicate(log)}>Copy</button>
                  {confirmId === log.id ? (
                    <>
                      <button style={s.confirmBtn} onClick={() => { onDelete(log.id); setConfirmId(null) }}>Yes</button>
                      <button style={s.cancelBtn} onClick={() => setConfirmId(null)}>No</button>
                    </>
                  ) : (
                    <button style={s.deleteBtn} onClick={() => setConfirmId(log.id)}>Delete</button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

function WeekStat({ value, label }) {
  return (
    <div style={s.weekStat}>
      <span style={s.weekVal}>{value}</span>
      <span style={s.weekLbl}>{label}</span>
    </div>
  )
}

function MiniStat({ value, label, highlight }) {
  return (
    <div style={s.logStat}>
      <span style={{ ...s.logStatVal, ...(highlight ? { color: highlight } : {}) }}>{value}</span>
      <span style={s.logStatLbl}>{label}</span>
    </div>
  )
}

function getIcon(name) {
  return EXERCISE_TYPES.find(type => type.label === name)?.icon ?? 'MOVE'
}

const s = {
  weekStrip: {
    background: 'var(--bg-secondary)',
    borderRadius: 16,
    padding: '16px 18px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
    gap: 12,
    marginBottom: 18,
    boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--border-color)',
  },
  weekStat: { textAlign: 'center', borderRight: '1px solid var(--border-color)' },
  weekVal: { display: 'block', fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--accent-primary)' },
  weekLbl: { display: 'block', fontSize: 10, color: 'var(--text-muted)', letterSpacing: 0.5, marginTop: 4, fontWeight: 800, textTransform: 'uppercase' },
  toolbar: { display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' },
  search: {
    flex: 1,
    minWidth: 220,
    border: '1.5px solid var(--border-color)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    borderRadius: 10,
    padding: '11px 13px',
    fontSize: 14,
    outline: 'none',
  },
  sortSelect: {
    border: '1.5px solid var(--border-color)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    borderRadius: 10,
    padding: '11px 13px',
    fontSize: 13,
    fontWeight: 700,
    outline: 'none',
  },
  filterScroll: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 },
  filterBtn: {
    padding: '8px 12px',
    borderRadius: 20,
    border: '1.5px solid var(--border-color)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-secondary)',
    fontSize: 12,
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  },
  filterActive: { background: 'var(--accent-primary)', border: '1.5px solid var(--accent-primary)', color: '#fff' },
  filterIcon: { fontSize: 9, fontWeight: 900 },
  list: { display: 'grid', gap: 12 },
  logRow: {
    display: 'grid',
    gridTemplateColumns: '56px minmax(180px, 1fr) auto auto',
    alignItems: 'center',
    gap: 14,
    background: 'var(--bg-secondary)',
    borderRadius: 14,
    padding: '14px 16px',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)',
  },
  logIcon: {
    width: 48,
    height: 48,
    background: 'var(--bg-primary)',
    borderRadius: 12,
    display: 'grid',
    placeItems: 'center',
    border: '1px solid var(--border-color)',
    color: 'var(--accent-primary)',
    fontSize: 10,
    fontWeight: 900,
  },
  logMain: { minWidth: 0 },
  logTop: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  logName: { fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' },
  badge: { fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20 },
  effort: { color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 },
  logDate: { fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 },
  logNotes: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 5 },
  logStats: { display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'flex-end' },
  logStat: { textAlign: 'center', minWidth: 46 },
  logStatVal: { display: 'block', fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' },
  logStatLbl: { fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontWeight: 800 },
  actions: { display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' },
  actionBtn: {
    border: '1px solid var(--border-color)',
    background: 'var(--bg-primary)',
    color: 'var(--text-secondary)',
    borderRadius: 8,
    padding: '7px 9px',
    fontSize: 11,
    fontWeight: 800,
  },
  deleteBtn: {
    border: 'none',
    background: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--accent-danger)',
    borderRadius: 8,
    padding: '7px 9px',
    fontSize: 11,
    fontWeight: 800,
  },
  confirmBtn: { border: 'none', background: 'var(--accent-danger)', color: '#fff', borderRadius: 8, padding: '7px 9px', fontSize: 11, fontWeight: 800 },
  cancelBtn: { border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-secondary)', borderRadius: 8, padding: '7px 9px', fontSize: 11, fontWeight: 800 },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 16,
  },
  emptyTitle: { color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20 },
  emptyText: { color: 'var(--text-muted)', marginTop: 8, fontSize: 14 },
}
