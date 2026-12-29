"use client";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, EyeIcon, ListIcon } from "@phosphor-icons/react/ssr";
import { Dibuja } from "@/componentes/dibujo";
import { Html } from "@/componentes/html";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Diapo } from "@/nucleo/tipos";
import { guardarDiapositiva } from "@/servidor/acciones";
import "./reproductor.css";

/** Cuántos espacios abren la línea: si no cabe, la continuación queda más adentro */
const sangria = (x: string) => /^ */.exec(x)![0].length;
const pasosDe = (d: Diapo) => Math.max(1, d.pasos.length + (d.q ? (d.r ? 2 : 1) : 0));

export function Visor({ id, titulo, l, desde, cierre }: { id: string; titulo: string; l: Diapo[]; desde: number; cierre: React.ReactNode }) {
  const [[i, p], ve] = useState<[number, number]>([desde, 0]), [indice, setIndice] = useState(false);
  const router = useRouter(), d = l[i], n = pasosDe(d), ultima = i === l.length - 1 && p === n - 1;
  const sigue = useCallback(() => ve(([a, b]) => (b < pasosDe(l[a]) - 1 ? [a, b + 1] : a < l.length - 1 ? [a + 1, 0] : [a, b])), [l]);
  const vuelve = useCallback(() => ve(([a, b]) => (b > 0 ? [a, b - 1] : a > 0 ? [a - 1, pasosDe(l[a - 1]) - 1] : [a, b])), [l]);
  const sal = () => router.push(`/tema/${id}`);

  const tecla = useEffectEvent((e: KeyboardEvent) => {
    if (indice || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const enBoton = (e.target as HTMLElement).closest?.("a, button");
    if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.shiftKey && !enBoton)) { e.preventDefault(); sigue(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp" || (e.key === " " && !enBoton)) { e.preventDefault(); vuelve(); }
    else if (e.key === "Home") ve([0, 0]);
    else if (e.key === "End") ve([l.length - 1, 0]);
    else if (e.key === "Escape") sal();
  });
  useEffect(() => { const f = (e: KeyboardEvent) => tecla(e); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  useEffect(() => {
    history.replaceState(null, "", `?n=${i + 1}`);
    const t = setTimeout(() => void guardarDiapositiva(id, i + 1).catch(() => {}), 600);
    return () => clearTimeout(t);
  }, [id, i]);

  const falta = d.q && d.r && p === n - 2, verR = !!d.r && p === n - 1, enPregunta = p >= d.pasos.length && !!d.q;
  const paso = d.pasos[Math.min(p, d.pasos.length - 1)], soloTexto = !d.cod && !d.tabla && !d.pasos.some((x) => x.d);
  return (
    <div data-s="cpp" className="lec grid min-h-dvh grid-cols-[minmax(0,1fr)] content-start gap-x-8 bg-background px-4 sm:px-6 lg:h-dvh lg:grid-cols-[minmax(0,.52fr)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:content-stretch lg:pr-3">
      <header className="flex h-14 items-center justify-between gap-3">
        <Button asChild variant="ghost" className="-ml-3 h-10 min-w-0 shrink text-muted-foreground hover:text-foreground"><Link href={`/tema/${id}`} aria-label={`Volver al tema: ${titulo}`}><ArrowLeftIcon aria-hidden /><span className="truncate">{titulo}</span></Link></Button>
        <Sheet open={indice} onOpenChange={setIndice}>
          <SheetTrigger asChild><Button variant="ghost" className="h-10 text-muted-foreground tabular-nums hover:text-foreground" title="Índice"><ListIcon aria-hidden /><span className="sr-only">Índice, diapositiva </span>{i + 1} de {l.length}</Button></SheetTrigger>
          <SheetContent data-s="cpp" className="gap-0 overflow-y-auto">
            <SheetHeader><SheetTitle>{titulo}</SheetTitle><SheetDescription>Pulsa una diapositiva para ir a ella.</SheetDescription></SheetHeader>
            <ol className="px-2 pb-6">
              {l.map((x, j) => (
                <li key={j}><button aria-current={j === i ? "step" : undefined} onClick={() => { ve([j, 0]); setIndice(false); }} className={cn("grid min-h-11 w-full grid-cols-[1.75rem_minmax(0,1fr)] items-center rounded-md px-3 py-2 text-left hover:bg-muted", j === i && "bg-tinta-suave font-medium")}><span className="text-sm text-muted-foreground tabular-nums">{j + 1}</span>{x.t}</button></li>
              ))}
            </ol>
          </SheetContent>
        </Sheet>
      </header>

      <main key={i} aria-roledescription="diapositiva" aria-label={`${i + 1} de ${l.length}: ${d.t}`} className="contents">
        <div className="flex min-h-0 flex-col pt-2 lg:col-start-1 lg:row-start-2 lg:overflow-y-auto lg:pt-4">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">{d.t}</h1>
          {d.h && !soloTexto && <Html h={d.h} className="diapo mt-4 text-lg leading-relaxed text-pretty" />}
          {(paso || d.q || i === l.length - 1) && <div className="mt-auto pt-6 pb-2 text-[clamp(1.375rem,1.9vw,1.875rem)] leading-tight font-semibold tracking-tight text-pretty">
            <div aria-live="polite" className="space-y-3">
              {paso && !enPregunta && <Html h={paso.h} className="diapo" />}
              {enPregunta && <Html h={d.q!} className={cn("diapo transition-colors", verR && "text-muted-foreground")} />}
              {verR && <Html h={d.r!} className="diapo" />}
            </div>
            {i === l.length - 1 && cierre}
          </div>}
        </div>
        <div className="grid py-3 max-lg:min-h-80 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:min-h-0"><Lienzo d={d} p={p} enPregunta={enPregunta} soloTexto={soloTexto} /></div>
      </main>

      <footer className="flex h-20 items-center gap-3 bg-background max-lg:sticky max-lg:bottom-0 max-lg:pr-14 lg:col-start-1 lg:row-start-3">
        <Button variant="outline" size="icon" className="size-12 shrink-0 rounded-full" onClick={vuelve} disabled={i === 0 && p === 0} aria-label="Atrás"><ArrowLeftIcon aria-hidden className="size-5" /></Button>
        <Button className="h-12 shrink-0 rounded-full px-5 text-base" onClick={sigue} disabled={ultima}>{falta ? <><EyeIcon aria-hidden />Ver la respuesta</> : <>Siguiente<ArrowRightIcon aria-hidden /></>}</Button>
        <div role="progressbar" aria-label="Avance" aria-valuemin={1} aria-valuemax={l.length} aria-valuenow={i + 1} className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-foreground/15">
          <span className="block h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${(i + (p + 1) / n) / l.length})` }} />
        </div>
      </footer>
    </div>
  );
}

/** El panel de la derecha: código, dibujo o tabla, con la letra que cabe */
function Lienzo({ d, p, enPregunta, soloTexto }: { d: Diapo; p: number; enPregunta: boolean; soloTexto: boolean }) {
  const caja = useRef<HTMLDivElement>(null), ancho = Math.max(24, ...(d.cod ?? []).map((x) => x.replace(/<[^>]+>/g, "").replace(/&\w+;/g, "_").length));
  const k = Math.min(p, d.pasos.length - 1), paso = d.pasos[k];
  // El dibujo se queda hasta que otro paso lo cambia
  const conDibujo = d.pasos.slice(0, k + 1).findLastIndex((x) => x.d), dib = d.pasos[conDibujo]?.d, todos = d.pasos.flatMap((x) => (x.d ? [x.d] : []));
  const antes = conDibujo === k ? d.pasos.slice(0, conDibujo).findLast((x) => x.d)?.d : dib;
  const sale = p === pasosDe(d) - 1, marca = (n: number) => !enPregunta && !!paso?.l.includes(n);
  const desde = (n: number) => { const j = d.pasos.findIndex((x) => x.l.includes(n)); return j < 0 || j <= p; };
  // La letra baja hasta que todo cabe
  useLayoutEffect(() => {
    const c = caja.current!;
    const mide = () => {
      let fs = Math.max(13, Math.min(20, (c.clientWidth - 88) / Math.min(ancho, 72) / 0.605));
      c.style.setProperty("--letra", `${fs}px`);
      while (matchMedia("(min-width:1024px)").matches && fs > 13 && c.scrollHeight > c.clientHeight + 1) c.style.setProperty("--letra", `${(fs = Math.max(13, fs - 0.5))}px`);
    };
    mide();
    const o = new ResizeObserver(mide); o.observe(c);
    void document.fonts.ready.then(mide);
    return () => o.disconnect();
  }, [ancho, conDibujo]);
  useEffect(() => { caja.current?.querySelector("[data-ahora]")?.scrollIntoView({ block: "nearest" }); }, [p]);
  return (
    <div ref={caja} tabIndex={0} role="region" aria-label="Código y dibujo" className="lienzo">
      {soloTexto && <Html h={d.h} className="diapo m-auto max-w-[44ch] text-xl leading-relaxed xl:text-2xl xl:leading-relaxed" />}
      {d.tabla && (
        <div className={cn("html ficha overflow-x-auto", !d.cod && !dib && "my-auto")}>
          <table className="text-base! xl:text-lg!"><thead><tr>{d.tabla[0].map((c, j) => <th key={j} dangerouslySetInnerHTML={{ __html: c }} />)}</tr></thead>
            <tbody>{d.tabla.slice(1).map((f, j) => <tr key={j} className="last:[&>td]:border-b-0">{f.map((c, z) => <td key={z} dangerouslySetInnerHTML={{ __html: c }} />)}</tr>)}</tbody></table>
        </div>
      )}
      {d.cod && (
        <div className={cn("shrink-0", !todos.length && !d.tabla && "my-auto")}>
          {d.aviso && <p className="mb-2 px-2 font-medium text-destructive">{d.aviso}</p>}
          <pre className="diapo-cod ficha" aria-label="Código"><code>{d.cod.map((x, j) => (
            <span key={j} data-ahora={marca(j + 1) ? "" : undefined} aria-hidden={!desde(j + 1)} style={{ paddingLeft: `calc(1.25rem + ${sangria(x) + 4}ch)`, textIndent: `-${sangria(x) + 4}ch` }} className={cn("l", !desde(j + 1) ? "opacity-0" : !enPregunta && paso?.l.length && !marca(j + 1) && "opacity-60", marca(j + 1) && "marca")} dangerouslySetInnerHTML={{ __html: x }} />
          ))}</code></pre>
          {d.sale !== undefined && <div aria-hidden={!sale} className={cn("mt-3 px-5 transition-opacity", !sale && "opacity-0")}><p className="text-sm text-muted-foreground">Sale por pantalla</p><pre className="diapo-cod mt-1 whitespace-pre-wrap">{d.sale}</pre></div>}
        </div>
      )}
      {/* Antes de que salga el dibujo se guarda su sitio, para que el código no salte */}
      {dib ? <Dibuja d={dib} antes={antes} todos={todos} /> : todos.length > 0 && <div aria-hidden className="invisible contents"><Dibuja d={todos.at(-1)!} todos={todos} /></div>}
    </div>
  );
}
