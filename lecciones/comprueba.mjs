// node comprueba.mjs nombre... : forma del capítulo y reto compilado de verdad
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process';
const ts = fs.readFileSync('../app/src/servidor/ejecutar.ts', 'utf8');
const cab = ts.slice(ts.indexOf('const PRUEBAS'), ts.indexOf('async function cpp')); // plantilla del main de pruebas
const PRUEBAS = new Function('p', 'return ' + cab.slice(cab.indexOf('`'), cab.lastIndexOf('`') + 1));
const STUBS = path.resolve('../app/pruebas/stubs');
let total = 0;
for (const nom of process.argv.slice(2)) {
  const mal = [], m = (t) => mal.push(t);
  try {
    const txt = fs.readFileSync(`${nom}.txt`, 'utf8').trim().split('\n');
    const { L, S, CODES } = new Function(fs.readFileSync(`${nom}.js`, 'utf8') + ';return {L,S,CODES}')();
    const meta = JSON.parse(fs.readFileSync(`${nom}.meta.json`, 'utf8'));
    for (const k of ['orden', 'titulo', 'entrada', 'tema']) if (!meta[k]) m('meta sin ' + k);
    if (meta.titulo?.length > 34) m('título largo');
    if (S.length !== txt.length) m(`${S.length} pasos y ${txt.length} líneas`);
    const O = Object.keys(L.objs), B = Object.keys(L.blks);
    if (S.some((s) => O.filter((o) => Object.assign({}, ...s.k.map((z) => z[1]))[o]).length > 3)) m('más de 3 tarjetas a la vez');
    if (O.some((o) => !/^[a-z]$/.test(o)) || B.some((b) => !/^[A-Z]$/.test(b))) m('ids: tarjetas a-z, grupos A-Z');
    const limpio = (l) => l.replace(/\{[abxc]:([^{}]*)\}/g, '$1').replace(/⟦[^⟧]*⟧/g, '          ');
    for (const c of [...CODES, L.huecos]) { if (c.length > 9) m('código de más de 9 líneas'); for (const l of c) if (limpio(l).length > 50) m('línea larga: ' + limpio(l)); }
    const h = L.huecos.join('\n').match(/⟦[^|⟧]*\|[^⟧]*⟧/g) || [];
    if (h.length < 3 || h.length > 6) m('huecos: de 3 a 6, hay ' + h.length);
    if (!L.pista) m('falta pista');
    if (JSON.stringify([txt, L, S]).includes('—')) m('hay raya larga');
    const mira = (e, donde) => {
      for (const [k, v] of Object.entries(e)) {
        if (/^p[a-z]$/.test(k) && v && !B.includes(v)) m(`${donde}: ${k} apunta a ${v}, que no existe`);
        if (/^x[A-Z]$/.test(k) && v.length !== L.blks[k[1]]?.[3]) m(`${donde}: ${k} no tiene las casillas del grupo`);
        if (k === 'code' && v && !CODES.includes(v)) m(`${donde}: código fuera de CODES`);
      }
    };
    mira(L.def, 'def'); mira(L.portada, 'portada');
    B.forEach((b) => { if (L.def['x' + b]?.length !== undefined && L.def['x' + b].length !== L.blks[b][3]) m('def x' + b); });
    let preguntas = 0;
    S.forEach((s, n) => {
      const w = (txt[n] || '').split(/\s+/).map((p) => p.split('|')[0].replace(/[.,;:¿?¡!]/g, ''));
      if (w.length > 55) m(`paso ${n + 1}: ${w.length} palabras`);
      if (s.k[0][0] !== 0) m(`paso ${n + 1}: el primer momento debe ser 0`);
      for (const [c, e] of s.k) { mira(e, `paso ${n + 1}`); if (typeof c !== 'number') { const [p, i] = c.split('/'); if (w.filter((z) => z === p).length < (+i || 1)) m(`paso ${n + 1}: no se dice «${c}»`); } }
      if (s.q && s.q !== 'huecos') { preguntas++; if (s.q.o.length !== 3 || !(s.q.ok >= 0 && s.q.ok < 3) || !s.q.w) m(`paso ${n + 1}: pregunta mal formada`); if (s.q.o.some((o) => o.length > 40)) m(`paso ${n + 1}: opción larga`); }
      if ((s.q === 'huecos') !== (n === S.length - 1)) m('huecos solo y siempre en el último paso');
    });
    if (preguntas < 2) m('menos de 2 preguntas');

    if (!fs.existsSync(`retos/${nom}.md`)) { console.log(mal.length ? `${nom}:\n  - ${mal.join('\n  - ')}` : `${nom}: bien, sin reto`); total += mal.length; continue; }
    const r = fs.readFileSync(`retos/${nom}.md`, 'utf8');
    if (!r.startsWith(`# matriz-${nom} | cpp | ${meta.tema}`) || !/\| matriz( \| matriz-[a-z]+)?\n/.test(r)) m('cabecera del reto');
    const campos = {}; let c = 'cab';
    for (const l of r.split('\n')) { const x = /^@(\w+)(.*)$/.exec(l); if (x) { c = x[1]; if (c === 'reto') campos.op = x[2]; continue; } campos[c] = (campos[c] || '') + l + '\n'; }
    for (const k of ['reto', 'inicio', 'pista', 'sol', 'pruebas', 'explica']) if (!campos[k]?.trim()) m('reto sin @' + k);
    const hilos = campos.op?.includes('hilos'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reto-'));
    const corre = (cod) => {
      fs.writeFileSync(path.join(dir, 'main.cpp'), `#line 1 "tu_codigo.cpp"\n${cod}\n${PRUEBAS(campos.pruebas)}`);
      const k = spawnSync('clang++', ['-std=c++20', '-g', '-Wall', '-Wextra', '-Wno-unused-parameter', '-Wno-self-assign-overloaded', hilos ? '-fsanitize=thread' : '-fsanitize=address,undefined', '-I', STUBS, 'main.cpp', '-o', 'p'], { cwd: dir, encoding: 'utf8' });
      if (k.status !== 0) return { compila: false, err: k.stderr };
      const e = spawnSync('./p', { cwd: dir, encoding: 'utf8', timeout: 8000 });
      const fallan = [...e.stdout.matchAll(/\x010(.*)/g)].map((x) => x[1]);
      return { compila: true, aviso: k.stderr, bien: e.status === 0 && !fallan.length && /\x011/.test(e.stdout) && !/runtime error|ThreadSanitizer/.test(e.stderr), err: fallan.join(', ') + e.stderr.slice(0, 800) };
    };
    const sol = corre(campos.sol.trim());
    if (!sol.compila) m('la solución no compila:\n' + sol.err.slice(0, 1500)); else { if (!sol.bien) m('la solución no pasa: ' + sol.err); if (sol.aviso) m('la solución da avisos:\n' + sol.aviso.slice(0, 800)); }
    const ini = corre(campos.inicio.trim()); if (ini.compila && ini.bien) m('el punto de partida ya pasa');
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (e) { m(String(e.message || e)); }
  total += mal.length;
  console.log(mal.length ? `${nom}:\n  - ${mal.join('\n  - ')}` : `${nom}: bien`);
}
process.exit(total ? 1 : 0);
