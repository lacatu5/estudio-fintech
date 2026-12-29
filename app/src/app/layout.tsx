import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Asistente } from "@/componentes/asistente";
import { Buscador } from "@/componentes/buscador";
import { Marco } from "@/componentes/marco";
import { Menu } from "@/componentes/menu";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { diasHasta } from "@/nucleo/formato";
import { S, T } from "@/nucleo/plan.js";
import { SIDS, hoy, pendientes } from "@/servidor/datos";
import { PRESENTACIONES } from "@/servidor/diapositivas";
import { LECCIONES } from "@/servidor/laboratorio";
import { INDICE_LECCIONES } from "@/servidor/lecciones";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Hoy | Enero", template: "%s | Enero" },
  description: "Guías, ejercicios y repaso para los exámenes de enero.",
};
// Todo sale de la base de datos en cada visita
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const d = hoy();
  const sinMenu = [...PRESENTACIONES().map((p) => `/diapositivas/${p.id}`), ...INDICE_LECCIONES.map((l) => `/lecciones/${l.id}`)];
  return (
    <html lang="es" suppressHydrationWarning className={`${sans.variable} ${mono.variable} antialiased`}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <Marco sinMenu={sinMenu} app={<SidebarProvider>
              <a href="#contenido" className="sr-only z-50 rounded-md bg-background px-4 py-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Ir al contenido</a>
              <Menu repaso={pendientes().length} retos={Object.fromEntries(LECCIONES().map((x) => [x.id, x.s]))} asignaturas={SIDS.map((s) => ({ s, n: S[s].n, dias: diasHasta(d, S[s].e) }))} />
              <SidebarInset className="min-w-0">
                {/* En escritorio el panel es redondeado: la cabecera lo sigue, y su sombra tapa lo que pasa por las esquinas al bajar */}
                <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background px-4 md:top-2 md:rounded-t-xl md:shadow-[0_-12px_0_0_var(--sidebar)]">
                  <SidebarTrigger className="size-10" aria-label="Mostrar u ocultar el menú" />
                  <Buscador asignaturas={SIDS.map((s) => ({ s, n: S[s].n }))} temas={T.map((t) => ({ id: t.id, s: t.s, t: t.t, a: S[t.s].n }))} voz={INDICE_LECCIONES.map((x) => ({ id: x.id, s: x.s, t: x.titulo, a: S[x.s].n }))} lecciones={LECCIONES().map(({ id, s, t }) => ({ id, s, t }))} diapositivas={PRESENTACIONES().map(({ id, t }) => ({ id, t }))} />
                </header>
                <div id="contenido" className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10 has-[.guia]:max-w-6xl has-data-partido:max-w-[110rem] has-data-partido:lg:py-4">{children}</div>
              </SidebarInset>
            </SidebarProvider>}>{children}</Marco>
            <Asistente />
            <Toaster position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
