import { D } from "./plan.js";
export const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const fecha = (k: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
  D(k).toLocaleDateString("es-ES", o);
/** Bloques de 50 minutos a texto */
export const duracion = (b: number) => {
  const m = b * 50, h = Math.floor(m / 60), x = m % 60;
  return [h ? `${h} h` : "", x ? `${x} min` : ""].filter(Boolean).join(" ");
};
export const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
export const decimal = (x: number) => x.toLocaleString("es-ES", { maximumFractionDigits: 2 }).replace("-", "−");
export const diasHasta = (hoy: string, k: string) => Math.round((D(k).getTime() - D(hoy).getTime()) / 864e5);
/** Segundos como 1:37 */
export const minutos = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
