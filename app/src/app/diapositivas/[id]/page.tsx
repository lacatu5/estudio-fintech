import Link from "next/link";
import { notFound } from "next/navigation";
import { PencilSimpleLineIcon, PresentationIcon } from "@phosphor-icons/react/ssr";
import { Lanza } from "@/componentes/piezas";
import { Visor } from "@/componentes/visor";
import { Button } from "@/components/ui/button";
import { practicarTema } from "@/servidor/acciones";
import { PRESENTACIONES, posiciones, presentacion, visibles } from "@/servidor/diapositivas";

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ n?: string }> };
export async function generateMetadata({ params }: P) { return { title: presentacion((await params).id)?.t ?? "No existe" }; }

export default async function Diapositivas({ params, searchParams }: P) {
  const { id } = await params, p = presentacion(id);
  if (!p) notFound();
  const n = Number((await searchParams).n) || posiciones()[id] || 1, l = PRESENTACIONES(), otra = l[l.findIndex((x) => x.id === id) + 1];
  return (
    <Visor id={id} titulo={p.t} l={visibles(p)} desde={Math.min(Math.max(Math.trunc(n), 1), p.l.length) - 1} cierre={
      <div className="mt-6 flex flex-wrap gap-3">
        <Lanza size="lg" accion={practicarTema.bind(null, id)}><PencilSimpleLineIcon aria-hidden />Practicar sin mirar</Lanza>
        {otra && <Button asChild size="lg" variant="outline"><Link href={`/diapositivas/${otra.id}`}><PresentationIcon aria-hidden />Siguiente: {otra.t}</Link></Button>}
      </div>
    } />
  );
}
