import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { Cuaderno } from "@/componentes/cuaderno";
import { Titulo } from "@/componentes/html";
import { Materia } from "@/componentes/iconos";
import { S } from "@/nucleo/plan.js";
import { datosDe, LECCIONES, celdas, leccion } from "@/servidor/laboratorio";
import { TAREA } from "@/servidor/datos";

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P) { return { title: leccion((await params).id)?.t ?? "No existe" }; }

export default async function Leccion({ params }: P) {
  const x = leccion((await params).id);
  if (!x) notFound();
  const deVoz = x.id.startsWith("matriz-"), serie = LECCIONES().filter((y) => y.s === x.s && y.id.startsWith("matriz-") === deVoz), i = serie.findIndex((y) => y.id === x.id), antes = serie[i - 1], otro = serie[i + 1];
  const cabecera = <Titulo sub={<><span className="flex flex-wrap items-center gap-x-2"><Materia s={x.s} /><Link href={`/asignaturas/${x.s}?ver=${deVoz ? "lecciones" : "codigo"}`} className="font-medium text-tinta underline-offset-4 hover:underline">{deVoz ? "Lecciones" : "Código"} de {S[x.s].n}</Link><span>{i + 1} de {serie.length}</span></span><span className="mt-1 block">{x.q}</span></>}>{x.t}</Titulo>;
  const pie = (
    <>
      <section className="mt-12 max-w-[70ch] border-t pt-6">
        <h2 className="text-lg font-semibold tracking-tight">Para leerlo con más calma</h2>
        <ul className="mt-2">{x.temas.map((t) => <li key={t}><Link href={`/tema/${t}`} className="flex min-h-10 items-center text-tinta underline-offset-4 hover:underline">{TAREA[t].t}</Link></li>)}</ul>
      </section>
      <nav aria-label="Lecciones vecinas" className="mt-6 grid gap-3 sm:grid-cols-2">
        {antes && <Link href={`/laboratorio/${antes.id}`} className="rounded-lg border p-4 hover:bg-muted/60"><span className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeftIcon aria-hidden />Anterior</span><span className="font-medium">{antes.t}</span></Link>}
        {otro && <Link href={`/laboratorio/${otro.id}`} className="rounded-lg border p-4 text-right hover:bg-muted/60 sm:col-start-2"><span className="flex items-center justify-end gap-2 text-sm text-muted-foreground">Siguiente<ArrowRightIcon aria-hidden /></span><span className="font-medium">{otro.t}</span></Link>}
      </nav>
    </>
  );
  return (
    <div data-s={x.s}>
      <Cuaderno key={x.id} leccion={x.id} celdas={celdas(x)} datos={x.s === "big" ? datosDe(x) : undefined} cabecera={cabecera} pie={pie} />
    </div>
  );
}
