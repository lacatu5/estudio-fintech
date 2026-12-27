import { cn } from "@/lib/utils";
/** HTML propio, generado desde las guías; nunca texto escrito en la app */
export function Html({ h, como: C = "div", className, ...p }: { h: string; como?: "div" | "span" | "p" } & React.HTMLAttributes<HTMLElement>) {
  return <C {...p} className={cn("html", className)} dangerouslySetInnerHTML={{ __html: h }} />;
}
export function Titulo({ children, sub, accion }: { children: React.ReactNode; sub?: React.ReactNode; accion?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{children}</h1>
        {sub && <p className="mt-2 max-w-[65ch] text-muted-foreground">{sub}</p>}
      </div>
      {accion}
    </div>
  );
}
