"use client";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, GridNineIcon, PauseIcon, PlayIcon, XIcon } from "@phosphor-icons/react/ssr";
import { CHAT } from "@/componentes/asistente";
import { Escena } from "@/componentes/escena";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { minutos } from "@/nucleo/formato";
import type { Estado, Leccion } from "@/nucleo/lecciones";
import { guardarLeccion } from "@/servidor/acciones";
import "./reproductor.css";

type Props = { x: Leccion; paso: number; terminada: boolean; siguiente?: { id: string; titulo: string }; reto?: React.ReactNode };
const AVISOS = { free: "Liberado", boom: "Doble liberación", leak: "Sin dueño: fuga" };
const pelo = (l: string) => l.replace(/\{[abxc]:([^{}]*)\}/g, "$1").replace(/⟦[^⟧]*⟧/g, "_".repeat(13));
const vale = (dado: string, bueno: string) => bueno.split("¦").some((z) => z.replace(/\s/g, "") === dado.replace(/\s|this->/g, "") || z.replace(/\s/g, "").toLowerCase() === dado.replace(/[\s€%]/g, "").replace(/(\d)\.(\d)/g, "$1,$2").toLowerCase());

/** Frases del subtítulo: se corta en punto o interrogación */
function enFrases(w: [string, number, number][]) {
  const f: [string, number, number][][] = [];
  let a: [string, number, number][] = [];
  w.forEach((z, j) => { a.push(z); if (/[.?!]$/.test(z[0]) && (a.length > 2 || j === w.length - 1)) { f.push(a); a = []; } });
  return a.length ? [...f, a] : f;
}

