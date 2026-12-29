import { notFound } from "next/navigation";
import { Cuaderno } from "@/componentes/cuaderno";
import { Reproductor } from "@/componentes/reproductor";
import { celdas, leccion } from "@/servidor/laboratorio";
import { INDICE_LECCIONES, avanceLecciones, datosLeccion } from "@/servidor/lecciones";

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P) { return { title: datosLeccion((await params).id)?.titulo ?? "No existe" }; }

export default async function Pagina({ params }: P) {
  const { id } = await params, x = datosLeccion(id);
  if (!x) notFound();
  const a = avanceLecciones()[id], reto = leccion(`matriz-${id}`), l = INDICE_LECCIONES.filter((y) => y.s === (x.s ?? "cpp"));
  return <Reproductor key={id} x={x} paso={a?.paso ?? 0} terminada={!!a?.terminada} siguiente={l[l.findIndex((y) => y.id === id) + 1]} reto={reto && <Cuaderno leccion={reto.id} celdas={celdas(reto)} />} />;
}
