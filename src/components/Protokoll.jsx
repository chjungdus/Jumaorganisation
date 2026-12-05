import { useState, useEffect, useRef, useMemo } from 'react'
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useGoals } from '../useGoals'
import {
  KATEGORIEN, AUFGABEN, TAEGLICHE_AUFGABEN, WATER_GOAL, WATER_MAX,
  taskFraction, isTaskDone, dayPercent,
} from '../protocolData'
import {
  Sunrise, Sun, Moon, CalendarDays, Flame, Play, Pause, RotateCcw,
  Droplets, ChevronDown, Plus, Minus, Sparkles, Trophy, Dumbbell,
} from 'lucide-react'
import './Protokoll.css'

const ICONS = { Sunrise, Sun, Moon, CalendarDays }
const COL = 'protokoll'
const PERSON = 'Mateo'
const CACHE_KEY = 'protokoll-cache-v1'
const TIMER_KEY = 'protokoll-timer-v1'
const TAB_KEY = 'protokoll-tab'

// ── Datum ─────────────────────────────────────────
const pad = n => String(n).padStart(2, '0')
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parse = s => new Date(s + 'T00:00:00')
function addDays(s, n) { const d = parse(s); d.setDate(d.getDate() + n); return ds(d) }
function mondayOf(s) { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ds(d) }
function diffDays(a, b) { return Math.round((parse(b) - parse(a)) / 86400000) }
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const fmtTime = sec => { const s = Math.ceil(sec); return `${Math.floor(s / 60)}:${pad(s % 60)}` }
const fmtLiter = ml => (ml / 1000).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const buzz = p => { try { navigator.vibrate?.(p) } catch { /* nicht unterstützt */ } }

function defaultTab() {
  try {
    const saved = sessionStorage.getItem(TAB_KEY)
    if (saved && KATEGORIEN.some(k => k.id === saved)) return saved
  } catch { /* egal */ }
  const h = new Date().getHours()
  if (h < 11) return 'morgens'
  if (h < 18) return 'tag'
  return 'abends'
}

function readJSON(key) {
  try { return JSON.parse(localStorage.getItem(key)) || null } catch { return null }
}
function writeJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch { /* voll / privat */ }
}

// ── Hooks ─────────────────────────────────────────

// Aktuelles Datum, springt um Mitternacht automatisch weiter (Auto-Reset)
function useToday() {
  const [today, setToday] = useState(() => ds(new Date()))
  useEffect(() => {
    const check = () => setToday(t => { const n = ds(new Date()); return n !== t ? n : t })
    const iv = setInterval(check, 15000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearInterval(iv)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])
  return today
}

// Feder-Physik für Zahlen (Ring, Prozentanzeige)
function useSpring(target, stiffness = 120, damping = 14) {
  const [value, setValue] = useState(0)
  const st = useRef({ x: 0, v: 0, raf: 0 })
  useEffect(() => {
    const s = st.current
    let last = performance.now()
    const step = now => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const force = -stiffness * (s.x - target) - damping * s.v
      s.v += force * dt
      s.x += s.v * dt
      if (Math.abs(s.x - target) < 0.02 && Math.abs(s.v) < 0.02) {
        s.x = target; s.v = 0; setValue(target); return
      }
      setValue(s.x)
      s.raf = requestAnimationFrame(step)
    }
    cancelAnimationFrame(s.raf)
    s.raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(s.raf)
  }, [target, stiffness, damping])
  return value
}

