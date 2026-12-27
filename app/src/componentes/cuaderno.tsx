"use client";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowCounterClockwiseIcon, ArrowElbowDownRightIcon, CheckCircleIcon, CircleNotchIcon, LightbulbIcon, PlayIcon, TableIcon, XCircleIcon } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";
import { Editor } from "@/componentes/editor";
import { Html } from "@/componentes/html";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Celda, Lenguaje } from "@/nucleo/tipos";
import { ejecutarCelda, guardarCelda, verSolucion } from "@/servidor/acciones";

type Datos = { mongo: { n: string; t: string }[]; tablas: { n: string; col: string[]; filas: (string | number | null)[][] }[]; notas?: string };
type Hecho = Awaited<ReturnType<typeof ejecutarCelda>>;
type Ejecutable = Exclude<Celda, { k: "texto" }>;
const NOMBRE: Record<Lenguaje, string> = { cpp: "C++", mongo: "MongoDB", hive: "Hive", pig: "Pig" };
const conCodigo = (t: string) => t.split(/(`[^`]+`)/).map((x, i) => (x.startsWith("`") ? <code key={i} className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.875em]">{x.slice(1, -1)}</code> : x));

type Props = { leccion: string; celdas: Celda[]; datos?: Datos; /** Título y pie de la página: si solo hay un ejercicio van junto al enunciado */ cabecera?: ReactNode; pie?: ReactNode };

