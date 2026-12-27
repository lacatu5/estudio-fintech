import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

const abre = () => {
  const ruta = process.env.PAP_DB || path.join(process.cwd(), "data", "progreso.db");
  mkdirSync(path.dirname(ruta), { recursive: true });
  const db = new DatabaseSync(ruta);
  db.exec(`
    pragma journal_mode = wal;
    pragma busy_timeout = 4000;
    create table if not exists tema (id text primary key, leida text, practicada text, hecha text) strict;
    create table if not exists repaso (id text primary key, datos text not null) strict;
    create table if not exists intento (
      n integer primary key, pregunta text not null, dia text not null,
      resultado text not null check (resultado in ('bien','mal','blanco')), seguro integer not null) strict;
    create index if not exists intento_dia on intento (dia);
    create table if not exists sesion (
      id text primary key, tipo text not null check (tipo in ('practica','simulacro')),
      titulo text not null, creada integer not null, fin integer, datos text not null) strict;
    create table if not exists nota (
      sesion text primary key references sesion (id), simulacro text not null, dia text not null,
      puntos real not null, total integer not null) strict;
    create table if not exists celda (leccion text not null, celda text not null, codigo text not null, hecha text, primary key (leccion, celda)) strict;
    create table if not exists leccion (id text primary key, paso integer not null, terminada text) strict;
    create table if not exists ajuste (clave text primary key, valor text not null) strict;
  `);
  return db;
};

// En desarrollo el módulo se recarga; la conexión se conserva
const g = globalThis as unknown as { __db?: DatabaseSync };
export const db = () => (g.__db ??= abre());

export function transaccion<A>(f: () => A): A {
  const d = db();
  d.exec("begin immediate");
  try {
    const r = f();
    d.exec("commit");
    return r;
  } catch (e) {
    d.exec("rollback");
    throw e;
  }
}
