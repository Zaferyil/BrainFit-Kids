"""Tonspur für Reels: Perlen-Klicks (Original aus der App), Pop-Töne und „Ding“.
Aufruf: python3 tools/reels/audio.py <szene> <ausgabe.wav>
"""
import math, struct, subprocess, sys, tempfile, wave, pathlib
SR = 44100
KLICK = str(pathlib.Path(__file__).resolve().parents[2] / 'src/assets/abakus/klick.mp3')
# Zeiten in Sekunden: klick = Perlen schieben, pop = Punkt erscheint, ding = Ergebnis/Endkarte, tick = Zeitgeber
SZENEN = {
    'quiz':    dict(dauer=15.0, klick=[0.35, 0.65, 0.95], tick=[2, 3, 4, 5, 6], ding=[7.0]),
    'quiz4':   dict(dauer=17.0, klick=[0.35, 0.62, 0.89, 1.16], tick=[2, 3, 4, 5, 6, 7, 8], ding=[9.0]),   # ?zahl=6184&cols=4&sek=7
    # Denkaufgabe (scene=muster, sek=6, 5 Felder): Felder poppen 0.3–1.9, Antworten 2.6, Tick 2.6–7.6, Ding 8.6
    'muster6': dict(dauer=17.0, pop=[0.3, 0.7, 1.1, 1.5, 1.9, 2.6], tick=[2.6, 3.6, 4.6, 5.6, 6.6, 7.6], ding=[8.6]),
    'rechnen': dict(dauer=15.0, klick=[4.5, 4.9, 5.35, 5.8], pop=[2.6], ding=[6.4]),
    'check':   dict(dauer=14.0, klick=[2.1, 3.3, 4.5, 5.7, 6.9], pop=[2.0, 3.2, 4.4, 5.6, 6.8], ding=[9.0]),
}

def ton(buf, t0, f, laenge, vol, abfall):
    for i in range(int(SR * laenge)):
        j = int(SR * t0) + i
        if 0 <= j < len(buf): buf[j] += vol * math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * abfall)

def main(szene, ziel):
    s = SZENEN[szene]; buf = [0.0] * int(SR * s['dauer'])
    for t in s.get('tick', []): ton(buf, t, 880, 0.09, 0.30, 25)
    for t in s.get('pop', []): ton(buf, t, 660, 0.10, 0.22, 30); ton(buf, t + 0.02, 990, 0.08, 0.14, 35)
    for t in s.get('ding', []): ton(buf, t, 1318, 0.7, 0.35, 5); ton(buf, t, 1976, 0.7, 0.15, 6); ton(buf, t + 0.18, 1568, 0.6, 0.25, 6)
    tmp = pathlib.Path(tempfile.mkdtemp()) / 'ton.wav'
    with wave.open(str(tmp), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', max(-32767, min(32767, int(v * 32767)))) for v in buf))
    klicks = s.get('klick', [])
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(tmp)]
    for _ in klicks: cmd += ['-i', KLICK]
    f = ''.join(f'[{n + 1}:a]aformat=sample_rates=44100:channel_layouts=mono,adelay={int(t * 1000)},volume=0.9[k{n}];' for n, t in enumerate(klicks))
    f += '[0:a]' + ''.join(f'[k{n}]' for n in range(len(klicks))) + f'amix=inputs={len(klicks) + 1}:normalize=0:duration=first[a]'
    subprocess.run(cmd + ['-filter_complex', f, '-map', '[a]', '-t', str(s['dauer']), ziel], check=True)

if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
