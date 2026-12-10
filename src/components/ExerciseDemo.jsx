import { useEffect, useId, useState } from 'react'

// Animierte Figur, die eine Übung ausführt (meist Seitenansicht, einige von vorn).
// Gelenke werden aus Winkeln berechnet (0° = nach unten, 90° = nach vorn/rechts,
// 180° = nach oben, 270° = nach hinten/links), dadurch bleiben die Gliedmaßen immer gleich lang.
// Der Körper besteht aus gefüllten Formen; die trainierten Muskeln (focus) sind rot.

const GROUND = 142
const L = { torso: 44, ua: 25, fa: 23, th: 36, sh: 36, head: 8, foot: 15, hand: 9 }

const rad = d => (d * Math.PI) / 180
const dir = a => [Math.sin(rad(a)), Math.cos(rad(a))]
const add = (p, a, len) => { const d = dir(a); return [p[0] + d[0] * len, p[1] + d[1] * len] }
const lerp = (a, b, t) => a + (b - a) * t
const lerp2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]
const smooth = x => x * x * (3 - 2 * x)
const f1 = v => v.toFixed(1)
const pt = p => `${f1(p[0])},${f1(p[1])}`

// ── Geometrie ────────────────────────────────────
// Achse von a nach b: u = Richtung, n = Normale (links von u)
function axis(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  const u = [dx / len, dy / len]
  return { u, n: [-u[1], u[0]], len }
}
// Punkt bei t entlang a→b, seitlich um off verschoben
function at(a, b, t, off = 0) {
  const { u, n, len } = axis(a, b)
  return [a[0] + u[0] * len * t + n[0] * off, a[1] + u[1] * len * t + n[1] * off]
}

// Gliedmaße als Form mit Muskelbauch: r1 am Anfang, rm in der Mitte, r2 am Ende
function limbPath(a, b, r1, rm, r2) {
  const { n } = axis(a, b)
  const p1 = [a[0] + n[0] * r1, a[1] + n[1] * r1]
  const p2 = [b[0] + n[0] * r2, b[1] + n[1] * r2]
  const p3 = [b[0] - n[0] * r2, b[1] - n[1] * r2]
  const p4 = [a[0] - n[0] * r1, a[1] - n[1] * r1]
  const c1 = at(a, b, 0.42, rm * 1.12)
  const c2 = at(a, b, 0.42, -rm * 1.12)
  return `M${pt(p1)} Q${pt(c1)} ${pt(p2)} A${f1(r2)} ${f1(r2)} 0 0 0 ${pt(p3)} Q${pt(c2)} ${pt(p4)} A${f1(r1)} ${f1(r1)} 0 0 0 ${pt(p1)} Z`
}

// Muskel als Linse auf einer Seite (side = +1/-1) des Abschnitts a→b
function lensPath(a, b, side, t0, t1, r, bulge) {
  const p0 = at(a, b, t0, side * r * 0.15)
  const p1 = at(a, b, t1, side * r * 0.15)
  const out = at(a, b, (t0 + t1) / 2, side * (r + bulge) * 1.15)
  const inn = at(a, b, (t0 + t1) / 2, side * r * -0.55)
  return `M${pt(p0)} Q${pt(out)} ${pt(p1)} Q${pt(inn)} ${pt(p0)} Z`
}

