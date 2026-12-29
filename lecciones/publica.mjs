// node publica.mjs : pasa a la app cada capítulo que ya tiene todas sus voces
import fs from 'node:fs'; import path from 'node:path';
const APP = '../app', DATOS = `${APP}/src/contenido/lecciones`, AUDIO = `${APP}/public/lecciones`;
fs.mkdirSync(DATOS, { recursive: true });
const pon = (f, t) => { const b = Buffer.from(t); if (!fs.existsSync(f) || !fs.readFileSync(f).equals(b)) fs.writeFileSync(f, b); };
const ANTES = JSON.parse(fs.readFileSync(`${APP}/src/contenido/lecciones.json`));
const indice = [], CPP = fs.readdirSync('.').filter((f) => f.endsWith('.meta.json')).map((f) => f.split('.')[0]);
// Las lecciones de las otras asignaturas ya vienen hechas en la app
indice.push(...ANTES.filter((l) => !CPP.includes(l.id)));
// Sin grabación nueva se usa la voz ya publicada en la app
const voz = (id, i) => [`audio/${id}/${i}.mp3`, `${AUDIO}/${id}/${i}.mp3`].find((f) => fs.existsSync(f));
for (const id of CPP) {
  const m = { s: 'cpp', ...JSON.parse(fs.readFileSync(`${id}.meta.json`)) }, lineas = fs.readFileSync(`${id}.txt`, 'utf8').trim().split('\n');
  const listo = fs.existsSync(`palabras/${id}.json`) && lineas.every((_, i) => voz(id, i + 1));
  const palabras = listo ? JSON.parse(fs.readFileSync(`palabras/${id}.json`)) : {};
  // a medio grabar: en la app se queda la versión que ya estaba
  if (!listo || !lineas.every((l, i) => palabras[i + 1]?.map((w) => w[0]).join(' ') === l.trim().split(/\s+/).map((w) => w.split('|')[0]).join(' '))) {
    const antes = ANTES.find((l) => l.id === id);
    if (antes) indice.push({ ...antes, tema: m.tema, orden: m.orden });
    continue;
  }
  const { L, S, CODES } = new Function(fs.readFileSync(`${id}.js`, 'utf8') + ';return {L,S,CODES}')();
  // El código viaja como índice dentro de CODES
  const cod = (e) => (typeof e.code === 'string' || Array.isArray(e.code) ? { ...e, code: CODES.indexOf(e.code) } : e);
  const pelada = (w) => w.replace(/[.,;:¿?¡!]/g, '');
  const pasos = S.map((s, n) => {
    const w = palabras[n + 1];
    if (!w || w.length !== lineas[n].trim().split(/\s+/).length) throw new Error(`${id}: el paso ${n + 1} ha cambiado desde que se grabó`);
    const k = s.k.map(([c, x]) => {
      if (typeof c === 'number') return [c, cod(x)];
      if (c[0] === '#') return [w[+c.slice(1)]?.[1] ?? w.at(-1)[2], x];
      const [p, i] = c.split('/'), h = w.filter((z) => pelada(z[0]) === p)[(+i || 1) - 1];
      if (!h) throw new Error(`${id}: no se dice «${c}»`);
      return [h[1], cod(x)];
    }).sort((a, b) => a[0] - b[0]);
    return { k, q: s.q || null, w, d: w.at(-1)[2] + 0.2 };
  });
  pon(`${DATOS}/${id}.json`, JSON.stringify({ id, ...m, L: { ...L, def: cod(L.def), portada: cod(L.portada) }, S: pasos, CODES }));
  fs.mkdirSync(`${AUDIO}/${id}`, { recursive: true });
  pasos.forEach((_, i) => pon(`${AUDIO}/${id}/${i + 1}.mp3`, fs.readFileSync(voz(id, i + 1))));
  indice.push({ id, s: m.s, tema: m.tema, orden: m.orden, titulo: m.titulo, pasos: pasos.length, segundos: Math.round(pasos.reduce((t, p) => t + p.d, 0)) });
  console.log(id, pasos.length, 'pasos');
}
indice.sort((a, b) => a.orden - b.orden);
pon(`${APP}/src/contenido/lecciones.json`, JSON.stringify(indice, null, 1));
console.log(indice.length, 'lecciones en la app');
