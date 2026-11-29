# Reel-Studio (Instagram/TikTok, 1080×1920)

Reels werden **immer mit dem echten Abakus des Projekts** gezeichnet (`src/components/Abakus3D.tsx`, wie die Lernvideos) –
nie mit einem nachgebauten Abakus.

1. Entwicklungsserver starten: `npx vite --port 5173`
2. Szene ansehen: `http://localhost:5173/app/tools/reels/reel.html?scene=quiz`
3. Aufnehmen: `node tools/reels/render.cjs quiz reel.mp4 [audio.wav]` (Bild für Bild, 30 fps, MP4)

Neue Reels: in `reel.tsx` eine Szene in `SCENES` ergänzen (Zeit `t` in Sekunden, Perlen über `from`/`progress` animierbar).
Sichere Zone für Instagram: Text zwischen ca. y = 250 und y = 1600 halten (oben/unten überdeckt die App-Oberfläche).
Nicht Teil des Produktions-Builds (nur Entwicklungsserver).
