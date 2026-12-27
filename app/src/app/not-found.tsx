import Link from "next/link";
import { Titulo } from "@/componentes/html";
import { Button } from "@/components/ui/button";
export default function NoEsta() {
  return <><Titulo sub="Puede que el enlace sea antiguo.">Esta página no existe</Titulo><Button asChild size="lg"><Link href="/">Ir a lo de hoy</Link></Button></>;
}