export function Reproductor({ x, paso, terminada, siguiente, reto }: Props) {
  const { L, S, CODES, s = "cpp" } = x, O = Object.keys(L.objs), B = Object.keys(L.blks), izq = L.izq ?? 50, avisos = { ...AVISOS, ...L.avisos };
  const frases = useMemo(() => S.map((s) => enFrases(s.w)), [S]);
  const [vista, setVista] = useState<"lec" | "reto">("lec");
  const [i, setI] = useState(-1), [n, setN] = useState(0), [frase, setFrase] = useState(0), [dichas, setDichas] = useState(0);
  const [sonando, setSonando] = useState(false), [fin, setFin] = useState(false), [aviso, setAviso] = useState("");
  const [hecha, setHecha] = useState(terminada);
  const au = useRef<HTMLAudioElement>(null), sigue = useRef<ReturnType<typeof setTimeout>>(undefined), pie = useRef<HTMLElement>(null), mando = useRef<HTMLInputElement>(null), minuto = useRef<HTMLSpanElement>(null);
  // Por dónde va la lección entera, qué paso tiene cargado el audio y, si se está arrastrando la barra, si antes sonaba
  const va = useRef(0), cargado = useRef(-1), arrastra = useRef<{ sonaba: boolean } | null>(null);

  const DEF = useMemo<Estado>(() => Object.assign({ hi: [], by: 0, bad: 0, mal: 0 },
    ...B.map((b) => ({ [`x${b}`]: Array(L.blks[b][3]).fill("?"), [`c${b}`]: "", [`k${b}`]: [] })), ...O.map((o) => ({ [`n${o}`]: o, [`d${o}`]: "" })), L.def), [x]); // eslint-disable-line react-hooks/exhaustive-deps
  const e: Estado = i < 0 ? { ...DEF, ...L.portada } : S[i].k.slice(0, n + 1).reduce<Estado>((a, [, c]) => ({ ...a, ...c }), { ...DEF });
  const enHuecos = e.code === null, lineas = enHuecos ? L.huecos : CODES[e.code ?? 0];

  const antes = useMemo(() => S.reduce<number[]>((a, s) => [...a, a[a.length - 1] + s.d], [0]), [S]), total = antes[S.length], inicio = terminada || paso >= S.length ? 0 : paso;
  const pintaBarra = () => {
    pie.current?.style.setProperty("--va", String(va.current / total));
    if (minuto.current) minuto.current.textContent = minutos(va.current);
    if (mando.current) { mando.current.value = String(va.current); mando.current.setAttribute("aria-valuetext", `${minutos(va.current)} de ${minutos(total)}`); }
  };
  useLayoutEffect(pintaBarra, [i < 0]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Pone el dibujo, el subtítulo y la barra en el segundo `t` del paso `j` */
  const coloca = (j: number, t: number) => {
    const s = S[j], F = frases[j], f = F.findIndex((_, z) => z === F.length - 1 || F[z + 1][0][1] > t);
    let k = 0; while (k + 1 < s.k.length && s.k[k + 1][0] <= t) k++;
    setI(j); setN(k); setFrase(f); setDichas(F[f].filter((w) => w[1] <= t + 0.04).length);
    va.current = antes[j] + Math.min(t, s.d); pintaBarra();
  };
  const carga = (j: number, t: number) => {
    const a = au.current!;
    if (cargado.current !== j || a.error) {
      a.src = `/lecciones/${x.id}/${j + 1}.mp3`; cargado.current = j;
      void guardarLeccion(x.id, j, false).catch(() => {});
    }
    a.currentTime = t;
  };
  const ve = (j: number) => { clearTimeout(sigue.current); setFin(false); setAviso(""); coloca(j, 0); carga(j, 0); void suena(); };
  /** Salta a un segundo de la lección entera. Se queda un pelo antes del final del paso para que el audio lo termine solo */
  const salta = (seg: number) => {
    clearTimeout(sigue.current); setFin(false); setAviso("");
    const v = Math.max(0, Math.min(total, seg)), z = antes.findIndex((_, q) => v < antes[q + 1]), j = z < 0 ? S.length - 1 : z, t = Math.min(v - antes[j], S[j].d - 0.35);
    const sonaba = !au.current!.paused || fin;
    coloca(j, t);
    if (arrastra.current) return;
    carga(j, t);
    if (sonaba) void suena();
  };
  const agarra = () => { clearTimeout(sigue.current); arrastra.current = { sonaba: !au.current!.paused || fin }; au.current!.pause(); };
  const suelta = () => {
    const d = arrastra.current;
    if (!d) return;
    arrastra.current = null; salta(Number(mando.current!.value));
    if (d.sonaba) void suena();
  };
  const suena = () => au.current!.play().catch((err: Error) => { if (err.name === "NotAllowedError") setAviso("El navegador no ha dejado sonar. Pulsa el botón de reproducir."); });
  const acaba = (roto?: boolean) => {
    if (i < 0) return;
    setN(S[i].k.length - 1); setFin(true); setSonando(false);
    va.current = antes[i + 1]; pintaBarra();
    if (!roto && i === S.length - 1) { setHecha(true); void guardarLeccion(x.id, i, true).catch(() => {}); }
    if (roto) setAviso("Este audio no se ha podido reproducir. Repite el paso o sigue con el siguiente.");
    else if (!S[i].q && i < S.length - 1) sigue.current = setTimeout(() => ve(i + 1), 120);
  };
  // El dibujo y el subtítulo siguen al reloj del audio
  const tic = useEffectEvent(() => {
    if (i >= 0 && au.current && !arrastra.current) coloca(i, au.current.currentTime);
  });
  useEffect(() => {
    if (!sonando) return;
    let r = 0; const v = () => { tic(); r = requestAnimationFrame(v); };
    r = requestAnimationFrame(v);
    return () => cancelAnimationFrame(r);
  }, [sonando]);
  useEffect(() => () => clearTimeout(sigue.current), []);

  const pulsa = () => { if (i < 0) ve(inicio); else if (au.current!.paused && !fin) void suena(); else if (fin) ve(i); else au.current!.pause(); };
  const tecla = useEffectEvent((ev: KeyboardEvent) => {
    const en = ev.target as HTMLElement;
    if (vista !== "lec" || ev.metaKey || ev.ctrlKey || ev.altKey || en.closest?.("input:not([type=range]), textarea, .cm-editor, [role=dialog]")) return;
    if (ev.code === "Space" && !en.closest?.("a, button")) { ev.preventDefault(); pulsa(); }
    else if (i >= 0 && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) { ev.preventDefault(); salta(va.current + (ev.key === "ArrowRight" ? 5 : -5)); }
  });
  useEffect(() => { const f = (ev: KeyboardEvent) => tecla(ev); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const calla = () => { au.current?.pause(); clearTimeout(sigue.current); };
  // Al abrir el chat se calla la voz
  const alChat = useEffectEvent((e: Event) => { if ((e as CustomEvent<boolean>).detail) calla(); });
  useEffect(() => { const f = (e: Event) => alChat(e); addEventListener(CHAT, f); return () => removeEventListener(CHAT, f); }, []);
  const aReto = () => { calla(); setVista("reto"); };
  // Sin ejercicio de programar, el ejercicio son los huecos del último paso
  const aHuecos = () => {
    calla(); setSonando(false); setAviso("");
    const j = S.length - 1;
    coloca(j, S[j].d); setN(S[j].k.length - 1); setFin(true);
  };
  const aEjercicio = () => (reto ? aReto() : aHuecos()), hayEjercicio = !!reto || S[S.length - 1].q === "huecos", enEjercicio = !reto && fin && i === S.length - 1;

  return (
    <div data-s={s} className="lec bg-background">
      {reto && vista === "reto" && <div className="flex h-dvh flex-col px-4 pb-4 sm:px-8">
        <div className="flex h-14 shrink-0 items-center"><Button variant="ghost" className="-ml-3 h-10" onClick={() => setVista("lec")}><ArrowLeftIcon aria-hidden />Volver a la explicación</Button></div>
        <div className="mx-auto min-h-0 w-full max-w-[110rem] flex-1 overflow-y-auto [--alto:calc(100dvh-4.5rem)]">{reto}</div>
      </div>}

      <div hidden={vista !== "lec"} className={cn("min-h-dvh grid-cols-[minmax(0,1fr)] content-start gap-x-8 px-4 sm:px-6 lg:h-dvh lg:grid-cols-[minmax(0,.52fr)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto_auto] lg:content-stretch lg:pr-3", vista === "lec" && "grid")}>
        <header className="flex h-14 items-center justify-between gap-3">
          <Button asChild variant="ghost" className="-ml-3 h-10 min-w-0 shrink text-muted-foreground hover:text-foreground"><Link href={`/asignaturas/${s}#${x.tema}`} aria-label="Volver a los temas"><ArrowLeftIcon aria-hidden /><span className="truncate">{i < 0 ? "Temas" : x.titulo}</span></Link></Button>
          {i >= 0 && hayEjercicio && !enEjercicio && <Button variant="outline" className="h-10" onClick={aEjercicio}>Ir al ejercicio</Button>}
        </header>

        <main className="flex min-h-0 flex-col lg:col-start-1 lg:row-start-2 lg:pt-4">
          <Codigo prosa={L.prosa} lineas={lineas} hi={e.hi ?? []} clave={enHuecos ? "huecos" : String(e.code)}>
            {i < 0 ? (
              <div className="py-6">
                <h1 className="text-4xl font-semibold tracking-tight text-balance xl:text-5xl">{x.titulo}</h1>
                <p className="mt-4 text-lg text-pretty text-muted-foreground">{x.entrada}</p>
                <div className="mt-7 flex flex-wrap gap-2">
                  <Button size="lg" className="h-12 px-6 text-base" onClick={() => ve(inicio)}><PlayIcon aria-hidden weight="fill" />{inicio ? "Seguir" : "Empezar"}</Button>
                  {hayEjercicio && <Button size="lg" variant="outline" className="h-12" onClick={aEjercicio}>Ir al ejercicio</Button>}
                </div>
              </div>
            ) : null}
          </Codigo>
        </main>

        <div className="grid py-3 lg:col-start-2 lg:row-span-4 lg:row-start-1">{L.g ? <Escena g={L.g} e={e} de={x.titulo} /> : <Dibujo x={x} e={e} avisos={avisos} izq={izq} />}</div>

        {(i >= 0 || aviso) && <section aria-label="Explicación y preguntas" className="min-h-40 py-3 lg:col-start-1 lg:row-start-3 lg:max-h-[58dvh] lg:overflow-y-auto">
          {aviso ? <p className="text-xl font-medium">{aviso}</p>
            : fin && S[i].q === "huecos" ? <Huecos key={i} papel={s === "cpp" || s === "big"} lineasId="huecos" pista={L.pista} total={(L.huecos.join("").match(/⟦/g) ?? []).length} hecha={hecha} alAcertar={() => { setHecha(true); void guardarLeccion(x.id, i, true).catch(() => {}); }} alReto={reto ? aReto : undefined} siguiente={siguiente} />
            : fin && S[i].q && typeof S[i].q === "object" ? <Pregunta key={i} q={S[i].q} alSeguir={() => ve(i + 1)} />
            : <p className="text-[clamp(1.375rem,1.9vw,1.875rem)] leading-tight font-semibold tracking-tight text-pretty">
                {frases[i][frase]?.map((w, j) => <span key={j} className={cn("transition-colors", j < dichas ? "text-foreground" : "text-muted-foreground")}>{w[0]} </span>)}
              </p>}
        </section>}

        {i >= 0 && <footer ref={pie} className="flex h-20 items-center gap-4 lg:col-start-1 lg:row-start-4">
            <Button size="icon" className="size-12 shrink-0 rounded-full" onClick={pulsa} aria-label={sonando ? "Pausar" : "Reproducir"}>{sonando ? <PauseIcon aria-hidden weight="fill" className="size-5" /> : <PlayIcon aria-hidden weight="fill" className="size-5" />}</Button>
            <div className="lec-barra">
              <span aria-hidden className="carril">{antes.slice(1, -1).map((t) => <i key={t} style={{ left: `${(t / total) * 100}%` }} />)}</span>
              <input ref={mando} type="range" min={0} max={total} step="any" defaultValue={0} aria-label="Avanzar o retroceder en la lección" onPointerDown={agarra} onPointerUp={suelta} onPointerCancel={suelta} onLostPointerCapture={suelta} onChange={(ev) => salta(Number(ev.target.value))} />
            </div>
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums"><span ref={minuto}>0:00</span> / {minutos(total)}</span>
        </footer>}
      </div>
      <audio ref={au} preload="auto" onPlaying={() => { setSonando(true); setAviso(""); }} onPause={() => setSonando(false)} onEnded={() => acaba()} onError={() => acaba(true)} />
    </div>
  );
}

/** El código, con el tamaño de letra que cabe en su columna. En los huecos es un formulario. */
function Codigo({ lineas, hi, clave, prosa, children }: { prosa?: boolean; lineas: string[]; hi: number[]; clave: string; children: React.ReactNode }) {
  const caja = useRef<HTMLDivElement>(null), [fs, setFs] = useState(16);
  const intro = !!children, alto = lineas.length > 7 ? 1.7 : 2.1;
  useLayoutEffect(() => {
    const c = caja.current!;
    const mide = () => {
      const n = Math.max(...lineas.map((l) => pelo(l).length)), ancho = (c.clientWidth - 30) / n / (prosa ? 0.53 : 0.605);
      setFs(matchMedia("(min-width:1024px)").matches ? Math.max(11, Math.min(22, ancho, c.clientHeight / lineas.length / alto)) : Math.max(11, Math.min(15, ancho)));
    };
    mide();
    const o = new ResizeObserver(mide); o.observe(c);
    return () => o.disconnect();
  }, [lineas, intro, alto, prosa]);
  const pinta = (l: string, fila: number) => {
    const trozos = l.split(/(\{[abxc]:[^{}]*\}|⟦[^|⟧]*\|[^⟧]*⟧)/g);
    return trozos.map((t, j) => {
      const m = /^\{([abxc]):([^{}]*)\}$/.exec(t), h = /^⟦([^|⟧]*)\|([^⟧]*)⟧$/.exec(t);
      if (m) return <span key={j} className={`k${m[1]}`}>{m[2]}</span>;
      if (h) return <input key={`${fila}-${j}`} name="hueco" data-r={h[1]} aria-label={`Hueco: ${h[2]}`} autoComplete="off" autoCapitalize="off" spellCheck={false} />;
      return t;
    });
  };
  return (
    <div ref={caja} className={cn("flex min-h-0 min-w-0 flex-1 flex-col overflow-x-auto", intro && "justify-center")}>
      {intro ? children : (
        <form id={clave === "huecos" ? "huecos" : undefined} key={clave} className={cn("lec-code", prosa && "prosa-lec")} style={{ fontSize: fs, lineHeight: alto }} onSubmit={(ev) => ev.preventDefault()}>
          {lineas.map((l, j) => <div key={j} className={cn("l", (!hi.length || hi.includes(j + 1)) && "on", hi.includes(j + 1) && "marca")}>{pinta(l, j)}</div>)}
        </form>
      )}
    </div>
  );
}

function Dibujo({ x, e, avisos, izq }: { x: Leccion; e: Estado; avisos: Record<string, string>; izq: number }) {
  const { L } = x, O = Object.keys(L.objs), B = Object.keys(L.blks), mem = useRef<HTMLDivElement>(null);
  const [[W, H], setTam] = useState([0, 0]), antes = useRef(e);
  // A dónde apuntaba cada cable, para que se recoja por donde estaba
  const [destino, setDestino] = useState<Record<string, string>>({});
  const nuevos = O.filter((o) => e[`p${o}`] && destino[o] !== e[`p${o}`]);
  if (nuevos.length) setDestino({ ...destino, ...Object.fromEntries(nuevos.map((o) => [o, e[`p${o}`] as string])) });
  useLayoutEffect(() => {
    const m = mem.current!;
    const o = new ResizeObserver(() => setTam([m.clientWidth, m.clientHeight])); o.observe(m);
    return () => o.disconnect();
  }, []);
  const foto = JSON.stringify(e);
  useLayoutEffect(() => {
    const m = mem.current!, viejo = antes.current;
    antes.current = e;
    // Encoge la letra solo de lo que no cabe en su caja
    const R = (z: Element) => z.getBoundingClientRect(), baja = (z: HTMLElement, r: number) => (z.style.fontSize = `${Math.max(9, parseFloat(getComputedStyle(z).fontSize) * r * 0.96)}px`);
    const E = [...m.querySelectorAll<HTMLElement>(".obj b, .obj small s, .obj small i, .cel, .adr")], tope = R(m).right - 6;
    E.forEach((z) => (z.style.fontSize = ""));
    E.forEach((z) => {
      if (z.className === "adr") { const r = R(z); if (r.right > tope) baja(z, (tope - r.left) / r.width); return; }
      const w = z.tagName === "I" ? z.parentElement!.clientWidth : z.clientWidth;
      if (w && z.scrollWidth > w + 1) baja(z, w / z.scrollWidth);
    });
    // Un valor que se copia viaja de donde estaba a donde llega
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const vuela = (de: HTMLElement, a: HTMLElement, direccion: boolean) => {
      const c = R(m), p = R(de), q = R(a), g = a.cloneNode(true) as HTMLElement, cs = getComputedStyle(de);
      g.classList.add("vuela");
      Object.assign(g.style, { left: `${p.left - c.left}px`, top: `${p.top - c.top}px`, width: `${p.width}px`, height: `${p.height}px`, font: cs.font, color: direccion ? "var(--foreground)" : cs.color, background: direccion ? "var(--card)" : cs.backgroundColor, transition: "none" });
      m.append(g); a.style.visibility = "hidden";
      const dx = q.left - p.left, dy = q.top - p.top;
      const an = g.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5 + (direccion ? 26 : 0)}px,${dy * 0.45}px) scale(1.14)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 620, easing: "cubic-bezier(.5,0,.2,1)" });
      an.onfinish = an.oncancel = () => { g.remove(); a.style.visibility = ""; };
    };
    const $ = (s: string) => m.querySelector<HTMLElement>(s)!;
    O.forEach((o) => {
      const d = e[`d${o}`], pd = viejo[`d${o}`];
      const de = pd && d && pd !== d && O.find((q) => q !== o && viejo[q] && viejo[`d${q}`] === d);
      if (de) vuela($(`[data-o="${de}"] i`), $(`[data-o="${o}"] i`), true);
    });
    B.forEach((b) => (e[`x${b}`] as string[]).forEach((v, j) => {
      if ((viejo[`x${b}`] as string[] | undefined)?.[j] !== "?" || v === "?") return;
      const de = B.find((z) => z !== b && viejo[z] && (viejo[`x${z}`] as string[])[j] === v);
      if (de) vuela(m.querySelectorAll<HTMLElement>(`[data-b="${de}"] .cel`)[j], m.querySelectorAll<HTMLElement>(`[data-b="${b}"] .cel`)[j], false);
    }));
  }, [foto, W, H]); // eslint-disable-line react-hooks/exhaustive-deps

  // Abajo queda libre el hueco del botón de preguntar: la misma cuenta para las cajas y para los cables
  const tres = O.length > 2 || B.length > 2, tope = tres ? Math.min(150, H * 0.17) : Math.min(172, H * 0.27);
  const alto = (y: number) => `min(${y}%, calc(100% - var(--alto) / 2 - min(66px, 9.5cqh)))`, pone = (y: number) => Math.min((H * y) / 100, H - tope / 2 - Math.min(66, H * 0.095));
  const x1 = W * 0.32 - 2, x2 = (W * izq) / 100 - 1, k = (x2 - x1) * 0.6;
  return (
    <div ref={mem} role="img" aria-label={`Dibujo: ${L.lugar ?? "memoria"}`} className={cn("mem", tres && "tres")} style={{ "--izq": `${izq}%` } as React.CSSProperties}>
      <div className="monton" />
      <span className="zona" style={{ left: "4%" }}>{L.zonas?.[0] ?? "Pila"}</span>
      <span className="zona" style={{ left: "var(--izq)" }}>{L.zonas?.[1] ?? "Montón"}</span>
      {B.map((b) => {
        const [y, adr, c, celdas, base = 3, txt] = L.blks[b], estado = e[`c${b}`] as string, v = e[`x${b}`] as string[], color = (e[`k${b}`] as string[] | undefined) ?? [];
        return (
          <div key={b} data-b={b} data-fuga={avisos.leak} className={cn("blk", `c${c}`, !e[b] && "off", estado)} style={{ top: alto(y), gridAutoColumns: `calc((100% - ${8 * (celdas - 1)}px) / ${celdas})`, ...(celdas < base && { right: "auto", width: `${((95 - izq) * celdas) / base}%` }) }}>
            <span className="adr">{adr}</span>
            {Array.from({ length: celdas }, (_, j) => <span key={j} className={cn("cel", txt && "txt", v[j] === "?" && "none", e.by === b && j === 0 && "by", color[j] && v[j] !== "?" && `c${color[j]}`)}>{v[j]}</span>)}
            <em>{estado === "free" || estado === "boom" ? avisos[estado] : ""}</em>
          </div>
        );
      })}
      <svg aria-hidden="true">
        {W > 0 && O.map((o) => {
          const t = destino[o];
          if (!t) return null;
          const todos = O.filter((q) => e[`p${q}`] === t), j = todos.indexOf(o), y = pone(L.objs[o][0]);
          const z = pone(L.blks[t][0]) + (j < 0 ? 0 : (j - (todos.length - 1) / 2) * Math.min(46, H * 0.1));
          const c = `c${L.objs[o][1]}`, on = !!e[`p${o}`], mal = e.bad === o;
          return <g key={o} className={c}><path pathLength={1} className={cn("cab", on && "on", mal && "mal")} d={`M${x1} ${y}C${x1 + k} ${y} ${x2 - k} ${z} ${x2} ${z}`} /><circle r={9} cx={x2} cy={z} className={cn("enchufe", on && "on", mal && "mal")} /></g>;
        })}
      </svg>
      {O.map((o) => (
        <div key={o} data-o={o} className={cn("obj", `c${L.objs[o][1]}`, !e[o] && "off", e.mal === o && "mal")} style={{ top: alto(L.objs[o][0]) }}>
          <b>{e[`n${o}`] as string}</b>
          <small><s>{L.objs[o][2] ?? "buffer_"}</s><i>{(e[`d${o}`] as string) || " "}</i></small>
        </div>
      ))}
    </div>
  );
}

