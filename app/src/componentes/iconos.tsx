import type { Icon, IconProps } from "@phosphor-icons/react";
import { BankIcon, ChartLineUpIcon, CodeIcon, DatabaseIcon, TreeStructureIcon } from "@phosphor-icons/react/ssr";
import type { Sid } from "@/nucleo/tipos";
import { cn } from "@/lib/utils";

const MATERIA: Record<Sid, Icon> = { mer: ChartLineUpIcon, big: DatabaseIcon, tec: BankIcon, cpp: CodeIcon, sis: TreeStructureIcon };
/** El icono de cada asignatura, en su color (necesita data-s en algún padre) */
export function Materia({ s, className, ...p }: { s: Sid } & IconProps) {
  const I = MATERIA[s];
  return <I aria-hidden weight="duotone" {...p} className={cn("size-5 shrink-0 text-tinta", className)} />;
}
