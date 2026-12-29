import type { Caja, Dibujo, Pieza } from "@/nucleo/tipos";
import { cn } from "@/lib/utils";

const FILA = 34, LETRA = 8.5, HUECO = 100, ancho = (t: string, min = 46) => Math.max(min, t.length * LETRA + 20);
type R = { x: number; y: number; w: number; h: number };
type Puesta = { p: Pieza; marco: R & { t?: string }; cajas: (R & { c: Caja })[]; y0: number };

/** Coloca las piezas de una zona en columna y devuelve dónde cae cada caja */
function columna(l: Pieza[], x0: number, apuntadas: Set<string>) {
  let y = 26, w = 0;
  const puestas = l.map((p): Puesta => {
    const suelta = !p.objeto, y0 = y;
    if (p.marco) y += 24;
    if (p.zona === "monton" && apuntadas.has(p.n)) y += 22;
    if (p.zona === "monton" && (p.nota || p.estado)) y += 20;
    if (p.zona === "pila" && suelta) {
      const c = p.cajas[0], e = ancho(c.n, 60), r = { x: x0 + e, y, w: ancho(c.v, 64), h: FILA };
      y += FILA + 12; w = Math.max(w, e + r.w);
      return { p, marco: { ...r, t: undefined }, cajas: [{ ...r, c }], y0 };
    }
    if (p.objeto) {
      const e = Math.max(...p.cajas.map((c) => ancho(c.n, 40))), a = Math.max(...p.cajas.map((c) => ancho(c.v, 64))), con = p.zona === "pila", t = con ? p.n : undefined, sube = con ? 28 : 10;
      const m = { x: x0, y, w: Math.max(e + a + 12, ancho(p.n)), h: sube + p.cajas.length * (FILA + 6) + 4, t };
      const cajas = p.cajas.map((c, i) => ({ x: x0 + m.w - a - 10, y: y + sube + i * (FILA + 6), w: a, h: FILA, c }));
      y += m.h + 14; w = Math.max(w, m.w);
      return { p, marco: m, cajas, y0 };
    }
    const a = Math.max(...p.cajas.map((c) => ancho(c.v))), m = { x: x0, y, w: a * p.cajas.length, h: FILA };
    y += FILA + (p.cajas.length > 1 ? 20 : 0) + 14; w = Math.max(w, m.w);
    return { p, marco: { ...m, t: undefined }, cajas: p.cajas.map((c, i) => ({ x: x0 + i * a, y: m.y, w: a, h: FILA, c })), y0 };
  });
  return { puestas, w, h: y };
}
const flechas = (l: Pieza[]) => l.flatMap((p) => p.cajas.filter((c) => c.a));
function coloca(l: Pieza[], wPila?: number) {
  const con = new Set(flechas(l).filter((c) => c.pos !== undefined).map((c) => c.a!));
  const a = columna(l.filter((p) => p.zona === "pila"), 0, con), x = a.puestas.length ? (wPila ?? a.w) + HUECO : 0, b = columna(l.filter((p) => p.zona === "monton"), x, con);
  return { a, b, x, w: x + b.w, h: Math.max(a.h, b.h) };
}
const firma = (p: Pieza) => p.cajas.map((c) => `${c.n}=${c.v}@${c.a ?? ""}+${c.pos ?? ""}`);