// Geschlossene, weiche Kurve durch Punkte (Catmull-Rom → Bézier)
function smoothClosed(ps) {
  const n = ps.length
  let d = `M${pt(ps[0])}`
  for (let i = 0; i < n; i++) {
    const p0 = ps[(i - 1 + n) % n], p1 = ps[i], p2 = ps[(i + 1) % n], p3 = ps[(i + 2) % n]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${pt(c1)} ${pt(c2)} ${pt(p2)}`
  }
  return d + ' Z'
}

// ── Gelenke ──────────────────────────────────────
function ik(hip, foot, bend) {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1]
  const full = Math.hypot(dx, dy) || 1
  const d = Math.min(full, L.th + L.sh - 0.01)
  const ux = dx / full, uy = dy / full
  const h = Math.sqrt(Math.max(L.th * L.th - (d / 2) * (d / 2), 0))
  let px = -uy, py = ux
  if (px * bend < 0) { px = -px; py = -py }
  return [hip[0] + ux * d / 2 + px * h, hip[1] + uy * d / 2 + py * h]
}

function solve(p) {
  const hip = p.hip
  const sho = add(hip, p.torso, L.torso)
  const head = add(sho, p.torso, 6 + L.head)
  const el = add(sho, p.a1, L.ua)
  const ha = add(el, p.a2, L.fa)
  const hand = add(ha, p.a3 !== undefined ? p.a3 : p.a2, L.hand)
  let kn, ft, kn2 = null, ft2 = null, toe, toe2 = null
  if (p.feet) {
    ft = p.feet.front; ft2 = p.feet.back
    kn = ik(hip, ft, 1); kn2 = ik(hip, ft2, 1)
    toe = [ft[0] + 13, ft[1]]; toe2 = [ft2[0] + 13, ft2[1]]
  } else {
    kn = add(hip, p.th, L.th)
    ft = add(kn, p.sh, L.sh)
    toe = add(ft, p.foot !== undefined ? p.foot : p.sh + 90, L.foot)
  }
  return { hip, sho, head, el, ha, hand, kn, ft, kn2, ft2, toe, toe2 }
}

function mix(a, b, t) {
  const out = {}
  for (const k of Object.keys(a)) {
    if (k === 'feet') out.feet = a.feet
    else if (Array.isArray(a[k])) out[k] = lerp2(a[k], b[k], t)
    else out[k] = lerp(a[k], b[k], t)
  }
  return out
}

// ── Grundhaltungen ───────────────────────────────
const STAND = { hip: [100, 70], torso: 180, th: 0, sh: 0, foot: 90 }
const SEAT = { hip: [90, 106], torso: 184, th: 90, sh: 0, foot: 90 }
const HANDLES_SIDE = { a1: 30, a2: 70 }

// focus: Muskeln in Rot · eq: Geräte · label: Hinweis oben links
// Muskel-Namen: chest, abs, lats, upperback, lowerback, glutes, delt, delt_front, delt_side, delt_rear,
// biceps, triceps, forearm, quads, hamstrings, adductors, gastroc, soleus
const DEMOS = {
  curl: {
    a: { ...STAND, a1: 6, a2: 10 },
    b: { ...STAND, a1: 10, a2: 160 },
    focus: ['biceps'], eq: [{ k: 'dumbbell', o: 'end' }], label: 'Untergriff · Handflächen nach oben',
  },
  hammer: {
    a: { ...STAND, a1: 6, a2: 10 },
    b: { ...STAND, a1: 10, a2: 160 },
    focus: ['forearm', 'biceps'], eq: [{ k: 'dumbbell', o: 'vertical' }], label: 'Hammergriff · Daumen oben',
  },
  reversecurl: {
    a: { ...STAND, a1: 6, a2: 12 },
    b: { ...STAND, a1: 10, a2: 155 },
    focus: ['forearm'], eq: [{ k: 'barbell' }], label: 'Obergriff · Handrücken oben',
  },
  pushdown: {
    a: { ...STAND, torso: 174, a1: 6, a2: 92 },
    b: { ...STAND, torso: 174, a1: 6, a2: 8 },
    focus: ['triceps'], eq: [{ k: 'tower', x: 150, pulley: 'top', handle: 'bar' }], label: 'Ellbogen bleiben am Körper',
  },
  overheadtriceps: {
    a: { hip: [104, 84], torso: 166, a1: 154, a2: 302, feet: { front: [124, GROUND], back: [84, GROUND] } },
    b: { hip: [104, 84], torso: 166, a1: 154, a2: 154, feet: { front: [124, GROUND], back: [84, GROUND] } },
    focus: ['triceps'], eq: [{ k: 'tower', x: 22, pulley: 'low', handle: 'rope' }], label: 'Dehnung hinter dem Kopf',
  },
  shoulderpress: {
    a: { ...SEAT, torso: 182, a1: 18, a2: 172 },
    b: { ...SEAT, torso: 182, a1: 178, a2: 180 },
    focus: ['delt_front', 'delt_side', 'triceps'], eq: [{ k: 'seat', back: true }, { k: 'stack', x: 26 }, { k: 'lever', rel: [-34, -4] }],
  },
  chestpress: {
    a: { ...SEAT, torso: 186, a1: 300, a2: 82 },
    b: { ...SEAT, torso: 186, a1: 92, a2: 90 },
    focus: ['chest', 'delt_front', 'triceps'], eq: [{ k: 'seat', back: true }, { k: 'stack', x: 26 }, { k: 'lever', rel: [-30, 2] }],
  },
  inclinepress: {
    a: { ...SEAT, torso: 205, a1: 290, a2: 104 },
    b: { ...SEAT, torso: 205, a1: 128, a2: 126 },
    focus: ['chest', 'delt_front'], eq: [{ k: 'seat', back: true }, { k: 'stack', x: 26 }, { k: 'lever', rel: [-30, 0] }],
  },
  butterfly: {
    a: { ...SEAT, torso: 186, a1: 255, a2: 268 },
    b: { ...SEAT, torso: 186, a1: 92, a2: 96 },
    focus: ['chest', 'delt_front'], eq: [{ k: 'seat', back: true }, { k: 'stack', x: 26 }, { k: 'lever', rel: [-4, -34] }],
  },
  reversebutterfly: {
    a: { ...SEAT, torso: 174, a1: 92, a2: 94 },
    b: { ...SEAT, torso: 174, a1: 258, a2: 268 },
    focus: ['delt_rear', 'upperback'], eq: [{ k: 'seat' }, { k: 'chestpad' }, { k: 'stack', x: 196 }, { k: 'lever', rel: [6, -34] }],
  },
  latpulldown: {
    a: { ...SEAT, torso: 192, a1: 170, a2: 176 },
    b: { ...SEAT, torso: 196, a1: 330, a2: 160 },
    focus: ['lats', 'biceps'], eq: [{ k: 'seat' }, { k: 'thighpad' }, { k: 'tower', x: 150, pulley: 'top', handle: 'bar', overhead: true }],
  },
  fixedlatpulldown: {
    a: { ...SEAT, torso: 186, a1: 170, a2: 176 },
    b: { ...SEAT, torso: 190, a1: 330, a2: 160 },
    focus: ['lats', 'biceps'], eq: [{ k: 'seat' }, { k: 'thighpad' }, { k: 'stack', x: 26 }, { k: 'lever', rel: [-36, -70] }],
  },
  verticalrow: {
    a: { ...SEAT, torso: 182, a1: 88, a2: 90 },
    b: { ...SEAT, torso: 182, a1: 300, a2: 84 },
    focus: ['lats', 'upperback', 'delt_rear'], eq: [{ k: 'seat' }, { k: 'chestpad' }, { k: 'stack', x: 196 }, { k: 'lever', rel: [70, 40] }],
  },
  cablerow: {
    a: { ...SEAT, hip: [80, 124], torso: 174, th: 75, sh: 80, a1: 86, a2: 90 },
    b: { ...SEAT, hip: [80, 124], torso: 186, th: 75, sh: 80, a1: 296, a2: 86 },
    focus: ['lats', 'upperback'], eq: [{ k: 'bench' }, { k: 'tower', x: 186, pulley: 'mid', handle: 'd' }],
  },
  facepull: {
    a: { ...STAND, a1: 92, a2: 92 },
    b: { ...STAND, a1: 250, a2: 150 },
    focus: ['delt_rear', 'upperback'], eq: [{ k: 'tower', x: 176, pulley: 'high', handle: 'rope' }],
  },
  lateralraise: { front: 'lateral', focus: ['delt_side'] },
  lateralraisecable: { front: 'cable', focus: ['delt_side'] },
  adductor: { front: 'adductor', focus: ['adductors'] },
  legpress: {
    a: { hip: [70, 112], torso: 238, th: 152, sh: 54, foot: 140, ...HANDLES_SIDE },
    b: { hip: [70, 112], torso: 238, th: 118, sh: 118, foot: 208, ...HANDLES_SIDE },
    focus: ['quads', 'glutes'], eq: [{ k: 'sled' }],
  },
  calfpress: {
    a: { hip: [70, 112], torso: 238, th: 116, sh: 120, foot: 212, ...HANDLES_SIDE },
    b: { hip: [70, 112], torso: 238, th: 116, sh: 120, foot: 150, ...HANDLES_SIDE },
    focus: ['gastroc', 'soleus'], eq: [{ k: 'sled', toe: true }],
  },
  legcurl: {
    a: { ...SEAT, torso: 186, sh: 78, foot: 168, ...HANDLES_SIDE },
    b: { ...SEAT, torso: 186, sh: 6, foot: 96, ...HANDLES_SIDE },
    focus: ['hamstrings'], eq: [{ k: 'seat', back: true }, { k: 'thighpad' }, { k: 'roller', side: 1 }, { k: 'stack', x: 26 }],
  },
  legextension: {
    a: { ...SEAT, torso: 186, sh: 4, foot: 92, ...HANDLES_SIDE },
    b: { ...SEAT, torso: 186, sh: 86, foot: 172, ...HANDLES_SIDE },
    focus: ['quads'], eq: [{ k: 'seat', back: true }, { k: 'roller', side: -1 }, { k: 'stack', x: 26 }],
  },
  gobletsquat: {
    a: { hip: [104, 71], torso: 178, a1: 14, a2: 162, feet: { front: [106, GROUND], back: [103, GROUND] } },
    b: { hip: [84, 106], torso: 160, a1: 30, a2: 172, feet: { front: [106, GROUND], back: [103, GROUND] } },
    focus: ['quads', 'glutes'], eq: [{ k: 'dumbbell', o: 'vertical' }],
  },
  calfstanding: {
    a: { ...STAND, hip: [100, 64], foot: 90, a1: 24, a2: 168 },
    b: { ...STAND, hip: [100, 54], foot: 42, a1: 24, a2: 168 },
    focus: ['gastroc'], eq: [{ k: 'block' }, { k: 'shoulderpad' }],
  },
  calfseated: {
    a: { ...SEAT, hip: [80, 104], torso: 182, th: 90, sh: 0, foot: 112, a1: 30, a2: 96 },
    b: { ...SEAT, hip: [80, 104], torso: 182, th: 104, sh: 0, foot: 50, a1: 30, a2: 102 },
    focus: ['soleus'], eq: [{ k: 'bench' }, { k: 'plate' }, { k: 'kneeweight' }],
  },
  cablecrunch: {
    a: { hip: [96, 104], torso: 172, th: 0, sh: 270, foot: 340, a1: 160, a2: 330 },
    b: { hip: [96, 104], torso: 118, th: 0, sh: 270, foot: 340, a1: 106, a2: 276 },
    focus: ['abs'], eq: [{ k: 'mat' }, { k: 'tower', x: 168, pulley: 'top', handle: 'rope' }], label: 'Rücken rund machen',
  },
  crunch: {
    a: { hip: [110, 136], torso: 270, th: 135, sh: 15, foot: 100, a1: 95, a2: 95 },
    b: { hip: [110, 136], torso: 232, th: 135, sh: 15, foot: 100, a1: 120, a2: 125 },
    focus: ['abs'], eq: [{ k: 'mat' }],
  },
  wristcurl: {
    a: { ...SEAT, torso: 160, a1: 20, a2: 72, a3: 35 },
    b: { ...SEAT, torso: 160, a1: 20, a2: 72, a3: 150 },
    focus: ['forearm'], eq: [{ k: 'bench' }, { k: 'dumbbell', o: 'end' }],
  },
}

export const DEMO_IDS = Object.keys(DEMOS)

// ── Farben (passen zu den KI-Bildern: graue Muskulatur, rote Zielmuskeln) ──
const C = {
  bg: '#f4f3f1', floor: '#d9d6d2', shadow: 'rgba(0,0,0,0.12)',
  skin: '#c8c1ba', skinFar: '#a59d96', line: '#6e6760', muscle: '#d6d0c9', muscleFar: '#b2aaa3',
  hair: '#3b3430', shorts: '#1d1d22', red: '#e3413f', redDark: '#b5262a',
  frame: '#ffffff', frameLine: '#a9a9b3', pad: '#24242a', metal: '#2a2a30', cable: '#8b8b95',
}

// ── Muskeln ──────────────────────────────────────
function Muscle({ d, on, ids, far }) {
  return <path d={d} fill={on ? `url(#${ids.red})` : (far ? C.muscleFar : C.muscle)}
    stroke={on ? C.redDark : C.line} strokeWidth={on ? 0.7 : 0.45}
    filter={on && !far ? `url(#${ids.glow})` : undefined} />
}

const has = (focus, ...names) => names.some(n => focus.includes(n))

// ── Seitenansicht: Körper ────────────────────────
function Arm({ j, focus, ids, far }) {
  const fill = far ? C.skinFar : C.skin
  const r = 4.4
  return (
    <g>
      <path d={limbPath(j.sho, j.el, 5.2, 5, 3.4)} fill={fill} stroke={C.line} strokeWidth="0.7" />
      <Muscle d={lensPath(j.sho, j.el, -1, 0.22, 0.9, r, 1.8)} on={has(focus, 'biceps')} ids={ids} far={far} />
      <Muscle d={lensPath(j.sho, j.el, 1, 0.12, 0.88, r, 2.1)} on={has(focus, 'triceps')} ids={ids} far={far} />
      <path d={limbPath(j.el, j.ha, 3.6, 3.6, 2.3)} fill={fill} stroke={C.line} strokeWidth="0.7" />
      <Muscle d={lensPath(j.el, j.ha, -1, 0.02, 0.62, 3.2, 1.7)} on={has(focus, 'forearm')} ids={ids} far={far} />
      <path d={limbPath(j.ha, j.hand, 2.4, 2.9, 2.2)} fill={fill} stroke={C.line} strokeWidth="0.7" />
      {/* Schulter */}
      <ellipse cx={at(j.sho, j.el, 0.12)[0]} cy={at(j.sho, j.el, 0.12)[1]} rx="6.6" ry="6.2"
        fill={has(focus, 'delt', 'delt_side') ? `url(#${ids.red})` : (far ? C.muscleFar : C.muscle)}
        stroke={has(focus, 'delt', 'delt_side') ? C.redDark : C.line} strokeWidth="0.6" />
      <Muscle d={lensPath(j.sho, j.el, -1, -0.12, 0.42, 4.2, 2.2)} on={has(focus, 'delt', 'delt_front')} ids={ids} far={far} />
      <Muscle d={lensPath(j.sho, j.el, 1, -0.12, 0.42, 4.2, 2.2)} on={has(focus, 'delt', 'delt_rear')} ids={ids} far={far} />
    </g>
  )
}

function Leg({ hip, kn, ft, toe, focus, ids, far }) {
  const fill = far ? C.skinFar : C.skin
  return (
    <g>
      <path d={limbPath(hip, kn, 8, 7.6, 5)} fill={fill} stroke={C.line} strokeWidth="0.7" />
      <Muscle d={lensPath(hip, kn, -1, 0.12, 0.92, 6.2, 2.3)} on={has(focus, 'quads')} ids={ids} far={far} />
      <Muscle d={lensPath(hip, kn, 1, 0.16, 0.86, 6, 2)} on={has(focus, 'hamstrings')} ids={ids} far={far} />
      <path d={limbPath(kn, ft, 5, 4.8, 3)} fill={fill} stroke={C.line} strokeWidth="0.7" />
      <Muscle d={lensPath(kn, ft, 1, 0.34, 0.8, 3.8, 1.9)} on={has(focus, 'soleus')} ids={ids} far={far} />
      <Muscle d={lensPath(kn, ft, 1, 0.06, 0.52, 4.4, 2.6)} on={has(focus, 'gastroc')} ids={ids} far={far} />
      <path d={limbPath(ft, toe, 2.8, 2.6, 1.8)} fill={fill} stroke={C.line} strokeWidth="0.7" />
    </g>
  )
}

function Torso({ j, focus, ids }) {
  const { hip, sho } = j
  // Umriss: vorn (positive Seite) und hinten, entlang Hüfte → Schulter
  const front = [[-0.04, 8.5], [0.25, 8.4], [0.5, 7.6], [0.72, 10.6], [0.9, 9.2], [1.03, 5.4]]
  const back = [[1.03, -5.2], [0.92, -8.6], [0.7, -9.8], [0.42, -7.4], [0.18, -8.4], [-0.04, -10.2]]
  const outline = smoothClosed([...front, ...back].map(([t, o]) => at(hip, sho, t, o)))
  const gl = at(hip, sho, 0.04, -5.2)
  const absOn = has(focus, 'abs')
  const ab = [0.18, 0.3, 0.42, 0.54].map(t => [at(hip, sho, t, 6.6), at(hip, sho, t, 9.4)])
  return (
    <g>
      <path d={outline} fill={C.skin} stroke={C.line} strokeWidth="0.8" />
      <Muscle d={lensPath(hip, sho, -1, 0.42, 0.9, 7.6, 2.4)} on={has(focus, 'lats')} ids={ids} />
      <Muscle d={lensPath(hip, sho, -1, 0.04, 0.44, 7.2, 1.6)} on={has(focus, 'lowerback')} ids={ids} />
      <Muscle d={lensPath(hip, sho, -1, 0.78, 1.02, 7, 2)} on={has(focus, 'upperback')} ids={ids} />
      <Muscle d={lensPath(hip, sho, 1, 0.64, 0.95, 8.6, 2.6)} on={has(focus, 'chest')} ids={ids} />
      <Muscle d={lensPath(hip, sho, 1, 0.12, 0.6, 7.4, 1.5)} on={absOn} ids={ids} />
      {ab.map(([p, q], i) => <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={absOn ? C.redDark : C.line} strokeWidth="0.5" />)}
      <ellipse cx={gl[0]} cy={gl[1]} rx="6.6" ry="6.2" fill={has(focus, 'glutes') ? `url(#${ids.red})` : C.muscle}
        stroke={has(focus, 'glutes') ? C.redDark : C.line} strokeWidth="0.6" />
    </g>
  )
}

function Shorts({ j }) {
  const thighEnd = at(j.hip, j.kn, 0.38)
  const top = at(j.hip, j.sho, 0.12)
  return (
    <g fill={C.shorts}>
      <path d={limbPath(j.hip, thighEnd, 8.4, 8.2, 7.6)} />
      <path d={limbPath(j.hip, top, 9.2, 9.2, 8.6)} />
    </g>
  )
}

function Head({ j, torso }) {
  const u = dir(torso)
  const n = [-u[1], u[0]] // Blickrichtung (vorn)
  const h = j.head
  const neckBase = j.sho
  const hair = [h[0] - n[0] * 1.4 + u[0] * 1, h[1] - n[1] * 1.4 + u[1] * 1]
  const face = [h[0] + n[0] * 0.7, h[1] + n[1] * 0.7]
  const nose = [h[0] + n[0] * 8.6 - u[0] * 0.5, h[1] + n[1] * 8.6 - u[1] * 0.5]
  const ear = [h[0] - n[0] * 1, h[1] - n[1] * 1]
  return (
    <g>
      <path d={limbPath(neckBase, h, 3.8, 3.6, 3.4)} fill={C.skin} stroke={C.line} strokeWidth="0.6" />
      <circle cx={hair[0]} cy={hair[1]} r="8.4" fill={C.hair} />
      <circle cx={face[0]} cy={face[1]} r="7.9" fill={C.skin} stroke={C.line} strokeWidth="0.6" />
      <path d={`M${pt(at(face, nose, 0.78, -1.6))} L${pt(nose)} L${pt(at(face, nose, 0.78, 1.6))}`} fill={C.skin} stroke={C.line} strokeWidth="0.5" strokeLinejoin="round" />
      <ellipse cx={ear[0]} cy={ear[1]} rx="1.4" ry="2" fill={C.muscleFar} />
    </g>
  )
}

// ── Geräte (Seitenansicht) ───────────────────────
function framePath(d, w = 4) {
  return <path d={d} fill="none" stroke={C.frameLine} strokeWidth={w + 1.6} strokeLinecap="round" strokeLinejoin="round" />
}
function frameFill(d, w = 4) {
  return <path d={d} fill="none" stroke={C.frame} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}
function Frame({ d, w = 4 }) {
  return <g>{framePath(d, w)}{frameFill(d, w)}</g>
}

function Stack({ x, lift, top = 52 }) {
  const y0 = GROUND - 30 - lift
  return (
    <g>
      <Frame d={`M${x} ${GROUND} V${top} M${x + 20} ${GROUND} V${top} M${x - 2} ${top} H${x + 22}`} w={3.2} />
      <line x1={x + 10} y1={top} x2={x + 10} y2={y0} stroke={C.cable} strokeWidth="1" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <rect key={i} x={x + 2} y={y0 + i * 5} width="16" height="4.4" rx="0.8" fill={C.metal} />
      ))}
      <rect x={x - 6} y={GROUND - 2} width="32" height="3" rx="1.5" fill={C.pad} />
    </g>
  )
}

