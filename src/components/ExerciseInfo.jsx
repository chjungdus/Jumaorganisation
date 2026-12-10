import { useState } from 'react'
import { Info } from 'lucide-react'
import ExerciseDemo from './ExerciseDemo'
import { findExercise } from '../exerciseData'

// Pfeile zeigen die Bewegungsrichtung (werden gezeichnet, halten kurz, blenden aus),
// der trainierte Muskel pulsiert im selben Takt.
const DUR = '2.6s'
function MotionOverlay({ motion }) {
  return (
    <svg className="exd-motion" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="exd-glow-grad">
          <stop offset="0" stopColor="#ff2d2d" stopOpacity="0.85" />
          <stop offset="0.6" stopColor="#ff2d2d" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff2d2d" stopOpacity="0" />
        </radialGradient>
      </defs>
      {motion.glow.map(([x, y, r], i) => (
        <circle key={`g${i}`} cx={x} cy={y} r={r * 1.4} fill="url(#exd-glow-grad)" className="exd-glow" opacity="0">
          <animate attributeName="opacity" values="0;0;0.9;0.9;0" keyTimes="0;0.1;0.5;0.8;1" dur={DUR} repeatCount="indefinite" />
        </circle>
      ))}
      {motion.arrows.map((d, i) => (
        <g key={`a${i}`} opacity="0">
          <animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;0.06;0.5;0.82;1" dur={DUR} repeatCount="indefinite" />
          <path d={d} pathLength="100" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="100" strokeDashoffset="100">
            <animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.5;1" dur={DUR} repeatCount="indefinite" />
          </path>
          <path d={d} pathLength="100" fill="none" stroke="#0ea5e9" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="100" strokeDashoffset="100">
            <animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.5;1" dur={DUR} repeatCount="indefinite" />
          </path>
          <path d="M-3.2 -3 L3 0 L-3.2 3 Z" fill="#0ea5e9" stroke="#fff" strokeWidth="0.8" strokeLinejoin="round">
            <animateMotion path={d} rotate="auto" keyPoints="0;1;1" keyTimes="0;0.5;1" calcMode="linear" dur={DUR} repeatCount="indefinite" />
          </path>
        </g>
      ))}
    </svg>
  )
}

// Anleitung mit animierter Grafik zu einer Übung
export function ExerciseGuide({ name }) {
  const info = findExercise(name)
  const [zoom, setZoom] = useState(false)
  if (!info) return <p className="exd-none">Zu dieser Übung gibt es noch keine Anleitung.</p>
  return (
    <div className="exd-panel">
      {info.image ? (
        <button type="button" className="exd-img-btn" onClick={() => setZoom(true)} aria-label="Bild vergrößern">
          <img className="exd-img" src={info.image} alt={`${name}: Ausführung, trainierte Muskeln rot markiert`} loading="lazy" />
          {info.motion && <MotionOverlay motion={info.motion} />}
        </button>
      ) : (
        <ExerciseDemo demo={info.demo} />
      )}
      <div className="exd-muscles"><span className="exd-dot" /> <span>Trainiert:</span> {info.muscles}</div>
      <h4>Einstellung</h4>
      <p>{info.setup}</p>
      <h4>Ausführung</h4>
      <ol>{info.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <h4>Darauf achten</h4>
      <ul>{info.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
      {zoom && (
        <div className="exd-zoom" onClick={() => setZoom(false)} role="dialog" aria-label="Bild groß">
          <div className="exd-zoom-img">
            <img src={info.image} alt={name} />
            {info.motion && <MotionOverlay motion={info.motion} />}
          </div>
          <span>Tippen zum Schließen</span>
        </div>
      )}
    </div>
  )
}

// Button, der die Anleitung unter einer Übung auf- und zuklappt
export function GuideButton({ open, onClick }) {
  return (
    <button type="button" className={`exd-btn${open ? ' open' : ''}`}
      onClick={e => { e.stopPropagation(); onClick() }} aria-expanded={open}>
      <Info size={13} /> Anleitung
    </button>
  )
}

export function useGuide() {
  const [open, setOpen] = useState(false)
  return [open, () => setOpen(v => !v)]
}
