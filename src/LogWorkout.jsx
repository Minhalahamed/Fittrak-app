import { useEffect, useMemo, useState } from 'react'
import { EXERCISE_TYPES, INTENSITY } from './constants'

const today = () => new Date().toISOString().split('T')[0]

const empty = () => ({
  date: today(),
  exercise: 'Running',
  duration: 30,
  distance: 0,
  water: 0.5,
  steps: 0,
  calories: 0,
  intensity: 'Moderate',
  effort: 5,
  notes: '',
})

export default function LogWorkout({ onAdd, profile, editingLog, onCancelEdit }) {
  const [form, setForm] = useState(editingLog || empty())
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(editingLog || empty())
    setErrors({})
  }, [editingLog])

  const selectedType = EXERCISE_TYPES.find(type => type.label === form.exercise)
  const estimate = useMemo(() => {
    const met = selectedType?.met ?? 5
    const weightKg = Number(profile.weightKg || 70)
    return Math.round((met * weightKg * Number(form.duration || 0)) / 60)
  }, [form.duration, profile.weightKg, selectedType?.met])

  const set = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.exercise) nextErrors.exercise = 'Select an exercise'
    if (!form.duration || Number(form.duration) <= 0) nextErrors.duration = 'Enter a valid duration'
    if (Number(form.duration) > 360) nextErrors.duration = 'Keep a session under 360 minutes'
    if (Number(form.calories) < 0) nextErrors.calories = 'Cannot be negative'
    if (Number(form.steps) < 0) nextErrors.steps = 'Cannot be negative'
    if (Number(form.distance) < 0) nextErrors.distance = 'Cannot be negative'
    if (Number(form.water) < 0) nextErrors.water = 'Cannot be negative'
    return nextErrors
  }

  const handleSubmit = () => {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    onAdd({
      ...form,
      duration: Number(form.duration),
      distance: Number(form.distance || 0),
      water: Number(form.water || 0),
      steps: Number(form.steps || 0),
      calories: Number(form.calories || 0) || estimate,
      effort: Number(form.effort || 5),
      notes: form.notes.trim(),
    })

    setForm(empty())
    setSuccess(true)
    setTimeout(() => setSuccess(false), 2200)
  }

  return (
    <div style={{ paddingBottom: 40 }}>
      <div style={s.card} className="card scale-in workout-card">
        <div style={s.head}>
          <div>
            <p style={s.kicker}>{editingLog ? 'Update session' : 'New session'}</p>
            <h2 style={s.cardTitle}>{editingLog ? 'Edit Workout' : 'Log Workout'}</h2>
          </div>
          {editingLog && <button style={s.ghostBtn} onClick={onCancelEdit}>Cancel</button>}
        </div>

        <label style={s.label}>Exercise Type</label>
        <div className="workout-exercise-grid" style={s.exerciseGrid}>
          {EXERCISE_TYPES.map(type => (
            <button
              key={type.label}
              type="button"
              style={{ ...s.exerciseBtn, ...(form.exercise === type.label ? s.exerciseBtnActive : {}) }}
              onClick={() => set('exercise', type.label)}
            >
              <span style={s.exerciseIcon}>{type.icon}</span>
              <span style={s.exerciseLabel}>{type.label}</span>
            </button>
          ))}
        </div>

        <div className="form-row" style={s.row}>
          <Field label="Date" type="date" max={today()} value={form.date} onChange={value => set('date', value)} />
          <Field label="Duration (min)" type="number" min="1" max="360" value={form.duration} error={errors.duration} onChange={value => set('duration', value)} />
        </div>

        <div className="form-row" style={s.row}>
          <Field label="Distance (km)" type="number" step="0.1" min="0" value={form.distance} error={errors.distance} onChange={value => set('distance', value)} />
          <Field label="Water (L)" type="number" step="0.1" min="0" value={form.water} error={errors.water} onChange={value => set('water', value)} />
        </div>

        <div className="form-row" style={s.row}>
          <Field label="Steps" type="number" min="0" value={form.steps || ''} error={errors.steps} onChange={value => set('steps', value)} />
          <Field label="Calories" type="number" min="0" placeholder="Auto" value={form.calories || ''} error={errors.calories} onChange={value => set('calories', value)} />
        </div>

        <label style={s.label}>Intensity</label>
        <div style={s.segmentRow}>
          {INTENSITY.map(level => (
            <button
              key={level}
              type="button"
              style={{ ...s.segmentBtn, ...(form.intensity === level ? s.segmentActive : {}) }}
              onClick={() => set('intensity', level)}
            >
              {level}
            </button>
          ))}
        </div>

        <label style={s.label}>Effort: {form.effort}/10</label>
        <input
          style={s.range}
          type="range"
          min="1"
          max="10"
          value={form.effort}
          onChange={event => set('effort', event.target.value)}
        />

        <label style={s.label}>Notes</label>
        <textarea
          style={s.textarea}
          rows={3}
          placeholder="How did it feel?"
          value={form.notes}
          onChange={event => set('notes', event.target.value)}
        />

        {!Number(form.calories) && Number(form.duration) > 0 && (
          <div style={s.calcPreview}>
            Estimated burn: <strong>{estimate} kcal</strong> using {profile.weightKg || 70} kg body weight.
          </div>
        )}

        <button style={s.submitBtn} onClick={handleSubmit}>
          {editingLog ? 'Save Changes' : 'Log Workout'}
        </button>

        {success && <div style={s.successBanner} className="fade-up">Workout saved successfully.</div>}
      </div>
    </div>
  )
}

