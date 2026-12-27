"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRightIcon, CheckCircleIcon, XCircleIcon, XIcon } from "@phosphor-icons/react/ssr";
import { Materia } from "@/componentes/iconos";
import { Html } from "@/componentes/html";
import { Campo, Criterios, Material, Solucion, alterna, rotulo } from "@/componentes/pregunta";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { S } from "@/nucleo/plan.js";
import type { Valor } from "@/nucleo/tipos";
import { contestar, descubrir, terminar, verEjemplo } from "@/servidor/acciones";
import type { SesionVista, Vista } from "@/servidor/sesiones";

const primera = (l: Vista[]) => { const i = l.findIndex((v) => !v.res); return i < 0 ? l.length - 1 : i; };
export function Practica({ s: inicial }: { s: SesionVista }) {
  const [s, setS] = useState(inicial), [i, setI] = useState(() => primera(inicial.l)), v = s.l[i];
  const [val, setVal] = useState<Valor>(v.val), [aviso, setAviso] = useState(""), [ej, setEj] = useState<{ q: string; pasos: string[] } | null>(null);
  const [marcados, setMarcados] = useState<number[]>([]), papel = v.k === "papel";
  const [espera, empieza] = useTransition(), enun = useRef<HTMLHeadingElement>(null), sigue = useRef<HTMLButtonElement>(null), fin = !!v.res, bloqueado = fin || v.explicacion !== undefined;

  useEffect(() => { if (fin && !espera) sigue.current?.focus(); }, [fin, espera, i]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("textarea,input:not([type=radio]):not([type=checkbox]),[role=dialog]")) return;
      const o = !fin && v.opciones?.[Number(e.key) - 1];
      if (o) { setVal((x) => (v.k === "multi" ? alterna(Array.isArray(x) ? x : [], Number(o.v)) : o.v)); setAviso(""); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [v, fin]);

  const intenta = (f: () => Promise<void>) => empieza(async () => { try { await f(); } catch { toast.error("No hay conexión con el servidor. Tu respuesta sigue aquí: prueba otra vez."); } });
  const responde = (modo: Parameters<typeof contestar>[3], x: Valor = val) => intenta(async () => {
    const r = await contestar(s.id, i, x, modo);
    setAviso(r.aviso ?? ""); setS(r.sesion);
    if ((v.k === "abre" || v.k === "papel") && !r.aviso) avanza(r.sesion);
  });
  const avanza = (t: SesionVista) => {
    if (i + 1 >= t.l.length) return intenta(async () => { await terminar(s.id); scrollTo({ top: 0 }); });
    setI(i + 1); setVal(t.l[i + 1].val); setAviso(""); setEj(null); setMarcados([]); scrollTo({ top: 0 });
    requestAnimationFrame(() => enun.current?.focus({ preventScroll: true }));
  };
  const hechas = s.l.filter((x) => x.res).length;

  return (
    <div data-s={v.tema.s} className="mx-auto max-w-3xl">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between gap-4 text-sm"><h1 className="flex min-w-0 items-center gap-2 self-center font-medium"><Materia s={v.tema.s} />{s.titulo}</h1><div className="flex shrink-0 items-center gap-3"><p className="text-muted-foreground tabular-nums">{i + 1} de {s.l.length}</p><Button asChild variant="ghost" className="h-11"><Link href={`/asignaturas/${v.tema.s}`} title="Se guarda por dónde vas"><XIcon aria-hidden />Salir</Link></Button></div></div>
        <div className="flex gap-1" role="progressbar" aria-label="Preguntas contestadas" aria-valuemin={0} aria-valuemax={s.l.length} aria-valuenow={hechas}>
          {s.l.map((x, j) => <span key={j} className={cn("h-1.5 flex-1 rounded-full transition-colors", x.res === "bien" ? "bg-bien" : x.res ? "bg-destructive" : j === i ? "bg-foreground/45" : "bg-muted")} />)}
        </div>
      </div>
      <p className="mb-2 text-sm text-muted-foreground">{rotulo(v)}{s.mezcla && `. ${S[v.tema.s].n}, ${v.tema.t}`}{v.otra && ". Otra vez, porque antes no salió"}</p>
      <h2 ref={enun} tabIndex={-1} className="mb-6 text-xl leading-snug font-semibold tracking-tight outline-none sm:text-2xl sm:leading-snug"><Html como="span" h={v.q} /></h2>
      <form onSubmit={(e) => { e.preventDefault(); if (v.k !== "abre" && !papel && !fin) responde("seguro"); }}>
        <Material key={`m${i}`} v={v} />
        <Campo key={i} v={v} val={val} cambia={(x) => { setVal(x); setAviso(""); }} fin={bloqueado} />
        <p role="alert" className="mt-3 min-h-6 text-sm font-medium text-destructive">{aviso}</p>
        {ej && !fin && <div className="html mb-5 space-y-3 rounded-lg bg-tinta-suave p-5"><p className="font-medium">Otro igual, con otros números</p><p dangerouslySetInnerHTML={{ __html: ej.q }} /><ol className="list-decimal space-y-1.5 pl-5">{ej.pasos.map((p, j) => <li key={j} dangerouslySetInnerHTML={{ __html: p }} />)}</ol></div>}
        {!bloqueado && (v.k === "abre" || papel
          ? <Button size="lg" type="button" disabled={espera} onClick={() => intenta(async () => setS(await descubrir(s.id, i, val)))}>{papel ? "Ver la solución" : "Ver la respuesta"}</Button>
          : <div className="flex flex-wrap gap-3">
              <Button size="lg" type="submit" disabled={espera}>Lo tengo claro</Button>
              <Button size="lg" type="button" variant="outline" disabled={espera} onClick={() => responde("dudas")}>Con dudas</Button>
              <Button size="lg" type="button" variant="ghost" disabled={espera} onClick={() => responde("blanco")}>No lo sé</Button>
              {v.k === "num" && <Button size="lg" type="button" variant="ghost" disabled={espera} onClick={() => intenta(async () => setEj(await verEjemplo(s.id, i)))}>Ver uno resuelto</Button>}
            </div>)}
        {!bloqueado && v.opciones && <p className="mt-4 hidden text-sm text-muted-foreground md:block">Con el teclado: <kbd>1</kbd> a <kbd>{v.opciones.length}</kbd> para elegir, <kbd>Intro</kbd> para confirmar.</p>}
      </form>
      {!fin && papel && v.criterios && (
        <section className="mt-6 space-y-6 rounded-xl bg-tinta-suave p-6">
          <Solucion v={v} />
          <Criterios v={v} marcados={marcados} cambia={setMarcados} />
          <Button size="lg" disabled={espera} onClick={() => responde("seguro", marcados)}>{`Guardar ${marcados.length} de ${v.criterios.length} y seguir`}</Button>
        </section>
      )}
      {!fin && !papel && v.explicacion !== undefined && (
        <section className="rounded-xl bg-tinta-suave p-6">
          <h3 className="mb-3 font-semibold">Compárala con la tuya</h3>
          <Html h={v.explicacion} className="mb-5 space-y-3" />
          <div className="flex flex-wrap gap-3">
            <Button size="lg" disabled={espera} onClick={() => responde("bien")}>La sabía</Button>
            <Button size="lg" variant="outline" disabled={espera} onClick={() => responde("dudas")}>A medias</Button>
            <Button size="lg" variant="outline" disabled={espera} onClick={() => responde("mal")}>No la sabía</Button>
          </div>
        </section>
      )}
      {fin && (
        <section role="status" className={cn("rounded-xl border p-6", v.res === "bien" ? "border-bien/40 bg-bien/5" : "border-destructive/30 bg-destructive/5")}>
          <h3 className={cn("mb-3 flex items-center gap-2 text-lg font-semibold", v.res === "bien" ? "text-bien" : "text-destructive")}>
            {v.res === "bien" ? <CheckCircleIcon aria-hidden weight="fill" className="size-6 shrink-0" /> : <XCircleIcon aria-hidden weight="fill" className="size-6 shrink-0" />}
            {v.res === "bien" ? (v.seg ? "Bien" : "Bien, y mañana vuelve porque dudabas") : v.res === "blanco" ? "Es normal, mira cómo sale" : v.seg ? "No, y lo tenías claro: fíjate bien en esta" : "No es eso"}
          </h3>
          <Solucion v={v} />
          {papel && v.criterios && <div className="mt-4"><Criterios v={v} marcados={v.marcados ?? []} fijo /></div>}
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Button ref={sigue} size="lg" disabled={espera} onClick={() => avanza(s)}>{i + 1 < s.l.length ? "Siguiente" : "Terminar"}<ArrowRightIcon aria-hidden /></Button>
            <Link href={`/tema/${v.tema.id}`} className="text-sm underline underline-offset-4">Ver la guía del tema</Link>
          </div>
        </section>
      )}
    </div>
  );
}
