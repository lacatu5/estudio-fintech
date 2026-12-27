export type Sid = "mer" | "big" | "tec" | "cpp" | "sis";
export type Tarea = { id: string; s: Sid; b: number; t: string; q: string; k: string; fin?: 1; by?: string; on?: string };
export type Asignatura = { n: string; e: string; h: string; ev: string };
export type Problema = { q: string; u: string; v: number; tol: number; d: number; pasos: string[]; tr: [number, string][]; p: unknown; t: string; s: string };
/** g: grupo al que pertenece, para los simulacros que piden uno concreto */
type Base = { id: string; s: string; g?: string; ctx?: string };
export type Pregunta = Base &
  (
    | { k: "test"; q: string; o: string[]; a: number; x: string; fijo?: 1 }
    | { k: "multi"; q: string; o: string[]; a: number[]; x: string; fijo?: 1 }
    | { k: "vf"; q: string; a: boolean; x: string }
    | { k: "abre"; q: string; x: string }
    | { k: "salida"; q: string; cod: string; r: string; x: string }
    | { k: "orden"; q: string; l: string[]; v?: number[][]; x?: string }
    | { k: "mongo"; q: string; ini: string; sol: string; x: string }
    | { k: "num"; q: string; p: string; x?: string }
    /** Ejercicio para hacer en papel: se corrige marcando criterios */
    | { k: "papel"; q: string; g: string; f: "Escribe" | "Explica" | "Corrige" | "Completa"; d: string; e?: string; ctx?: string; cod?: string; pi?: string; sol?: string; txt?: string; cri: string[]; x: string }
  );
export type Clase = Pregunta["k"];
export type Resultado = "bien" | "mal" | "blanco";
/** c: aciertos seguros en días distintos; d: próximo repaso; u: último día sumado; m: último día fallado; x: falló sin dudas; f: fallos */
export type Repaso = { c: number; d: string; u?: string; m?: string; x?: 1; f: number };
export type Valor = string | number[] | null;
export type Lenguaje = "cpp" | "mongo" | "hive" | "pig";
/** Celda de una lección del laboratorio, ya sin la solución */
export type Celda =
  | { k: "texto"; h: string }
  | { k: "codigo"; id: string; l: Lenguaje; cod: string; q?: string; x?: string; falla?: boolean; guardado?: string; hecha: boolean }
  | { k: "reto"; id: string; l: Lenguaje; h: string; cod: string; pista?: string; antes?: string; salida?: string; /** La clase viene del tema anterior */ base?: { de: string; propio: boolean }; cero?: string; /** Ejercicio del que se puede partir */ sigue?: string; guardado?: string; hecha: boolean };

/* ---------- Diapositivas ---------- */
/** Una caja guarda un valor; si `a` está, es un puntero a ese bloque (y a esa posición) */
export type Caja = { n: string; v: string; a?: string; pos?: number };
export type Pieza = { n: string; zona: "pila" | "monton"; marco?: string; estado?: "liberado" | "perdido"; nota?: string; objeto: boolean; cajas: Caja[] };
export type Tramo = { t: string; n: number; k: "trabaja" | "espera" | "solo" | "hueco" };
export type Dibujo =
  | { k: "memoria"; l: Pieza[] }
  | { k: "hilos"; l: { n: string; t: Tramo[] }[] }
  | { k: "clases"; l: { n: string; de?: string; m: string[] }[] }
  | { k: "barras"; l: { n: string; v: string; p: number }[] };
export type Paso = { l: number[]; h: string; d?: Dibujo };
export type Diapo = { t: string; h: string; ref: string[]; cod?: string[]; aviso?: string; sale?: string; tabla?: string[][]; pasos: Paso[]; q?: string; r?: string };
