"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { GLIFOS } from "./glifos";
import type { Estado, Figura } from "@/nucleo/lecciones";

type P = [number, number];
type Pieza = Figura & { id: string; on: boolean };
const cerca = (n: number) => Math.round(n * 10) / 10;
const CON_BORDE = ["caja", "dib", "doc", "marco"];
/** Une los puntos sin esquinas */
const suave = (P: P[]) => P.slice(1).reduce((d, q, i) => { const a = P[Math.max(0, i - 1)], b = P[i], z = P[Math.min(P.length - 1, i + 2)]; return `${d}C${[b[0] + (q[0] - a[0]) / 6, b[1] + (q[1] - a[1]) / 6, q[0] - (z[0] - b[0]) / 6, q[1] - (z[1] - b[1]) / 6, ...q].map(cerca)}`; }, `M${P[0].map(cerca)}`);

/** El dibujo de las asignaturas sin memoria: piezas sueltas que aparecen, cambian y se mueven con la voz */
export function Escena({ g, e, de }: { g: Record<string, Figura>; e: Estado; de: string }) {
  const caja = useRef<HTMLDivElement>(null), [[W, H], setTam] = useState([0, 0]);
  const L = Object.entries(g).map(([id, f]) => ({ ...f, ...e.g?.[id], id, on: !!e.g?.[id]?.on }) as Pieza);
  useLayoutEffect(() => {
    const m = caja.current!, o = new ResizeObserver(() => setTam([m.clientWidth, m.clientHeight])); o.observe(m);
    return () => o.disconnect();
  }, []);
  const foto = JSON.stringify(e.g);
  // Encoge la letra solo de lo que no cabe en su caja
  useLayoutEffect(() => {
    for (const c of caja.current!.querySelectorAll<HTMLElement>(".fcaja,.fdib")) {
      const T = [...c.querySelectorAll<HTMLElement>(":scope > b, :scope > small")];
      if (!T.length) continue;
      T.forEach((t) => (t.style.fontSize = ""));
      const f = L.find((x) => x.id === c.dataset.f);
      if (f?.t === "dib") { T.forEach((t) => { const w = (W * f.w) / 100; if (t.scrollWidth > w) t.style.fontSize = `${Math.max(12, (parseFloat(getComputedStyle(t).fontSize) * w * 0.98) / t.scrollWidth)}px`; }); continue; }
      if (f?.t !== "caja") continue;
      // La medida final, no la de media transición
      const w = (W * f.w) / 100 - 24, h = (H * f.h) / 100 - 12, a = Math.max(...T.map((t) => t.scrollWidth)), b = T.reduce((z, t) => z + t.scrollHeight, 0), r = Math.min(w / a, h / b);
      T.forEach((t) => { const s = Math.min(1, w / t.scrollWidth, r < 1 && h / b < 1 ? h / b : 1); if (s < 1) t.style.fontSize = `${Math.max(10, parseFloat(getComputedStyle(t).fontSize) * s * 0.98)}px`; });
    }
  }, [foto, W, H]); // eslint-disable-line react-hooks/exhaustive-deps

  const px = ([x, y]: P): P => [(x * W) / 100, (y * H) / 100];
  /** Por dónde sale o entra una flecha: el borde de la caja que mira al otro lado */
  const borde = (q: string | P, hacia: P, k = 0): P => {
    const f = typeof q === "string" ? L.find((x) => x.id === q) : undefined;
    if (!f) return px(q as P);
    if (f.t === "barra") return px([f.x, f.y - f.h]);
    if (!CON_BORDE.includes(f.t) || !("h" in f)) return "y" in f ? px([f.x, f.y]) : [0, 0];
    const [x, y] = px([f.x, f.y]), [a, b] = px([f.w / 2, f.h / 2]), dx = hacia[0] - x, dy = hacia[1] - y;
    if (k) return [x, y + Math.sign(k) * b];
    // Un dibujo no tiene borde: la flecha apunta a su centro y para antes de tocarlo
    if (f.t === "dib") { const s = Math.min(Math.min(a, b * 1.15) / (Math.abs(dx) || 1), (b + 4) / (Math.abs(dy) || 1)); return [x + dx * s, y + dy * s]; }
    // De lado, salvo que haya mucha más altura que recorrer: entonces por arriba o por abajo
    return Math.abs(dx) - a > Math.abs(dy) - b && Math.abs(dy) - b < H * 0.3 ? [x + Math.sign(dx) * a, y] : [x, y + Math.sign(dy) * b];
  };
  const centro = (q: string | P): P => { const f = typeof q === "string" ? L.find((x) => x.id === q) : undefined; return f && "y" in f ? px([f.x, f.y]) : px(q as P); };
  const flecha = (f: Extract<Pieza, { t: "flecha" }>) => {
    const k = f.k ?? 0, p = borde(f.de, centro(f.a), k), q = borde(f.a, centro(f.de), k), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (k * H) / 50];
    const d = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1, u: P = [(q[0] - m[0]) / d, (q[1] - m[1]) / d], fin: P = [q[0] - u[0] * 5, q[1] - u[1] * 5], b: P = [q[0] - u[0] * 17, q[1] - u[1] * 17];
    return { d: `M${p.map(cerca)}Q${m.map(cerca)} ${b.map(cerca)}`, punta: `M${fin.map(cerca)}L${cerca(b[0] - u[1] * 9)} ${cerca(b[1] + u[0] * 9)}L${cerca(b[0] + u[1] * 9)} ${cerca(b[1] - u[0] * 9)}Z`, punto: u, medio: [(p[0] + 2 * m[0] + q[0]) / 4, (p[1] + 2 * m[1] + q[1]) / 4] as P };
  };
  const sitio = (x: number, y: number, w?: number, h?: number) => ({ left: `${x}%`, top: `${y}%`, width: w && `${w}%`, height: h && `${h}%` });
  const cuenta = L.filter((f) => f.on).map((f) => ("n" in f && typeof f.n === "string" ? `${f.n} ${f.v ?? ""}` : f.v)).filter(Boolean).join(", ");
  return (
    <div ref={caja} role="img" aria-label={`Dibujo de ${de}: ${cuenta}`} className="mem">
      <svg aria-hidden>
        {W > 0 && L.map((f) => {
          const c = cn("trazo", `t-${(f.c ?? "x")[0]}`, !f.on && "off");
          if (f.t === "linea") return <g key={f.id} className={c} stroke="var(--t)"><path d={`M${px([f.x, f.y])}L${px([f.x2, f.y])}`} />{f.marcas.map(([x]) => <path key={x} d={`M${px([x, f.y - 1.6])}L${px([x, f.y + 1.6])}`} />)}</g>;
          if (f.t === "balancin") return <g key={f.id} className={c}><path d={`M${px([f.x, f.y])}l${-W * 0.05} ${H * 0.13}h${W * 0.1}Z`} fill="var(--t)" /><path className="viga" style={{ rotate: `${f.k ?? 0}deg`, transformOrigin: `${px([f.x, f.y]).join("px ")}px` }} d={`M${px([f.x - f.w / 2, f.y])}H${(W * (f.x + f.w / 2)) / 100}`} stroke="var(--t)" strokeWidth={10} /></g>;
          if (f.t === "curva" && f.s) { const d = suave(f.pts.map(px)); return <g key={f.id} className={c}>{f.suelo !== undefined && <path d={`${d}L${px([f.pts.at(-1)![0], f.suelo])}L${px([f.pts[0][0], f.suelo])}Z`} fill="var(--t)" opacity={0.22} />}<path d={d} stroke="var(--t)" /></g>; }
          if (f.t === "curva") return <g key={f.id} className={c}>{f.suelo !== undefined && <path d={`M${px([f.pts[0][0], f.suelo])}L${f.pts.map(px).join("L")}L${px([f.pts.at(-1)![0], f.suelo])}Z`} fill="var(--t)" opacity={0.22} />}<path d={`M${f.pts.map((p) => px(p).map(cerca)).join("L")}`} stroke="var(--t)" /></g>;
          if (f.t === "flecha") { const r = flecha(f); return <g key={f.id} className={c}><path d={r.d} stroke="var(--t)" strokeDasharray={f.disc ? "2 9" : undefined} /><path d={r.punta} fill="var(--t)" /></g>; }
          return null;
        })}
      </svg>
      {W > 0 && L.map((f) => {
        const c = (clase: string, color: string = f.c ?? "n") => cn("fig", clase, `f-${color}`, !f.on && "off");
        if (f.t === "caja") return <div key={f.id} data-f={f.id} className={cn(c("fcaja"), f.izq && "izq")} style={sitio(f.x, f.y, f.w, f.h)}>{f.n && <small>{f.n}</small>}{f.v && <b>{f.v}</b>}</div>;
        if (f.t === "dib") {
          const I = GLIFOS[f.i];
          return <div key={f.id} data-f={f.id} className={c("fdib")} style={sitio(f.x, f.y, f.w, f.h)}><span className="glifos">{I && Array.from({ length: f.r ?? 1 }, (_, j) => <I key={j} aria-hidden weight="duotone" />)}</span>{f.v && <b>{f.v}</b>}{f.n && <small>{f.n}</small>}</div>;
        }
        if (f.t === "doc") return (
          <div key={f.id} data-f={f.id} className={cn(c("fdoc"), f.m && "mono")} style={{ ...sitio(f.x, f.y, f.w, f.h), fontSize: f.f ? `calc(${f.f} * clamp(13px, 2.2cqw, 21px))` : undefined }}>
            {f.n && <small>{f.n}</small>}{f.v && <b>{f.v}</b>}{f.l.map((t, j) => <p key={j} className={cn(j >= (f.ve ?? 99) && "fuera", f.hi?.includes(j + 1) && "on")}>{t || " "}</p>)}</div>
        );
        if (f.t === "marco") return <div key={f.id} className={c("fmarco")} style={sitio(f.x, f.y, f.w, f.h)}>{f.v && <span>{f.v}</span>}</div>;
        if (f.t === "libro") {
          // Cada lado es una cola de órdenes: se enseña una a una y la franja mide el total
          const suma = (o: number[]) => o.reduce((x, y) => x + y, 0), lee = (o: number[]) => o.map((x) => x.toLocaleString("es")).join(" + "), tope = Math.max(...f.filas.flatMap(([a, , b]) => [suma(a), suma(b)]));
          return <div key={f.id} className={c("flibro", "n")} style={sitio(f.x, f.y, f.w)}><div className="cabe"><span>Compran</span><span>Precio</span><span>Venden</span></div>{f.filas.map(([a, p, b], j) => <div key={p} className={cn(f.hi?.includes(j + 1) && "on")}><span className="com"><i style={{ width: `${(suma(a) / tope) * 100}%` }} />{lee(a)}</span><b>{p}</b><span className="ven"><i style={{ width: `${(suma(b) / tope) * 100}%` }} />{lee(b)}</span></div>)}</div>;
        }
        if (f.t === "barra" && f.m) {
          // Tantas monedas como quepan en la altura, siempre una por lo menos
          const alto = (H * f.h) / 100, n = Math.max(1, Math.round(alto / 15));
          return <div key={f.id} className={cn(c("fbarra"), "monedas")} style={sitio(f.x, f.y, f.w, f.h)}>{Array.from({ length: n }, (_, j) => <i key={j} style={{ transitionDelay: `${j * 14}ms` }} />)}{f.v && <b>{f.v}</b>}{f.n && <small>{f.n}</small>}</div>;
        }
        if (f.t === "barra") return <div key={f.id} className={c("fbarra")} style={sitio(f.x, f.y, f.w, f.h)}>{f.v && <b>{f.v}</b>}{f.n && <small>{f.n}</small>}</div>;
        if (f.t === "texto") return <span key={f.id} className={c("ftexto")} style={{ ...sitio(f.x, f.y), fontSize: f.f ? `calc(${f.f} * clamp(13px, 2.2cqw, 21px))` : undefined }}>{f.v}</span>;
        if (f.t === "linea") return f.marcas.map(([x, t]) => <span key={`${f.id}${x}`} className={c("ftexto", "x")} style={sitio(x, f.y + 5)}>{t}</span>);
        if (f.t === "flecha" && f.v) {
          // El rótulo va a un lado de la línea, siempre por encima o a la derecha; en las curvas, por fuera
          const r = flecha(f), l = r.punto, m = f.v.length * 5 + 6, [nx, ny] = f.k ? [0, Math.sign(f.k)] : [Math.abs(l[1]), -Math.abs(l[0])];
          const lado = f.k ? 0 : l[0] * l[1] < 0 ? -1 : 1, d = nx * m + Math.abs(ny) * 18;
          return <span key={f.id} className={c("ftexto", f.c ?? "x")} style={{ left: r.medio[0] + lado * nx * d, top: r.medio[1] + ny * d }}>{f.v}</span>;
        }
        if (f.t === "tabla") return (
          <div key={f.id} className={cn("fig ftabla", f.c === "b" && "cb", !f.on && "off")} style={{ ...sitio(f.x, f.y, f.w), fontSize: f.f ? `calc(${f.f} * clamp(12px, 2.6cqw, 25px))` : undefined }}><table>
            {f.cab && <thead><tr>{f.cab.map((t, j) => <th key={j}>{t}</th>)}</tr></thead>}
            <tbody>{f.filas.map((l, j) => <tr key={j} className={cn(j >= (f.n ?? 99) && "fuera", f.hi?.includes(j + 1) && "on")}>{l.map((t, z) => <td key={z}>{t}</td>)}</tr>)}</tbody></table></div>
        );
        return null;
      })}
    </div>
  );
}
