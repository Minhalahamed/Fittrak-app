# 🏋️ FitTrack — Fitness Tracker App | CodeAlpha Task 3

A fully-featured fitness tracking app built with **React + Vite + Recharts**.

## ✨ Features

### 📊 Dashboard
- Today's summary — Steps, Calories, Duration, Workouts
- Goal progress bars (10,000 steps / 500 kcal / 60 min daily goals)
- Weekly calories area chart
- Weekly steps bar chart
- Weekly active minutes chart
- Activity breakdown (most-used exercises)
- 🔥 Day streak tracker

### ➕ Log Workout
- 10 exercise types with icons (Running, HIIT, Yoga, Swimming, etc.)
- Manual entry: duration, steps, calories
- Auto-calculates calories using MET formula if left blank
- Intensity level (Low / Moderate / High)
- Optional notes field

### 📋 History
- Full workout log with filter by exercise type
- Sort newest/oldest
- Weekly summary strip (sessions, kcal, minutes)
- Delete individual entries

## 🚀 Getting Started

```bash
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 🛠️ Tech Stack
- React 18
- Vite 5
- Recharts 2 (AreaChart, BarChart, Cell)
- localStorage (no backend needed)

## 📁 Project Structure
```
src/
├── main.jsx          # Entry point
├── App.jsx           # Root — navigation + state
├── Dashboard.jsx     # Charts + stat cards
├── LogWorkout.jsx    # Workout entry form
├── History.jsx       # Log list + filters
├── constants.js      # Exercise types, goals, seed data
└── index.css         # Global styles + animations
```

## 🔢 Calorie Auto-Calculation
Uses the **MET (Metabolic Equivalent of Task)** formula:
```
Calories = (MET × weight_kg × duration_min) / 60
```
Default weight assumed: 70 kg. Override by entering calories manually.

## 📌 CodeAlpha Internship
**Task 3 — Fitness Tracker App**  
GitHub repo: `CodeAlpha_FitnessTrackerApp`
