import { useState } from 'react'
import { Info } from 'lucide-react'
import ExerciseDemo from './ExerciseDemo'
import { findExercise } from '../exerciseData'

// Anleitung mit animierter Grafik zu einer Übung
export function ExerciseGuide({ name }) {
  const info = findExercise(name)
  const [zoom, setZoom] = useState(false)
  if (!info) return <p className="exd-none">Zu dieser Übung gibt es noch keine Anleitung.</p>
  return (
    <div className="exd-panel">
      {info.image && (
        <button type="button" className="exd-img-btn" onClick={() => setZoom(true)} aria-label="Bild vergrößern">
          <img className="exd-img" src={info.image} alt={`${name}: Ausführung, trainierte Muskeln rot markiert`} loading="lazy" />
        </button>
      )}
      <div className="exd-muscles"><span className="exd-dot" /> <span>Trainiert:</span> {info.muscles}</div>
      <h4>Bewegungsablauf</h4>
      <ExerciseDemo demo={info.demo} />
      <h4>Einstellung</h4>
      <p>{info.setup}</p>
      <h4>Ausführung</h4>
      <ol>{info.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <h4>Darauf achten</h4>
      <ul>{info.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
      {zoom && (
        <div className="exd-zoom" onClick={() => setZoom(false)} role="dialog" aria-label="Bild groß">
          <img src={info.image} alt={name} />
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
