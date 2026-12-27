# facturas | big | b7 b8 b3 | Práctica: facturas de una tele de pago | practica
Consultas de Mongo desde cero, con datos como los de la práctica del Tema 4.

@texto
La colección `facturas` copia la forma del fichero de TV de la práctica, con clientes inventados: cada factura lleva dentro el cliente, el contrato y la lista de lo que ha visto. Míralas en «Los datos» antes de empezar.

El editor está vacío. Escribe la consulta **entera**, desde `db.facturas`.

@reto mongo
Facturas de **febrero de 2025** (`mes` vale `"2025-02"`) de **más de 15** euros. Enseña solo el nombre del cliente y el total, sin `_id`.
@pista
El nombre está dentro de `cliente`: se escribe `"cliente.nombre"`, con comillas.
@sol
db.facturas.find(
  { mes: "2025-02", total: { $gt: 15 } },
  { _id: 0, "cliente.nombre": 1, total: 1 }
)
@explica
Con el punto entras en un campo interior. Olvidar las comillas ahí es el error de sintaxis más repetido.

@reto mongo
Las **dos facturas más caras**, de mayor a menor. Enseña el `_id` y el `total`.
@orden
@pista
`find`, `sort` y `limit`, encadenados.
@sol
db.facturas.find({}, { total: 1 }).sort({ total: -1 }).limit(2)
@explica
Se ordena antes de cortar. Mongo lo hace así aunque escribas `limit` delante de `sort`.

@reto mongo
Facturas de quien haya visto **alguna película de más de 100 minutos**. Enseña solo el `_id`.
@pista
Las dos condiciones tienen que cumplirse en **el mismo** elemento de `vistos`: `$elemMatch`.
@sol
db.facturas.find(
  { vistos: { $elemMatch: { tipo: "pelicula", minutos: { $gt: 100 } } } },
  { _id: 1 }
)
@explica
Sin `$elemMatch` colaría una factura con una película corta y un partido largo.

@reto mongo
**Total facturado cada mes**, en un campo `facturado`, ordenado por mes.
@orden
@pista
`$group` con `_id: "$mes"`, y después `$sort` por `_id`.
@sol
db.facturas.aggregate([
  { $group: { _id: "$mes", facturado: { $sum: "$total" } } },
  { $sort: { _id: 1 } }
])
@explica
Como `mes` está escrito año-mes, ordenarlo como texto ya lo ordena por fecha.

@reto mongo
Para cada **producto** contratado (`contrato.producto.nombre`), número de facturas en `n` y total medio en `media`. Solo productos con **más de una** factura, de mayor a menor media.
@orden
@pista
Tres etapas. El filtro de «más de una» va **después** de agrupar.
@sol
db.facturas.aggregate([
  { $group: { _id: "$contrato.producto.nombre", n: { $sum: 1 }, media: { $avg: "$total" } } },
  { $match: { n: { $gt: 1 } } },
  { $sort: { media: -1 } }
])
@explica
Dos acumuladores en el mismo `$group`, separados por una coma. El `$match` de detrás es el `HAVING` de SQL.

@reto mongo
**Minutos vistos de cada tipo** de contenido (`pelicula`, `serie`, `deporte`), en un campo `minutos`, de más a menos.
@orden
@pista
`vistos` es una lista: primero `$unwind`.
@sol
db.facturas.aggregate([
  { $unwind: "$vistos" },
  { $group: { _id: "$vistos.tipo", minutos: { $sum: "$vistos.minutos" } } },
  { $sort: { minutos: -1 } }
])
@explica
Quien no ha visto nada tiene la lista vacía, y `$unwind` hace desaparecer su factura. Aquí da igual; si contases clientes, no.

@reto mongo
Sube **2 euros** el total de todas las facturas de enero de 2025 y añádeles el campo `revisada: true`. En una sola orden.
@pista
`updateMany` con `$inc` y `$set` en el mismo documento de cambios.
@sol
db.facturas.updateMany(
  { mes: "2025-01" },
  { $inc: { total: 2 }, $set: { revisada: true } }
)
@pruebas
db.facturas.find({}, { total: 1, revisada: 1 }).sort({ _id: 1 })
@explica
Con `updateOne` solo cambiaría la primera factura de enero.

@reto mongo
El mismo total por mes, ahora con **MapReduce**, escribiendo tú las dos funciones. Guarda el resultado en una colección llamada `totales`:

`db.facturas.mapReduce(mapa, reduce, { out: "totales" })`