function Field({ label, error, onChange, ...props }) {
  return (
    <div style={{ flex: 1, minWidth: 180 }}>
      <label style={s.label}>{label}</label>
      <input
        style={{ ...s.input, ...(error ? s.inputError : {}) }}
        onChange={event => onChange(event.target.value)}
        {...props}
      />
      {error && <p style={s.errorText}>{error}</p>}
    </div>
  )
}

const s = {
  card: {
    background: 'var(--bg-secondary)',
    borderRadius: 16,
    padding: 'clamp(22px, 5vw, 30px)',
    boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--border-color)',
  },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 },
  kicker: { color: 'var(--accent-primary)', fontSize: 11, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 },
  cardTitle: { fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' },
  ghostBtn: {
    border: '1px solid var(--border-color)',
    background: 'var(--bg-primary)',
    color: 'var(--text-secondary)',
    borderRadius: 10,
    padding: '9px 12px',
    fontWeight: 800,
  },
  label: {
    display: 'block',
    fontSize: 11,
    letterSpacing: 0.7,
    color: 'var(--text-secondary)',
    fontWeight: 800,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 18,
  },
  exerciseGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
    gap: 10,
  },
  exerciseBtn: {
    display: 'grid',
    placeItems: 'center',
    gap: 7,
    minHeight: 76,
    padding: '12px 8px',
    borderRadius: 12,
    border: '1.5px solid var(--border-color)',
    background: 'var(--bg-primary)',
    color: 'var(--text-secondary)',
  },
  exerciseBtnActive: {
    background: 'rgba(22, 163, 74, 0.12)',
    border: '1.5px solid var(--accent-primary)',
    color: 'var(--accent-primary)',
  },
  exerciseIcon: { fontSize: 11, fontWeight: 900, letterSpacing: 0.4 },
  exerciseLabel: { fontSize: 12, fontWeight: 800, textAlign: 'center' },
  row: { display: 'flex', gap: 14, flexWrap: 'wrap' },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: '1.5px solid var(--border-color)',
    fontSize: 14,
    color: 'var(--text-primary)',
    background: 'var(--bg-primary)',
    outline: 'none',
  },
  inputError: { border: '1.5px solid var(--accent-danger)', background: 'rgba(239, 68, 68, 0.06)' },
  errorText: { color: 'var(--accent-danger)', fontSize: 12, marginTop: 6, fontWeight: 700 },
  segmentRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 8,
    background: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: 12,
    padding: 5,
  },
  segmentBtn: {
    border: 'none',
    borderRadius: 9,
    background: 'transparent',
    color: 'var(--text-muted)',
    padding: '10px 12px',
    fontWeight: 800,
  },
  segmentActive: { background: 'var(--bg-secondary)', color: 'var(--accent-primary)', boxShadow: 'var(--shadow-sm)' },
  range: { width: '100%', accentColor: 'var(--accent-primary)' },
  textarea: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: '1.5px solid var(--border-color)',
    fontSize: 14,
    color: 'var(--text-primary)',
    background: 'var(--bg-primary)',
    resize: 'vertical',
    outline: 'none',
    lineHeight: 1.5,
  },
  calcPreview: {
    marginTop: 16,
    background: 'rgba(245, 158, 11, 0.12)',
    border: '1px solid rgba(245, 158, 11, 0.28)',
    borderRadius: 10,
    padding: '12px 14px',
    fontSize: 13,
    color: 'var(--text-secondary)',
    fontWeight: 700,
  },
  submitBtn: {
    marginTop: 24,
    width: '100%',
    padding: '14px 20px',
    borderRadius: 12,
    border: 'none',
    background: 'var(--accent-primary)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 800,
    fontFamily: 'Syne, sans-serif',
  },
  successBanner: {
    marginTop: 14,
    background: 'rgba(22, 163, 74, 0.12)',
    border: '1px solid rgba(22, 163, 74, 0.28)',
    borderRadius: 10,
    padding: '12px 14px',
    color: 'var(--accent-primary)',
    fontSize: 13,
    fontWeight: 800,
    textAlign: 'center',
  },
}