function Equipment({ d, jA, j, tt, layer }) {
  const out = []
  const lift = tt * 9
  for (const [i, e] of (d.eq || []).entries()) {
    const key = `${e.k}${i}`
    if (layer === 'back') {
      if (e.k === 'stack') out.push(<Stack key={key} x={e.x} lift={lift} />)
      if (e.k === 'tower') {
        const x = e.x
        const pulleyY = e.pulley === 'top' ? 4 : e.pulley === 'high' ? 34 : e.pulley === 'mid' ? 104 : 126
        out.push(
          <g key={key}>
            <Frame d={`M${x} ${GROUND} V0 M${x + 18} ${GROUND} V0 M${x - 2} 0 H${x + 20}`} w={3.4} />
            {[0, 1, 2, 3, 4, 5].map(k => <rect key={k} x={x + 2} y={GROUND - 32 - lift + k * 5} width="14" height="4.4" rx="0.8" fill={C.metal} />)}
            <rect x={x - 8} y={GROUND - 2} width="34" height="3" rx="1.5" fill={C.pad} />
          </g>
        )
      }
      if (e.k === 'seat') {
        const hip = jA.hip
        out.push(
          <g key={key}>
            <Frame d={`M${hip[0] + 4} ${hip[1] + 10} V${GROUND} M${hip[0] - 12} ${GROUND} H${hip[0] + 22}`} w={3.4} />
            <rect x={hip[0] - 12} y={hip[1] + 6} width="34" height="5.5" rx="2.6" fill={C.pad} />
          </g>
        )
        if (e.back) {
          const a = at(jA.hip, jA.sho, 0.05, -11)
          const b = at(jA.hip, jA.sho, 1.15, -11)
          const foot = [a[0] - 4, GROUND]
          out.push(
            <g key={key + 'b'}>
              <Frame d={`M${pt(at(jA.hip, jA.sho, 0.5, -15))} L${pt(foot)}`} w={3} />
              <path d={limbPath(a, b, 3.4, 3.4, 3.4)} fill={C.pad} />
            </g>
          )
        }
      }
      if (e.k === 'bench') {
        const hip = jA.hip
        out.push(
          <g key={key}>
            <Frame d={`M${hip[0] - 20} ${GROUND} V${hip[1] + 10} M${hip[0] + 14} ${GROUND} V${hip[1] + 10}`} w={3} />
            <rect x={hip[0] - 34} y={hip[1] + 6} width="56" height="5.5" rx="2.6" fill={C.pad} />
          </g>
        )
      }
      if (e.k === 'lever') {
        // Hebelarm läuft seitlich neben dem Körper, deshalb hinter der Figur
        const piv = [jA.sho[0] + e.rel[0], jA.sho[1] + e.rel[1]]
        const g = lerp2(j.ha, j.hand, 0.5)
        out.push(
          <g key={key}>
            <Frame d={`M${pt(piv)} L${pt(g)}`} w={3.6} />
            <circle cx={piv[0]} cy={piv[1]} r="3" fill={C.metal} />
          </g>
        )
      }
      if (e.k === 'mat') out.push(<rect key={key} x="30" y={GROUND - 1} width="160" height="4" rx="2" fill="#5a5a66" />)
      if (e.k === 'block') out.push(<rect key={key} x={jA.ft[0] - 6} y={GROUND - 7} width="30" height="7" rx="1.5" fill={C.pad} />)
      if (e.k === 'shoulderpad') {
        const x = jA.sho[0] + 26
        out.push(<g key={key}><Stack x={x} lift={lift} top={20} /></g>)
      }
      if (e.k === 'sled') {
        // Schienen entlang der Beinrichtung
        const s0 = [jA.hip[0] + 10, GROUND]
        const dirv = axis(j.hip, solve(d.b).ft).u
        const s1 = [jA.hip[0] + dirv[0] * 112, jA.hip[1] + dirv[1] * 112]
        out.push(
          <g key={key}>
            <Frame d={`M${pt(s0)} L${pt(s1)} M${pt(s1)} L${f1(s1[0])} ${GROUND} M${f1(jA.hip[0] - 30)} ${GROUND} H${f1(s1[0] + 10)}`} w={3.4} />
            <path d={limbPath(at(jA.hip, jA.sho, -0.1, -10), at(jA.hip, jA.sho, 1.2, -10), 3.6, 3.6, 3.6)} fill={C.pad} />
            <path d={limbPath([jA.hip[0] - 6, jA.hip[1] + 8], [jA.hip[0] + 14, jA.hip[1] + 4], 3.2, 3.2, 3.2)} fill={C.pad} />
          </g>
        )
      }
    } else {
      if (e.k === 'lever') {
        const g = lerp2(j.ha, j.hand, 0.5)
        out.push(<circle key={key} cx={g[0]} cy={g[1]} r="3.4" fill={C.pad} />)
      }
      if (e.k === 'tower') {
        const x = e.x
        const pulleyY = e.pulley === 'top' ? 4 : e.pulley === 'high' ? 34 : e.pulley === 'mid' ? 104 : 126
        const px = x < j.hip[0] ? x + 20 : x - 2
        const grip = lerp2(j.ha, j.hand, 0.5)
        out.push(
          <g key={key}>
            <line x1={px} y1={pulleyY} x2={grip[0]} y2={grip[1]} stroke={C.cable} strokeWidth="1.1" />
            <circle cx={px} cy={pulleyY} r="4" fill={C.metal} stroke={C.frameLine} strokeWidth="1" />
            {e.handle === 'bar' && <line x1={grip[0] - 2} y1={grip[1] - 6} x2={grip[0] + 2} y2={grip[1] + 6} stroke={C.metal} strokeWidth="3" strokeLinecap="round" />}
            {e.handle === 'rope' && <path d={`M${pt(grip)} l-3 6 M${pt(grip)} l3 6`} stroke={C.metal} strokeWidth="2.6" strokeLinecap="round" />}
            {e.handle === 'd' && <circle cx={grip[0]} cy={grip[1]} r="3.6" fill="none" stroke={C.metal} strokeWidth="2" />}
          </g>
        )
      }
      if (e.k === 'dumbbell') {
        const g = lerp2(j.ha, j.hand, 0.5)
        if (e.o === 'end') out.push(<g key={key}><circle cx={g[0]} cy={g[1]} r="6" fill={C.metal} /><circle cx={g[0]} cy={g[1]} r="2" fill="#55555f" /></g>)
        else {
          const { u } = axis(j.ha, j.hand)
          const perp = [-u[1], u[0]]
          const a = [g[0] + perp[0] * 9, g[1] + perp[1] * 9], b = [g[0] - perp[0] * 9, g[1] - perp[1] * 9]
          out.push(
            <g key={key}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.metal} strokeWidth="2.4" />
              <path d={limbPath(a, at(a, b, 0.25), 4.4, 4.4, 4.4)} fill={C.metal} />
              <path d={limbPath(b, at(b, a, 0.25), 4.4, 4.4, 4.4)} fill={C.metal} />
            </g>
          )
        }
      }
      if (e.k === 'barbell') {
        const g = lerp2(j.ha, j.hand, 0.5)
        out.push(<g key={key}><circle cx={g[0]} cy={g[1]} r="8" fill={C.metal} /><circle cx={g[0]} cy={g[1]} r="2.4" fill="#55555f" /></g>)
      }
      if (e.k === 'thighpad') {
        const a = at(j.hip, j.kn, 0.6, -11.5), b = at(j.hip, j.kn, 0.98, -11.5)
        out.push(<path key={key} d={limbPath(a, b, 3.8, 3.8, 3.8)} fill={C.pad} />)
      }
      if (e.k === 'roller') {
        const p = at(j.kn, j.ft, 0.88, e.side * 8)
        out.push(
          <g key={key}>
            <Frame d={`M${pt(jA.kn)} L${pt(p)}`} w={2.8} />
            <circle cx={jA.kn[0]} cy={jA.kn[1]} r="2.6" fill={C.metal} />
            <circle cx={p[0]} cy={p[1]} r="4.6" fill={C.pad} />
          </g>
        )
      }
      if (e.k === 'chestpad') {
        const a = at(jA.hip, jA.sho, 0.4, 14), b = at(jA.hip, jA.sho, 0.95, 14)
        out.push(<g key={key}><Frame d={`M${pt(lerp2(a, b, 0.5))} H${f1(a[0] + 22)} V${GROUND}`} w={3} /><path d={limbPath(a, b, 3.6, 3.6, 3.6)} fill={C.pad} /></g>)
      }
      if (e.k === 'shoulderpad') {
        const p = [j.sho[0] + 2, j.sho[1] - 5]
        out.push(<g key={key}><Frame d={`M${pt(p)} H${f1(jA.sho[0] + 36)}`} w={3} /><ellipse cx={p[0]} cy={p[1]} rx="6" ry="3.6" fill={C.pad} /></g>)
      }
      if (e.k === 'plate') out.push(<rect key={key} x={jA.ft[0] - 4} y={GROUND - 5} width="26" height="5" rx="2" fill={C.metal} />)
      if (e.k === 'kneeweight') {
        const k = j.kn
        out.push(<g key={key}><path d={limbPath([k[0] - 9, k[1] - 6], [k[0] + 4, k[1] - 6], 3.4, 3.4, 3.4)} fill={C.metal} /><circle cx={k[0] - 9} cy={k[1] - 6} r="5.6" fill={C.metal} /></g>)
      }
      if (e.k === 'sled') {
        const toe = e.toe ? j.toe : j.ft
        const v = axis(j.hip, j.ft)
        const p = [toe[0] + v.u[0] * 2, toe[1] + v.u[1] * 2]
        const a = [p[0] + v.n[0] * 17, p[1] + v.n[1] * 17], b = [p[0] - v.n[0] * 17, p[1] - v.n[1] * 17]
        out.push(<g key={key}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.pad} strokeWidth="5" strokeLinecap="round" /><circle cx={lerp2(a, b, 0.5)[0] + v.u[0] * 8} cy={lerp2(a, b, 0.5)[1] + v.u[1] * 8} r="8" fill={C.metal} /></g>)
      }
    }
  }
  return <g>{out}</g>
}

