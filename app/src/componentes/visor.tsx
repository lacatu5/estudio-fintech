"use client";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, CornersOutIcon, EyeIcon, ListIcon, XIcon } from "@phosphor-icons/react/ssr";
import { Dibuja } from "@/componentes/dibujo";
import { Html } from "@/componentes/html";
import { Materia } from "@/componentes/iconos";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Diapo } from "@/nucleo/tipos";
import { guardarDiapositiva } from "@/servidor/acciones";

/** Cuántos espacios abren la línea: si no cabe, la continuación queda más adentro */
const sangria = (x: string) => /^ */.exec(x)![0].length;
const pasosDe = (d: Diapo) => Math.max(1, d.pasos.length + (d.q ? (d.r ? 2 : 1) : 0));

export function Visor({ id, titulo, l, desde, cierre }: { id: string; titulo: string; l: Diapo[]; desde: number; cierre: React.ReactNode }) {
  const [[i, p], ve] = useState<[number, number]>([desde, 0]), [indice, setIndice] = useState(false);
  const router = useRouter(), arriba = useRef<HTMLElement>(null), d = l[i], n = pasosDe(d), ultima = i === l.length - 1 && p === n - 1;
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

  // Si no cabe, se encoge hasta un 80 %; solo baja dentro de una diapositiva, para que no salte al pasar pasos
  const caja = useRef<HTMLDivElement>(null), escala = useRef({ i: -1, z: 1 });
  const ajusta = useEffectEvent((de_cero: boolean) => {
    const m = arriba.current, c = caja.current;
    if (!m || !c) return;
    if (de_cero || escala.current.i !== i) escala.current = { i, z: 1 };
    c.style.zoom = String(escala.current.z);
    for (let v = 0; v < 3 && escala.current.z > 0.8; v++) {
      const sobra = m.scrollHeight - m.clientHeight;
      if (sobra <= 2) break;
      const alto = c.getBoundingClientRect().height;
      escala.current.z = Math.max(0.8, escala.current.z * ((alto - sobra) / alto));
      c.style.zoom = String(escala.current.z);
    }
    m.querySelector("[data-ahora]")?.scrollIntoView({ block: "nearest" });
  });
  useLayoutEffect(() => { arriba.current?.scrollTo(0, 0); }, [i]);
  useLayoutEffect(() => { ajusta(false); }, [i, p]);
  useEffect(() => { const f = () => ajusta(true); addEventListener("resize", f); void document.fonts.ready.then(f); return () => removeEventListener("resize", f); }, []);

  const falta = d.q && d.r && p === n - 2, verR = !!d.r && p === n - 1;
  return (
    <div data-s="cpp" className="visor flex h-dvh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 sm:px-6">
        <Materia s="cpp" className="size-5 shrink-0" />
        <h1 className="min-w-0 truncate font-medium">{titulo}</h1>
        <div className="ml-auto flex items-center gap-1">
          <Sheet open={indice} onOpenChange={setIndice}>
            <SheetTrigger asChild><Button variant="ghost" className="h-10"><ListIcon aria-hidden /><span className="max-sm:sr-only">Índice</span></Button></SheetTrigger>
            <SheetContent data-s="cpp" className="gap-0 overflow-y-auto">
              <SheetHeader><SheetTitle>{titulo}</SheetTitle><SheetDescription>Pulsa una diapositiva para ir a ella.</SheetDescription></SheetHeader>
              <ol className="px-2 pb-6">
                {l.map((x, j) => (
                  <li key={j}><button aria-current={j === i ? "step" : undefined} onClick={() => { ve([j, 0]); setIndice(false); }} className={cn("grid min-h-11 w-full grid-cols-[1.75rem_minmax(0,1fr)] items-center rounded-md px-3 py-2 text-left hover:bg-muted", j === i && "bg-tinta-suave font-medium")}><span className="text-sm text-muted-foreground tabular-nums">{j + 1}</span>{x.t}</button></li>
                ))}
              </ol>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" className="h-10 max-md:hidden" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}><CornersOutIcon aria-hidden />Pantalla completa</Button>
          <Button asChild variant="ghost" className="h-10"><Link href={`/tema/${id}`}><XIcon aria-hidden /><span className="max-sm:sr-only">Cerrar</span></Link></Button>
        </div>
      </header>

      <main ref={arriba} className="min-h-0 flex-1 overflow-y-auto">
        <section key={i} aria-roledescription="diapositiva" aria-label={`${i + 1} de ${l.length}: ${d.t}`} className="mx-auto flex min-h-full w-full max-w-[84rem] flex-col px-5 py-5 sm:px-10">
          <div ref={caja}>
          <h2 className="max-w-[28ch] text-3xl leading-tight font-semibold tracking-tight lg:text-[2.125rem]">{d.t}</h2>
          <Cuerpo d={d} p={p} verR={verR} />
          {i === l.length - 1 && cierre}
          </div>
        </section>
      </main>

      <footer className="shrink-0 border-t">
        <div role="progressbar" aria-label="Avance" aria-valuemin={1} aria-valuemax={l.length} aria-valuenow={i + 1} className="flex gap-0.5">
          {l.map((_, j) => <span key={j} className={cn("h-1 flex-1", j < i ? "bg-tinta" : j > i ? "bg-muted" : "bg-tinta/50")} />)}
        </div>
        <div className="flex h-16 items-center gap-3 pr-17 pl-4 in-data-chat:pr-4 sm:pl-6">
          <p className="text-sm text-muted-foreground tabular-nums">{i + 1} de {l.length}{n > 1 && `, paso ${p + 1} de ${n}`}</p>
          <Button variant="outline" size="lg" className="ml-auto h-11" onClick={vuelve} disabled={i === 0 && p === 0}><ArrowLeftIcon aria-hidden />Atrás</Button>
          <Button size="lg" className="h-11 min-w-44" onClick={sigue} disabled={ultima}>{falta ? <><EyeIcon aria-hidden />Ver la respuesta</> : <>Siguiente<ArrowRightIcon aria-hidden /></>}</Button>
        </div>
      </footer>
    </div>
  );
}

