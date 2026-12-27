"use client";
import { usePathname } from "next/navigation";
/** Las diapositivas ocupan toda la ventana: sin menú ni cabecera */
export function Marco({ sinMenu, app, children }: { sinMenu: string[]; app: React.ReactNode; children: React.ReactNode }) {
  return sinMenu.includes(usePathname()) ? children : app;
}
