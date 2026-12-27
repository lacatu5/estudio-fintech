"use client";
import { useOptimistic, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { duracion } from "@/nucleo/formato";
import { ajustarBloques, marcar } from "@/servidor/acciones";

/** Botón de un formulario que llama al servidor */
export function Lanza({ accion, children, ...p }: { accion: () => Promise<void> } & React.ComponentProps<typeof Button>) {
  return <form action={accion} className="contents"><Envia {...p}>{children}</Envia></form>;
}
function Envia(p: React.ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return <Button type="submit" {...p} disabled={pending || p.disabled} aria-busy={pending} />;
}

export function Casilla({ id, que, si, texto, nombre, className }: { id: string; que: "leida" | "practicada" | "hecha"; si: boolean; texto: string; nombre: string; className?: string }) {
  const [, empieza] = useTransition(), [ve, setVe] = useOptimistic(si);
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-2 text-sm", ve ? "text-foreground" : "text-muted-foreground", className)}>
      <Checkbox className="size-5 border-foreground/50 dark:border-foreground/50" checked={ve} aria-label={`${texto}: ${nombre}`}
        onCheckedChange={(v) => empieza(async () => {
          setVe(v === true);
          try { await marcar(id, que, v === true); } catch { toast.error("No se ha guardado. Vuelve a marcarlo."); }
        })} />
      {texto}
    </label>
  );
}

export function Horas({ n }: { n: number }) {
  const [espera, empieza] = useTransition();
  return (
    <Select value={String(n)} disabled={espera} onValueChange={(v) => empieza(async () => { try { await ajustarBloques(Number(v)); } catch { toast.error("No se ha guardado el cambio."); } })}>
      <SelectTrigger aria-label="Estudio al día" className="h-10! w-36"><SelectValue /></SelectTrigger>
      <SelectContent>{[3, 4, 5, 6, 7, 8, 9].map((x) => <SelectItem key={x} value={String(x)} className="min-h-9">{duracion(x)}</SelectItem>)}</SelectContent>
    </Select>
  );
}
