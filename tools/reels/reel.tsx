import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import '../../src/styles.css'
import { Abakus3D } from '../../src/components/Abakus3D'
import { PITCH3, colCenter3, frameWidth3, H3 } from '../../src/components/abakus3dGeometry'

// Reel-Studio: zeichnet Reels (1080×1920) mit dem echten Abakus des Projekts (Abakus3D – wie die Lernvideos).
// Aufnahme Bild für Bild mit tools/reels/render.cjs (window.__reel.seek(t) setzt die Zeit).
// Neue Reels: Szene in SCENES ergänzen, dann render.cjs <szene> aufrufen.
// Sichere Zone für Instagram: Text zwischen ca. y = 250 und y = 1600.

const W = 1080
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (x: number) => { const t = clamp(x); return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2 }

const STARS = Array.from({ length: 50 }, (_, i) => ({ x: (i * 197) % W, y: (i * 463) % 1920, r: 2 + (i % 3) }))
function Himmel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1B1446,#5B47D6)', overflow: 'hidden' }}>
      {STARS.map((s, i) => <i key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#fff', opacity: 0.8 }} />)}
      {children}
    </div>
  )
}
const baloo = (size: number, color = '#fff'): React.CSSProperties => ({ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: size, lineHeight: 1.05, color, textAlign: 'center', width: W })
const nunito = (size: number, color = '#fff'): React.CSSProperties => ({ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: size, color, textAlign: 'center', width: W })

/** Gemeinsame Endkarte aller Reels: Nutzenversprechen des Gratis-Checks + „Link in der Bio“. */
function Endkarte({ alpha }: { alpha: number }) {
  if (alpha <= 0) return null
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: alpha }}>
      <Himmel>
        <img src="/logo.webp" alt="" style={{ position: 'absolute', top: 280, left: (W - 460) / 2, width: 460 }} />
        <div style={{ position: 'absolute', top: 560, left: 0 }}>
          <div style={baloo(140)}>Gratis</div>
          <div style={baloo(98, '#FFC531')}>Kopfrechnen-Check</div>
          <div style={{ ...nunito(54), lineHeight: 1.25, marginTop: 50, padding: '0 70px', boxSizing: 'border-box' }}>Detaillierte Analyse und Empfehlungen für das Potenzial Ihres Kindes</div>
          <div style={{ ...nunito(44, '#DCD6FF'), marginTop: 36 }}>5 kurze Spiele · 4 Minuten · ab 4 Jahren</div>
        </div>
        <div style={{ position: 'absolute', top: 1290, left: (W - 760) / 2, height: 130, borderRadius: 65, background: '#FFC531', boxShadow: '0 8px 0 #D99A00', display: 'grid', placeItems: 'center', ...baloo(68, '#231A4F'), width: 760 }}>Link in der Bio</div>
      </Himmel>
    </div>
  )
}

/** Abakus in gewünschter Breite; liefert die Maße zum Platzieren von Beschriftungen. */
function useAbakus(cols: number, breite: number) {
  const colw = (breite / frameWidth3(cols)) * PITCH3
  const k = colw / PITCH3
  return { colw, k, hoehe: H3 * k, left: (W - breite) / 2 }
}