function SideFigure({ pose, d, ids, ghost }) {
  const j = solve(pose)
  const focus = ghost ? [] : (d.focus || [])
  if (ghost) {
    // Endstellung als blasser Umriss
    const legs = j.kn2 ? [[j.hip, j.kn2, j.ft2, j.toe2], [j.hip, j.kn, j.ft, j.toe]] : [[j.hip, j.kn, j.ft, j.toe]]
    const st = { fill: 'none', stroke: C.line, strokeWidth: 0.8, strokeDasharray: '2 2' }
    return (
      <g opacity="0.45">
        {legs.map((l, i) => <g key={i}><path d={limbPath(l[0], l[1], 8, 7.6, 5)} {...st} /><path d={limbPath(l[1], l[2], 5, 4.8, 3)} {...st} /></g>)}
        <path d={limbPath(j.hip, j.sho, 9, 9, 8)} {...st} />
        <circle cx={j.head[0]} cy={j.head[1]} r="8" {...st} />
        <path d={limbPath(j.sho, j.el, 5.2, 5, 3.4)} {...st} />
        <path d={limbPath(j.el, j.ha, 3.6, 3.6, 2.3)} {...st} />
      </g>
    )
  }
  const farArm = { ...j, sho: [j.sho[0] - 2.5, j.sho[1] - 1.5], el: [j.el[0] - 2.5, j.el[1] - 1.5], ha: [j.ha[0] - 2.5, j.ha[1] - 1.5], hand: [j.hand[0] - 2.5, j.hand[1] - 1.5] }
  const farLeg = j.kn2
    ? { hip: j.hip, kn: j.kn2, ft: j.ft2, toe: j.toe2 }
    : { hip: [j.hip[0] - 2, j.hip[1] - 1], kn: [j.kn[0] - 2, j.kn[1] - 1], ft: [j.ft[0] - 2, j.ft[1] - 1], toe: [j.toe[0] - 2, j.toe[1] - 1] }
  return (
    <g>
      <Leg {...farLeg} focus={focus} ids={ids} far />
      <Arm j={farArm} focus={focus} ids={ids} far />
      <Leg hip={j.hip} kn={j.kn} ft={j.ft} toe={j.toe} focus={focus} ids={ids} />
      <Torso j={j} focus={focus} ids={ids} />
      <Shorts j={j} />
      <Head j={j} torso={pose.torso} />
      <Arm j={j} focus={focus} ids={ids} />
    </g>
  )
}