// Timer mit Persistenz (überlebt Neuladen, wird um Mitternacht verworfen)
function useTimers(today, onFinish) {
  const [timers, setTimers] = useState(() => {
    const s = readJSON(TIMER_KEY)
    return s?.date === today ? (s.t || {}) : {}
  })
  const [now, setNow] = useState(() => Date.now())
  const finishRef = useRef(onFinish)
  finishRef.current = onFinish

  const dayRef = useRef(today)
  useEffect(() => {
    if (dayRef.current !== today) { dayRef.current = today; setTimers({}) }
  }, [today])

  useEffect(() => { writeJSON(TIMER_KEY, { date: today, t: timers }) }, [timers, today])

  const anyRunning = Object.values(timers).some(t => t.running)
  useEffect(() => {
    if (!anyRunning) return
    const iv = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(iv)
  }, [anyRunning])

  useEffect(() => {
    const finished = Object.keys(timers).filter(id => timers[id].running && timers[id].endAt <= now)
    if (!finished.length) return
    setTimers(ts => {
      const n = { ...ts }
      finished.forEach(id => { n[id] = { ...n[id], running: false, remaining: 0, endAt: null } })
      return n
    })
    finished.forEach(id => finishRef.current(id))
  }, [now, timers])

  return {
    get(id, duration) {
      const t = timers[id]
      if (!t) return { remaining: duration, running: false }
      if (t.running) return { remaining: clamp((t.endAt - now) / 1000, 0, duration), running: true }
      return { remaining: t.remaining, running: false }
    },
    start(id, duration) {
      const t = timers[id]
      const rem = t && t.remaining > 0 ? t.remaining : duration
      const n = Date.now()
      setNow(n)
      setTimers(ts => ({ ...ts, [id]: { running: true, endAt: n + rem * 1000, remaining: rem } }))
    },
    pause(id) {
      setTimers(ts => {
        const t = ts[id]
        if (!t?.running) return ts
        return { ...ts, [id]: { running: false, endAt: null, remaining: Math.max(0, (t.endAt - Date.now()) / 1000) } }
      })
    },
    reset(id) {
      setTimers(ts => { const n = { ...ts }; delete n[id]; return n })
    },
  }
}

