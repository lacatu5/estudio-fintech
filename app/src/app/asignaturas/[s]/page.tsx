import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowCounterClockwiseIcon, CheckCircleIcon, PencilSimpleLineIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import { Titulo } from "@/componentes/html";
import { Materia } from "@/componentes/iconos";
import { Pasos } from "@/componentes/pasos";
import { Lanza } from "@/componentes/piezas";
import { cn } from "@/lib/utils";
import Estudio from "@/nucleo/estudio.js";
import { cuantos, decimal, duracion, fecha, mayus } from "@/nucleo/formato";
import { S } from "@/nucleo/plan.js";
import { SIMULACROS } from "@/nucleo/simulacros";
import type { Sid } from "@/nucleo/tipos";
import { empezarSimulacro, practicarFallos, practicarMezclado, practicarPapel } from "@/servidor/acciones";
import { BANCO, PREGUNTA, TAREA, asignaturaDe, repasos, resumen, type ResumenTema } from "@/servidor/datos";
import { db } from "@/servidor/db";
import { progreso } from "@/servidor/laboratorio";
import { avanceLecciones } from "@/servidor/lecciones";
import { notas } from "@/servidor/sesiones";

type P = { params: Promise<{ s: string }>; searchParams: Promise<{ ver?: string }> };
export async function generateMetadata({ params }: P) { return { title: S[(await params).s as Sid]?.n ?? "No existe" }; }

type Vista = "temas" | "codigo" | "practicar";
const NOMBRE: Record<Vista, string> = { temas: "Temas", codigo: "Código", practicar: "Practicar" };
const VISTAS = (s: Sid): Vista[] => (s === "cpp" || s === "big" ? ["temas", "codigo", "practicar"] : ["temas", "practicar"]);

