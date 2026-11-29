// Nimmt eine Reel-Szene Bild für Bild auf (1080×1920) und erzeugt ein MP4.
// Voraussetzung: Entwicklungsserver läuft (npx vite --port 5173).
// Aufruf: node tools/reels/render.cjs <szene> <ausgabe.mp4> [audio.wav|mp3] [url-basis] [fps]
const { chromium } = require('playwright')
const { spawn } = require('child_process')

;(async () => {
  const [szene, out, audio, base = 'http://localhost:5173', fpsArg] = process.argv.slice(2)
  const fps = Number(fpsArg || 30)
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
  await page.goto(`${base}/app/tools/reels/reel.html?scene=${szene}`)
  await page.waitForFunction(() => window.__reel, null, { timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  const duration = await page.evaluate(() => window.__reel.duration)
  const frames = Math.ceil(duration * fps)
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-']
  if (audio) args.push('-i', audio, '-c:a', 'aac', '-b:a', '128k', '-shortest')
  args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out)
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.__reel.seek(t), i / fps)
    const img = await page.screenshot({ type: 'jpeg', quality: 93 })
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r))
  }
  ff.stdin.end()
  await new Promise((r) => ff.on('close', r))
  await browser.close()
  console.log('fertig', out, duration.toFixed(1), 's')
})()
