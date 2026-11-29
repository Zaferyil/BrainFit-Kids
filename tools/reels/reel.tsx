import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import '../../src/styles.css'
import { Abakus3D } from '../../src/components/Abakus3D'
import { PITCH3, colCenter3, frameWidth3, H3 } from '../../src/components/abakus3dGeometry'

// Reel-Studio: zeichnet Reels (1080×1920) mit dem echten Abakus des Projekts (Abakus3D – wie die Lernvideos).
// Aufnahme Bild für Bild mit tools/reels/render.cjs (window.__reel.seek(t) setzt die Zeit).
// Neue Reels: Szene in SCENES ergänzen, dann render.cjs <szene> aufrufen.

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

// ---------- Szene: Quiz „Welche Zahl zeigt der Abakus?“ ----------
const QUIZ = { zahl: 472, cols: 3, hold: 2.0, count: 5, reveal: 7.0, end: 10.0, duration: 15.0 }
function Quiz({ t }: { t: number }) {
  const { zahl, cols } = QUIZ
  const breite = 900
  const colw = (breite / frameWidth3(cols)) * PITCH3
  const k = colw / PITCH3
  const hoehe = H3 * k
  const digits = String(zahl).padStart(cols, '0').split('')
  const p = clamp((t - 0.2) / 1.2)                      // Perlen schieben sich in 1,2 s auf die Zahl
  const links = 7 - t
  const revealA = ease((t - QUIZ.reveal) / 0.4)
  const endA = ease((t - QUIZ.end) / 0.35)
  const fertig = t >= QUIZ.reveal
  return (
    <Himmel>
      <div style={{ position: 'absolute', top: 230, left: 0 }}>
        <div style={baloo(104)}>Welche Zahl zeigt</div>
        <div style={baloo(124, '#FFC531')}>der Abakus?</div>
      </div>
      <div style={{ position: 'absolute', left: (W - breite) / 2, top: 540 }}>
        <Abakus3D value={zahl} from={0} progress={p} cols={cols} colw={colw} />
        {digits.map((d, i) => (
          <div key={i} style={{ position: 'absolute', top: hoehe + 4, ...baloo(100, '#FFC531'), width: 120, left: colCenter3(i) * k - 60, opacity: revealA }}>{d}</div>
        ))}
      </div>
      {t < QUIZ.hold && <div style={{ position: 'absolute', top: 1340, left: 0, ...{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 54, color: '#fff', textAlign: 'center', width: W } }}>Schaffst du es in 5 Sekunden?</div>}
      {t >= QUIZ.hold && !fertig && (
        <div style={{ position: 'absolute', top: 1300, left: (W - 260) / 2, width: 260, height: 260 }}>
          <svg width="260" height="260" viewBox="0 0 260 260" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="130" cy="130" r="112" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="18" />
            <circle cx="130" cy="130" r="112" fill="none" stroke="#FFC531" strokeWidth="18" strokeLinecap="round" strokeDasharray={2 * Math.PI * 112} strokeDashoffset={2 * Math.PI * 112 * (1 - links / QUIZ.count)} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...baloo(160), width: 260 }}>{Math.ceil(links)}</div>
        </div>
      )}
      {t >= QUIZ.hold && !fertig && <div style={{ position: 'absolute', top: 1580, left: 0, fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 40, color: '#DCD6FF', textAlign: 'center', width: W }}>Schreib deine Antwort in die Kommentare!</div>}
      {fertig && (
        <div style={{ position: 'absolute', top: 1420, left: 0, opacity: revealA }}>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 54, color: '#DCD6FF', textAlign: 'center', width: W }}>Das ist die</div>
          <div style={baloo(190, '#FFC531')}>{zahl}</div>
        </div>
      )}
      {endA > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: endA }}>
          <Himmel>
            <img src="/logo.webp" alt="" style={{ position: 'absolute', top: 280, left: (W - 460) / 2, width: 460 }} />
            <div style={{ position: 'absolute', top: 560, left: 0 }}>
              <div style={baloo(140)}>Gratis</div>
              <div style={baloo(98, '#FFC531')}>Kopfrechnen-Check</div>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 54, lineHeight: 1.25, color: '#fff', textAlign: 'center', width: W, marginTop: 50, padding: '0 70px', boxSizing: 'border-box' }}>Detaillierte Analyse und Empfehlungen für das Potenzial Ihres Kindes</div>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 44, color: '#DCD6FF', textAlign: 'center', width: W, marginTop: 36 }}>5 kurze Spiele · 4 Minuten · ab 4 Jahren</div>
            </div>
            <div style={{ position: 'absolute', top: 1290, left: (W - 760) / 2, height: 130, borderRadius: 65, background: '#FFC531', boxShadow: '0 8px 0 #D99A00', display: 'grid', placeItems: 'center', ...baloo(68, '#231A4F'), width: 760 }}>Link in der Bio</div>
          </Himmel>
        </div>
      )}
    </Himmel>
  )
}

const SCENES: Record<string, { duration: number; Comp: (p: { t: number }) => React.ReactElement }> = {
  quiz: { duration: QUIZ.duration, Comp: Quiz },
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