- La función de **map** no recibe nada: usa `this` (la factura) y llama a `emit(clave, valor)`.
- La de **reduce** recibe la clave y la lista de valores, y devuelve uno.
@pista
`function () { emit(this.mes, this.total); }` y `function (mes, totales) { return Array.sum(totales); }`.
@sol
db.facturas.mapReduce(
  function () { emit(this.mes, this.total); },
  function (mes, totales) { return Array.sum(totales); },
  { out: "totales" }
)
@pruebas
db.totales.find().sort({ _id: 1 })
@explica
Map saca parejas, Mongo junta las de la misma clave y reduce las resume. Hoy está desaconsejado en favor de `aggregate`, pero enseña muy bien la idea del Tema 3.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# discos | big | b13 b8 | Práctica: el almacén de discos | practica
Hive desde cero: del catálogo de vinilos a un esquema en estrella.

@texto
En la práctica del almacén se parte de dos tablas, vinilos y pistas, y se montan las **dimensiones** (de qué se habla: editoriales, fechas) y la tabla de **hechos** (qué se cuenta: los discos). Aquí tienes una versión pequeña, con discos inventados: `vinilos` y `pistas`.

Se comparan también los **nombres de las columnas**, así que ponlos como pide el enunciado.

@reto hive
**Cuántos vinilos tiene cada editorial**: columnas `editorial` y `discos`, de más a menos.
@pista
`GROUP BY editorial` y `COUNT(*) AS discos`.
@sol
SELECT editorial, COUNT(*) AS discos
FROM vinilos
GROUP BY editorial
ORDER BY discos DESC;
@explica
La consulta básica de agrupar. Debería salirte en el folio sin pensar.

@reto hive
Crea la **dimensión** `dim_fecha`, con una fila por fecha de lanzamiento distinta y las columnas `fecha`, `anio` y `mes`. Después enséñala entera, ordenada por fecha.

En Hive se crea una tabla a partir de una consulta con `CREATE TABLE nombre AS SELECT ...;`
@orden
@pista
`SELECT DISTINCT` quita repetidas. `year(lanzamiento)` y `month(lanzamiento)` sacan las partes de la fecha.
@sol
CREATE TABLE dim_fecha AS
SELECT DISTINCT lanzamiento AS fecha, year(lanzamiento) AS anio, month(lanzamiento) AS mes
FROM vinilos;

SELECT * FROM dim_fecha ORDER BY fecha;
@explica
Una dimensión no lleva repetidos: por eso el `DISTINCT`. Tener año y mes ya calculados hace rápidas y fáciles las consultas de después.

@reto hive
Crea la tabla de **hechos** `discos`, con una fila por vinilo y las columnas `isvn`, `titulo`, `editorial`, `lanzamiento` y `num_pistas`. Ojo: hay un vinilo **sin pistas** apuntadas y tiene que salir con 0. Después enséñala ordenada por `isvn`.
@orden
@pista
`LEFT JOIN` con `pistas` para no perder ninguno, y `COUNT` de una columna de `pistas`, no de `*`.
@sol
CREATE TABLE discos AS
SELECT v.isvn, v.titulo, v.editorial, v.lanzamiento, COUNT(p.num) AS num_pistas
FROM vinilos v
LEFT JOIN pistas p ON p.isvn = v.isvn
GROUP BY v.isvn, v.titulo, v.editorial, v.lanzamiento;

SELECT * FROM discos ORDER BY isvn;
@explica
El **grano** de esta tabla es un disco: cada fila es un disco y se cuentan sus pistas. Decir cuál es el grano es lo primero al diseñar una estrella.

@reto hive
**Duración total de cada intérprete**, en minutos: columnas `interprete` y `minutos` (la `duracion` está en segundos). Solo quien pase de **10 minutos**, de más a menos.
@orden
@pista
`SUM(p.duracion) / 60`, y el filtro en `HAVING` con segundos: 600.
@sol
SELECT v.interprete, SUM(p.duracion) / 60 AS minutos
FROM vinilos v
JOIN pistas p ON p.isvn = v.isvn
GROUP BY v.interprete
HAVING SUM(p.duracion) > 600
ORDER BY minutos DESC;
@explica
En Hive dividir enteros da decimales, al revés que en C++. En `HAVING` se repite la cuenta porque el alias aún no existe en ese momento.

@reto hive
Todo junto. Crea `dim_fecha` y `discos` y, usando **solo esas dos tablas**, saca cuántos discos y cuántas pistas salieron cada año: columnas `anio`, `discos` y `pistas`, ordenado por año.
@sigue
@orden
@pista
La consulta final une `discos` con `dim_fecha` por la fecha y agrupa por `anio`.
@sol
CREATE TABLE dim_fecha AS
SELECT DISTINCT lanzamiento AS fecha, year(lanzamiento) AS anio, month(lanzamiento) AS mes
FROM vinilos;

