"""graba.py leccion [paso ...]: voz 3 en local, y comprobación palabra a palabra con Whisper."""
import sys, re, json, wave, difflib, subprocess, unicodedata, pathlib, numpy as np
D = pathlib.Path(__file__).parent; V = D.parent/'voz-abierta'
REF = 'Libera otra vez algo que ya estaba liberado. Es una doble liberación, y el programa revienta. La solución es escribir el constructor de copia. Lo primero que hace es pedir un bloque propio, del mismo tamaño.'
nom = sys.argv[1]; lineas = (D/f'{nom}.txt').read_text().strip().split('\n')
pasos = [int(x) for x in sys.argv[2:]] or range(1, len(lineas)+1)
sem = 7
norm = lambda w: re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ'))
import mlx.core as mx
from pausas import acorta
from mlx_audio.tts.utils import load_model
m = load_model(str(V/'modelo-base')); A = D/'audio'/nom; A.mkdir(exist_ok=True)
pf = D/'palabras'/f'{nom}.json'; todo = json.loads(pf.read_text()) if pf.exists() else {}
def clave(w):
    n = norm(w)
    # Whisper escribe las cifras y las letras sueltas a su manera: no son fallos ni hace falta repetir
    cifras = dict(zip('uno dos tres cuatro cinco seis siete ocho nueve diez once doce'.split(), map(str, range(1, 13))))
    letras = {'b':'be','v':'be','ve':'be','equis':'x','ye':'y','erre':'r','pe':'p','ene':'n','ah':'a','ha':'a','niu':'new','un':'1','una':'1'}
    n = letras.get(n, n); return cifras.get(n, n)
NUMEROS = set('cero uno un una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento mil millon millones medio y con coma por ciento'.split())
# Una cifra escrita con números, o una palabra inglesa con pronunciación a mano, no merece repetir el paso
def perdona(pal, i, j, k, l): return k < l and i < j and all(p[0] != p[1] or norm(p[1]) in NUMEROS or re.match('(veinti|\\w+cient|quinient)', norm(p[1])) for p in pal[i:j])
def oye(wav):
    subprocess.run(['whisper-cli','-m',V/'whisper/ggml-large-v3-turbo-q5_0.bin','-l','es','-f',wav,'-ojf','-of',str(wav)[:-4],'-np','-dtw','large.v3.turbo','-nfa'],check=True,capture_output=True)
    j = pathlib.Path(str(wav)[:-4]+'.json'); d = json.loads(j.read_bytes().decode('utf8','ignore')); j.unlink(); out = []
    for s in d['transcription']:
        for t in s['tokens']:
            x = t['text']
            if x.startswith('[_'): continue
            t0 = t['t_dtw']/100 if t.get('t_dtw',-1) >= 0 else t['offsets']['from']/1000
            if x.startswith(' ') or not out: out.append([x.strip(), t0])
            else: out[-1][0] += x
    return [w for w in out if norm(w[0])]
for n in pasos:
    pal = [(p+[p[0]])[:2] for p in (w.split('|') for w in lineas[n-1].split())]
    dicho = ' '.join(p[1] for p in pal); mejor = None
    for intento in range(3):
        mx.random.seed(sem+intento)
        a = np.concatenate([np.array(r.audio) for r in m.generate(text=dicho, ref_audio=str(D/'voz-referencia.wav'), ref_text=REF, lang_code='spanish')])
        a, _ = acorta(a, m.sample_rate)
        wav = A/f'{n}-{intento}.wav'; w = wave.open(str(wav),'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(m.sample_rate); w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes()); w.close()
        wav16 = A/f'{n}-t.wav'; subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-ar','16000',wav16],check=True)
        o = oye(wav16); wav16.unlink(); x = [clave(p[1]) for p in pal]; y = [clave(q[0]) for q in o]
        ops = [q for q in difflib.SequenceMatcher(None,x,y,False).get_opcodes()]; mal = [(x[i:j],y[k:l]) for t,i,j,k,l in ops if t!='equal' and not perdona(pal,i,j,k,l)]
        if mejor is None or len(mal) < len(mejor[1]): mejor = (wav, mal, ops, o, len(a)/m.sample_rate)
        if not mal: break
    wav, mal, ops, o, dur = mejor; t = [None]*len(pal)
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
    for f in A.glob(f'{n}-*.wav'): f.unlink()
    print(n, f'{dur:.1f}s', 'sin fallos' if not mal else mal, flush=True)
    pf.write_text(json.dumps(todo, ensure_ascii=False))
