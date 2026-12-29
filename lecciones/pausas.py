"""Acorta los silencios de una voz y mueve con ellos los tiempos de las palabras.
pausas.py [ids]: lo aplica a lo ya grabado (se puede repetir: lo que ya es corto no cambia)."""
import json, pathlib, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
D = pathlib.Path(__file__).parent
TOPE, BORDE, COLA = .30, .05, .12  # silencio máximo entre frases, al empezar y al acabar

def acorta(a, sr):
    """Devuelve (audio, f) con f(t) = nuevo segundo de lo que antes sonaba en t."""
    v = int(sr*.01); n = len(a)//v
    e = np.sqrt((a[:n*v].reshape(n, v).astype(float)**2).mean(1)); calla = e < max(e.max()*.012, 1e-4)
    # tramos a conservar, en ventanas de 10 ms
    quita = []; i = 0
    while i < n:
        if not calla[i]: i += 1; continue
        j = i
        while j < n and calla[j]: j += 1
        largo = (j-i)*.01; deja = BORDE if i == 0 else COLA if j == n else TOPE
        if largo > deja + .02:
            sobra = int(round((largo-deja)*100)); ini = i if i == 0 else j-sobra if j == n else i+(j-i-sobra)//2
            quita.append((ini, ini+sobra))
        i = j
    f = lambda t: round(t - sum(max(0, min(t, q*.01)-p*.01) for p, q in quita), 2)
    trozos = []; p = 0
    for x, y in quita: trozos.append(a[p*v:x*v]); p = y
    trozos.append(a[p*v:]); r = int(sr*.004)
    for k in range(len(trozos)):  # fundido de 4 ms en los cortes, para que no suene un clic
        z = trozos[k].astype(float).copy()
        if len(z) > 2*r:
            if k: z[:r] *= np.linspace(0, 1, r)
            if k < len(trozos)-1: z[-r:] *= np.linspace(1, 0, r)
        trozos[k] = z
    return np.concatenate(trozos), f

def arregla(i):
    pf = D/'palabras'/f'{i}.json'; todo = json.loads(pf.read_text()); antes = despues = 0
    for n, w in todo.items():
        mp3 = D/'audio'/i/f'{n}.mp3'
        if not mp3.exists(): continue
        a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',mp3,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True,check=True).stdout, np.float32)
        b, f = acorta(a, 44100); antes += len(a)/44100; despues += len(b)/44100
        if len(a)-len(b) < 2000: continue
        tmp = mp3.with_suffix('.nuevo.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar','44100','-i','-','-b:a','128k',tmp],input=b.astype(np.float32).tobytes(),check=True); tmp.replace(mp3)
        todo[n] = [[p, f(x), f(y)] for p, x, y in w]; todo[n][-1][2] = round(len(b)/44100, 2)
        pf.write_text(json.dumps(todo, ensure_ascii=False))
    return f'{i}: {antes:.0f} s -> {despues:.0f} s'

if __name__ == '__main__':
    with ThreadPoolExecutor(4) as p:
        for r in p.map(arregla, sys.argv[1:] or sorted(f.stem for f in (D/'palabras').glob('*.json'))): print(r)