function Memoria({ d, antes, todos }: { d: Pieza[]; antes?: Pieza[]; todos: Pieza[][] }) {
  // El lienzo mide lo mismo en todos los pasos para que nada salte
  const wPila = Math.max(...todos.map((l) => coloca(l).a.w)), med = todos.map((l) => coloca(l, wPila));
  const W = Math.max(...med.map((m) => m.w)) + 84, H = Math.max(...med.map((m) => m.h)) + 6, { a, b, x } = coloca(d, wPila), hayPila = a.puestas.length > 0, hayMonton = todos.some((l) => l.some((p) => p.zona === "monton"));
  const todas = [...a.puestas, ...b.puestas], de = (n: string) => todas.find((q) => q.p.n === n);
  const cambia = (p: Pieza, i: number) => { if (!antes) return false; const o = antes.find((q) => q.n === p.n && q.zona === p.zona); return !o || firma(o)[i] !== firma(p)[i] || o.estado !== p.estado; };
  const cuenta = (p: Pieza) => `${p.n}${p.estado ? ` (${p.estado})` : ""}: ${p.cajas.map((c) => `${p.objeto ? `${c.n} ` : ""}${c.a ? `apunta a ${c.a}${c.pos ? `, posición ${c.pos}` : ""}` : c.v}`).join(", ")}`;
  return (
    <div className="dib" style={{ "--alto": `${Math.min(H, 300)}px` } as React.CSSProperties}><svg viewBox={`-12 -8 ${W + 14} ${H + 8}`} role="img" aria-label={d.map(cuenta).join(". ")} className="font-mono text-[14px]" style={{ maxWidth: W * 1.6 }}>
      <defs>
        {(["tinta", "destructive"] as const).map((c) => <marker key={c} id={`punta-${c}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill={`var(--${c})`} /></marker>)}
      </defs>
      {hayMonton && <rect x={x - 16} y={-6} width={W - x + 16} height={H + 4} rx={14} fill="var(--monton)" />}
      {hayPila && <text x={0} y={14} className="fill-muted-foreground font-sans text-[13px]">Pila</text>}
      {hayMonton && <text x={x} y={14} className="fill-muted-foreground font-sans text-[13px]">Montón</text>}
      {todas.map((q) => {
        const { p, marco: m } = q, lib = p.estado === "liberado", mal = p.estado === "perdido";
        return (
          <g key={`${p.zona}${p.n}`}>
            {p.marco && <text x={0} y={q.y0 + 15} className="fill-muted-foreground font-sans text-[13px]">{p.marco}</text>}
            {p.zona === "monton" && (p.nota || p.estado) && <text x={m.x} y={m.y - 7} className={cn("font-sans text-[13px]", lib || mal ? "fill-destructive" : "fill-muted-foreground")}>{p.nota ?? (lib ? "Liberado" : "Nadie puede liberarlo")}</text>}
            {p.objeto && <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={8} className="fill-tinta/12" strokeDasharray={lib ? "4 4" : undefined} />}
            {m.t && <text x={m.x + 10} y={m.y + 19} className="fill-foreground font-medium">{m.t}</text>}
            {q.cajas.map((c, i) => {
              const nuevo = cambia(p, i);
              return (
                <g key={i} opacity={lib ? 0.55 : 1}>
                  {c.c.n && <text x={c.x - 9} y={c.y + 22} textAnchor="end" className="fill-foreground">{c.c.n}</text>}
                  <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={p.objeto || p.zona === "pila" || q.cajas.length === 1 ? 8 : 4} className={cn(nuevo ? "fill-tinta-suave stroke-tinta" : "fill-(--ficha) stroke-foreground/20")} strokeWidth={nuevo ? 2.5 : 1} strokeDasharray={lib ? "4 4" : undefined} />
                  {c.c.a ? <circle cx={c.x + c.w - 14} cy={c.y + c.h / 2} r={4} className={de(c.c.a)?.p.estado === "liberado" ? "fill-destructive" : "fill-tinta"} />
                    : <text x={c.x + c.w / 2} y={c.y + 22} textAnchor="middle" className={c.c.v === "?" || c.c.v === "nullptr" ? "fill-muted-foreground" : "fill-foreground"} textDecoration={lib ? "line-through" : undefined}>{c.c.v}</text>}
                  {p.zona === "monton" && !p.objeto && q.cajas.length > 1 && <text x={c.x + c.w / 2} y={c.y + c.h + 15} textAnchor="middle" className="fill-muted-foreground text-[11px]">{i}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      {todas.flatMap((q) => q.cajas.filter((c) => c.c.a).map((c, i) => {
        const t = de(c.c.a!);
        if (!t) return null;
        const mal = t.p.estado === "liberado", x1 = c.x + c.w - 14, y1 = c.y + c.h / 2, m = t.marco, col = mal ? "destructive" : "tinta";
        let ruta: string;
        if (c.c.pos !== undefined && !t.p.objeto) {
          const a = t.cajas[0].w, fin = c.c.pos >= t.cajas.length, x2 = m.x + c.c.pos * a + (fin ? 12 : a / 2), y2 = m.y - 2;
          ruta = `M${x1} ${y1} C${x1 + 60} ${y1} ${x2} ${y2 - 50} ${x2} ${y2}`;
        } else if (t.p.zona !== q.p.zona) ruta = `M${x1} ${y1} C${x1 + 60} ${y1} ${m.x - 60} ${m.y + Math.min(m.h / 2, 24)} ${m.x - 3} ${m.y + Math.min(m.h / 2, 24)}`;
        else { const x2 = m.x + m.w + 3, y2 = m.y + Math.min(m.h / 2, 24), b = Math.max(x1, x2) + 20 + Math.abs(y2 - y1) * 0.4; ruta = `M${x1} ${y1} C${b} ${y1} ${b} ${y2} ${x2} ${y2}`; }
        return <path key={`${q.p.zona}${q.p.n}${c.c.n}${i}`} d={ruta} fill="none" stroke={`var(--${col})`} strokeWidth={3} strokeLinecap="round" strokeDasharray={mal ? "5 4" : c.c.n.startsWith("ant_") ? "2 4" : undefined} markerEnd={`url(#punta-${col})`} />;
      }))}
    </svg></div>
  );
}

