import Link from "next/link";
import { notFound } from "next/navigation";
import { Html, Titulo } from "@/componentes/html";
import { Lanza } from "@/componentes/piezas";
import { Practica } from "@/componentes/practica";
import { Simulacro } from "@/componentes/simulacro";
import { Hoja } from "@/componentes/hoja";
import { Criterios, Material, Solucion } from "@/componentes/pregunta";
import { Button } from "@/components/ui/button";
import { decimal, cuantos } from "@/nucleo/formato";
import { SIMULACROS } from "@/nucleo/simulacros";
import { practicarTema } from "@/servidor/acciones";
import { TAREA } from "@/servidor/datos";
import { entregaVencido, leeSesion, notas, sinVer, vista, type Vista } from "@/servidor/sesiones";

export const metadata = { title: "Práctica" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  entregaVencido(id);
  const s = leeSesion(id);
  if (!s) notFound();
  const v = vista(s);
  const enPapel = !!SIMULACROS.find((x) => x.id === s.datos.simulacro)?.papel;
  if (!v.fin) return s.tipo !== "simulacro" ? <Practica s={v} /> : enPapel ? <Hoja key={String(v.corrigiendo)} s={v} /> : <Simulacro s={v} />;

  const base = v.l.filter((x) => !x.otra), bien = base.filter((x) => x.res === "bien").length, mal = base.filter((x) => x.res === "mal").length, falladas = base.filter((x) => x.res !== "bien" || (x.k === "papel" && !x.seg));
  const sim = SIMULACROS.find((x) => x.id === s.datos.simulacro), tema = s.datos.tema, faltan = tema ? sinVer(tema) : 0;
  const nota = sim?.papel ? notas().find((n) => n.sesion === s.id) : undefined;
  const titulo = nota ? `${decimal(nota.puntos)} de ${decimal(nota.total)} puntos` : sim ? `${decimal(bien - mal * sim.pen)} de ${base.length} puntos` : `${bien} de ${base.length} a la primera`;
  return (
    <div data-s={base[0]?.tema.s} className="mx-auto max-w-3xl">
      <Titulo sub={nota ? `${sim!.n}, con tu propia corrección. Debajo está lo que no salió entero.` : sim ? `${sim.n}: ${cuantos(bien, "acierto", "aciertos")}, ${cuantos(mal, "fallo", "fallos")} y ${base.length - bien - mal} en blanco.${sim.pen && mal ? ` Los fallos te han quitado ${decimal(mal * sim.pen)}; en blanco no habrían restado.` : ""}` : s.titulo}>{titulo}</Titulo>
      <div className="mb-10 flex flex-wrap gap-3">
        {faltan > 0 && tema && <Lanza size="lg" accion={practicarTema.bind(null, tema)}>{`Seguir con las ${faltan} que no has visto`}</Lanza>}
        <Button asChild size="lg" variant={faltan ? "outline" : "default"}><Link href={sim ? `/asignaturas/${sim.s}?ver=practicar` : "/"}>{sim ? "Volver a simulacros" : "Volver a hoy"}</Link></Button>
        {tema && <Button asChild size="lg" variant="outline"><Link href={`/tema/${tema}`}>Releer {TAREA[tema].t.length > 24 ? "la guía" : TAREA[tema].t}</Link></Button>}
      </div>
      {falladas.length ? (
        <section>
          <h2 className="text-lg font-semibold tracking-tight">Lo que vuelve en el repaso</h2>
          <ul className="mt-2 divide-y border-y">{falladas.map((x, i) => <li key={i} className="py-6"><Fallada x={x} /></li>)}</ul>
        </section>
      ) : <p className="text-muted-foreground">Sin fallos. Lo que acertaste con dudas vuelve mañana; lo demás, más tarde.</p>}
    </div>
  );
}
function Fallada({ x }: { x: Vista }) {
  const lista = (v: string[]) => x.opciones?.filter((o) => v.includes(o.v)).map((o) => o.t).join("<br>") || null;
  const tuya = x.res === "blanco" ? "En blanco" : lista(String(x.val).split(",")) ?? (x.k === "num" ? String(x.val) : null), buena = lista(x.buena?.split(",") ?? []);
  return (
    <div className="space-y-3">
      <Html h={x.q} className="font-medium" />
      <Material v={x} />
      {x.cod && x.k !== "papel" && <pre className="codigo" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: x.cod }} /></pre>}
      {(tuya || buena) && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
          {tuya && <><dt className="text-destructive">Tu respuesta</dt><dd><Html como="span" h={x.opciones ? tuya : tuya.replace(/[<>&]/g, "")} /></dd></>}
          {buena && <><dt className="text-bien">Correcta</dt><dd><Html como="span" h={buena} /></dd></>}
        </dl>
      )}
      <Solucion v={x} />
      {x.criterios && <Criterios v={x} marcados={x.marcados ?? []} fijo />}
      <Link href={`/tema/${x.tema.id}`} className="inline-block text-sm underline underline-offset-4">{x.tema.t}</Link>
    </div>
  );
}