// ── Vorderansicht ────────────────────────────────
// mode: 'lateral' (Seitheben beidseitig), 'cable' (einarmig am Kabel), 'adductor' (sitzend, Beine zusammen)
function FrontFigure({ mode, t, focus, ids, ghost }) {
  const cx = 116
  const seated = mode === 'adductor'
  const shY = seated ? 50 : 38
  const hipY = seated ? 94 : 84
  const red = n => focus.includes(n)
  const st = ghost ? { fill: 'none', stroke: C.line, strokeWidth: 0.8, strokeDasharray: '2 2' } : null
  const body = (dpath, key, fill = C.skin) => <path key={key} d={dpath} {...(st || { fill, stroke: C.line, strokeWidth: 0.7 })} />

  // Arme: Winkel von unten nach außen
  const armAngle = side => {
    if (mode === 'lateral') return lerp(10, 86, t)
    if (mode === 'cable') return side < 0 ? lerp(14, 88, t) : 8
    return 22
  }
  const arm = side => {
    const s = [cx + side * 21, shY + 2]
    const th = rad(armAngle(side))
    const e = [s[0] + side * Math.sin(th) * L.ua, s[1] + Math.cos(th) * L.ua]
    const th2 = th - rad(8)
    const h = [e[0] + side * Math.sin(th2) * L.fa, e[1] + Math.cos(th2) * L.fa]
    const hand = [h[0] + side * Math.sin(th2) * 8, h[1] + Math.cos(th2) * 8]
    return { s, e, h, hand }
  }
  const leg = side => {
    if (seated) {
      const spread = lerp(46, 13, t)
      const hip = [cx + side * 10, hipY]
      const knee = [cx + side * spread, hipY + 6]
      const foot = [cx + side * (spread * 0.8 + 4), GROUND - 6]
      return { hip, knee, foot }
    }
    const hip = [cx + side * 8, hipY + 4]
    const knee = [cx + side * 10, hipY + 32]
    const foot = [cx + side * 10, GROUND - 3]
    return { hip, knee, foot }
  }

  const torsoPts = [
    [cx - 21, shY], [cx, shY - 3], [cx + 21, shY], [cx + 17, shY + 14], [cx + 14, shY + 32],
    [cx + 15, hipY], [cx, hipY + 4], [cx - 15, hipY], [cx - 14, shY + 32], [cx - 17, shY + 14],
  ]
  const els = []
  const legEls = []
  // Beine
  for (const side of [-1, 1]) {
    const l = leg(side)
    legEls.push(body(limbPath(l.hip, l.knee, 8.4, 8, 5.4), `th${side}`))
    if (!ghost) {
      legEls.push(<Muscle key={`ad${side}`} d={lensPath(l.hip, l.knee, side > 0 ? -1 : 1, 0.05, 0.85, 6, 1.6)} on={red('adductors')} ids={ids} />)
      legEls.push(<Muscle key={`q${side}`} d={lensPath(l.hip, l.knee, side > 0 ? 1 : -1, 0.15, 0.9, 6, 1.6)} on={red('quads')} ids={ids} />)
    }
    legEls.push(body(limbPath(l.knee, l.foot, 5.2, 4.8, 3.2), `sh${side}`))
    legEls.push(<ellipse key={`f${side}`} cx={l.foot[0] + side * 2} cy={l.foot[1] + 3} rx="5" ry="2.6" {...(st || { fill: C.skin, stroke: C.line, strokeWidth: 0.6 })} />)
  }
  if (!seated) els.push(...legEls)
  // Rumpf
  els.push(body(smoothClosed(torsoPts), 'torso'))
  if (!ghost) {
    for (const side of [-1, 1]) els.push(<ellipse key={`pec${side}`} cx={cx + side * 8.5} cy={shY + 11} rx="8.4" ry="5.6" fill={C.muscle} stroke={C.line} strokeWidth="0.5" />)
    for (let r = 0; r < 3; r++) for (const side of [-1, 1]) els.push(<rect key={`ab${r}${side}`} x={side < 0 ? cx - 7.6 : cx + 0.8} y={shY + 21 + r * 7.4} width="6.8" height="6.2" rx="2" fill={C.muscle} stroke={C.line} strokeWidth="0.45" />)
    if (!seated) els.push(<path key="shorts" d={`M${cx - 15.5} ${hipY - 6} H${cx + 15.5} L${cx + 18} ${hipY + 14} H${cx + 2} L${cx} ${hipY + 6} L${cx - 2} ${hipY + 14} H${cx - 18} Z`} fill={C.shorts} />)
  }
  if (seated) {
    if (!ghost) els.push(<path key="shorts2" d={`M${cx - 15.5} ${hipY - 8} H${cx + 15.5} L${cx + 17} ${hipY + 5} H${cx - 17} Z`} fill={C.shorts} />)
    els.push(...legEls)
  }
  // Kopf
  els.push(body(limbPath([cx, shY], [cx, shY - 12], 4.6, 4.4, 4), 'neck'))
  if (!ghost) els.push(<circle key="hair" cx={cx} cy={shY - 20.5} r="8.6" fill={C.hair} />)
  els.push(<circle key="head" cx={cx} cy={shY - 19} r="8" {...(st || { fill: C.skin, stroke: C.line, strokeWidth: 0.6 })} />)
  // Arme
  for (const side of [-1, 1]) {
    const a = arm(side)
    els.push(body(limbPath(a.s, a.e, 5.2, 5, 3.4), `ua${side}`))
    els.push(body(limbPath(a.e, a.h, 3.6, 3.6, 2.4), `fa${side}`))
    els.push(body(limbPath(a.h, a.hand, 2.4, 2.9, 2.2), `ha${side}`))
    if (!ghost) {
      const on = red('delt_side') && (mode !== 'cable' || side < 0)
      const c = at(a.s, a.e, 0.1)
      els.push(<ellipse key={`dl${side}`} cx={c[0]} cy={c[1]} rx="6.6" ry="7" fill={on ? `url(#${ids.red})` : C.muscle} stroke={on ? C.redDark : C.line} strokeWidth="0.6" filter={on ? `url(#${ids.glow})` : undefined} />)
      if (mode === 'lateral') {
        const g = lerp2(a.h, a.hand, 0.5)
        els.push(<g key={`db${side}`}><circle cx={g[0]} cy={g[1]} r="5.6" fill={C.metal} /><circle cx={g[0]} cy={g[1]} r="1.8" fill="#55555f" /></g>)
      }
    }
  }
  return <g opacity={ghost ? 0.45 : 1}>{els}</g>
}

