import type { Sid } from "./tipos";
/** Lo que cambia en el dibujo: tarjetas (a, b), grupos de casillas (A, B), código y marcas */
/** Piezas de los dibujos de las asignaturas sin memoria. Medidas en % del panel; x e y son el centro, salvo que se diga */
export type Color = "a" | "b" | "x" | "aw" | "bw" | "n" | "r" | "v";
type Punto = [number, number];
export type Figura = { c?: Color; v?: string } & (
  | { t: "caja"; x: number; y: number; w: number; h: number; n?: string; izq?: 1 }
  | { t: "barra"; x: number; /** Suelo */ y: number; w: number; h: number; n?: string; /** Pila de monedas */ m?: 1 }
  | { t: "texto"; x: number; y: number; f?: number }
  | { t: "linea"; x: number; x2: number; y: number; marcas: [number, string][] }
  | { t: "flecha"; de: string | Punto; a: string | Punto; k?: number; disc?: 1 }
  | { t: "curva"; pts: Punto[]; suelo?: number; /** Suave */ s?: 1 }
  | { t: "tabla"; x: number; /** Arriba */ y: number; w: number; cab?: string[]; filas: string[][]; /** Filas a la vista */ n?: number; hi?: number[]; f?: number }
  /** Dibujo de Phosphor, repetido r veces, con su nombre debajo */
  | { t: "dib"; x: number; y: number; w: number; h: number; i: string; n?: string; r?: number }
  /** Hoja de papel: contrato, factura, mensaje, documento JSON */
  | { t: "doc"; x: number; y: number; w: number; h: number; n?: string; l: string[]; hi?: number[]; /** Líneas a la vista */ ve?: number; m?: 1; f?: number }
  /** Balancín: k son los grados de inclinación */
  | { t: "balancin"; x: number; y: number; w: number; k?: number }
  /** Libro de órdenes: compran, precio, venden */
  | { t: "libro"; x: number; /** Arriba */ y: number; w: number; filas: [number[], string, number[]][]; hi?: number[] }
  | { t: "marco"; x: number; y: number; w: number; h: number });
export type Estado = Record<string, unknown> & { code?: number | null; hi?: number[]; g?: Record<string, Partial<Figura> & { on: 0 | 1 }> };
export type Paso = { k: [number, Estado][]; q: null | "huecos" | { p: string; o: string[]; ok: number; w: string }; w: [string, number, number][]; d: number };
export type Leccion = {
  id: string; titulo: string; entrada: string; tema: string; orden: number; /** Sin ella, C++ */ s?: Sid; S: Paso[]; CODES: string[][];
  L: {
    lugar?: string; zonas?: string[]; avisos?: Record<string, string>; izq?: number; huecos: string[]; pista: string; def: Estado; portada: Estado;
    /** Dibujo por piezas, y si lo de la izquierda es texto y no código */ g?: Record<string, Figura>; prosa?: boolean;
    objs: Record<string, [number, "a" | "b" | "x", string?]>;
    blks: Record<string, [number, string, "a" | "b" | "x", number, number?, boolean?]>;
  };
};