// ── Hauptkomponente ──────────────────────────────
export default function Protokoll() {
  const today = useToday()
  const monday = mondayOf(today)
  const { goals } = useGoals()

  const cache = useMemo(() => readJSON(CACHE_KEY) || {}, [])
  const [days, setDays] = useState(cache.days || {})
  const [weeks, setWeeks] = useState(cache.weeks || {})
  const [meta, setMeta] = useState(cache.meta || {})
  const [trainingDates, setTrainingDates] = useState([])
  const [loaded, setLoaded] = useState(false)

  const daysRef = useRef(days)
  const weeksRef = useRef(weeks)
  const metaRef = useRef(meta)
  const todayRef = useRef(today)
  todayRef.current = today

  const [tab, setTab] = useState(defaultTab)
  const [open, setOpen] = useState({})
  const [toast, setToast] = useState(null)
  const [burst, setBurst] = useState(0)

  // Firestore – eine Sammlung „protokoll“: Tages-Dokumente (YYYY-MM-DD),
  // Wochen-Dokumente (woche_YYYY-MM-DD, Montag) und „meta“ (Intervall-Aufgaben)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, COL), snap => {
      const nd = {}, nw = {}
      let nm = {}
      snap.docs.forEach(d => {
        const id = d.id
        const data = d.data()
        const local = d.metadata.hasPendingWrites
        if (id === 'meta') nm = local ? metaRef.current : data
        else if (id.startsWith('woche_')) {
          const k = id.slice(6)
          nw[k] = local && weeksRef.current[k] ? weeksRef.current[k] : data
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(id)) {
          nd[id] = local && daysRef.current[id] ? daysRef.current[id] : data
        }
      })
      daysRef.current = nd; weeksRef.current = nw; metaRef.current = nm
      setDays(nd); setWeeks(nw); setMeta(nm)
      setLoaded(true)
      writeJSON(CACHE_KEY, { days: nd, weeks: nw, meta: nm })
    }, () => setLoaded(true))
    return unsub
  }, [])

  // Erledigte Workouts aus dem Training-Tab zählen fürs Krafttraining mit
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'training'), snap => {
      const set = new Set()
      snap.docs.forEach(d => {
        const w = d.data()
        if (w.done && w.date && (!w.person || w.person === PERSON)) set.add(w.date)
      })
      setTrainingDates([...set])
    })
    return unsub
  }, [])

  // ── Schreiben (optimistisch, dann Firestore) ──
  function updateDay(fn) {
    const t = todayRef.current
    const next = fn(daysRef.current[t] || {})
    const full = { ...next, date: t, pct: dayPercent(next), updatedAt: Date.now() }
    daysRef.current = { ...daysRef.current, [t]: full }
    setDays(daysRef.current)
    setDoc(doc(db, COL, t), full).catch(() => {})
  }
  function updateWeek(fn) {
    const m = mondayOf(todayRef.current)
    const next = { ...fn(weeksRef.current[m] || {}), monday: m, updatedAt: Date.now() }
    weeksRef.current = { ...weeksRef.current, [m]: next }
    setWeeks(weeksRef.current)
    setDoc(doc(db, COL, `woche_${m}`), next).catch(() => {})
  }
  function updateMeta(fn) {
    const next = fn(metaRef.current || {})
    metaRef.current = next
    setMeta(next)
    setDoc(doc(db, COL, 'meta'), next).catch(() => {})
  }

  // ── Aktionen ──
  function toggleCheck(task) {
    updateDay(d => {
      const checked = !d.checks?.[task.id]
      let water = d.water || 0
      if (task.type === 'water') water = clamp(water + (checked ? task.water : -task.water), 0, 9000)
      return { ...d, checks: { ...(d.checks || {}), [task.id]: checked }, water }
    })
    buzz(12)
  }
  function addWater(ml) {
    updateDay(d => ({ ...d, water: clamp((d.water || 0) + ml, 0, 9000) }))
    buzz(8)
  }
  function setSets(task, n) {
    updateDay(d => ({ ...d, sets: { ...(d.sets || {}), [task.id]: clamp(n, 0, task.sets) } }))
  }
  function setCount(task, n) {
    updateWeek(w => ({ ...w, counts: { ...(w.counts || {}), [task.id]: clamp(n, 0, 14) } }))
    buzz(10)
  }
  function toggleInterval(task) {
    updateMeta(m => {
      const cur = m[task.id] || {}
      const t = todayRef.current
      if (cur.last === t) return { ...m, [task.id]: { last: cur.prev || null, prev: null } }
      return { ...m, [task.id]: { last: t, prev: cur.last || null } }
    })
    buzz(12)
  }
  function setIntervalDate(task, date) {
    updateMeta(m => ({ ...m, [task.id]: { last: date || null, prev: m[task.id]?.last || null } }))
  }

  const timers = useTimers(today, id => {
    const task = [...TAEGLICHE_AUFGABEN].find(t => t.id === id)
    if (!task) return
    buzz([60, 40, 60])
    if (task.type === 'sets') {
      const cur = daysRef.current[todayRef.current]?.sets?.[task.id] || 0
      setSets(task, cur + 1)
      timers.reset(id)
      showToast(cur + 1 >= task.sets ? 'Alle Sätze geschafft 💪' : `Satz ${cur + 1} von ${task.sets} erledigt`)
    } else if (task.timer?.autoCheck) {
      if (!daysRef.current[todayRef.current]?.checks?.[task.id]) toggleCheck(task)
      showToast(`${task.title} erledigt`)
    } else if (task.timer?.alarm) {
      showToast('15 Minuten erreicht – Kaugummi raus')
    }
  })

  function showToast(text) {
    setToast({ text, id: Date.now() })
  }
  useEffect(() => {
    if (!toast) return
    const to = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(to)
  }, [toast])

  // ── Abgeleitete Werte ──
  const day = days[today] || {}
  const pct = dayPercent(day)
  const doneCount = TAEGLICHE_AUFGABEN.filter(t => isTaskDone(t, day)).length
  const week = weeks[monday] || {}
  const water = day.water || 0

  const pctOf = d => (d === today ? pct : (days[d]?.pct || 0))
  const heat = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6)
    return { date: d, pct: d === today ? pct : (days[d]?.pct || 0), wd: WD[parse(d).getDay()], isToday: d === today }
  }), [days, today, pct])

  const streak = useMemo(() => {
    let cur = pctOf(today) >= 100 ? today : addDays(today, -1)
    let n = 0
    while (n < 3650 && pctOf(cur) >= 100) { n++; cur = addDays(cur, -1) }
    return n
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, today, pct])

  const syncedKraft = trainingDates.filter(d => d >= monday && d <= addDays(monday, 6)).length
  const counterValue = task => {
    const manual = week.counts?.[task.id] || 0
    const synced = task.syncTraining ? syncedKraft : 0
    return { value: Math.max(manual, synced), synced }
  }
  const intervalInfo = task => {
    const last = meta[task.id]?.last || null
    const since = last ? diffDays(last, today) : null
    let status = 'neu'
    if (since !== null) status = since > task.maxDays ? 'ueber' : since >= task.minDays ? 'faellig' : 'ok'
    return { last, since, status }
  }
  const weeklyDone = AUFGABEN.woche.filter(t => (
    t.type === 'counter' ? counterValue(t).value >= t.min : intervalInfo(t).status === 'ok'
  )).length

  const tabProgress = id => {
    if (id === 'woche') return { done: weeklyDone, total: AUFGABEN.woche.length }
    const list = AUFGABEN[id]
    return { done: list.filter(t => isTaskDone(t, day)).length, total: list.length }
  }

  // 100 %-Celebration (nur beim Übergang, nicht beim Laden)
  const prevPct = useRef(null)
  useEffect(() => {
    if (!loaded) return
    if (prevPct.current !== null && prevPct.current < 100 && pct >= 100) {
      setBurst(b => b + 1)
      buzz([30, 50, 30, 50, 80])
    }
    prevPct.current = pct
  }, [pct, loaded])

  function changeTab(id) {
    setTab(id)
    try { sessionStorage.setItem(TAB_KEY, id) } catch { /* egal */ }
  }
  const toggleOpen = id => setOpen(o => ({ ...o, [id]: !o[id] }))

  const kat = KATEGORIEN.find(k => k.id === tab)
  const tabIndex = KATEGORIEN.findIndex(k => k.id === tab)
  const dateLabel = parse(today).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="page pr-page">
      <div className="page-header">
        <h1>Protokoll</h1>
        <span className="dash-date">{dateLabel}</span>
      </div>

      <HeroCard
        pct={pct} doneCount={doneCount} total={TAEGLICHE_AUFGABEN.length}
        streak={streak} heat={heat} burst={burst} water={water}
      />

      <div className="pr-tabs" style={{ '--idx': tabIndex }}>
        <span className="pr-tab-indicator" />
        {KATEGORIEN.map(k => {
          const Icon = ICONS[k.icon]
          const p = tabProgress(k.id)
          const complete = p.done === p.total
          return (
            <button key={k.id} className={`pr-tab ${tab === k.id ? 'active' : ''}`} onClick={() => changeTab(k.id)}>
              <Icon size={17} strokeWidth={tab === k.id ? 2.4 : 1.9} />
              <span className="pr-tab-label">{k.label}</span>
              <span className={`pr-tab-count ${complete ? 'complete' : ''}`}>{p.done}/{p.total}</span>
            </button>
          )
        })}
      </div>

      <div className="pr-section-head">
        <span className="pr-section-title">{kat.title}</span>
        {tab === 'woche' && <span className="pr-section-note">Reset jeden Montag</span>}
        {tab !== 'woche' && <span className="pr-section-note">Reset um Mitternacht</span>}
      </div>

      {tab === 'woche' && (
        <div className="card pr-week-summary">
          <div className="pr-week-row">
            <Trophy size={16} />
            <span><b>{weeklyDone}</b> von {AUFGABEN.woche.length} Wochenzielen im Soll</span>
          </div>
          <div className="pr-bar"><span style={{ width: `${(weeklyDone / AUFGABEN.woche.length) * 100}%` }} /></div>
        </div>
      )}

      <div className="pr-list" key={tab}>
        {AUFGABEN[tab].map((task, i) => {
          const common = { task, i, open: !!open[task.id], onToggleOpen: () => toggleOpen(task.id) }
          if (task.type === 'hydration') {
            return <HydrationCard key={task.id} {...common} water={water} onAdd={addWater} />
          }
          if (task.type === 'counter') {
            const { value, synced } = counterValue(task)
            return (
              <CounterCard key={task.id} {...common} value={value} synced={synced}
                onInc={() => setCount(task, value + 1)}
                onDec={() => { if (value > synced) setCount(task, value - 1) }} />
            )
          }
          if (task.type === 'interval') {
            return (
              <IntervalCard key={task.id} {...common} info={intervalInfo(task)} today={today}
                onToggle={() => toggleInterval(task)}
                onSetDate={d => setIntervalDate(task, d)} />
            )
          }
          const timer = task.timer ? { ...timers.get(task.id, task.timer.seconds), duration: task.timer.seconds } : null
          return (
            <TaskCard key={task.id} {...common}
              day={day}
              proteinGoal={task.proteinHint ? goals[PERSON]?.protein : null}
              timer={timer}
              onStart={() => timers.start(task.id, task.timer.seconds)}
              onPause={() => timers.pause(task.id)}
              onReset={() => timers.reset(task.id)}
              onToggle={() => {
                if (task.type === 'sets') {
                  const n = day.sets?.[task.id] || 0
                  setSets(task, n >= task.sets ? 0 : task.sets)
                  buzz(12)
                } else toggleCheck(task)
              }}
              onSetSets={n => setSets(task, n)}
            />
          )
        })}
      </div>

      {toast && <div className="pr-toast" key={toast.id}><Sparkles size={15} /> {toast.text}</div>}
    </div>
  )
}