function Pregunta({ q, alSeguir }: { q: { p: string; o: string[]; ok: number; w: string }; alSeguir: () => void }) {
  const [dada, setDada] = useState<number>(), titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titulo.current?.focus(); }, []);
  return (
    <div className="w-full">
      <h2 ref={titulo} tabIndex={-1} className="text-xl font-semibold tracking-tight text-balance outline-none">{q.p}</h2>
      <div className="mt-3 grid gap-2">
        {q.o.map((o, j) => (
          <Button key={j} variant="outline" className={cn("h-auto min-h-11 justify-start px-4 py-2 text-left text-base whitespace-normal", dada !== undefined && "disabled:opacity-100", dada !== undefined && j === q.ok && "border-bien text-bien", dada === j && j !== q.ok && "border-destructive text-destructive")} disabled={dada !== undefined} onClick={() => setDada(j)}>
            {dada !== undefined && j === q.ok && <CheckIcon aria-hidden weight="bold" />}{dada === j && j !== q.ok && <XIcon aria-hidden weight="bold" />}{o}
          </Button>
        ))}
      </div>
      <div aria-live="polite">{dada !== undefined && (
        <div className="mt-3">
          <p>{q.w}</p>
          <Button className="mt-3 h-11 px-5" autoFocus onClick={alSeguir}>Seguir</Button>
        </div>
      )}</div>
    </div>
  );
}

