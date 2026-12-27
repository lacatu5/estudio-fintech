// Una tienda, contada tres veces: documentos para Mongo, tablas para Hive y ficheros para Pig
const L = [
  [1, "Ana", "Madrid", "2026-10-02", "entregado", 40, [["camiseta", "ropa", 15, 2], ["gorra", "ropa", 10, 1]]],
  [2, "Luis", "Sevilla", "2026-10-05", "entregado", 60, [["zapatillas", "calzado", 60, 1]]],
  [3, "Ana", "Madrid", "2026-10-11", "cancelado", 75, [["zapatillas", "calzado", 60, 1], ["calcetines", "ropa", 5, 3]]],
  [4, "Marta", "Bilbao", "2026-10-20", "entregado", 15, [["camiseta", "ropa", 15, 1]]],
  [5, "Luis", "Sevilla", "2026-11-03", "enviado", 30, [["gorra", "ropa", 10, 2], ["calcetines", "ropa", 5, 2]]],
  [6, "Omar", "Madrid", "2026-11-08", "entregado", 90, [["botas", "calzado", 90, 1]]],
  [7, "Marta", "Bilbao", "2026-11-15", "entregado", 95, [["zapatillas", "calzado", 60, 1], ["camiseta", "ropa", 15, 2], ["calcetines", "ropa", 5, 1]]],
  [8, "Nora", "Valencia", "2026-11-21", "enviado", 20, [["calcetines", "ropa", 5, 4]]],
];
const C = [["Ana", 31, "ana@tienda.test"], ["Luis", 45, null], ["Marta", 28, "marta@tienda.test"], ["Omar", 52, "omar@tienda.test"], ["Nora", 23, null], ["Pau", 39, "pau@tienda.test"]];

// La forma de las facturas de la práctica de TV y del catálogo de discos, con nombres inventados
const F = [
  ["F01", "2025-01", 12.5, "Rosa", "rosa@tele.test", "Libre", "por contenido", [["Marea", "pelicula", 95], ["Final de copa", "deporte", 120]]],
  ["F02", "2025-01", 30, "Hugo", null, "Total", "tarifa plana", [["El faro", "serie", 50], ["El faro", "serie", 48], ["Niebla", "pelicula", 131]]],
  ["F03", "2025-02", 18, "Rosa", "rosa@tele.test", "Libre", "por contenido", [["Niebla", "pelicula", 131]]],
  ["F04", "2025-02", 30, "Hugo", null, "Total", "tarifa plana", []],
  ["F05", "2025-02", 9.5, "Irene", "irene@tele.test", "Minutos", "por minuto", [["El faro", "serie", 50]]],
  ["F06", "2025-03", 34, "Hugo", null, "Total", "tarifa plana", [["Gran premio", "deporte", 110], ["Marea", "pelicula", 95]]],
  ["F07", "2025-03", 21.5, "Rosa", "rosa@tele.test", "Libre", "por contenido", [["Marea", "pelicula", 95], ["Semifinal", "deporte", 105]]],
];
const V = [
  ["V01", "Las Olas", "Marea baja", "Azul", "2019-03-08"], ["V02", "Las Olas", "Puerto", "Azul", "2021-05-14"], ["V03", "Trío Norte", "Nieve", "Cometa", "2021-05-14"],
  ["V04", "Vera Luz", "Bombillas", "Cometa", "2021-11-26"], ["V05", "Vera Luz", "A oscuras", "Azul", "2023-02-10"],
];
const T = [
  ["V01", 1, "Sal", 215], ["V01", 2, "Red", 185], ["V01", 3, "Ancla", 200], ["V02", 1, "Grúa", 240], ["V02", 2, "Faro", 180],
  ["V03", 1, "Copo", 260], ["V03", 2, "Trineo", 190], ["V04", 1, "Clic", 300], ["V04", 2, "Fusible", 210], ["V04", 3, "Neón", 270],
];

export const MONGO = {
  pedidos: L.map(([i, c, ci, f, e, t, l]) => `{ _id: ${i}, cliente: "${c}", ciudad: "${ci}", fecha: ISODate("${f}"), estado: "${e}", total: ${t},\n  lineas: [${l.map(([p, k, pr, u]) => `{ producto: "${p}", tipo: "${k}", precio: ${pr}, uds: ${u} }`).join(",\n           ")}] }`),
  clientes: C.map(([n, e, m]) => `{ _id: "${n}", edad: ${e}${m ? `, email: "${m}"` : ""} }`),
  facturas: F.map(([i, m, t, n, c, p, k, v]) => `{ _id: "${i}", mes: "${m}", total: ${t}, cliente: { nombre: "${n}"${c ? `, email: "${c}"` : ""} },\n  contrato: { producto: { nombre: "${p}", tipo: "${k}" } },\n  vistos: [${v.map(([a, b, d]) => `{ titulo: "${a}", tipo: "${b}", minutos: ${d} }`).join(",\n           ")}] }`),
};
export const TABLAS = {
  pedidos: { col: [["id", "INT"], ["cliente", "STRING"], ["ciudad", "STRING"], ["fecha", "STRING"], ["estado", "STRING"], ["total", "INT"]], filas: L.map((x) => x.slice(0, 6)) },
  lineas: { col: [["pedido", "INT"], ["producto", "STRING"], ["tipo", "STRING"], ["precio", "INT"], ["uds", "INT"]], filas: L.flatMap((x) => x[6].map((l) => [x[0], ...l])) },
  clientes: { col: [["nombre", "STRING"], ["edad", "INT"], ["email", "STRING"]], filas: C },
  vinilos: { col: [["isvn", "STRING"], ["interprete", "STRING"], ["titulo", "STRING"], ["editorial", "STRING"], ["lanzamiento", "STRING"]], filas: V },
  pistas: { col: [["isvn", "STRING"], ["num", "INT"], ["titulo", "STRING"], ["duracion", "INT"]], filas: T },
};
const csv = (t) => t.filas.map((f) => f.map((v) => v ?? "").join(","));
export const PIG = {
  "/datos/pedidos.csv": csv(TABLAS.pedidos),
  "/datos/lineas.csv": csv(TABLAS.lineas),
  "/datos/clientes.csv": csv(TABLAS.clientes),
  "/datos/vinilos.csv": csv(TABLAS.vinilos),
  "/datos/pistas.csv": csv(TABLAS.pistas),
  "/datos/notas.txt": ["big data es mucho dato", "pig lee dato a dato", "big big data"],
};