function Cuerpo({ d, p, verR }: { d: Diapo; p: number; verR: boolean }) {
  const paso = d.pasos[Math.min(p, d.pasos.length - 1)], enPregunta = p >= d.pasos.length && !!d.q, k = Math.min(p, d.pasos.length - 1);
  // El dibujo se queda hasta que otro paso lo cambia
  const conDibujo = d.pasos.slice(0, k + 1).findLastIndex((x) => x.d), dib = d.pasos[conDibujo]?.d, todos = d.pasos.flatMap((x) => (x.d ? [x.d] : []));
  const antes = conDibujo === k ? d.pasos.slice(0, conDibujo).findLast((x) => x.d)?.d : dib;
  const sale = d.sale !== undefined && p === pasosDe(d) - 1, lado = d.cod || dib;
  const desde = (n: number) => { const j = d.pasos.findIndex((x) => x.l.includes(n)); return j < 0 || j <= p; };
  const explica = (paso || d.q) && (
    <div aria-live="polite" className="space-y-3">
      {paso && !enPregunta && <Html h={paso.h} className="diapo text-lg leading-relaxed lg:text-xl" />}
      {enPregunta && <div className="rounded-xl bg-tinta-suave p-4 lg:p-5"><Html h={d.q!} className="diapo text-lg leading-relaxed font-medium lg:text-xl" /></div>}
      {verR && d.r && <Html h={d.r} className="diapo text-lg leading-relaxed lg:text-xl" />}
    </div>
  );
  return (
    <>
      {d.h && <Html h={d.h} className="diapo mt-3 max-w-[68ch] text-lg leading-relaxed lg:text-xl" />}
      {d.tabla && (
        <div className="html mt-4 overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label={d.t}>
          <table className="text-base!"><thead><tr>{d.tabla[0].map((c, j) => <th key={j} dangerouslySetInnerHTML={{ __html: c }} />)}</tr></thead>
            <tbody>{d.tabla.slice(1).map((f, j) => <tr key={j} className="last:[&>td]:border-b-0">{f.map((c, z) => <td key={z} dangerouslySetInnerHTML={{ __html: c }} />)}</tr>)}</tbody></table>
        </div>
      )}
      {lado ? (
        <div className={cn("mt-4 grid gap-x-10 gap-y-4", d.cod ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : explica && "lg:grid-cols-2")}>
          {d.cod ? (
            <div className="min-w-0">
              {d.aviso && <p className="mb-2 text-sm font-medium text-destructive">{d.aviso}</p>}
              <pre className="codigo diapo-cod" tabIndex={0} aria-label="Código"><code>{d.cod.map((x, j) => (
                <span key={j} data-ahora={!enPregunta && paso?.l.includes(j + 1) ? "" : undefined} aria-hidden={!desde(j + 1)} style={{ paddingLeft: `calc(1rem + ${sangria(x) + 4}ch)`, textIndent: `-${sangria(x) + 4}ch` }} className={cn("-mx-4 block pr-4 whitespace-pre-wrap transition-opacity", !desde(j + 1) && "opacity-0", !enPregunta && paso?.l.includes(j + 1) && "bg-tinta-suave")} dangerouslySetInnerHTML={{ __html: x }} />
              ))}</code></pre>
              {sale && <div className="mt-4"><p className="mb-1 text-sm text-muted-foreground">Sale por pantalla</p><pre className="codigo diapo-cod bg-transparent!" tabIndex={0}>{d.sale}</pre></div>}
            </div>
          ) : <div className="flex min-w-0 items-start"><Dibuja d={dib!} antes={antes} todos={todos} /></div>}
          <div className="min-w-0 space-y-4">
            {d.cod && dib && <Dibuja d={dib} antes={antes} todos={todos} />}
            {explica}
          </div>
        </div>
      ) : explica && <div className="mt-4 max-w-[68ch]">{explica}</div>}
    </>
  );
}