// ---------- Szene 1: Quiz „Welche Zahl zeigt der Abakus?“ ----------
// Parameter per URL: ?scene=quiz&zahl=6184&cols=4&sek=7&serie=1  (Standard: 472, 3 Stangen, 5 Sekunden)
const QP = new URLSearchParams(location.search)
const QSEK = Number(QP.get('sek') ?? 5)
const QUIZ = { zahl: Number(QP.get('zahl') ?? 472), cols: Number(QP.get('cols') ?? 3), hold: 2.0, count: QSEK, reveal: 2 + QSEK, end: 5 + QSEK, duration: 10 + QSEK, serie: QP.get('serie') }
function Quiz({ t }: { t: number }) {
  const { zahl, cols } = QUIZ
  const { colw, k, hoehe, left } = useAbakus(cols, 900)
  const digits = String(zahl).padStart(cols, '0').split('')
  const p = clamp((t - 0.2) / 1.2)                      // Perlen schieben sich in 1,2 s auf die Zahl
  const links = QUIZ.reveal - t
  const revealA = ease((t - QUIZ.reveal) / 0.4)
  const fertig = t >= QUIZ.reveal
  return (
    <Himmel>
      <div style={{ position: 'absolute', top: 230, left: 0 }}>
        <div style={baloo(104)}>Welche Zahl zeigt</div>
        <div style={baloo(124, '#FFC531')}>der Abakus?</div>
      </div>
      {QUIZ.serie && <div style={{ position: 'absolute', top: 478, left: (W - 520) / 2, height: 52, borderRadius: 26, background: '#FFC531', display: 'grid', placeItems: 'center', ...nunito(32, '#231A4F'), width: 520, fontWeight: 900, letterSpacing: 2 }}>ZAHL DER WOCHE · {QUIZ.serie}</div>}
      <div style={{ position: 'absolute', left, top: 550 }}>
        <Abakus3D value={zahl} from={0} progress={p} cols={cols} colw={colw} />
        {digits.map((d, i) => (
          <div key={i} style={{ position: 'absolute', top: hoehe + 4, ...baloo(100, '#FFC531'), width: 120, left: colCenter3(i) * k - 60, opacity: revealA }}>{d}</div>
        ))}
      </div>
      {t < QUIZ.hold && <div style={{ position: 'absolute', top: 1340, left: 0, ...nunito(54) }}>Schaffst du es in {QUIZ.count} Sekunden?</div>}
      {t >= QUIZ.hold && !fertig && (
        <div style={{ position: 'absolute', top: 1300, left: (W - 260) / 2, width: 260, height: 260 }}>
          <svg width="260" height="260" viewBox="0 0 260 260" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="130" cy="130" r="112" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="18" />
            <circle cx="130" cy="130" r="112" fill="none" stroke="#FFC531" strokeWidth="18" strokeLinecap="round" strokeDasharray={2 * Math.PI * 112} strokeDashoffset={2 * Math.PI * 112 * (1 - links / QUIZ.count)} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...baloo(160), width: 260 }}>{Math.ceil(links)}</div>
        </div>
      )}
      {t >= QUIZ.hold && !fertig && <div style={{ position: 'absolute', top: 1580, left: 0, ...nunito(40, '#DCD6FF') }}>Schreib deine Antwort in die Kommentare!</div>}
      {fertig && (
        <div style={{ position: 'absolute', top: 1420, left: 0, opacity: revealA }}>
          <div style={nunito(54, '#DCD6FF')}>Das ist die</div>
          <div style={baloo(190, '#FFC531')}>{zahl}</div>
        </div>
      )}
      <Endkarte alpha={ease((t - QUIZ.end) / 0.35)} />
    </Himmel>
  )
}

// ---------- Szene 2: „Zählt Ihr Kind noch an den Fingern?“ – 7 + 5 = 12 am Abakus ----------
const RECHNEN = { cols: 2, von: 7, zu: 12, swap: 2.6, start: 4.2, ende: 6.4, end: 10.0, duration: 15.0 }
function Rechnen({ t }: { t: number }) {
  const { colw, left } = useAbakus(RECHNEN.cols, 700)
  const p = clamp((t - RECHNEN.start) / (RECHNEN.ende - RECHNEN.start))
  const fertig = t >= RECHNEN.ende
  const hook = t < RECHNEN.swap
  const eqA = ease((t - RECHNEN.swap) / 0.4)
  const popA = ease((t - RECHNEN.ende) / 0.35)
  return (
    <Himmel>
      <div style={{ position: 'absolute', top: 230, left: 0 }}>
        {hook ? (
          <>
            <div style={baloo(100)}>Zählt Ihr Kind noch</div>
            <div style={baloo(124, '#FFC531')}>an den Fingern?</div>
          </>
        ) : (
          <>
            <div style={baloo(96)}>So rechnet man</div>
            <div style={baloo(112, '#FFC531')}>mit dem Abakus</div>
          </>
        )}
      </div>
      <div style={{ position: 'absolute', left, top: 560 }}>
        <Abakus3D value={RECHNEN.zu} from={RECHNEN.von} progress={p} cols={RECHNEN.cols} colw={colw} />
      </div>
      {t >= RECHNEN.swap && (
        <div style={{ position: 'absolute', top: 1420, left: 0, opacity: eqA }}>
          <div style={baloo(170)}>
            7 + 5 = {fertig ? <span style={{ color: '#FFC531', display: 'inline-block', transform: `scale(${0.7 + 0.3 * popA})` }}>12</span> : <span style={{ color: '#FFC531' }}>?</span>}
          </div>
        </div>
      )}
      {t >= 7.5 && t < RECHNEN.end && <div style={{ position: 'absolute', top: 1620, left: 0, ...nunito(44, '#DCD6FF'), opacity: ease((t - 7.5) / 0.4) }}>Perlen schieben – Ergebnis sehen.</div>}
      <Endkarte alpha={ease((t - RECHNEN.end) / 0.35)} />
    </Himmel>
  )
}

