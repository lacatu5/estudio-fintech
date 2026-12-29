"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ListChecksIcon, MagnifyingGlassIcon } from "@phosphor-icons/react/ssr";
import { Materia } from "@/componentes/iconos";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import type { Sid } from "@/nucleo/tipos";

const llano = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function Buscador({ temas, voz, lecciones, diapositivas, asignaturas }: { asignaturas: { s: Sid; n: string }[]; temas: { id: string; s: Sid; t: string; a: string }[]; voz: { id: string; s: Sid; t: string; a: string }[]; lecciones: { id: string; s: Sid; t: string }[]; diapositivas: { id: string; t: string }[] }) {
  const [abierto, setAbierto] = useState(false), router = useRouter();
  const ir = (a: string) => { setAbierto(false); router.push(a); };
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setAbierto((x) => !x); } };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);
  return (
    <>
      <Button variant="outline" onClick={() => setAbierto(true)} className="ml-auto h-10 justify-start font-normal text-muted-foreground sm:w-64">
        <MagnifyingGlassIcon aria-hidden /> Buscar <Kbd className="ml-auto hidden sm:inline-flex">⌘K</Kbd>
      </Button>
      <CommandDialog open={abierto} onOpenChange={setAbierto} title="Buscar" description="Escribe un tema o una pantalla y pulsa Intro.">
        <Command filter={(v, b) => (llano(b).split(/\s+/).every((p) => llano(v).includes(p)) ? 1 : 0)}>
          <CommandInput placeholder="Mongo, bonos, punteros…" />
          <CommandList>
            <CommandEmpty>No hay nada con ese nombre.</CommandEmpty>
            <CommandGroup heading="Ir a">
              <CommandItem value="Hoy plan días" className="min-h-10" onSelect={() => ir("/")}><ListChecksIcon aria-hidden />Hoy y plan</CommandItem>
              {asignaturas.map(({ s, n }) => (
                <CommandItem key={s} value={`${n} practicar fallos`} data-s={s} className="min-h-10" onSelect={() => ir(`/asignaturas/${s}?ver=practicar`)}><Materia s={s} />{n}: practicar y simulacros</CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Lecciones con voz">
              {voz.map((x) => (
                <CommandItem key={x.id} value={`${x.t} lección con voz ${x.a}`} data-s={x.s} className="min-h-10" onSelect={() => ir(`/lecciones/${x.id}`)}><Materia s={x.s} />{x.t}</CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Diapositivas">
              {diapositivas.map((x) => (
                <CommandItem key={x.id} value={`${x.t} diapositivas`} data-s="cpp" className="min-h-10" onSelect={() => ir(`/diapositivas/${x.id}`)}><Materia s="cpp" />{x.t}</CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Código">
              {lecciones.map((x) => (
                <CommandItem key={x.id} value={`${x.t} laboratorio`} data-s={x.s} className="min-h-10" onSelect={() => ir(`/laboratorio/${x.id}`)}><Materia s={x.s} />{x.t}</CommandItem>
              ))}
            </CommandGroup>
            {[...new Set(temas.map((t) => t.a))].map((a) => (
              <CommandGroup key={a} heading={a}>
                {temas.filter((t) => t.a === a).map((t) => (
                  <CommandItem key={t.id} value={`${t.t} ${a}`} data-s={t.s} className="min-h-10" onSelect={() => ir(`/tema/${t.id}`)}>
                    <Materia s={t.s} />{t.t}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