function Huecos({ papel, lineasId, pista, total, hecha, alAcertar, alReto, siguiente }: { papel: boolean; lineasId: string; pista: string; total: number; hecha: boolean; alAcertar: () => void; alReto?: () => void; siguiente?: { id: string; titulo: string } }) {
  const [dice, setDice] = useState(""), [bien, setBien] = useState(false);
  const campos = () => [...document.querySelectorAll<HTMLInputElement>(`#${lineasId} input`)];
  const corrige = () => {
    const l = campos();
    let g = 0; l.forEach((c) => { const r = vale(c.value, c.dataset.r!); g += r ? 1 : 0; c.dataset.ok = String(r); c.setAttribute("aria-invalid", String(!r)); });
    if (g === l.length) { setBien(true); setDice(papel ? "Todos bien. Ahora escríbelo entero en un folio." : "Todos bien."); alAcertar(); }
    else setDice(`${g} de ${l.length} bien. ${pista}`);
  };
  const accion = useEffectEvent(corrige);
  useEffect(() => {
    campos()[0]?.focus();
    const f = document.getElementById(lineasId), k = (ev: Event) => { if ((ev as KeyboardEvent).key === "Enter") { ev.preventDefault(); accion(); } };
    f?.addEventListener("keydown", k);
    return () => f?.removeEventListener("keydown", k);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold tracking-tight">Completa los {total} huecos</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="h-11 px-5" onClick={corrige}>Corregir</Button>
        <Button variant="ghost" className="h-11" onClick={() => { campos().forEach((c) => { c.value = c.dataset.r!.split("¦")[0]; delete c.dataset.ok; }); setDice("Esta es la solución. Bórrala y prueba tú, o repite el paso."); }}>Ver solución</Button>
        {alReto && (bien || hecha) && <Button variant="outline" className="h-11" onClick={alReto}><GridNineIcon aria-hidden />Ir al ejercicio</Button>}
        {siguiente && (bien || hecha) && <Button asChild variant="outline" className="h-11"><Link href={`/lecciones/${siguiente.id}`}>Siguiente: {siguiente.titulo}<ArrowRightIcon aria-hidden /></Link></Button>}
      </div>
      <p aria-live="polite" className="mt-3">{dice}</p>
    </div>
  );
}
