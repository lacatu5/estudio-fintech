"use client";
import { useState } from "react";
import { CheckCircleIcon, PlayIcon, XCircleIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Html } from "@/componentes/html";
import { cn } from "@/lib/utils";
import { CLIENTES, Mongo } from "@/nucleo/mongo.js";
import { cuantos } from "@/nucleo/formato";
import type { Clase, Valor } from "@/nucleo/tipos";
import type { Vista } from "@/servidor/sesiones";

export const CLASE: Record<Clase, string> = { test: "Elige una", multi: "Marca todas las correctas", vf: "Verdadero o falso", abre: "Explícalo con tus palabras", num: "Problema", salida: "¿Qué imprime?", orden: "Ordena las líneas", mongo: "Consulta de Mongo", papel: "En papel" };
export const rotulo = (v: Vista) => (v.k === "papel" ? `En papel. ${v.f} ${v.f === "Explica" ? "lo que se pide" : v.f === "Completa" ? "los huecos" : "en tu folio"}` : CLASE[v.k]);

/** Datos de partida y código que acompañan a un enunciado */
export function Material({ v }: { v: Vista }) {
  return (
    <>
      {v.contexto && <details className="mb-4 rounded-lg border" open><summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium">{v.contexto.t}</summary><pre className="papel overflow-x-auto border-t p-4 font-mono text-[13px] leading-relaxed" tabIndex={0}>{v.contexto.c}</pre></details>}
      {v.k === "papel" && v.cod && <pre className="codigo papel mb-4" tabIndex={0}>{v.cod}</pre>}
    </>
  );
}
export function Criterios({ v, marcados, cambia, fijo }: { v: Vista; marcados: number[]; cambia?: (m: number[]) => void; fijo?: boolean }) {
  return (
    <fieldset disabled={fijo}>
      <legend className="mb-1 font-semibold">{fijo ? "Criterios" : "Marca lo que tenías bien"}</legend>
      <ul>
        {v.criterios!.map((c, i) => (
          <li key={i}><label className={cn("flex min-h-11 items-start gap-3 py-2.5", !fijo && "cursor-pointer")}>
            <Checkbox className="mt-0.5 size-5 border-foreground/50 bg-background dark:border-foreground/50" checked={marcados.includes(i)} onCheckedChange={(x) => cambia?.(x === true ? [...marcados, i] : marcados.filter((j) => j !== i))} />
            <Html como="span" h={c} className="min-w-0 flex-1" />
          </label></li>
        ))}
      </ul>
    </fieldset>
  );
}

export const alterna = (l: number[], n: number) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]);
export function Campo({ v, val, cambia, fin }: { v: Vista; val: Valor; cambia: (x: Valor) => void; fin: boolean }) {
  const texto = typeof val === "string" ? val : "";
  const varias = v.k === "multi", puestas = Array.isArray(val) ? val : [];
  if (v.opciones) return (
    <fieldset disabled={fin} className="space-y-2">
      <legend className="sr-only">Opciones</legend>
      {v.opciones.map((o, i) => {
        const mia = varias ? puestas.includes(Number(o.v)) : val === o.v, buena = fin && (varias ? !!v.buena?.split(",").includes(o.v) : o.v === v.buena), mal = fin && mia && !buena;
        return (
          <label key={o.v} className={cn("flex min-h-13 items-center gap-3 rounded-lg border px-4 py-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            !fin && "cursor-pointer hover:bg-muted/60", mia && !fin && "border-tinta bg-tinta-suave", buena && "border-bien bg-bien/10", mal && "border-destructive bg-destructive/5")}>
            <input type={varias ? "checkbox" : "radio"} name="opcion" className="sr-only" value={o.v} checked={mia} onChange={() => cambia(varias ? alterna(puestas, Number(o.v)) : o.v)} />
            <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-md border text-xs font-medium text-muted-foreground tabular-nums", mia && !fin && "border-tinta bg-tinta text-primary-foreground", buena && "border-bien text-bien", mal && "border-destructive text-destructive")}>{i + 1}</span>
            <Html como="span" h={o.t} className="min-w-0 flex-1" />
            {buena && <span className="flex items-center gap-1 text-sm font-medium text-bien"><CheckCircleIcon aria-hidden weight="fill" className="size-5" />Correcta</span>}
            {mal && <span className="flex items-center gap-1 text-sm font-medium text-destructive"><XCircleIcon aria-hidden weight="fill" className="size-5" />Tu respuesta</span>}
          </label>
        );
      })}
    </fieldset>
  );
  if (v.k === "num") return (
    <div className="space-y-2">
      <label htmlFor="res" className="text-sm font-medium">Tu resultado</label>
      <div className="flex items-center gap-3"><Input id="res" inputMode="text" autoComplete="off" value={texto} readOnly={fin} onChange={(e) => cambia(e.target.value)} className="h-11 w-48 text-base tabular-nums md:text-base" />{v.unidad && <span className="text-muted-foreground">{v.unidad}</span>}</div>
    </div>
  );
  if (v.k === "orden") return <Orden v={v} val={Array.isArray(val) ? val : []} cambia={cambia} fin={fin} />;
  if (v.k === "papel") return (
    <div className="space-y-3">
      <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Hazlo a mano en un folio, sin ordenador. Cuando termines, mira la solución y puntúate.</p>
      {v.pista && !fin && <details className="rounded-lg border px-4"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">No sé por dónde empezar</summary><Html h={v.pista} className="pb-4 text-sm" /></details>}
      {v.origen && <p className="text-sm text-muted-foreground">Sale de: {v.origen}.</p>}
    </div>
  );
  if (v.k === "mongo") return <Consola texto={texto} cambia={cambia} fin={fin} />;
  return (
    <div className="space-y-4">
      {v.cod && <pre className="codigo" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: v.cod }} /></pre>}
      <div className="space-y-2">
        <label htmlFor="res" className="text-sm font-medium">{v.k === "salida" ? "Lo que imprime" : "Escríbelo, o dilo en voz alta antes de mirar"}</label>
        <Textarea id="res" rows={3} value={texto} readOnly={fin} onChange={(e) => cambia(e.target.value)} spellCheck={v.k !== "salida"} className={cn("text-base md:text-base", v.k === "salida" && "font-mono md:text-sm")} />
      </div>
    </div>
  );
}

function Orden({ v, val, cambia, fin }: { v: Vista; val: number[]; cambia: (x: Valor) => void; fin: boolean }) {
  const t = Object.fromEntries(v.lineas!.map((l) => [l.i, l.t])), sueltas = v.lineas!.filter((l) => !val.includes(l.i));
  const clase = "block min-h-11 w-full rounded-md border px-3 py-2.5 text-left font-mono text-[13px] leading-snug wrap-anywhere transition-colors enabled:hover:border-tinta";
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h3 className="mb-2 text-sm font-medium">Tu orden</h3>
        {val.length ? <ol className="space-y-1.5">{val.map((i) => <li key={i}><button type="button" disabled={fin} onClick={() => cambia(val.filter((x) => x !== i))} className={cn(clase, "bg-tinta-suave")}>{t[i]}</button></li>)}</ol>
          : <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">Pulsa las líneas en el orden correcto. Si te equivocas, pulsa aquí una para sacarla.</p>}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-medium">Líneas sueltas</h3>
        {sueltas.length ? <ul className="space-y-1.5">{sueltas.map((l) => <li key={l.i}><button type="button" disabled={fin} onClick={() => cambia([...val, l.i])} className={clase}>{l.t}</button></li>)}</ul> : <p className="text-sm text-muted-foreground">Ya están todas colocadas.</p>}
      </div>
    </div>
  );
}

function Consola({ texto, cambia, fin }: { texto: string; cambia: (x: Valor) => void; fin: boolean }) {
  const [sale, setSale] = useState<{ error?: string; r?: unknown[] } | null>(null);
  const ejecuta = () => { try { setSale({ r: Mongo.ejecuta(texto).r }); } catch (e) { setSale({ error: (e as Error).message }); } };
  return (
    <div className="space-y-4">
      <details className="rounded-lg border"><summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium">Ver la colección «clientes»</summary><pre className="overflow-x-auto border-t p-4 font-mono text-[13px] leading-relaxed" tabIndex={0}>{CLIENTES.map((c) => JSON.stringify(c)).join("\n")}</pre></details>
      <div className="space-y-2">
        <label htmlFor="res" className="text-sm font-medium">Tu consulta</label>
        <Textarea id="res" rows={5} value={texto} readOnly={fin} onChange={(e) => { cambia(e.target.value); setSale(null); }} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="font-mono text-base md:text-sm" />
      </div>
      {!fin && <Button variant="secondary" className="h-10" onClick={ejecuta}><PlayIcon aria-hidden weight="fill" />Ejecutar</Button>}
      <div role="status">{sale?.error ? <p className="text-sm text-destructive">{sale.error}</p> : sale?.r && <><p className="mb-2 text-sm text-muted-foreground">{cuantos(sale.r.length, "resultado", "resultados")}</p>{sale.r.length > 0 && <pre className="codigo" tabIndex={0}>{sale.r.map((x) => JSON.stringify(x)).join("\n")}</pre>}</>}</div>
    </div>
  );
}

export function Solucion({ v }: { v: Vista }) {
  return (
    <div className="space-y-3">
      {v.msg && <p className="font-medium">{v.msg}</p>}
      {v.pasos && <ol className="html list-decimal space-y-1.5 pl-5">{v.pasos.map((p, i) => <li key={i} dangerouslySetInnerHTML={{ __html: p }} />)}</ol>}
      {v.codigo && <><p className="text-sm text-muted-foreground">{v.k === "salida" ? "Imprime" : v.k === "orden" ? "Un orden correcto" : "Una solución"}</p><pre className="codigo papel" tabIndex={0}>{v.codigo}</pre></>}
      {v.explicacion && <Html h={v.explicacion} className="space-y-3" />}
    </div>
  );
}
