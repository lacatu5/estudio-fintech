import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon, FlaskIcon, PencilSimpleLineIcon, PresentationIcon } from "@phosphor-icons/react/ssr";
import { Materia } from "@/componentes/iconos";
import { notFound } from "next/navigation";
import { Html, Titulo } from "@/componentes/html";
import { Casilla, Lanza } from "@/componentes/piezas";
import { duracion } from "@/nucleo/formato";
import { S, T } from "@/nucleo/plan.js";
import { Button } from "@/components/ui/button";
import { practicarTema } from "@/servidor/acciones";
import { GUIAS, TAREA, deTema, esUnica, marcas, marcasDe } from "@/servidor/datos";
import { presentacion } from "@/servidor/diapositivas";
import { LECCIONES } from "@/servidor/laboratorio";

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P) { return { title: TAREA[(await params).id]?.t ?? "No existe" }; }

export default async function Tema({ params }: P) {
  const { id } = await params, t = TAREA[id], g = t && GUIAS[t.s].s.find((x) => x.id === id);
  if (!t || !g) notFound();
  const lab = LECCIONES().filter((x) => x.temas.includes(id));
  const partes: string[] = [], m = marcasDe(marcas(), id), n = deTema(id).length;
  // Las guías empiezan en h3; bajo el h1 de la página les toca h2
  const cuerpo = g.h.replace(/<h3>(.*?)<\/h3>/g, (_, x: string) => `<h3 role="heading" aria-level="2" id="p${partes.push(x.replace(/<[^>]+>/g, "")) - 1}">${x}</h3>`);
  const serie = T.filter((x) => x.s === t.s), i = serie.indexOf(t), otro = serie[i + 1], antes = serie[i - 1];
  return (
    <div data-s={t.s}>
      <Titulo sub={<span className="flex flex-wrap items-center gap-x-2"><Materia s={t.s} /><Link href={`/asignaturas/${t.s}`} className="font-medium text-tinta underline-offset-4 hover:underline">{S[t.s].n}</Link><span>Tema {i + 1} de {serie.length}, {duracion(t.b)} de estudio</span></span>} accion={presentacion(id) && <Button asChild size="lg"><Link href={`/diapositivas/${id}`}><PresentationIcon aria-hidden />Ver en diapositivas</Link></Button>}>{g.t}</Titulo>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <article className="max-w-[70ch] min-w-0">
          <Html h={cuerpo} className="prosa" />
          {lab.length > 0 && (
            <section aria-labelledby="en-lab" className="mt-10 border-t pt-8">
              <h2 id="en-lab" className="mb-2 text-xl font-semibold tracking-tight">Pruébalo en el laboratorio</h2>
              <ul className="divide-y border-y">{lab.map((x) => <li key={x.id}><Link href={`/laboratorio/${x.id}`} className="group flex min-h-11 items-center gap-3 py-3"><FlaskIcon aria-hidden weight="duotone" className="size-5 shrink-0 text-tinta" /><span><span className="block font-medium underline-offset-4 group-hover:underline">{x.t}</span><span className="block text-sm text-muted-foreground">{x.q}</span></span></Link></li>)}</ul>
            </section>
          )}
          <section className="prosa mt-10 border-t pt-8">
            <h2 className="text-xl font-semibold tracking-tight">En tus materiales</h2>
            <p>{t.q}</p>
            <p><b>Lo tienes si puedes</b> {t.k}.</p>
          </section>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-tinta-suave p-5">
            <Casilla id={id} que={esUnica(t) ? "hecha" : "leida"} si={!!(esUnica(t) ? m.hecha : m.leida)} texto={esUnica(t) ? "Hecha" : "La he leído"} nombre={t.t} className="text-base text-foreground" />
            <Lanza size="lg" accion={practicarTema.bind(null, id)}><PencilSimpleLineIcon aria-hidden />Practicar sin mirar</Lanza>
          </div>
          <nav aria-label="Temas vecinos" className="mt-6 grid gap-3 sm:grid-cols-2">
            {antes && <Link href={`/tema/${antes.id}`} className="rounded-lg border p-4 hover:bg-muted/60"><span className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeftIcon aria-hidden />Anterior</span><span className="font-medium">{antes.t}</span></Link>}
            {otro && <Link href={`/tema/${otro.id}`} className="rounded-lg border p-4 text-right hover:bg-muted/60 sm:col-start-2"><span className="flex items-center justify-end gap-2 text-sm text-muted-foreground">Siguiente<ArrowRightIcon aria-hidden /></span><span className="font-medium">{otro.t}</span></Link>}
          </nav>
        </article>
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-8rem)] space-y-5 overflow-y-auto text-sm">
            <div><Lanza className="h-10 w-full" variant="outline" accion={practicarTema.bind(null, id)}>{`Practicar, ${Math.min(n, 12)} preguntas`}</Lanza></div>
            {partes.length > 1 && <nav aria-label="En esta guía"><ul className="space-y-2.5">{partes.map((p, j) => <li key={j}><a href={`#p${j}`} className="text-muted-foreground hover:text-foreground">{p}</a></li>)}</ul></nav>}
          </div>
        </aside>
      </div>
    </div>
  );
}