function FrontEquipment({ mode, t, layer }) {
  const cx = 116
  if (mode === 'cable') {
    const x = 170
    if (layer === 'back') {
      return (
        <g>
          <Frame d={`M${x} ${GROUND} V8 M${x + 18} ${GROUND} V8 M${x - 2} 8 H${x + 20}`} w={3.4} />
          {[0, 1, 2, 3, 4, 5].map(k => <rect key={k} x={x + 2} y={GROUND - 32 - t * 9 + k * 5} width="14" height="4.4" rx="0.8" fill={C.metal} />)}
          <rect x={x - 8} y={GROUND - 2} width="34" height="3" rx="1.5" fill={C.pad} />
        </g>
      )
    }
    // Kabel von der unteren Rolle zur Hand des gehobenen (linken) Arms
    const th = rad(lerp(14, 88, t)), s = [cx - 21, 40]
    const e = [s[0] - Math.sin(th) * L.ua, s[1] + Math.cos(th) * L.ua]
    const th2 = th - rad(8)
    const h = [e[0] - Math.sin(th2) * (L.fa + 4), e[1] + Math.cos(th2) * (L.fa + 4)]
    return (
      <g>
        <line x1={x - 2} y1={GROUND - 12} x2={h[0]} y2={h[1]} stroke={C.cable} strokeWidth="1.1" />
        <circle cx={x - 2} cy={GROUND - 12} r="4" fill={C.metal} stroke={C.frameLine} strokeWidth="1" />
        <circle cx={h[0]} cy={h[1]} r="3.4" fill="none" stroke={C.metal} strokeWidth="2" />
      </g>
    )
  }
  if (mode === 'adductor') {
    if (layer === 'back') {
      return (
        <g>
          <Frame d={`M${cx - 30} ${GROUND} H${cx + 30} M${cx} ${GROUND} V100`} w={3.4} />
          <rect x={cx - 24} y="34" width="48" height="58" rx="6" fill={C.pad} />
          <rect x={cx - 28} y="98" width="56" height="7" rx="3" fill={C.pad} />
        </g>
      )
    }
    const spread = lerp(46, 13, t)
    return (
      <g>
        {[-1, 1].map(side => {
          const k = [cx + side * (spread - 7), 100]
          return (
            <g key={side}>
              <Frame d={`M${cx + side * 4} 116 L${pt([k[0], k[1] + 8])}`} w={2.8} />
              <rect x={k[0] - 2.6} y={k[1] - 7} width="5.2" height="15" rx="2.4" fill={C.pad} />
            </g>
          )
        })}
      </g>
    )
  }
  return null
}

