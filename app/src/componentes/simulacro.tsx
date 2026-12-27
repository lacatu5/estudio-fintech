"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowLeftIcon, ArrowRightIcon, EraserIcon, FlagIcon, PaperPlaneTiltIcon, TimerIcon } from "@phosphor-icons/react/ssr";
import { Html } from "@/componentes/html";
import { CLASE, Campo } from "@/componentes/pregunta";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cuantos } from "@/nucleo/formato";
import type { Valor } from "@/nucleo/tipos";
import { entregar, guardar } from "@/servidor/acciones";
import type { SesionVista, Vista } from "@/servidor/sesiones";

const puesta = (v: Vista, x: Valor) => (v.k === "mongo" ? !!x && String(x).trim() !== v.ini!.trim() : Array.isArray(x) ? x.length > 0 : x != null && x.trim() !== "");
export function Simulacro({ s }: { s: SesionVista }) {
  const [dudas, setDudas] = useState<number[]>([]), [vals, setVals] = useState<Valor[]>(() => s.l.map((v) => v.val)), [i, setI] = useState(0), [quedan, setQuedan] = useState<number | null>(null);
  const [espera, empieza] = useTransition(), ultimos = useRef(vals), enviado = useRef(false), reloj = useRef<ReturnType<typeof setTimeout>>(undefined), v = s.l[i];

  const entregaYa = useCallback(() => {
    if (enviado.current) return;
    enviado.current = true; clearTimeout(reloj.current);
    empieza(async () => { try { await entregar(s.id, ultimos.current); scrollTo({ top: 0 }); } catch { enviado.current = false; toast.error("No se ha podido entregar. Prueba otra vez."); } });
  }, [s.id]);
  useEffect(() => {
    const f = () => { const q = Math.max(0, Math.ceil((s.hasta! - Date.now()) / 1000)); setQuedan(q); if (!q) entregaYa(); };
    f();
    const t = setInterval(f, 500);
    return () => clearInterval(t);
  }, [s.hasta, entregaYa]);

  const cambia = (x: Valor) => {
    const n = ultimos.current.map((y, j) => (j === i ? x : y));
    ultimos.current = n; setVals(n); clearTimeout(reloj.current);
    reloj.current = setTimeout(() => guardar(s.id, ultimos.current).catch(() => toast.error("No se está guardando. Sigue: se enviará todo al entregar.")), 500);
  };
  const vacias = s.l.filter((x, j) => !puesta(x, vals[j])).length, va = (j: number) => { setI(j); scrollTo({ top: 0 }); };
  return (
    <div data-s={v.tema.s} className="mx-auto max-w-3xl">
      <div className="sticky top-14 z-10 mb-4 flex flex-wrap items-center justify-between gap-4 bg-background py-2 md:top-16">
        <h1 className="font-medium">Simulacro: {s.titulo}</h1>
        <div className="flex items-center gap-4">
          <TimerIcon aria-hidden className="-mr-2 size-6 text-muted-foreground" /><span role="timer" aria-label="Tiempo que queda" className={cn("text-2xl font-semibold tabular-nums", quedan !== null && quedan < 60 && "text-destructive")}>{quedan === null ? "--:--" : `${Math.floor(quedan / 60)}:${String(quedan % 60).padStart(2, "0")}`}</span>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="outline" className="h-11 px-5" disabled={espera}><PaperPlaneTiltIcon aria-hidden />Entregar</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>¿Entregar el simulacro?</AlertDialogTitle><AlertDialogDescription>{vacias ? `Tienes ${cuantos(vacias, "pregunta", "preguntas")} en blanco. ` : "Lo has contestado todo. "}Después verás la corrección y ya no podrás cambiar nada.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel className="h-11">Seguir contestando</AlertDialogCancel><AlertDialogAction className="h-11" onClick={entregaYa}>Entregar y corregir</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <ol className="mb-8 flex flex-wrap gap-1.5" aria-label="Preguntas">
        {s.l.map((x, j) => <li key={j}><button type="button" onClick={() => va(j)} aria-current={j === i || undefined} aria-label={`Pregunta ${j + 1}, ${puesta(x, vals[j]) ? "contestada" : "en blanco"}${dudas.includes(j) ? ", marcada para volver" : ""}`}
          className={cn("relative size-11 rounded-md border text-sm font-medium tabular-nums transition-colors outline-none hover:border-tinta focus-visible:ring-3 focus-visible:ring-ring/50", puesta(x, vals[j]) && "border-transparent bg-tinta text-primary-foreground", j === i && "ring-2 ring-tinta ring-offset-2 ring-offset-background")}>{j + 1}{dudas.includes(j) && <FlagIcon aria-hidden weight="fill" className="absolute top-0.5 right-0.5 size-3.5" />}</button></li>)}
      </ol>
      <p className="-mt-6 mb-8 text-sm text-muted-foreground tabular-nums">{s.l.length - vacias} de {s.l.length} contestadas{dudas.length > 0 && `, ${dudas.length} para volver`}.</p>
      <p className="mb-2 text-sm text-muted-foreground">{CLASE[v.k]}</p>
      <h2 className="mb-6 text-xl leading-snug font-semibold tracking-tight sm:text-2xl sm:leading-snug"><Html como="span" h={v.q} /></h2>
      <Campo key={i} v={v} val={vals[i]} cambia={cambia} fin={espera} />
      <div className="mt-8 flex flex-wrap gap-3">
        {i + 1 < s.l.length && <Button size="lg" onClick={() => va(i + 1)}>Siguiente<ArrowRightIcon aria-hidden /></Button>}
        {i > 0 && <Button size="lg" variant="outline" onClick={() => va(i - 1)}><ArrowLeftIcon aria-hidden />Anterior</Button>}
        <Button size="lg" variant="outline" aria-pressed={dudas.includes(i)} onClick={() => setDudas((d) => (d.includes(i) ? d.filter((j) => j !== i) : [...d, i]))}><FlagIcon aria-hidden weight={dudas.includes(i) ? "fill" : "regular"} />{dudas.includes(i) ? "Marcada" : "Marcar para volver"}</Button>
        <Button size="lg" variant="ghost" disabled={!puesta(v, vals[i])} onClick={() => cambia(v.k === "mongo" ? v.ini! : v.k === "orden" ? [] : null)}><EraserIcon aria-hidden />Dejar en blanco</Button>
      </div>
    </div>
  );
}
