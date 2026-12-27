/** Lo que cambia en el dibujo: tarjetas (a, b), grupos de casillas (A, B), código y marcas */
export type Estado = Record<string, unknown> & { code?: number | null; hi?: number[] };
export type Paso = { k: [number, Estado][]; q: null | "huecos" | { p: string; o: string[]; ok: number; w: string }; w: [string, number, number][]; d: number };
export type Leccion = {
  id: string; titulo: string; entrada: string; tema: string; orden: number; S: Paso[]; CODES: string[][];
  L: {
    lugar?: string; zonas?: string[]; avisos?: Record<string, string>; izq?: number; huecos: string[]; pista: string; def: Estado; portada: Estado;
    objs: Record<string, [number, "a" | "b" | "x", string?]>;
    blks: Record<string, [number, string, "a" | "b" | "x", number, number?, boolean?]>;
  };
};