// ── Ablauf ───────────────────────────────────────
const PERIOD = 3800
function cycle(ph) {
  if (ph < 0.08) return 0
  if (ph < 0.42) return smooth((ph - 0.08) / 0.34)
  if (ph < 0.54) return 1
  if (ph < 0.9) return 1 - smooth((ph - 0.54) / 0.36)
  return 0
}

// frame: feste Stellung 0..1 (ohne Animation), nützlich für Tests
export default function ExerciseDemo({ demo, frame }) {
  const d = DEMOS[demo]
  const [t, setT] = useState(frame ?? 0)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ids = { red: `exr${uid}`, glow: `exg${uid}` }

  useEffect(() => {
    if (!d || frame !== undefined) return
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setT(1)
      return
    }
    let raf, start
    const tick = ts => {
      if (start === undefined) start = ts
      setT(cycle(((ts - start) % PERIOD) / PERIOD))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [demo, frame])

  if (!d) return null
  const tt = frame ?? t
  const focus = d.focus || []
  const jA = d.a ? solve(d.a) : null
  const pose = d.a ? mix(d.a, d.b, tt) : null
  const j = pose ? solve(pose) : null

  return (
    <svg className="exd-svg" viewBox="0 -14 240 176" role="img" aria-label="Animierte Darstellung der Übung">
      <defs>
        <linearGradient id={ids.red} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6a5f" />
          <stop offset="0.55" stopColor={C.red} />
          <stop offset="1" stopColor={C.redDark} />
        </linearGradient>
        <filter id={ids.glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" />
          <feFlood floodColor="#ff3b30" floodOpacity="0.35" />
          <feComposite in2="b" operator="in" result="g" />
          <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect x="0" y="-14" width="240" height="176" rx="10" fill={C.bg} />
      <ellipse cx="116" cy={GROUND + 3} rx="70" ry="5" fill={C.shadow} />
      <line x1="8" y1={GROUND + 0.5} x2="232" y2={GROUND + 0.5} stroke={C.floor} strokeWidth="1.5" />
      {d.front ? (
        <>
          <FrontEquipment mode={d.front} t={tt} layer="back" />
          <FrontFigure mode={d.front} t={1} focus={[]} ids={ids} ghost />
          <FrontFigure mode={d.front} t={tt} focus={focus} ids={ids} />
          <FrontEquipment mode={d.front} t={tt} layer="front" />
        </>
      ) : (
        <>
          <Equipment d={d} jA={jA} j={j} tt={tt} layer="back" />
          <SideFigure pose={d.b} d={d} ids={ids} ghost />
          <SideFigure pose={pose} d={d} ids={ids} />
          <Equipment d={d} jA={jA} j={j} tt={tt} layer="front" />
        </>
      )}
      {d.label && (
        <g>
          <rect x="6" y="-9" width={d.label.length * 4.1 + 10} height="13" rx="6.5" fill="#ffffff" stroke={C.frameLine} strokeWidth="0.6" />
          <text x="11" y="0.4" fontSize="7.4" fontWeight="700" fill="#3a3a44" fontFamily="system-ui, sans-serif">{d.label}</text>
        </g>
      )}
    </svg>
  )
}
