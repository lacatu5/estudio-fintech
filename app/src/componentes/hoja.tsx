"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Html } from "@/componentes/html";
import { Criterios, Solucion } from "@/componentes/pregunta";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { decimal } from "@/nucleo/formato";
import type { Valor } from "@/nucleo/tipos";
import { calificar, entregar, guardar, guardarCriterios } from "@/servidor/acciones";
import type { SesionVista, Vista } from "@/servidor/sesiones";

const PARTE: Record<string, string> = { vf: "Teoría: verdadero o falso", papel: "Código" };
const suma = (l: Vista[]) => decimal(l.reduce((a, v) => a + v.pts!, 0));
/** Hueco para escribir, solo en la hoja impresa */
const Renglones = ({ n }: { n: number }) => <div aria-hidden className="hidden print:block">{Array.from({ length: n }, (_, i) => <div key={i} className="h-8 border-b border-neutral-300" />)}</div>;
const puntos = (n: number) => `${decimal(n)} ${n === 1 ? "punto" : "puntos"}`;

/** Examen en papel: toda la hoja de una vez, con reloj, y después corrección por criterios */
export function Hoja({ s }: { s: SesionVista }) {
  const [vals, setVals] = useState<Valor[]>(() => s.l.map((v) => v.val)), [marcas, setMarcas] = useState<number[][]>(() => s.l.map((v) => v.marcados ?? []));
  const [quedan, setQuedan] = useState<number | null>(null), [espera, empieza] = useTransition();
  const ultimos = useRef(vals), enviado = useRef(false), corrige = s.corrigiendo;

  const entregaYa = useCallback(() => {
    if (enviado.current) return;
    enviado.current = true;
    empieza(async () => { try { await entregar(s.id, ultimos.current); scrollTo({ top: 0 }); } catch { enviado.current = false; toast.error("No se ha podido entregar. Prueba otra vez."); } });
  }, [s.id]);
  useEffect(() => {
    if (corrige) return;
    const f = () => { const q = Math.max(0, Math.ceil((s.hasta! - Date.now()) / 1000)); setQuedan(q); if (!q) entregaYa(); };
    f();
    const t = setInterval(f, 500);
    return () => clearInterval(t);
  }, [s.hasta, corrige, entregaYa]);

  const elige = (i: number, x: string) => {
    const n = ultimos.current.map((y, j) => (j === i ? x : y));
    ultimos.current = n; setVals(n);
    guardar(s.id, n).catch(() => toast.error("No se está guardando. Sigue: se enviará todo al entregar."));
  };
  const marca = (i: number, m: number[]) => {
    setMarcas((a) => a.map((y, j) => (j === i ? m : y)));
    guardarCriterios(s.id, i, m).catch(() => toast.error("No se ha guardado la marca."));
  };
  const nota = s.l.reduce((a, v, i) => a + (v.k === "papel" ? (v.pts! * marcas[i].length) / (v.criterios?.length || 1) : String(vals[i]) === v.buena ? v.pts! : 0), 0);
  const pone = () => empieza(async () => { try { await calificar(s.id, marcas); scrollTo({ top: 0 }); } catch { toast.error("No se ha podido guardar la nota. Prueba otra vez."); } });

  const hayVf = s.l.some((v) => v.k === "vf");
  const anexo = [...new Map(s.l.filter((v) => v.contexto).map((v) => [v.contexto!.t, v.contexto!])).values()];
  return (
    <div data-s={s.l[0]?.tema.s} className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{corrige ? "Corrige tu examen" : s.titulo}</h1>
        {!corrige && <div className="flex flex-wrap items-center gap-3" data-noimprime>
          <span role="timer" aria-label="Tiempo que queda" className={cn("text-2xl font-semibold tabular-nums", quedan !== null && quedan < 300 && "text-destructive")}>{quedan === null ? "--:--" : `${Math.floor(quedan / 60)}:${String(quedan % 60).padStart(2, "0")}`}</span>
          <Button variant="ghost" className="h-11 px-4" onClick={() => print()}>Imprimir</Button>
          <Entrega espera={espera} ya={entregaYa} />
        </div>}
      </div>
      <p className="mb-6 hidden print:flex print:justify-between print:gap-8"><span className="flex-1 border-b border-neutral-400">Nombre:</span><span className="w-40 border-b border-neutral-400">Fecha:</span></p>
      {corrige ? <p className="mb-8 text-muted-foreground">El reloj se ha parado. Compara tu folio con cada solución y marca solo lo que tenías. Se guarda según marcas.</p> : (
        <ul className="mb-8 list-disc space-y-1 border-y py-4 pl-5 text-sm">
          <li>Sin apuntes, sin ordenador y sin ejecutar nada: el código se escribe a mano.</li>
          <li>Total: {suma(s.l)} puntos. Cada pregunta indica cuánto vale.</li>
          {hayVf && <li>En el verdadero o falso, en este simulacro los fallos no restan.</li>}
          <li data-noimprime>{hayVf ? "Solo el verdadero o falso se marca en pantalla. Lo demás, en folio." : "Todo se contesta en folio."} Puedes imprimir la hoja.</li>
        </ul>
      )}
      {anexo.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold tracking-tight">Anexo: datos para los ejercicios</h2>
          {anexo.map((c) => <details key={c.t} className="mb-2 rounded-lg border" open><summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium">{c.t}</summary><pre className="papel overflow-x-auto border-t p-4 font-mono text-[13px] leading-relaxed" tabIndex={0}>{c.c}</pre></details>)}
        </section>
      )}
      {["vf", "papel"].map((k) => ({ k, l: s.l.map((v, i) => ({ v, i })).filter((x) => x.v.k === k) })).filter((x) => x.l.length).map(({ k, l }, parte) => (
        <section key={k} className="mb-8">
          <h2 className="border-b-2 border-foreground pb-2 text-lg font-semibold tracking-tight">Parte {parte + 1}. {k === "papel" && !hayVf ? "Teoría y código" : PARTE[k]} ({suma(l.map((x) => x.v))} puntos)</h2>
          <ol className="divide-y border-b">
            {l.map(({ v, i }) => (
              <li key={i} className="py-6">
                <article>
                  <p className="mb-2 text-sm text-muted-foreground">Pregunta {i + 1} ({puntos(v.pts!)}){v.contexto && `. Datos en el anexo: ${v.contexto.t.toLowerCase()}`}</p>
                  <h3 className="mb-4 leading-snug font-semibold"><Html como="span" h={v.q} /></h3>
                  {v.k === "papel" ? <>
                    {v.cod && <pre className="codigo papel mb-4" tabIndex={0}>{v.cod}</pre>}
                    {!corrige && <Renglones n={v.f === "Escribe" || v.f === "Corrige" ? 16 : 9} />}
                  </> : <Dos v={v} val={vals[i]} elige={(x) => elige(i, x)} corrige={corrige} />}
                  {corrige && v.k === "papel" && <div className="space-y-5 rounded-xl bg-tinta-suave p-5"><Solucion v={v} /><Criterios v={v} marcados={marcas[i]} cambia={(m) => marca(i, m)} /></div>}
                </article>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <div className="mt-8 flex flex-wrap items-center gap-4" data-noimprime>
        {corrige ? <><Button size="lg" disabled={espera} onClick={pone}>Guardar la nota</Button><p role="status" className="font-medium tabular-nums">Llevas {decimal(Math.round(nota * 100) / 100)} de {decimal(s.l.reduce((a, v) => a + v.pts!, 0))} puntos</p></> : <Entrega espera={espera} ya={entregaYa} />}
      </div>
    </div>
  );
}

function Entrega({ espera, ya }: { espera: boolean; ya: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="outline" className="h-11 px-5" disabled={espera}>Entregar y corregir</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>¿Has terminado?</AlertDialogTitle><AlertDialogDescription>El reloj se para y aparecen las soluciones. Ya no podrás cambiar lo marcado en pantalla.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel className="h-11">Seguir con el examen</AlertDialogCancel><AlertDialogAction className="h-11" onClick={ya}>Entregar</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Dos({ v, val, elige, corrige }: { v: Vista; val: Valor; elige: (x: string) => void; corrige: boolean }) {
  return (
    <fieldset disabled={corrige} className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">Respuesta</legend>
      {v.opciones!.map((o) => (
        <label key={o.v} className={cn("flex min-h-11 items-center rounded-lg border px-4 has-focus-visible:ring-3 has-focus-visible:ring-ring/50", !corrige && "cursor-pointer hover:bg-muted/60", val === o.v && "border-tinta bg-tinta-suave", corrige && o.v === v.buena && "border-bien bg-bien/10")}>
          <input type="radio" className="sr-only" name={`p${v.q}`} checked={val === o.v} onChange={() => elige(o.v)} />{o.t}
        </label>
      ))}
      {corrige && <span className={cn("text-sm font-medium", String(val) === v.buena ? "text-bien" : "text-destructive")}>{String(val) === v.buena ? "Bien" : val == null ? "En blanco" : "No"}. Era {v.buena === "true" ? "verdadero" : "falso"}</span>}
      {corrige && v.explicacion && <Html h={v.explicacion} className="w-full text-sm" />}
    </fieldset>
  );
}
