import Link from "next/link";
import { BookOpenIcon, ExamIcon, PencilSimpleLineIcon } from "@phosphor-icons/react/ssr";
import { Materia } from "@/componentes/iconos";
import { Titulo } from "@/componentes/html";
import { Casilla, Horas, Lanza } from "@/componentes/piezas";
import { Button } from "@/components/ui/button";
import { cuantos, diasHasta, duracion, fecha, mayus } from "@/nucleo/formato";
import Estudio from "@/nucleo/estudio.js";
import { S, START, exam } from "@/nucleo/plan.js";
import { practicarFallos, practicarTema, repasarHoy } from "@/servidor/acciones";
import { BANCO, asignaturaDe, bloquesDia, completa, esUnica, hoy, marcas, marcasDe, pendientes, planActual, proximoExamen, repasos, resumen, sinSitio } from "@/servidor/datos";
import { sesionAbierta } from "@/servidor/sesiones";

export default function Hoy() {
  const d = hoy(), M = marcas(), R = repasos(), P = planActual(M), ex = exam(d), prox = proximoExamen();
  if (!prox) return <><Titulo sub="No queda nada en el plan. Las guías siguen en el menú.">Has terminado los exámenes</Titulo></>;
  const primero = P.days[0], tareas = (primero && P.out[primero]) || [], porRepasar = pendientes(R).length, abierta = sesionAbierta();
  const quedan = diasHasta(d, S[prox].e), fuera = sinSitio(P), hechasHoy = resumen(M, R).filter((x) => x.hecho && Object.values(x.m).includes(d));
  const cuando = quedan === 0 ? `Hoy es el examen de ${S[prox].n}, ${S[prox].h}.` : quedan === 1 ? `Mañana es el examen de ${S[prox].n}.` : `Quedan ${quedan} días para el examen de ${S[prox].n}.`;

  return (
    <>
      <Titulo sub={`${cuando}${d < START ? " El plan empieza el día 25: si quieres adelantar, esto es lo primero." : ""}`}>{mayus(fecha(d))}</Titulo>
      <div className="space-y-12">
          <Ahora />
          {!ex && (
            <section aria-labelledby="tareas">
              <h2 id="tareas" className="mb-2 text-lg font-semibold tracking-tight">{d < START ? "Primer día del plan" : "Tareas de hoy"}</h2>
              {tareas.length ? (
                <ul className="divide-y border-y">
                  {tareas.map(({ t, n }) => (
                    <li key={t.id} data-s={t.s} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                      <Materia s={t.s} className="size-7" />
                      <div className="min-w-0 flex-1 basis-56">
                        <Link href={`/tema/${t.id}`} className="font-medium underline-offset-4 hover:underline">{t.t}</Link>
                        <p className="text-sm text-muted-foreground">{S[t.s].n}, {duracion(n)}{n < t.b && ` de ${duracion(t.b)}`}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 max-sm:w-full max-sm:pl-11">
                        <Marcar t={t.id} />
                        {!esUnica(t) && (marcasDe(M, t.id).leida
                          ? <Lanza variant="outline" className="h-11 min-w-32" aria-label={`Practicar: ${t.t}`} accion={practicarTema.bind(null, t.id)}><PencilSimpleLineIcon aria-hidden />Practicar</Lanza>
                          : <Button asChild variant="outline" className="h-11 min-w-32"><Link href={`/tema/${t.id}`} aria-label={`Leer: ${t.t}`}><BookOpenIcon aria-hidden />Leer</Link></Button>)}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="rounded-lg border border-dashed p-6 text-muted-foreground">Hoy no hay tema asignado. Es un día de colchón por si algo se retrasa.</p>}
              {hechasHoy.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Terminado hoy: {hechasHoy.map((x) => x.t.t).join(", ")}.</p>}
            </section>
          )}
          {!ex && fuera > 0 && <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"><b>No cabe todo.</b> Quedan fuera {duracion(fuera)}. Sube las horas al día aquí abajo.</p>}
        <Plan />
      </div>
    </>
  );

  function Marcar({ t }: { t: string }) {
    const x = tareas.find((y) => y.t.id === t)!.t, m = marcasDe(M, t);
    if (esUnica(x)) return <Casilla id={t} que="hecha" si={!!m.hecha} texto="Hecha" nombre={x.t} />;
    return <div className="flex gap-5"><Casilla id={t} que="leida" si={!!m.leida} texto="Leída" nombre={x.t} /><Casilla id={t} que="practicada" si={!!m.practicada} texto="Practicada" nombre={x.t} /></div>;
  }

  /** Una sola cosa que hacer ahora, por orden: lo que dejaste a medias, el repaso y el siguiente tema */
  function Ahora() {
    const t = tareas.map((x) => x.t).find((x) => !completa(x, marcasDe(M, x.id)));
    let s = t?.s ?? prox, que = "", detalle = "", boton: React.ReactNode = null;
    if (abierta) {
      que = abierta.titulo; detalle = `Lo dejaste a medias. Te ${abierta.quedan === 1 ? "queda" : "quedan"} ${cuantos(abierta.quedan, "pregunta", "preguntas")}.`;
      boton = <Button asChild size="lg"><Link href={`/practica/${abierta.id}`}>Continuar</Link></Button>;
    } else if (ex) {
      s = ex; que = pendientesDe(ex) ? `Repasa solo lo que has fallado de ${S[ex].n}` : `Dale un último vistazo a ${S[ex].n}`; detalle = "Hoy no abras temas nuevos. Lleva el DNI y come algo antes.";
      boton = pendientesDe(ex) ? <Lanza size="lg" accion={practicarFallos.bind(null, ex)}>Repasar mis fallos</Lanza> : <Button asChild size="lg"><Link href={`/asignaturas/${ex}`}>Ver los temas</Link></Button>;
    } else if (porRepasar) {
      que = `Repasa ${cuantos(porRepasar, "pregunta", "preguntas")}`; detalle = "Son las que tocan hoy, de varios temas mezclados. Hazlo antes de empezar nada nuevo.";
      boton = <Lanza size="lg" accion={repasarHoy}>{porRepasar > 20 ? "Repasar las 20 primeras" : "Empezar el repaso"}</Lanza>;
    } else if (t) {
      const leida = marcasDe(M, t.id).leida;
      que = t.t; detalle = esUnica(t) ? t.q : leida ? "Ya la has leído. Ahora contesta sin mirar: es lo que más fija." : `Lee la guía, que parte de cero, y después practícala sin mirar. ${duracion(t.b)} en total.`;
      boton = leida && !esUnica(t) ? <Lanza size="lg" accion={practicarTema.bind(null, t.id)}>Practicar el tema</Lanza> : <Button asChild size="lg"><Link href={`/tema/${t.id}`}>{esUnica(t) ? "Abrir la guía" : "Leer la guía"}</Link></Button>;
    } else { que = "Ya está todo lo de hoy"; detalle = "Descansa, o adelanta un tema desde el menú."; }
    return (
      <section data-s={s} aria-label="Lo siguiente" className="rounded-xl bg-tinta-suave p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">{que}</h2>
        <p className="mt-2 mb-6 max-w-[58ch] text-foreground/80 last:mb-0">{detalle}</p>
        {boton}
        {ex === "mer" && <p className="mt-6 text-sm"><b>La práctica de Sistemas IV a VI se cierra hoy a las 23:45.</b> Comprueba que está entregada.</p>}
      </section>
    );
  }
  /** Los días que vienen: una semana a la vista y el resto plegado */
  function Plan() {
    const l = P.days.filter((k) => k > d);
    if (!l.length) return null;
    return (
      <section id="plan" aria-labelledby="dias" className="scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="dias" className="text-lg font-semibold tracking-tight">Los días que vienen</h2>
          <div className="flex items-center gap-3 text-sm"><span>Estudio al día</span><Horas n={bloquesDia()} /></div>
        </div>
        <ol className="border-t">{l.slice(0, 7).map(dia)}</ol>
        {l.length > 7 && <details className="group"><summary className="flex min-h-11 cursor-pointer items-center py-3 font-medium text-tinta underline-offset-4 hover:underline"><span className="group-open:hidden">Ver hasta el 20 de enero</span><span className="hidden group-open:inline">Ver solo la semana</span></summary><ol className="border-t">{l.slice(7).map(dia)}</ol></details>}
        <p className="mt-3 max-w-[70ch] text-sm text-muted-foreground">Si un día no puedes, no toques nada: lo pendiente se reparte solo entre los días que quedan.</p>
      </section>
    );
  }
  function dia(k: string) {
    const e = exam(k), cuando = mayus(fecha(k, { weekday: "short", day: "numeric", month: "short" }));
    return e ? (
      <li key={k} data-s={e} className="my-2 grid gap-x-6 rounded-lg bg-tinta px-4 py-3 text-primary-foreground sm:grid-cols-[8rem_minmax(0,1fr)]"><span>{cuando}</span><span className="flex items-center gap-2 font-semibold"><ExamIcon aria-hidden weight="duotone" className="size-5 shrink-0" />Examen de {S[e].n}, {S[e].h}</span></li>
    ) : (
      <li key={k} className="grid gap-x-6 gap-y-1 border-b px-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <span className="font-medium">{cuando}</span>
        {P.out[k].length ? <ul className="space-y-1.5">{P.out[k].map(({ t, n }) => (
          <li key={t.id} data-s={t.s} className="flex items-baseline gap-3"><Materia s={t.s} className="self-center" /><span className="sr-only">{S[t.s].n}:</span><Link href={`/tema/${t.id}`} className="min-w-0 flex-1 underline-offset-4 hover:underline">{t.t}</Link><span className="shrink-0 text-sm text-muted-foreground tabular-nums">{duracion(n)}</span></li>
        ))}</ul> : <span className="text-muted-foreground">Colchón</span>}
      </li>
    );
  }
  function pendientesDe(s: string) { return BANCO.some((x) => asignaturaDe(x) === s && R[x.id]?.f && !Estudio.dominada(R[x.id])); }
}
