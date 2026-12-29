"use client";
import { useOptimistic, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircleIcon, CheckIcon } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

/** Lo único que la app no puede saber sola: si ya has leído la guía o hecho la tarea */
export function Marca({ id, que, si, texto, dicho }: { id: string; que: "leida" | "hecha"; si: boolean; texto: string; dicho: string }) {
  const [, empieza] = useTransition(), [ve, setVe] = useOptimistic(si);
  const pon = (v: boolean) => empieza(async () => {
    setVe(v);
    try { await marcar(id, que, v); } catch { toast.error("No se ha guardado. Vuelve a intentarlo."); }
  });
  return ve
    ? <p className="flex min-h-11 items-center gap-2 font-medium"><CheckCircleIcon aria-hidden weight="fill" className="size-5 text-bien" />{dicho}<Button variant="ghost" className="h-10 font-normal text-muted-foreground" onClick={() => pon(false)}>Deshacer</Button></p>
    : <Button size="lg" variant="outline" className="bg-background" onClick={() => pon(true)}><CheckIcon aria-hidden />{texto}</Button>;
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