// ---------- Szene 3: „Wo steht Ihr Kind im Kopfrechnen?“ – die 5 Spiele des Gratis-Checks ----------
const BEREICHE = ['Rechnen & Mengen', 'Zahlenverständnis', 'Blitz-Erfassung', 'Arbeitsgedächtnis', 'Konzentration']
const CHECK = { cols: 3, zahlen: [285, 614, 773, 108, 459, 702], t0: 2.0, step: 1.2, end: 9.0, duration: 14.0 }
function Check({ t }: { t: number }) {
  const { colw, left } = useAbakus(CHECK.cols, 780)
  // Beim Erscheinen jedes Punktes schieben sich die Perlen auf die nächste Zahl (0,7 s)
  const i = clamp(Math.floor((t - CHECK.t0) / CHECK.step), -1, 4)
  const von = i < 0 ? CHECK.zahlen[0] : CHECK.zahlen[i]
  const zu = i < 0 ? CHECK.zahlen[0] : CHECK.zahlen[i + 1]
  const p = i < 0 ? 1 : clamp((t - (CHECK.t0 + i * CHECK.step)) / 0.7)
  return (
    <Himmel>
      <div style={{ position: 'absolute', top: 210, left: 0 }}>
        <div style={baloo(92)}>Wo steht Ihr Kind</div>
        <div style={baloo(104, '#FFC531')}>im Kopfrechnen?</div>
      </div>
      <div style={{ position: 'absolute', left, top: 470 }}>
        <Abakus3D value={zu} from={von} progress={p} cols={CHECK.cols} colw={colw} />
      </div>
      <div style={{ position: 'absolute', top: 1190, left: 140 }}>
        {BEREICHE.map((b, n) => {
          const a = ease((t - (CHECK.t0 + n * CHECK.step)) / 0.35)
          return (
            <div key={b} style={{ display: 'flex', alignItems: 'center', height: 74, opacity: a, transform: `translateX(${(1 - a) * 60}px)` }}>
              <div style={{ height: 52, borderRadius: '50%', background: '#FFC531', display: 'grid', placeItems: 'center', ...baloo(34, '#231A4F'), width: 52, flexShrink: 0 }}>{n + 1}</div>
              <div style={{ ...nunito(46), textAlign: 'left', width: 'auto', marginLeft: 26 }}>{b}</div>
            </div>
          )
        })}
      </div>
      <Endkarte alpha={ease((t - CHECK.end) / 0.35)} />
    </Himmel>
  )
}

const SCENES: Record<string, { duration: number; Comp: (p: { t: number }) => React.ReactElement }> = {
  quiz: { duration: QUIZ.duration, Comp: Quiz },
  rechnen: { duration: RECHNEN.duration, Comp: Rechnen },
  check: { duration: CHECK.duration, Comp: Check },
}

declare global { interface Window { __reel?: { duration: number; seek: (t: number) => void } } }

const scene = SCENES[new URLSearchParams(location.search).get('scene') ?? 'quiz']
let setZeit: (t: number) => void = () => {}
function App() {
  const [t, setT] = useState(0)
  setZeit = setT
  return <div style={{ position: 'relative', width: W, height: 1920 }}><scene.Comp t={t} /></div>
}
const root = createRoot(document.getElementById('root')!)
root.render(<App />)
document.fonts.ready.then(() => {
  window.__reel = { duration: scene.duration, seek: (t) => { flushSync(() => setZeit(t)) } }
})
