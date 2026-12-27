"use client";
import { Titulo } from "@/componentes/html";
import { Button } from "@/components/ui/button";
export default function Fallo() {
  return <><Titulo sub="Tu progreso está guardado. Recarga la página; si vuelve a pasar, reinicia la app.">Algo ha fallado</Titulo><Button size="lg" onClick={() => location.reload()}>Recargar</Button></>;
}
