"""iker.py [ids]: graba con la voz Iker (Phonon) y comprueba palabra a palabra con Whisper.
Se lanza con ../voz-abierta/phonon/entorno/bin/python. Solo graba los pasos que faltan o han cambiado.
Deja todo en iker/ hasta que se pasa a audio/ y palabras/. Voz: Phonon, de Gradium (CC BY-NC 4.0)."""
import sys, re, json, wave, difflib, subprocess, unicodedata, pathlib, numpy as np, ptts
D = pathlib.Path(__file__).parent; V = D.parent/'voz-abierta'; SAL = D/'iker'
norm = lambda w: re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ'))
g = (D/'graba.py').read_text(); exec(g[g.index('def clave'):g.index('def oye')])  # las mismas reglas de comparación que graba.py
_c = clave
def clave(w): return _c(w).replace('v','b').replace('begnum','becnum')  # be y uve suenan igual
from pausas import acorta
ptts.set_num_threads(4); T = ptts.TTS(str(V/'phonon/modelo'), lang='es', voice='Iker'); SR = T.sample_rate; INTENTOS = 3
def dicho(pal):
    o = []
    for a, f in pal:
        if f != a: f = f.rstrip('.,;:?!') + re.search(r'[.,;:?!]*$', a)[0]
        o.append(f.replace('-', ' '))
    return ' '.join(o)
def oye(wavs):
    c = ['whisper-cli','-m',V/'whisper/ggml-large-v3-turbo-q5_0.bin','-l','es','-ojf','-np','-dtw','large.v3.turbo','-nfa']
    for w in wavs: c += ['-f', w, '-of', str(w)[:-4]]
    subprocess.run(c, check=True, capture_output=True); r = []
    for w in wavs:
        j = pathlib.Path(str(w)[:-4]+'.json'); d = json.loads(j.read_bytes().decode('utf8','ignore')); j.unlink(); out = []
        for s in d['transcription']:
            for t in s['tokens']:
                x = t['text']
                if x.startswith('[_'): continue
                t0 = t['t_dtw']/100 if t.get('t_dtw',-1) >= 0 else t['offsets']['from']/1000
                if x.startswith(' ') or not out: out.append([x.strip(), t0])
                else: out[-1][0] += x
        out = [q for w in out for q in ([w] if '%' not in w[0] else [w, ['por', w[1]+.2], ['ciento', w[1]+.4]])]  # Whisper escribe % por «por ciento»
        r.append([w for w in out if norm(w[0])])
    return r
def leccion(nom):
    lineas = (D/f'{nom}.txt').read_text().strip().split('\n'); A = SAL/'audio'/nom; A.mkdir(parents=True, exist_ok=True); (SAL/'palabras').mkdir(exist_ok=True)
    pf = SAL/'palabras'/f'{nom}.json'; df = SAL/'dicho.json'
    todo = json.loads(pf.read_text()) if pf.exists() else {}; guion = SAL/'palabras'/f'{nom}.txt'; antes = guion.read_text().split('\n') if guion.exists() else []
    P = {n: [(p+[p[0]])[:2] for p in (w.split('|') for w in l.split())] for n, l in enumerate(lineas, 1)}
    cola = [n for n, l in enumerate(lineas, 1) if str(n) not in todo or n > len(antes) or antes[n-1] != l or not (A/f'{n}.mp3').exists()]
    mejor = {}
    for intento in range(INTENTOS):
        if not cola: break
        wavs = []
        for n in cola:
            a, _ = acorta(T.synth(dicho(P[n]), seed=7+intento), SR); w = A/f'{n}-{intento}.wav'; wavs.append(w)
            with wave.open(str(w),'wb') as q: q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
        sig = []
        for n, w, o in zip(cola, wavs, oye(wavs)):
            x = [clave(p[1]) for p in P[n]]; y = [clave(q[0]) for q in o]
            ops = difflib.SequenceMatcher(None,x,y,False).get_opcodes(); mal = [(x[i:j],y[k:l]) for t,i,j,k,l in ops if t!='equal' and not perdona(P[n],i,j,k,l)]
            with wave.open(str(w)) as q: dur = q.getnframes()/SR
            if n not in mejor or len(mal) < len(mejor[n][1]): mejor[n] = (w, mal, ops, o, dur)
            if mal: sig.append(n)
        cola = sig
    fallos = []
    for n, (wav, mal, ops, o, dur) in mejor.items():
        pal = P[n]; t = [None]*len(pal)
        for tag,i,j,k,l in ops:
            if tag=='equal' or j-i==l-k:
                for z in range(j-i): t[i+z] = o[k+z][1]
        t[0] = t[0] if t[0] is not None else 0
        for i in range(len(t)):
            if t[i] is None:
                k = next((z for z in range(i,len(t)) if t[z] is not None), None); fin = t[k] if k else dur; t[i] = t[i-1]+(fin-t[i-1])/((k or len(t))-i+1)
            if i: t[i] = max(t[i], t[i-1]+.03)
        todo[str(n)] = [[p[0], round(t[i],2), round(t[i+1] if i+1<len(t) else dur,2)] for i,p in enumerate(pal)]
        subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','112k',A/f'{n}.mp3'],check=True)
        if mal: fallos.append((n, mal))
    for f in A.glob('*.wav'): f.unlink()
    todo = {k: v for k, v in todo.items() if int(k) <= len(lineas)}
    pf.write_text(json.dumps(todo, ensure_ascii=False)); guion.write_text('\n'.join(lineas))
    print(f'{nom}: {len(mejor)} pasos, {sum(m[4] for m in mejor.values()):.0f} s', *(f'\n   {n}: {m}' for n, m in fallos), flush=True)
for nom in sys.argv[1:] or sorted(f.stem for f in D.glob('*.txt')): leccion(nom)
