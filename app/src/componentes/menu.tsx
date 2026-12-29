"use client";
import { useEffect, useEffectEvent, useRef } from "react";
import { CHAT } from "@/componentes/asistente";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ListChecksIcon, MoonIcon, SunIcon } from "@phosphor-icons/react/ssr";
import { Materia } from "@/componentes/iconos";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import type { Sid } from "@/nucleo/tipos";

// Dentro de un tema, una lección o un reto sigue marcada su asignatura
const DE: Record<string, Sid> = { m: "mer", b: "big", t: "tec", c: "cpp", s: "sis" };
const materiaDe = (ruta: string, retos: Record<string, Sid>): string | undefined => {
  const [, que, id = ""] = ruta.split("/");
  return que === "asignaturas" ? id : que === "tema" ? DE[id[0]] : que === "lecciones" ? DE[id[0]] && id[3] === "-" ? (id.slice(0, 3) as Sid) : "cpp" : que === "diapositivas" ? "cpp" : que === "laboratorio" ? retos[id] : undefined;
};
export function Menu({ repaso, retos, asignaturas }: { repaso: number; /** De qué asignatura es cada reto de código */ retos: Record<string, Sid>; asignaturas: { s: Sid; n: string; dias: number }[] }) {
  const ruta = usePathname(), { open, setOpen, setOpenMobile } = useSidebar(), recogido = useRef(false), { resolvedTheme, setTheme } = useTheme();
  // Con el chat abierto o escribiendo código no cabe todo: el menú se recoge y vuelve solo después
  const chat = useRef(false), codigo = ruta.startsWith("/laboratorio/");
  const ajusta = useEffectEvent(() => {
    const sobra = chat.current || codigo;
    if (sobra && open && innerWidth < 1600) { recogido.current = true; setOpen(false); }
    else if (!sobra && recogido.current) { recogido.current = false; setOpen(true); }
  });
  useEffect(() => { const f = (e: Event) => { chat.current = (e as CustomEvent<boolean>).detail; ajusta(); }; addEventListener(CHAT, f); return () => removeEventListener(CHAT, f); }, []);
  useEffect(() => ajusta(), [codigo]);
  const materia = materiaDe(ruta, retos);
  const cierra = () => setOpenMobile(false);
  return (
    <Sidebar variant="inset">
      <SidebarHeader className="px-4 pt-4">
        <Link href="/" onClick={cierra} className="rounded-md">
          <span className="block text-lg font-semibold tracking-tight">Enero</span>
          <span className="block text-sm text-muted-foreground">Cinco exámenes, del 11 al 20</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Principal">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={ruta === "/"} className="h-10">
                    <Link href="/" onClick={cierra} aria-current={ruta === "/" ? "page" : undefined}><ListChecksIcon aria-hidden weight={ruta === "/" ? "fill" : "regular"} /><span>Hoy</span></Link>
                  </SidebarMenuButton>
                  {repaso > 0 && <SidebarMenuBadge className="top-2.5" aria-label={`${repaso} por repasar`}>{repaso}</SidebarMenuBadge>}
                </SidebarMenuItem>
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground">Asignaturas</SidebarGroupLabel>
          <SidebarGroupContent>
            <nav aria-label="Asignaturas">
              <SidebarMenu>
                {asignaturas.map(({ s, n, dias }) => {
                  const a = `/asignaturas/${s}`, activa = s === materia;
                  return (
                    <SidebarMenuItem key={s} data-s={s}>
                      <SidebarMenuButton asChild isActive={activa} className="h-10">
                        <Link href={a} onClick={cierra} aria-current={ruta === a ? "page" : undefined}>
                          <Materia s={s} weight={activa ? "fill" : "duotone"} className="size-4!" />
                          <span>{n}</span>
                          <span className="ml-auto text-xs text-muted-foreground tabular-nums">{dias > 1 ? `${dias} días` : dias === 1 ? "mañana" : dias === 0 ? "hoy" : "hecho"}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="h-10" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
              <SunIcon aria-hidden className="hidden dark:block" /><MoonIcon aria-hidden className="dark:hidden" />
              <span className="dark:hidden">Modo oscuro</span><span className="hidden dark:inline">Modo claro</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