// ── Hero: Fortschrittsring, Streak, Heatmap ──────
function HeroCard({ pct, doneCount, total, streak, heat, burst, water }) {
  const spring = useSpring(pct)
  const R = 54
  const C = 2 * Math.PI * R
  const frac = clamp(spring / 100, 0, 1)
  const complete = pct >= 100
  const shownPct = Math.round(clamp(spring, 0, 100))

  return (
    <div className={`card pr-hero ${complete ? 'complete' : ''}`}>
      {burst > 0 && <span className="pr-shimmer" key={`s${burst}`} />}
      {burst > 0 && <Confetti key={`c${burst}`} />}

      <div className="pr-hero-top">
        <div className="pr-ring-wrap">
          <svg className="pr-ring" viewBox="0 0 132 132">
            <defs>
              <linearGradient id="prRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={complete ? '#34d399' : '#38bdf8'} />
                <stop offset="100%" stopColor={complete ? '#a3e635' : '#818cf8'} />
              </linearGradient>
            </defs>
            <circle className="pr-ring-track" cx="66" cy="66" r={R} />
            <circle
              className="pr-ring-fill" cx="66" cy="66" r={R}
              stroke="url(#prRingGrad)"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - frac)}
              style={{ opacity: frac > 0.001 ? 1 : 0 }}
            />
            {frac > 0.01 && (
              <circle
                className="pr-ring-head"
                cx={66 + R * Math.cos(2 * Math.PI * frac - Math.PI / 2)}
                cy={66 + R * Math.sin(2 * Math.PI * frac - Math.PI / 2)}
                r="5"
              />
            )}
          </svg>
          <div className="pr-ring-center">
            <span className="pr-ring-pct">{shownPct}<small>%</small></span>
            <span className="pr-ring-sub">{doneCount}/{total}</span>
          </div>
        </div>

        <div className="pr-hero-info">
          <span className={`pr-status ${complete ? 'complete' : ''}`} key={complete ? 'c' : 'o'}>
            {complete ? <><Sparkles size={14} /> Protocol Complete</> : 'Protocol aktiv'}
          </span>
          <span className="pr-hero-text">
            {complete ? 'Alle Tagesaufgaben erledigt.' : `Noch ${total - doneCount} ${total - doneCount === 1 ? 'Aufgabe' : 'Aufgaben'} offen.`}
          </span>

          <div className="pr-hero-chips">
            <div className={`pr-streak ${streak > 0 ? 'active' : ''}`}>
              <Flame size={16} />
              <span className="pr-streak-num" key={streak}>{streak}</span>
              <span className="pr-streak-label">{streak === 1 ? 'Tag' : 'Tage'}</span>
            </div>
            <div className={`pr-water-chip ${water >= WATER_GOAL ? 'done' : ''}`}>
              <Droplets size={14} />
              <span>{fmtLiter(water)} L</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pr-heat">
        {heat.map((h, i) => (
          <div key={h.date} className={`pr-heat-cell ${h.isToday ? 'today' : ''}`} style={{ '--i': i }}
            title={`${h.date}: ${h.pct} %`}>
            <span className="pr-heat-box" style={{ '--a': h.pct / 100 }}>
              {h.pct >= 100 && <svg viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12" /></svg>}
            </span>
            <span className="pr-heat-wd">{h.wd}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const CONFETTI_COLORS = ['#38bdf8', '#818cf8', '#34d399', '#ffc800', '#ff2d92', '#00d4ff', '#a3e635']
function Confetti() {
  const parts = useMemo(() => Array.from({ length: 42 }, (_, i) => {
    const angle = (i / 42) * 360 + Math.random() * 14
    const dist = 70 + Math.random() * 110
    return {
      x: Math.cos(angle * Math.PI / 180) * dist,
      y: Math.sin(angle * Math.PI / 180) * dist - 30,
      r: Math.random() * 540 - 270,
      c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      d: Math.random() * 120,
      w: 5 + Math.random() * 5,
      round: Math.random() > 0.6,
    }
  }), [])
  return (
    <div className="pr-confetti" aria-hidden="true">
      {parts.map((p, i) => (
        <span key={i} style={{
          '--x': `${p.x}px`, '--y': `${p.y}px`, '--r': `${p.r}deg`, '--c': p.c,
          '--d': `${p.d}ms`, '--w': `${p.w}px`, borderRadius: p.round ? '50%' : '2px',
        }} />
      ))}
    </div>
  )
}

// ── Gemeinsame Teile ─────────────────────────────
function CheckButton({ checked, onClick, partial = 0 }) {
  return (
    <button className={`pr-check ${checked ? 'checked' : ''}`} onClick={onClick} aria-pressed={checked}
      style={{ '--part': partial }}>
      {!checked && partial > 0 && <span className="pr-check-partial" />}
      <svg viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12" /></svg>
      {checked && <span className="pr-ripple" />}
    </button>
  )
}

function Detail({ open, children }) {
  return (
    <div className={`pr-detail ${open ? 'open' : ''}`}>
      <div className="pr-detail-inner"><div className="pr-detail-body">{children}</div></div>
    </div>
  )
}

function TimerRing({ duration, remaining, running, onStart, onPause, onReset, caption }) {
  const R = 17
  const C = 2 * Math.PI * R
  const frac = duration ? remaining / duration : 0
  const partial = !running && remaining > 0 && remaining < duration
  return (
    <div className={`pr-timer ${running ? 'running' : ''}`}>
      <button className="pr-timer-btn" onClick={running ? onPause : onStart}
        aria-label={running ? 'Timer pausieren' : 'Timer starten'}>
        <svg viewBox="0 0 44 44">
          <circle className="pr-timer-track" cx="22" cy="22" r={R} />
          <circle className="pr-timer-fill" cx="22" cy="22" r={R}
            strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
        </svg>
        <span className="pr-timer-icon">{running ? <Pause size={14} /> : <Play size={14} />}</span>
      </button>
      {partial ? (
        <button className="pr-timer-label reset" onClick={onReset}>
          <RotateCcw size={10} /> {fmtTime(remaining)}
        </button>
      ) : (
        <span className="pr-timer-label">{caption || fmtTime(remaining)}</span>
      )}
    </div>
  )
}

// ── Standard-Aufgabe ─────────────────────────────
function TaskCard({ task, i, day, open, onToggleOpen, onToggle, timer, onStart, onPause, onReset, onSetSets, proteinGoal }) {
  const done = isTaskDone(task, day)
  const partial = taskFraction(task, day)
  const setsDone = task.type === 'sets' ? (day.sets?.[task.id] || 0) : 0

  let caption = null
  if (timer && task.type === 'sets' && timer.running) {
    const elapsed = timer.duration - timer.remaining
    caption = `Wdh. ${clamp(Math.floor(elapsed / task.hold) + 1, 1, task.reps)}`
  }

  return (
    <div className={`card pr-task ${done ? 'done' : ''} ${timer?.running ? 'timing' : ''}`} style={{ '--i': i }}>
      <div className="pr-task-row">
        <CheckButton checked={done} onClick={onToggle} partial={done ? 0 : partial} />
        <button className="pr-task-main" onClick={onToggleOpen}>
          <span className="pr-title"><span className="pr-strike">{task.title}</span></span>
          <span className="pr-meta">
            {task.tag && <span className="pr-tag">{task.tag}</span>}
            {task.type === 'water' && <span className="pr-tag water"><Droplets size={10} /> zählt zum Ziel</span>}
            {task.type === 'sets' && <span className="pr-tag accent">{setsDone}/{task.sets} Sätze</span>}
          </span>
        </button>
        {timer && !done && (
          <TimerRing {...timer} caption={caption} onStart={onStart} onPause={onPause} onReset={onReset} />
        )}
        <button className={`pr-more ${open ? 'open' : ''}`} onClick={onToggleOpen} aria-label="Details">
          <ChevronDown size={18} />
        </button>
      </div>

      {task.type === 'sets' && (
        <div className="pr-sets">
          {Array.from({ length: task.sets }, (_, k) => (
            <button key={k} className={`pr-set ${k < setsDone ? 'filled' : ''}`}
              onClick={() => onSetSets(k < setsDone ? k : k + 1)}>
              Satz {k + 1}
            </button>
          ))}
        </div>
      )}

      <Detail open={open}>
        {task.detail && <p>{task.detail}</p>}
        {task.steps && (
          <ol className="pr-steps">
            {task.steps.map((s, k) => <li key={k} style={{ '--k': k }}><span>{k + 1}</span>{s}</li>)}
          </ol>
        )}
        {proteinGoal ? <p className="pr-hint">Dein Protein-Ziel im Makros-Tab: <b>{proteinGoal} g</b> pro Tag</p> : null}
      </Detail>
    </div>
  )
}

// ── Hydration-Widget ─────────────────────────────
function HydrationCard({ task, i, water, onAdd, open, onToggleOpen }) {
  const [bubbles, setBubbles] = useState([])
  const level = clamp(water / WATER_MAX, 0, 1)
  const done = water >= WATER_GOAL
  const goalY = 100 - (WATER_GOAL / WATER_MAX) * 100

  function add(ml) {
    onAdd(ml)
    const id = Date.now() + Math.random()
    setBubbles(b => [...b, { id, ml }])
    setTimeout(() => setBubbles(b => b.filter(x => x.id !== id)), 950)
  }

  return (
    <div className={`card pr-task pr-hydro ${done ? 'goal' : ''}`} style={{ '--i': i }}>
      <div className="pr-hydro-body">
        <div className="pr-glass">
          <svg viewBox="0 0 80 110">
            <defs>
              <clipPath id="prGlassClip">
                <path d="M8 6 H72 L66 100 Q65 106 59 106 H21 Q15 106 14 100 Z" />
              </clipPath>
              <linearGradient id="prWaterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <g clipPath="url(#prGlassClip)">
              <rect x="0" y="0" width="80" height="110" className="pr-glass-bg" />
              <g className="pr-water" style={{ transform: `translateY(${(1 - level) * 100}px)` }}>
                <path className="pr-wave back" d="M0 6 Q10 0 20 6 T40 6 T60 6 T80 6 T100 6 T120 6 T140 6 T160 6 V120 H0 Z" />
                <path className="pr-wave front" d="M0 6 Q10 12 20 6 T40 6 T60 6 T80 6 T100 6 T120 6 T140 6 T160 6 V120 H0 Z" fill="url(#prWaterGrad)" />
              </g>
            </g>
            <line x1="4" x2="76" y1={6 + goalY} y2={6 + goalY} className="pr-goal-line" />
            <path d="M8 6 H72 L66 100 Q65 106 59 106 H21 Q15 106 14 100 Z" className="pr-glass-outline" />
          </svg>
          {bubbles.map(b => <span key={b.id} className="pr-bubble">+{b.ml}</span>)}
        </div>

        <div className="pr-hydro-info">
          <button className="pr-task-main pr-hydro-head" onClick={onToggleOpen}>
            <span className="pr-title"><span className="pr-strike">{task.title}</span></span>
          </button>
          <div className="pr-hydro-amount">
            <span className="pr-hydro-big" key={water}>{fmtLiter(water)}</span>
            <span className="pr-hydro-unit">/ 2,5–3,0 L</span>
          </div>
          <div className="pr-hydro-status">
            {done
              ? <span className="pr-tag goal"><Sparkles size={10} /> Ziel erreicht{water >= WATER_MAX ? ' · Maximum' : ''}</span>
              : <span className="pr-tag">noch {WATER_GOAL - water} ml</span>}
          </div>
          <div className="pr-hydro-btns">
            <button className="pr-add" onClick={() => add(250)}><Plus size={13} />250 ml</button>
            <button className="pr-add" onClick={() => add(500)}><Plus size={13} />500 ml</button>
            <button className="pr-add undo" onClick={() => onAdd(-250)} disabled={water <= 0} aria-label="250 ml abziehen">
              <Minus size={13} />
            </button>
          </div>
        </div>
        <button className={`pr-more pr-hydro-more ${open ? 'open' : ''}`} onClick={onToggleOpen} aria-label="Details">
          <ChevronDown size={18} />
        </button>
      </div>
      <Detail open={open}><p>{task.detail}</p></Detail>
    </div>
  )
}

// ── Wochen-Zähler ────────────────────────────────
function CounterCard({ task, i, value, synced, onInc, onDec, open, onToggleOpen }) {
  const done = value >= task.min
  return (
    <div className={`card pr-task ${done ? 'done soft' : ''}`} style={{ '--i': i }}>
      <div className="pr-task-row">
        <div className={`pr-count-badge ${done ? 'done' : ''}`} key={value}>
          <b>{value}</b><span>/{task.max}</span>
        </div>
        <button className="pr-task-main" onClick={onToggleOpen}>
          <span className="pr-title"><span className="pr-strike">{task.title}</span></span>
          <span className="pr-meta">
            <span className="pr-tag">{task.tag}</span>
            {synced > 0 && <span className="pr-tag accent"><Dumbbell size={10} /> {synced} aus Training</span>}
          </span>
        </button>
        <div className="pr-stepper">
          <button onClick={onDec} disabled={value <= synced} aria-label="Weniger"><Minus size={15} /></button>
          <button onClick={onInc} className="plus" aria-label="Mehr"><Plus size={15} /></button>
        </div>
      </div>
      <div className="pr-dots">
        {Array.from({ length: Math.max(task.max, value) }, (_, k) => (
          <span key={k} className={`pr-dot ${k < value ? 'filled' : ''} ${k === task.min - 1 ? 'min' : ''}`} style={{ '--k': k }} />
        ))}
        <button className={`pr-more ${open ? 'open' : ''}`} onClick={onToggleOpen} aria-label="Details">
          <ChevronDown size={18} />
        </button>
      </div>
      <Detail open={open}>
        <p>{task.detail}</p>
        {task.syncTraining && <p className="pr-hint">Als erledigt markierte Workouts im Training-Tab werden automatisch mitgezählt.</p>}
      </Detail>
    </div>
  )
}

// ── Intervall-Aufgabe (alle X Tage) ──────────────
function IntervalCard({ task, i, info, today, onToggle, onSetDate, open, onToggleOpen }) {
  const doneToday = info.last === today
  const { since, status } = info
  let text = 'Noch nicht erfasst'
  if (since === 0) text = 'Heute erledigt'
  else if (since === 1) text = 'Gestern erledigt'
  else if (since !== null) text = `Vor ${since} Tagen`
  let badge = null
  if (status === 'faellig') badge = <span className="pr-tag warn">Fällig</span>
  if (status === 'ueber') badge = <span className="pr-tag hot">Überfällig</span>
  if (status === 'ok' && since > 0) {
    const left = task.minDays - since
    badge = <span className="pr-tag">fällig in {left} {left === 1 ? 'Tag' : 'Tagen'}</span>
  }
  const frac = since === null ? 0 : clamp(since / task.maxDays, 0, 1)

  return (
    <div className={`card pr-task ${doneToday ? 'done' : ''} ${status === 'ueber' ? 'overdue' : ''}`} style={{ '--i': i }}>
      <div className="pr-task-row">
        <CheckButton checked={doneToday} onClick={onToggle} />
        <button className="pr-task-main" onClick={onToggleOpen}>
          <span className="pr-title"><span className="pr-strike">{task.title}</span></span>
          <span className="pr-meta">
            <span className="pr-tag">{task.tag}</span>
            {badge}
          </span>
        </button>
        <button className={`pr-more ${open ? 'open' : ''}`} onClick={onToggleOpen} aria-label="Details">
          <ChevronDown size={18} />
        </button>
      </div>
      <div className="pr-interval">
        <span className="pr-interval-text">{text}</span>
        <div className={`pr-bar small ${status}`}><span style={{ width: `${frac * 100}%` }} /></div>
      </div>
      <Detail open={open}>
        <p>{task.detail}</p>
        <label className="pr-date-label">
          Zuletzt erledigt am
          <input type="date" value={info.last || ''} max={today} onChange={e => onSetDate(e.target.value)} />
        </label>
      </Detail>
    </div>
  )
}
