"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, ChatCircleDotsIcon, NotePencilIcon, StopIcon, XIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MOTORES = [["claude", "Claude Code"], ["codex", "Codex"]] as const;
type Motor = (typeof MOTORES)[number][0];
type Turno = { yo: boolean; t: string; mal?: boolean };

// Lo que se ve: el texto de la página y, si hay editores a la vista, su código
function pantalla() {
  const visible = (e: HTMLElement) => e.offsetParent !== null;
  const zona = document.querySelector<HTMLElement>("#contenido") ?? document.body;
  const codigo = [...document.querySelectorAll<HTMLElement>(".cm-content")].filter(visible).map((e) => e.innerText);
  const texto = [...zona.children].filter((e) => !e.matches("[data-asistente]")).map((e) => (e as HTMLElement).innerText).join("\n");
  return `Página: ${document.title}\n${codigo.length ? `\nMi código en el editor:\n${codigo.join("\n\n---\n\n").slice(0, 8000)}\n` : ""}\nTexto en pantalla:\n${texto.slice(0, 8000)}`;
}

export const CHAT = "chat";
const IDEAS = ["Explícamelo más fácil", "¿Por qué se hace así?", "Ponme un ejemplo"];

export function Asistente() {
  const [abierto, setAbierto] = useState(false), [motor, setMotor] = useState<Motor>("claude"), [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState(""), [corre, setCorre] = useState(false);
  const sesion = useRef<string | undefined>(undefined), corta = useRef<AbortController | null>(null), lista = useRef<HTMLDivElement>(null), caja = useRef<HTMLTextAreaElement>(null);

  // Abierto es una columna más de la ventana: la página se estrecha en vez de quedar debajo
  useEffect(() => {
    if (!abierto) return;
    document.documentElement.dataset.chat = "";
    dispatchEvent(new CustomEvent(CHAT, { detail: true }));
    caja.current?.focus();
    return () => { delete document.documentElement.dataset.chat; dispatchEvent(new CustomEvent(CHAT, { detail: false })); requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-abre-chat]")?.focus()); };
  }, [abierto]);
  useEffect(() => { lista.current?.scrollTo({ top: lista.current.scrollHeight }); }, [turnos]);

  const nueva = () => { corta.current?.abort(); sesion.current = undefined; setTurnos([]); };
  const cambia = (m: Motor) => { if (m === motor) return; nueva(); setMotor(m); localStorage.setItem("motor", m); };
  const envia = async (que = texto) => {
    const q = que.trim();
    if (!q || corre) return;
    const control = new AbortController();
    corta.current = control; setCorre(true); setTexto("");
    setTurnos((t) => [...t, { yo: true, t: q }, { yo: false, t: "" }]);
    const pon = (mas: string, mal?: boolean) => { if (corta.current === control) setTurnos((t) => t.length ? [...t.slice(0, -1), { yo: false, t: t[t.length - 1].t + mas, mal }] : t); };
    try {
      const r = await fetch("/api/asistente", { method: "POST", headers: { "content-type": "application/json" }, signal: control.signal,
        body: JSON.stringify({ motor, sesion: sesion.current, pregunta: `Lo que tengo delante:\n<pantalla>\n${pantalla()}\n</pantalla>\n\nMi pregunta: ${q}` }) });
      if (!r.ok || !r.body) throw new Error("La app no ha aceptado la pregunta. Ábrela en http://127.0.0.1 o http://localhost.");
      const lee = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let resto = "";
      for (;;) {
        const { value, done } = await lee.read();
        if (done) break;
        const lineas = (resto + value).split("\n");
        resto = lineas.pop()!;
        for (const l of lineas) {
          const a = JSON.parse(l);
          if (a.s && corta.current === control) sesion.current = a.s;
          if (a.t) pon(a.t);
          if (a.e) pon(a.e, true);
        }
      }
    } catch (e) { if (!control.signal.aborted) pon(e instanceof Error ? e.message : "No ha llegado la respuesta.", true); }
    if (corta.current === control) setCorre(false);
  };
  const para = () => { corta.current?.abort(); setCorre(false); };

  const abre = () => { if (localStorage.getItem("motor") === "codex") setMotor("codex"); setAbierto(true); };
  if (!abierto) return (
    <Button data-abre-chat size="icon" aria-label="Preguntar" title="Preguntar" onClick={abre} className="fixed right-6 bottom-6 z-40 size-12 rounded-full shadow-md in-[body:has(.visor)]:right-2.5 in-[body:has(.visor)]:bottom-2.5 in-[body:has(.visor)]:size-11">
      <ChatCircleDotsIcon aria-hidden weight="fill" className="size-6" />
    </Button>
  );
  return (
    <section data-asistente aria-label="Preguntar" onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) setAbierto(false); e.stopPropagation(); }}
      className="fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l bg-background sm:w-(--chat) motion-safe:animate-in motion-safe:duration-200 motion-safe:slide-in-from-right-8 motion-safe:fade-in">
      <div className="flex h-14 shrink-0 items-center gap-1 pr-2 pl-5">
        <h2 className="mr-auto font-medium">Preguntar</h2>
        {turnos.length > 0 && <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label="Conversación nueva" title="Conversación nueva" onClick={() => { nueva(); setCorre(false); }}><NotePencilIcon aria-hidden className="size-5" /></Button>}
        <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label="Cerrar" title="Cerrar" onClick={() => setAbierto(false)}><XIcon aria-hidden className="size-5" /></Button>
      </div>
      <div ref={lista} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-3 text-[0.9375rem] leading-relaxed">
        {!turnos.length && <div className="mt-auto flex flex-col items-start gap-2">
          <p className="mb-1 text-muted-foreground">Veo lo mismo que tú en la pantalla.</p>
          {IDEAS.map((t) => <Button key={t} variant="outline" className="h-10 rounded-full font-normal" onClick={() => void envia(t)}>{t}</Button>)}
        </div>}
        {turnos.map((x, i) => x.yo
          ? <p key={i} className="ml-10 self-end rounded-2xl bg-muted px-4 py-2.5 whitespace-pre-wrap">{x.t}</p>
          : <div key={i} className={cn("min-w-0", x.mal && "text-destructive")}>{x.t ? <Respuesta t={x.t} /> : <p className="text-muted-foreground">{corre ? "Pensando…" : "Sin respuesta."}</p>}</div>)}
      </div>
      <form className="shrink-0 p-3" onSubmit={(e) => { e.preventDefault(); void envia(); }}>
        <div className="rounded-2xl border bg-card p-2 focus-within:border-foreground/50">
          <Textarea ref={caja} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Tu pregunta" placeholder="Pregunta lo que no entiendas" className="max-h-40 min-h-12 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void envia(); } }} />
          <div className="flex items-center justify-between">
            <Select value={motor} onValueChange={(v) => cambia(v as Motor)}>
              <SelectTrigger aria-label="Quién contesta" className="h-10 border-0 bg-transparent px-2 text-muted-foreground shadow-none hover:text-foreground dark:bg-transparent"><SelectValue /></SelectTrigger>
              <SelectContent>{MOTORES.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}</SelectContent>
            </Select>
            {corre
              ? <Button type="button" size="icon" className="size-10 rounded-full" aria-label="Parar" title="Parar" onClick={para}><StopIcon aria-hidden weight="fill" /></Button>
              : <Button type="submit" size="icon" className="size-10 rounded-full" aria-label="Enviar" title="Enviar" disabled={!texto.trim()}><ArrowUpIcon aria-hidden weight="bold" /></Button>}
          </div>
        </div>
      </form>
    </section>
  );
}

// Bloques de código, `código` y **negrita**: con eso se lee bien una respuesta
const linea = (t: string): React.ReactNode => t.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).map((x, j) => x.startsWith("`") ? <code key={j} className="rounded-sm bg-muted px-1 font-mono text-[0.875em]">{x.slice(1, -1)}</code> : x.startsWith("**") ? <strong key={j}>{linea(x.slice(2, -2))}</strong> : x);
function Respuesta({ t }: { t: string }) {
  return t.split(/```[\w+-]*\n?/).map((trozo, i) => i % 2
    ? <pre key={i} className="my-2 overflow-x-auto rounded-lg border bg-muted/60 p-3 font-mono text-[13px] leading-relaxed">{trozo.replace(/\n$/, "")}</pre>
    : <p key={i} className="whitespace-pre-wrap">{linea(trozo.trim())}</p>);
}