export default async function Asignatura({ params, searchParams }: P) {
  const s = (await params).s as Sid;
  if (!Object.hasOwn(S, s)) notFound();
  const pide = (await searchParams).ver as Vista, vistas = VISTAS(s), ver = vistas.includes(pide) ? pide : "temas";
  const R = repasos(), l = resumen(undefined, R).filter((x) => x.t.s === s);
  const hechos = l.filter((x) => x.hecho).length, total = l.reduce((a, x) => a + x.total, 0), dom = l.reduce((a, x) => a + x.dominadas, 0);
  return (
    <div data-s={s}>
      <Titulo sub={`${mayus(fecha(S[s].e))}, ${S[s].h}. ${S[s].ev}.`}><span className="flex items-center gap-3"><Materia s={s} className="size-9" />{S[s].n}</span></Titulo>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b">
        <nav aria-label={`Partes de ${S[s].n}`} className="flex flex-wrap gap-x-6">
          {vistas.map((v) => (
            <Link key={v} href={v === "temas" ? `/asignaturas/${s}` : `/asignaturas/${s}?ver=${v}`} scroll={false} aria-current={v === ver ? "page" : undefined}
              className={cn("-mb-px flex min-h-11 items-center border-b-2 font-medium", v === ver ? "border-tinta text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{NOMBRE[v]}</Link>
          ))}
        </nav>
        <p className="pb-3 text-sm text-muted-foreground tabular-nums">{hechos} de {l.length} temas, {dom} de {total} preguntas dominadas</p>
      </div>
      {ver === "temas" ? <Temas l={l} /> : ver === "codigo" ? <Codigo s={s} /> : <Practicar s={s} R={R} />}
    </div>
  );
}

function Temas({ l }: { l: ResumenTema[] }) {
  const A = avanceLecciones();
  return (
    <ul className="divide-y border-b">
      {l.map(({ t, m, hecho, total, dominadas }) => (
        <li key={t.id} id={t.id} className="flex scroll-mt-24 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <div className="min-w-0 flex-1 basis-72">
            <Link href={`/tema/${t.id}`} className={cn("font-medium underline-offset-4 hover:underline", hecho && "text-muted-foreground")}>{t.t}</Link>
            <p className="text-sm text-muted-foreground tabular-nums">{duracion(t.b)}{total > 0 && `, ${dominadas} de ${total} dominadas`}</p>
          </div>
          <Pasos t={t} m={m} avance={A} total={total} />
        </li>
      ))}
    </ul>
  );
}

function Codigo({ s }: { s: Sid }) {
  const P = progreso().filter((x) => x.s === s), deMatriz = (x: { id: string }) => x.id.startsWith("matriz-");
  const partes: [string, typeof P][] = [
    ["Aprender paso a paso", P.filter((x) => !x.practica && !deMatriz(x))],
    ["Tu clase matrix, tema a tema", P.filter(deMatriz)],
    ["Escribirlo tú, desde cero", P.filter((x) => x.practica && !deMatriz(x))],
  ];
  return (
    <div className="space-y-10">
      {partes.filter(([, l]) => l.length).map(([titulo, l]) => (
        <section key={titulo}>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">{titulo}</h2>
          <ol className="divide-y border-y">
            {l.map((x) => (
              <li key={x.id}>
                <Link href={`/laboratorio/${x.id}`} className="group flex items-center gap-4 py-3">
                  <span className="min-w-0 flex-1"><span className="block font-medium underline-offset-4 group-hover:underline">{x.t}</span><span className="block text-sm text-muted-foreground">{x.q}</span></span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums">{x.hechos === x.retos && <CheckCircleIcon aria-hidden weight="fill" className="size-4 text-bien" />}{x.hechos} de {x.retos}<span className="sr-only"> ejercicios hechos</span></span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {s === "big" && <p className="max-w-[70ch] text-sm text-muted-foreground">MongoDB es el real. Hive se imita con PostgreSQL y Pig con un programa propio: valen para lo que hay aquí, pero no admiten todo lo que admiten los de verdad. Cassandra no está: se estudia en su tema.</p>}
    </div>
  );
}

function Practicar({ s, R }: { s: Sid; R: ReturnType<typeof repasos> }) {
  const N = notas(), fallos = BANCO.filter((x) => asignaturaDe(x) === s && R[x.id]?.f && !Estudio.dominada(R[x.id])).length;
  const porTema: Record<string, { n: number; mal: number }> = {};
  for (const { pregunta, resultado } of db().prepare("select pregunta, resultado from intento").all() as { pregunta: string; resultado: string }[]) {
    const id = PREGUNTA.get(pregunta)?.s;
    if (!id || TAREA[id].s !== s) continue;
    const x = (porTema[id] ??= { n: 0, mal: 0 }); x.n++; if (resultado !== "bien") x.mal++;
  }
  const flojos = Object.entries(porTema).filter(([, x]) => x.n >= 3 && x.mal).sort(([, a], [, b]) => b.mal / b.n - a.mal / a.n).slice(0, 5);
  const simulacros = SIMULACROS.filter((x) => x.s === s);
  const papel = s === "big" || s === "cpp";
  const tipos: [string, string, () => Promise<void>][] = [
    ...(papel ? [["Ejercicios en papel", "Como en el examen: lo escribes a mano y lo corriges con una lista de criterios.", practicarPapel.bind(null, s)] as [string, string, () => Promise<void>]] : []),
    ...(s === "cpp" ? [
      ["Escribir código", "Solo ejercicios de programar, sin teoría.", practicarPapel.bind(null, s, "escribir")],
      ["La clase Matrix", "Los ejercicios que salen de tus prácticas.", practicarPapel.bind(null, s, "matriz")],
      ["La clase vecnum", "La misma idea con un vector de números.", practicarPapel.bind(null, s, "vecnum")],
    ] as [string, string, () => Promise<void>][] : []),
    ["Preguntas mezcladas", "De todos los temas, sin orden. Es lo que más se parece a un examen.", practicarMezclado.bind(null, s)],
  ];
  return (
    <div className="space-y-10">
      {fallos > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-tinta-suave p-6">
          <div><h2 className="text-xl font-semibold tracking-tight">{`Tienes ${cuantos(fallos, "fallo", "fallos")} sin cerrar`}</h2><p className="mt-1 text-foreground/80">Es lo que más puntos te da por minuto.</p></div>
          <Lanza size="lg" accion={practicarFallos.bind(null, s)}><ArrowCounterClockwiseIcon aria-hidden />Repasar mis fallos</Lanza>
        </section>
      )}
      <section>
        <h2 className="mb-2 text-lg font-semibold tracking-tight">Sin reloj, con la respuesta al momento</h2>
        <ul className="divide-y border-y">
          {tipos.map(([n, d, accion]) => (
            <li key={n} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-64"><p className="font-medium">{n}</p><p className="text-sm text-muted-foreground">{d}</p></div>
              <Lanza variant="outline" className="h-11" aria-label={`Practicar: ${n}`} accion={accion}><PencilSimpleLineIcon aria-hidden />Practicar</Lanza>
            </li>
          ))}
        </ul>
      </section>
      {simulacros.length > 0 && <section>
        <h2 className="mb-2 text-lg font-semibold tracking-tight">Simulacros, con reloj y corrección al final</h2>
        <ul className="divide-y border-y">
          {simulacros.map((x) => {
            const mias = N.filter((n) => n.simulacro === x.id).slice(0, 5);
            return (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <h3 className="font-medium">{x.n}</h3>
                  <p className="max-w-[62ch] text-sm text-muted-foreground">{x.txt}</p>
                  {mias.length > 0 && <p className="mt-1 flex flex-wrap gap-x-4 text-sm">{mias.map((n) => <Link key={n.sesion} href={`/practica/${n.sesion}`} className="underline underline-offset-4">{decimal(n.puntos)} de {n.total}, {fecha(n.dia, { day: "numeric", month: "short" })}</Link>)}</p>}
                </div>
                <Lanza variant="outline" className="h-11" aria-label={`Empezar simulacro: ${x.n}`} accion={empezarSimulacro.bind(null, x.id)}><PlayIcon aria-hidden weight="fill" />{`Empezar, ${x.min} min`}</Lanza>
              </li>
            );
          })}
        </ul>
      </section>}
      {flojos.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">Los temas en los que más fallas</h2>
          <ul className="divide-y border-y">{flojos.map(([id, x]) => <li key={id} className="flex min-h-11 items-center justify-between gap-6 py-3"><Link href={`/tema/${id}`} className="font-medium underline-offset-4 hover:underline">{TAREA[id].t}</Link><span className="shrink-0 text-sm text-muted-foreground tabular-nums">{x.mal} fallos de {x.n}</span></li>)}</ul>
        </section>
      )}
      <p className="max-w-[70ch] text-sm text-muted-foreground">Una pregunta está dominada cuando la aciertas sin dudar en tres días distintos.</p>
    </div>
  );
}