export function Cuaderno({ leccion, celdas, datos, cabecera, pie }: Props) {
  const [ve, setVe] = useState<Lenguaje | null>(null);
  const hojas = useRef(new Map(celdas.flatMap((c) => (c.k === "texto" ? [] : [[c.id, { cod: c.guardado ?? c.cod, bien: c.hecha }]]))));
  let reto = 0;
  const unico = celdas.filter((c) => c.k !== "texto").length === 1 ? celdas.findIndex((c) => c.k === "reto") : -1;
  const texto = (c: Celda, i: number) => c.k === "texto" && <Html key={i} h={c.h} className="prosa max-w-[70ch]" />;
  return (
    <div className="space-y-10">
      {unico < 0 && cabecera}
      {celdas.map((c, i) => c.k === "texto"
        ? unico < 0 && texto(c, i)
        : <Pieza key={c.id} leccion={leccion} c={c} n={c.k === "reto" ? ++reto : 0} hojas={hojas} verDatos={datos && (() => setVe(c.l))}
            antes={i === unico && <>{cabecera}<div className="mb-6 space-y-6">{celdas.slice(0, i).map(texto)}</div></>}
            despues={i === unico && <><div className="mt-10 space-y-6">{celdas.slice(i + 1).map(texto)}</div>{pie}</>} />)}
      {unico < 0 && pie}
      {datos && (
        <Sheet open={!!ve} onOpenChange={(x) => { if (!x) setVe(null); }}>
          <SheetContent className="w-full overflow-y-auto data-[side=right]:sm:max-w-3xl">
            <SheetHeader><SheetTitle>Los datos</SheetTitle><SheetDescription>Vuelven a estar así cada vez que ejecutas.</SheetDescription></SheetHeader>
            <div className="space-y-8 px-4 pb-8">
              {ve === "mongo" ? datos.mongo.map((x) => (
                <section key={x.n}><h3 className="mb-2 font-mono text-sm font-medium">{x.n}</h3><pre className="codigo">{x.t}</pre></section>
              )) : datos.tablas.map((x) => (
                <section key={x.n}>
                  <h3 className="mb-2 font-mono text-sm font-medium">{ve === "pig" ? `/datos/${x.n}.csv` : x.n}</h3>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm tabular-nums">
                      <thead className="bg-muted/60 text-left"><tr>{x.col.map((y) => <th key={y} scope="col" className="px-3 py-2 font-medium">{y}</th>)}</tr></thead>
                      <tbody className="divide-y">{x.filas.map((f, j) => <tr key={j}>{f.map((v, k) => <td key={k} className={cn("px-3 py-1.5", v === null && "text-muted-foreground")}>{v ?? "NULL"}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                </section>
              ))}
              {ve === "pig" && datos.notas && <section><h3 className="mb-2 font-mono text-sm font-medium">/datos/notas.txt</h3><pre className="codigo">{datos.notas}</pre></section>}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}

function Pieza({ leccion, c, n, hojas, verDatos, antes, despues }: { leccion: string; c: Ejecutable; n: number; hojas: RefObject<Map<string, { cod: string; bien: boolean }>>; verDatos?: () => void; antes?: ReactNode; despues?: ReactNode }) {
  const [cod, setCod] = useState(c.guardado ?? c.cod), [crees, setCrees] = useState(""), [r, setR] = useState<Hecho | null>(null), [dijiste, setDijiste] = useState("");
  const [corre, setCorre] = useState(false), [pista, setPista] = useState(false), [sol, setSol] = useState<{ sol: string; x: string } | null>(null), [bien, setBien] = useState(c.hecha);
  const guardado = useRef(c.guardado ?? c.cod), reto = c.k === "reto", nombre = reto ? `Ejercicio ${n}, ${NOMBRE[c.l]}` : `Código en ${NOMBRE[c.l]}`;

  useEffect(() => { hojas.current.set(c.id, { cod, bien }); }, [hojas, c.id, cod, bien]);
  const parte = async (de: string) => {
    const h = hojas.current.get(de);
    try {
      const v = h?.bien ? h.cod : (await verSolucion(leccion, de)).sol;
      setCod(v); guarda(v);
      toast(h?.bien ? "Aquí tienes tu código del ejercicio anterior." : "El anterior no lo tienes hecho, así que partes de su solución.");
    } catch { toast.error("No se ha podido traer el código."); }
  };
  const ejecuta = async () => {
    if (corre) return;
    setCorre(true); setDijiste(crees.trim());
    try {
      const x = await ejecutarCelda(leccion, c.id, cod);
      guardado.current = cod; setR(x);
      if (x.bien) { setBien(true); setSol(null); }
    } catch (e) { toast.error(e instanceof Error && e.message ? `No se ha podido ejecutar. ${e.message}` : "No se ha podido ejecutar. Prueba otra vez."); }
    setCorre(false);
  };
  const guarda = (v = cod) => { if (v === guardado.current) return; guardado.current = v; guardarCelda(leccion, c.id, v).catch(() => toast.error("No se ha guardado tu código.")); };
  const acierto = r && dijiste && (llano(dijiste) === llano(r.salida) || (/^[\d\s.,;-]+$/.test(dijiste) && cifras(dijiste) === cifras(r.salida)));

  const caja = (
    <div className={cn("overflow-hidden rounded-lg border bg-card focus-within:border-tinta", reto && "lg:flex lg:min-h-0 lg:flex-col")}>
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 py-2 pr-2 pl-4">
          <span className="mr-auto text-sm font-medium text-muted-foreground">{NOMBRE[c.l]}</span>
          {verDatos && <Button variant="ghost" onClick={verDatos}><TableIcon aria-hidden />Los datos</Button>}
          {reto && c.sigue && cod === c.cod && <Button variant="ghost" onClick={() => parte(c.sigue!)}><ArrowElbowDownRightIcon aria-hidden />Partir del ejercicio anterior</Button>}
          {cod !== c.cod && <Button variant="ghost" onClick={() => { setCod(c.cod); guarda(c.cod); }}><ArrowCounterClockwiseIcon aria-hidden />{reto && c.base ? "Traer la matrix anterior" : c.cod ? "Como al principio" : "Empezar de cero"}</Button>}
          {reto && c.base && cod !== c.cero && <Button variant="ghost" onClick={() => { setCod(c.cero!); guarda(c.cero!); }}>Empezar de cero</Button>}
          <Button onClick={ejecuta} disabled={corre} aria-busy={corre}>
            {corre ? <CircleNotchIcon aria-hidden className="animate-spin" /> : <PlayIcon aria-hidden weight="fill" />}{corre ? "Ejecutando" : reto ? "Comprobar" : "Ejecutar"}
            <Kbd className="ml-1 bg-transparent text-current opacity-80 max-sm:hidden">⌘↵</Kbd>
          </Button>
        </div>
        <div className={cn(reto && "lg:min-h-0 lg:flex-1 lg:overflow-y-auto")}>
          <Editor valor={cod} lengua={c.l} nombre={nombre} alCambiar={setCod} alEjecutar={ejecuta} alSalir={() => guarda()} />
        </div>
        <div aria-live="polite" className={cn(reto && "shrink-0 lg:max-h-[45%] lg:overflow-y-auto")}>{r && <Salida r={r} falla={!reto && !!c.falla} />}</div>
      </div>
  );
  // El ejercicio va partido: a la izquierda lo que se lee y a la derecha donde se escribe, cada lado con su scroll
  if (reto) return (
    <article aria-label={nombre} data-partido className="grid gap-6 lg:h-(--alto,calc(100dvh-6.5rem)) lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)]">
      <div className="min-w-0 lg:overflow-y-auto lg:pr-3">
        {antes}
      {reto && (
        <div className="mb-4 max-w-[70ch]">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">Ejercicio {n}{bien && <span className="flex items-center gap-1 text-sm font-medium tracking-normal text-bien"><CheckCircleIcon aria-hidden weight="fill" className="size-4" />Hecho</span>}</h2>
          <Html h={c.h} className="prosa mt-2" />
          {c.salida && <div className="mt-3"><p className="font-medium">Tiene que salir</p><pre className="codigo mt-1">{c.salida}</pre></div>}
          {c.antes && <details className="mt-3"><summary className="flex min-h-11 cursor-pointer items-center font-medium text-tinta">Ver el código que ya tienes hecho</summary><pre className="codigo mt-1">{c.antes}</pre></details>}
        </div>
      )}
      {reto && c.base && cod !== c.cero && (
        <p className="mb-3 max-w-[70ch] rounded-lg bg-tinta-suave px-4 py-3">
          {c.base.propio ? `Sigues con tu matrix de «${c.base.de}».` : `Partes de la solución de «${c.base.de}», porque ese reto aún no lo has pasado.`} Cambia o añade solo lo que pide este.
        </p>
      )}
      {reto && r?.solucion && <Html h={r.solucion.x} className="prosa mt-4 max-w-[70ch] rounded-lg bg-tinta-suave px-5 py-4" />}
      {reto && (
        <div className="mt-3 flex flex-wrap gap-2">
          {c.pista && !pista && !r?.bien && <Button variant="outline" className="h-10" onClick={() => setPista(true)}><LightbulbIcon aria-hidden />Dame una pista</Button>}
          {!sol && <Button variant="outline" className="h-10" onClick={() => verSolucion(leccion, c.id).then(setSol, () => toast.error("No se ha podido cargar la solución."))}>{r?.bien ? "Ver otra solución" : "Ver la solución"}</Button>}
        </div>
      )}
      {pista && reto && c.pista && <Html h={c.pista} className="prosa mt-3 max-w-[70ch] rounded-lg border px-5 py-4" />}
      {sol && (
        <div className="mt-4 max-w-[80ch]">
          <h3 className="mb-2 font-semibold">Una solución</h3>
          <pre className="codigo">{sol.sol}</pre>
          {!r?.bien && <><Html h={sol.x} className="prosa mt-3" /><p className="mt-3 text-sm text-muted-foreground">No la copies: ciérrala y escríbela tú arriba de memoria.</p></>}
          <Button variant="outline" className="mt-3 h-10" onClick={() => setSol(null)}>Ocultar la solución</Button>
        </div>
      )}
        {despues}
      </div>
      {caja}
    </article>
  );
  return (
    <article aria-label={nombre}>
      {!reto && c.q && (
        <div className="mb-4 max-w-[70ch]">
          <label htmlFor={`q-${c.id}`} className="font-medium"><Html como="span" h={sinP(c.q)} /></label>
          <Textarea id={`q-${c.id}`} value={crees} onChange={(e) => setCrees(e.target.value)} placeholder="Antes de ejecutar, escribe lo que crees" className="mt-2 min-h-11 bg-background py-2.5" />
        </div>
      )}
      {caja}
      {r && !reto && (
        <div className="mt-4 max-w-[70ch] space-y-3">
          {dijiste && r.ok && <p className="flex items-start gap-2">{acierto ? <><CheckCircleIcon aria-hidden weight="fill" className="mt-1 size-4 shrink-0 text-bien" />Lo has clavado.</> : <span>Tú decías <b className="whitespace-pre-wrap">{dijiste}</b>. Compáralo con lo que ha salido.</span>}</p>}
          {c.x && <Html h={c.x} className="prosa rounded-lg bg-tinta-suave px-5 py-4" />}
        </div>
      )}
    </article>
  );
}

const llano = (t: string) => t.replace(/[\s,;]+/g, " ").trim().toLowerCase();
// Quien responde «26» a «Tengo 26» también acierta
const cifras = (t: string) => (t.match(/-?\d+(\.\d+)?/g) ?? []).join(" ");
const sinP = (h: string) => h.replace(/^<p>|<\/p>$/g, "");

function Salida({ r, falla }: { r: Hecho; falla: boolean }) {
  const mal = !r.ok && !falla;
  return (
    <div className="border-t px-4 py-3">
      {r.bien !== undefined && (
        <p className={cn("mb-2 flex items-center gap-2 font-medium", r.bien ? "text-bien" : "text-destructive")}>
          {r.bien ? <CheckCircleIcon aria-hidden weight="fill" className="size-5" /> : <XCircleIcon aria-hidden weight="fill" className="size-5" />}
          {r.bien ? "Correcto" : r.ok ? "Todavía no" : "Hay un error"}
        </p>
      )}
      {r.pruebas && r.pruebas.length > 0 && (
        <ul className="mb-2 space-y-1 text-sm">
          {r.pruebas.map((p, i) => <li key={i} className="flex items-start gap-2">{p.ok ? <CheckCircleIcon weight="fill" aria-label="Bien" className="mt-0.5 size-4 shrink-0 text-bien" /> : <XCircleIcon weight="fill" aria-label="Mal" className="mt-0.5 size-4 shrink-0 text-destructive" />}{p.t}</li>)}
        </ul>
      )}
      {r.salida && <Bloque t={r.esperada === undefined ? "Sale" : "Te sale"} c={r.salida} />}
      {r.esperada !== undefined && <Bloque t="Tenía que salir" c={r.esperada} />}
      {r.ayuda && <p className="my-2 max-w-[70ch]">{conCodigo(r.ayuda)}</p>}
      {r.error && <Bloque t={falla ? "Falla, como estaba previsto" : "Lo que dice el ordenador"} c={r.error} mal={mal} />}
      {!r.salida && !r.error && !r.pruebas?.length && !r.ayuda && <p className="text-sm text-muted-foreground">Ha terminado bien y no ha escrito nada en pantalla.</p>}
    </div>
  );
}
function Bloque({ t, c, mal }: { t: string; c: string; mal?: boolean }) {
  return <div className="my-2"><p className="text-sm text-muted-foreground">{t}</p><pre tabIndex={0} className={cn("mt-1 max-h-80 overflow-auto font-mono text-[13px] leading-relaxed", mal && "text-destructive")}>{c}</pre></div>;
}