function Clases({ d, antes }: { d: Extract<Dibujo, { k: "clases" }>["l"]; antes?: Extract<Dibujo, { k: "clases" }>["l"] }) {
  const mide = (c: (typeof d)[number]) => ({ c, w: Math.max(...[c.n, ...c.m].map((t) => ancho(t, 110))) + 8, h: 36 + c.m.length * 24 + (c.m.length ? 8 : 0) });
  const base = d.filter((c) => !c.de).map(mide), hijas = d.filter((c) => c.de).map(mide), total = (l: typeof base) => l.reduce((a, c) => a + c.w + 24, -24);
  const W = Math.max(total(base), total(hijas), 1), hb = Math.max(...base.map((c) => c.h)), H = hb + (hijas.length ? 56 + Math.max(...hijas.map((c) => c.h)) : 0);
  const pon = (l: typeof base, y: number) => { let x = (W - total(l)) / 2; return l.map((c) => { const r = { ...c, x, y }; x += c.w + 24; return r; }); };
  const arriba = pon(base, 0), abajo = pon(hijas, hb + 56);
  return (
    <div className="dib" style={{ "--alto": `${Math.min(H, 300)}px` } as React.CSSProperties}><svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={d.map((c) => `${c.n}${c.de ? `, deriva de ${c.de}` : ""}: ${c.m.join(", ")}`).join(". ")} className="font-mono text-[14px]" style={{ maxWidth: W * 1.6 }}>
      <defs><marker id="hereda" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M1 1 9 5 1 9z" className="fill-background stroke-foreground" /></marker></defs>
      {abajo.map((c) => { const p = arriba.find((y) => y.c.n === c.c.de); return p && <path key={c.c.n} d={`M${c.x + c.w / 2} ${c.y} V${hb + 28} H${p.x + p.w / 2} V${p.h + 1}`} fill="none" className="stroke-foreground/60" markerEnd="url(#hereda)" />; })}
      {[...arriba, ...abajo].map(({ c, x, y, w, h }) => {
        const o = antes?.find((z) => z.n === c.n), nueva = !!antes && !o;
        return (
          <g key={c.n}>
            <rect x={x} y={y} width={w} height={h} rx={8} className={nueva ? "fill-tinta-suave stroke-tinta" : "fill-(--ficha) stroke-foreground/20"} strokeWidth={nueva ? 2 : 1} />
            <text x={x + w / 2} y={y + 23} textAnchor="middle" className="fill-foreground font-semibold">{c.n}</text>
            {c.m.length > 0 && <line x1={x} x2={x + w} y1={y + 35} y2={y + 35} className="stroke-border" />}
            {c.m.map((m, i) => <text key={m} x={x + 13} y={y + 55 + i * 24} className={antes && !o?.m.includes(m) ? "fill-tinta font-medium" : "fill-foreground"}>{m}</text>)}
          </g>
        );
      })}
    </svg></div>
  );
}

function Hilos({ d, total }: { d: Extract<Dibujo, { k: "hilos" }>["l"]; total: number }) {
  return (
    <div className="my-auto w-full py-3">
      <ul className="space-y-3">
        {d.map((h) => (
          <li key={h.n} className="grid grid-cols-[minmax(5rem,8rem)_minmax(0,1fr)] items-center gap-3">
            <span className="text-base font-medium">{h.n}</span>
            <span className="flex gap-1">
              {h.t.map((t, i) => (
                <span key={i} style={{ width: `${(t.n / total) * 100}%` }} className={cn("flex min-h-11 items-center justify-center rounded-md px-1 text-center text-sm leading-tight",
                  t.k === "trabaja" && "bg-tinta-suave ring-1 ring-tinta/50 ring-inset", t.k === "solo" && "bg-tinta text-primary-foreground", t.k === "espera" && "border border-dashed border-foreground/40 text-muted-foreground")}>{t.t}</span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p aria-hidden className="mt-2 ml-[calc(8rem+0.75rem)] border-t pt-1 text-sm text-muted-foreground">tiempo</p>
    </div>
  );
}

export function Dibuja({ d, antes, todos }: { d: Dibujo; antes?: Dibujo; todos: Dibujo[] }) {
  if (d.k === "memoria") return <Memoria d={d.l} antes={antes?.k === "memoria" ? antes.l : undefined} todos={todos.flatMap((x) => (x.k === "memoria" ? [x.l] : []))} />;
  if (d.k === "clases") return <Clases d={d.l} antes={antes?.k === "clases" ? antes.l : undefined} />;
  if (d.k === "hilos") return <Hilos d={d.l} total={Math.max(...todos.flatMap((x) => (x.k === "hilos" ? x.l.map((h) => h.t.reduce((a, t) => a + t.n, 0)) : [])))} />;
  return (
    <ul className="my-auto w-full space-y-4 text-lg">
      {d.l.map((b) => <li key={b.n} className="grid grid-cols-[minmax(6rem,11rem)_minmax(0,1fr)_4rem] items-center gap-3"><span>{b.n}</span><span className="h-7 rounded-sm bg-tinta" style={{ width: `${Math.max(b.p, 1)}%` }} /><span className="font-medium tabular-nums">{b.v}</span></li>)}
    </ul>
  );
}
