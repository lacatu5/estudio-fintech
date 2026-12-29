import Link from "next/link";
import { BookOpenIcon, CheckCircleIcon, PencilSimpleLineIcon, SpeakerHighIcon } from "@phosphor-icons/react/ssr";
import { Lanza } from "@/componentes/piezas";
import { Button } from "@/components/ui/button";
import type { Tarea } from "@/nucleo/tipos";
import { practicarTema } from "@/servidor/acciones";
import { esUnica, type Marcas } from "@/servidor/datos";
import { vozDe, type Avance } from "@/servidor/lecciones";

/** Lo que se hace con un tema, en orden: escuchar, leer y practicar. Solo se resalta lo siguiente que toca */
export function Pasos({ t, m, avance, total }: { t: Tarea; m: Marcas; avance: Avance; total: number }) {
  const voz = vozDe(t.id, avance), unica = esUnica(t), varias = voz.l.length > 1;
  const oido = !voz.l.length || voz.hechas === voz.l.length, leido = !!(unica ? m.hecha : m.leida), hecho = !!(unica ? m.hecha : m.practicada);
  const toca = !oido && !leido ? "voz" : !leido ? "guia" : !hecho && total ? "practica" : "";
  const pinta = (que: string, ya: boolean) => ({ variant: que === toca ? "outline" : "ghost", className: `h-11 px-3 ${que === toca ? "" : ya ? "text-muted-foreground" : ""}` }) as const;
  const ve = <CheckCircleIcon aria-hidden weight="fill" className="text-bien" />, dicho = <span className="sr-only">, hecho</span>;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {voz.toca && <Button asChild {...pinta("voz", oido)}><Link href={`/lecciones/${voz.toca.id}`} aria-label={`Escuchar: ${voz.toca.titulo}${oido ? ", hecho" : ""}`}>{oido ? ve : <SpeakerHighIcon aria-hidden />}Escuchar{varias && !oido && <span className="font-normal text-muted-foreground tabular-nums">{voz.hechas + 1} de {voz.l.length}</span>}</Link></Button>}
      <Button asChild {...pinta("guia", leido)}><Link href={`/tema/${t.id}`} aria-label={`${unica ? "Abrir" : "Leer"}: ${t.t}${leido ? ", hecho" : ""}`}>{leido ? ve : <BookOpenIcon aria-hidden />}{unica ? "Abrir" : "Leer"}</Link></Button>
      {total > 0 && <Lanza {...pinta("practica", hecho)} accion={practicarTema.bind(null, t.id)}>{hecho && !unica ? ve : <PencilSimpleLineIcon aria-hidden />}Practicar<span className="sr-only">: {t.t}</span>{hecho && !unica && dicho}</Lanza>}
    </div>
  );
}
