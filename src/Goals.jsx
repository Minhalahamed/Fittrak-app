import { useState } from 'react'

export default function Goals({ goals, profile, onSaveGoals, onSaveProfile }) {
  const [goalDraft, setGoalDraft] = useState(goals)
  const [profileDraft, setProfileDraft] = useState(profile)
  const [saved, setSaved] = useState(false)

  const setGoal = (key, value) => setGoalDraft(prev => ({ ...prev, [key]: value }))
  const setProfile = (key, value) => setProfileDraft(prev => ({ ...prev, [key]: value }))

  const bmi = Number(profileDraft.heightCm) > 0
    ? Number(profileDraft.weightKg) / ((Number(profileDraft.heightCm) / 100) ** 2)
    : 0

  const handleSave = () => {
    onSaveGoals({
      steps: Number(goalDraft.steps || 0),
      calories: Number(goalDraft.calories || 0),
      duration: Number(goalDraft.duration || 0),
      workouts: Number(goalDraft.workouts || 0),
      distance: Number(goalDraft.distance || 0),
      water: Number(goalDraft.water || 0),
    })
    onSaveProfile({
      name: profileDraft.name || 'Athlete',
      weightKg: Number(profileDraft.weightKg || 70),
      heightCm: Number(profileDraft.heightCm || 170),
      target: profileDraft.target || 'Build consistency',
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={s.wrap}>
      <section className="card goals-card" style={s.card}>
        <div style={s.head}>
          <div>
            <p style={s.kicker}>Profile</p>
            <h2 style={s.title}>Personal setup</h2>
          </div>
          <div style={s.bmiBox}>
            <span style={s.bmiValue}>{bmi ? bmi.toFixed(1) : '--'}</span>
            <span style={s.bmiLabel}>BMI</span>
          </div>
        </div>

        <div className="goals-grid" style={s.grid}>
          <Field label="Name" value={profileDraft.name} onChange={v => setProfile('name', v)} />
          <Field label="Weight (kg)" type="number" value={profileDraft.weightKg} onChange={v => setProfile('weightKg', v)} />
          <Field label="Height (cm)" type="number" value={profileDraft.heightCm} onChange={v => setProfile('heightCm', v)} />
          <label style={s.field}>
            <span style={s.label}>Main target</span>
            <select style={s.input} value={profileDraft.target} onChange={e => setProfile('target', e.target.value)}>
              <option>Build consistency</option>
              <option>Lose fat</option>
              <option>Gain strength</option>
              <option>Improve endurance</option>
              <option>Stay active</option>
            </select>
          </label>
        </div>
      </section>

      <section className="card goals-card" style={s.card}>
        <div style={s.head}>
          <div>
            <p style={s.kicker}>Daily and weekly</p>
            <h2 style={s.title}>Goal targets</h2>
          </div>
        </div>

        <div className="goals-grid" style={s.grid}>
          <Field label="Daily steps" type="number" value={goalDraft.steps} onChange={v => setGoal('steps', v)} />
          <Field label="Daily calories" type="number" value={goalDraft.calories} onChange={v => setGoal('calories', v)} />
          <Field label="Daily active minutes" type="number" value={goalDraft.duration} onChange={v => setGoal('duration', v)} />
          <Field label="Weekly workouts" type="number" value={goalDraft.workouts} onChange={v => setGoal('workouts', v)} />
          <Field label="Daily distance (km)" type="number" step="0.1" value={goalDraft.distance} onChange={v => setGoal('distance', v)} />
          <Field label="Daily water (L)" type="number" step="0.1" value={goalDraft.water} onChange={v => setGoal('water', v)} />
        </div>

        <button style={s.saveBtn} onClick={handleSave}>Save Goals</button>
        {saved && <p style={s.saved}>Saved successfully.</p>}
      </section>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', step }) {
  return (
    <label style={s.field}>
      <span style={s.label}>{label}</span>
      <input
        style={s.input}
        type={type}
        step={step}
        min={type === 'number' ? 0 : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  )
}

const s = {
  wrap: { display: 'grid', gap: 16, paddingBottom: 40 },
  card: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 16,
    boxShadow: 'var(--shadow-sm)',
    padding: 'clamp(20px, 4vw, 28px)',
  },
  head: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  kicker: {
    color: 'var(--accent-primary)',
    fontSize: 11,
    fontWeight: 900,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    color: 'var(--text-primary)',
    fontFamily: 'Syne, sans-serif',
    fontSize: 22,
    fontWeight: 800,
  },
  bmiBox: {
    minWidth: 84,
    borderRadius: 12,
    border: '1px solid var(--border-color)',
    background: 'var(--bg-primary)',
    padding: '10px 12px',
    textAlign: 'center',
  },
  bmiValue: { display: 'block', fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--accent-secondary)' },
  bmiLabel: { display: 'block', fontSize: 10, color: 'var(--text-muted)', fontWeight: 800, marginTop: 2 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 14,
  },
  field: { display: 'grid', gap: 8 },
  label: {
    color: 'var(--text-secondary)',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  input: {
    width: '100%',
    border: '1.5px solid var(--border-color)',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    borderRadius: 10,
    padding: '12px 14px',
    fontSize: 14,
    outline: 'none',
  },
  saveBtn: {
    width: '100%',
    marginTop: 22,
    border: 'none',
    borderRadius: 12,
    background: 'var(--accent-primary)',
    color: '#fff',
    padding: '14px 18px',
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: 15,
  },
  saved: {
    color: 'var(--accent-primary)',
    fontSize: 13,
    fontWeight: 700,
    textAlign: 'center',
    marginTop: 12,
  },
}