CREATE TABLE discos AS
SELECT v.isvn, v.titulo, v.editorial, v.lanzamiento, COUNT(p.num) AS num_pistas
FROM vinilos v
LEFT JOIN pistas p ON p.isvn = v.isvn
GROUP BY v.isvn, v.titulo, v.editorial, v.lanzamiento;

SELECT f.anio, COUNT(*) AS discos, SUM(d.num_pistas) AS pistas
FROM discos d
JOIN dim_fecha f ON f.fecha = d.lanzamiento
GROUP BY f.anio
ORDER BY f.anio;
@explica
Esto es un esquema en **estrella**: los hechos en el centro y las dimensiones alrededor, unidas por su clave. Casi toda consulta de un almacén tiene esta forma.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# pig-cero | big | b11 | Práctica: Pig desde cero | practica
Guiones enteros, desde el LOAD hasta el DUMP.

@texto
Mismos ficheros que en la lección: `/datos/pedidos.csv`, `/datos/lineas.csv` y `/datos/notas.txt`. En «Los datos» ves las columnas y su orden.

Esta vez escribes también el `LOAD`, que en el examen no te lo dan hecho.

@reto pig
Cliente y total de los pedidos de **más de 50**.
@pista
`LOAD` con `PigStorage(',')` y `AS (...)`, `FILTER`, `FOREACH ... GENERATE` y `DUMP`.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
G = FILTER P BY total > 50;
R = FOREACH G GENERATE cliente, total;
DUMP R;
@explica
Los tipos son `int`, `double` y `chararray`. Sin `AS` no tendrías nombres y habría que escribir `$1`, `$5`.

@reto pig
**Total por estado** del pedido, de mayor a menor.
@orden
@pista
`GROUP P BY estado` y `SUM(P.total)`: la bolsa se llama como la relación que agrupas.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
G = GROUP P BY estado;
R = FOREACH G GENERATE group AS estado, SUM(P.total) AS suma;
O = ORDER R BY suma DESC;
DUMP O;
@explica
Cargar, agrupar, calcular, ordenar y enseñar: cinco líneas que valen para media pregunta de examen.

@reto pig
Clientes con **más de un pedido** y cuántos tienen, por orden alfabético.
@orden
@pista
Es un `FILTER` **después** del `FOREACH`, usando el nombre que diste con `AS`.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
G = GROUP P BY cliente;
R = FOREACH G GENERATE group AS cliente, COUNT(P) AS n;
M = FILTER R BY n > 1;
O = ORDER M BY cliente;
DUMP O;
@explica
Pig no tiene `HAVING`: filtra la relación ya agrupada, igual que un segundo `$match` en Mongo.

@reto pig
**Dinero por ciudad** contando solo **ropa** (precio × unidades), de mayor a menor. Hay que unir los dos ficheros.
@orden
@pista
Calcula el importe de cada línea antes de unir. Después `JOIN P BY id, D BY pedido`.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
L = LOAD '/datos/lineas.csv' USING PigStorage(',')
    AS (pedido:int, producto:chararray, tipo:chararray, precio:int, uds:int);
F = FILTER L BY tipo == 'ropa';
D = FOREACH F GENERATE pedido, precio * uds AS importe;
J = JOIN P BY id, D BY pedido;
G = GROUP J BY ciudad;
R = FOREACH G GENERATE group AS ciudad, SUM(J.importe) AS dinero;
O = ORDER R BY dinero DESC;
DUMP O;
@explica
Filtrar y quedarte con las columnas justas antes del `JOIN` es la optimización que más se valora: se mueven menos datos por la red.

@reto pig
**Contar palabras** de `/datos/notas.txt`, de la más repetida a la menos, y solo las que salen **más de una vez**.
@pista
`FLATTEN(TOKENIZE(linea))` te da una fila por palabra. A partir de ahí es agrupar y contar.
@sol
L = LOAD '/datos/notas.txt' AS (linea:chararray);
W = FOREACH L GENERATE FLATTEN(TOKENIZE(linea)) AS palabra;
G = GROUP W BY palabra;
R = FOREACH G GENERATE group AS palabra, COUNT(W) AS n;
M = FILTER R BY n > 1;
O = ORDER M BY n DESC;
DUMP O;
@explica
Si te piden el esquema de MapReduce de este ejercicio: map emite (palabra, 1), el sistema agrupa por palabra y reduce suma.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.
