// node publica.mjs : pasa a la app cada capítulo que ya tiene todas sus voces
import fs from 'node:fs'; import path from 'node:path';
const APP = '../app', DATOS = `${APP}/src/contenido/lecciones`, AUDIO = `${APP}/public/lecciones`;
fs.mkdirSync(DATOS, { recursive: true });
const indice = [];
for (const meta of fs.readdirSync('.').filter((f) => f.endsWith('.meta.json'))) {
  const id = meta.split('.')[0], m = JSON.parse(fs.readFileSync(meta)), lineas = fs.readFileSync(`${id}.txt`, 'utf8').trim().split('\n');
  // Sin grabación nueva se usa la voz ya publicada en la app
  const voz = (i) => [`audio/${id}/${i + 1}.mp3`, `${AUDIO}/${id}/${i + 1}.mp3`].find((f) => fs.existsSync(f));
  const listo = fs.existsSync(`palabras/${id}.json`) && lineas.every((_, i) => voz(i));
  if (!listo) continue;
  const palabras = JSON.parse(fs.readFileSync(`palabras/${id}.json`));
  const { L, S, CODES } = new Function(fs.readFileSync(`${id}.js`, 'utf8') + ';return {L,S,CODES}')();
  // El código viaja como índice dentro de CODES
  const cod = (e) => (e.code ? { ...e, code: CODES.indexOf(e.code) } : e);
  const pelada = (w) => w.replace(/[.,;:¿?¡!]/g, '');
  const pasos = S.map((s, n) => {
    const w = palabras[n + 1];
    if (!w || w.length !== lineas[n].trim().split(/\s+/).length) throw new Error(`${id}: el paso ${n + 1} ha cambiado desde que se grabó`);
    const k = s.k.map(([c, x]) => {
      if (typeof c === 'number') return [c, cod(x)];
      const [p, i] = c.split('/'), h = w.filter((z) => pelada(z[0]) === p)[(+i || 1) - 1];
      if (!h) throw new Error(`${id}: no se dice «${c}»`);
      return [h[1], cod(x)];
    }).sort((a, b) => a[0] - b[0]);
    return { k, q: s.q || null, w, d: w.at(-1)[2] + 0.2 };
  });
  fs.writeFileSync(`${DATOS}/${id}.json`, JSON.stringify({ id, ...m, L: { ...L, def: cod(L.def), portada: cod(L.portada) }, S: pasos, CODES }));
  fs.mkdirSync(`${AUDIO}/${id}`, { recursive: true });
  pasos.forEach((_, i) => { const de = voz(i), a = `${AUDIO}/${id}/${i + 1}.mp3`; if (de !== a) fs.copyFileSync(de, a); });
  indice.push({ id, orden: m.orden, titulo: m.titulo, pasos: pasos.length, segundos: Math.round(pasos.reduce((t, p) => t + p.d, 0)) });
  console.log(id, pasos.length, 'pasos');
}
indice.sort((a, b) => a.orden - b.orden);
fs.writeFileSync(`${APP}/src/contenido/lecciones.json`, JSON.stringify(indice, null, 1));
console.log(indice.length, 'lecciones en la app');
