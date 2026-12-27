# mongo-find | big | b6 b7 | Mongo 1: buscar
find, condiciones y qué campos enseñar.

@texto
MongoDB guarda **documentos**: fichas con pares `campo: valor`. Un grupo de fichas es una **colección**. Aquí tienes dos, `pedidos` y `clientes`; las ves arriba, en «Los datos».

Buscar es `db.coleccion.find(condición, campos)`:

- El primer `{ }` dice **qué fichas** quieres.
- El segundo dice **qué campos** enseñar: `1` sí, `0` no. El `_id` sale siempre si no pones `_id: 0`.

@codigo mongo
db.pedidos.find(
  { ciudad: "Madrid" },
  { cliente: 1, total: 1 }
)
@pregunta
¿Cuántas fichas salen? ¿Con qué campos?
@explica
Tres, las de Madrid, con `_id`, `cliente` y `total`. El `_id` se cuela aunque no lo pidas.

@texto
Para condiciones que no son «igual a» hay operadores, y siempre van **dentro de otras llaves**: `{ total: { $gt: 50 } }`.

- `$gt` mayor que, `$gte` mayor o igual, `$lt` menor que, `$lte` menor o igual, `$ne` distinto.
- `$in: [ ]` cualquiera de la lista.

Varias condiciones separadas por comas tienen que cumplirse **todas**.

@codigo mongo
db.pedidos.find(
  { estado: "entregado", total: { $gte: 60 } },
  { _id: 0, cliente: 1, total: 1 }
)
@pregunta
¿Qué clientes salen?
@explica
Luis (60), Omar (90) y Marta (95). El pedido 3 vale 75, pero está cancelado.

@reto mongo
Enseña solo el `_id` y el `estado` de los pedidos de **Madrid o Bilbao** que valgan **menos de 50**.
@inicio
db.pedidos.find(
  {  },
  {  }
)
@pista
`ciudad: { $in: ["Madrid", "Bilbao"] }` y, tras una coma, `total: { $lt: 50 }`.
@sol
db.pedidos.find(
  { ciudad: { $in: ["Madrid", "Bilbao"] }, total: { $lt: 50 } },
  { estado: 1 }
)
@explica
Salen el 1 y el 4. No hace falta escribir `_id: 1`, porque sale solo. También vale `$or: [{ ciudad: "Madrid" }, { ciudad: "Bilbao" }]`.

@texto
**Listas dentro de una ficha.** Con un punto entras en un campo interior, y va **entre comillas**: `"lineas.producto"`. Si es una lista, basta con que **algún** elemento cumpla.

Pero cuando dos condiciones tienen que cumplirse en **el mismo elemento**, hace falta `$elemMatch`.

@codigo mongo
db.pedidos.find(
  { "lineas.producto": "camiseta", "lineas.uds": 1 },
  { _id: 1 }
);
db.pedidos.find(
  { lineas: { $elemMatch: { producto: "camiseta", uds: 1 } } },
  { _id: 1 }
);
@pregunta
La primera da 1, 4 y 7. ¿Cuáles da la segunda?
@explica
Solo el **4**. En los pedidos 1 y 7 hay camisetas, pero en dos unidades; el «1» era de otro producto. Sin `$elemMatch`, cada condición la puede cumplir un elemento distinto.

@reto mongo
Los **tres pedidos más caros**, de mayor a menor. Enseña solo `cliente` y `total`, sin `_id`.
@inicio
db.pedidos.find(
  {  },
  {  }
)
@pista
Detrás del `find` se encadena `.sort({ total: -1 }).limit(3)`. El -1 es de mayor a menor.
@sol
db.pedidos.find(
  {},
  { _id: 0, cliente: 1, total: 1 }
).sort({ total: -1 }).limit(3)
@orden
@explica
Marta 95, Omar 90 y Ana 75. Un `{}` vacío como condición significa «todas».

# mongo-group | big | b8 | Mongo 2: agrupar paso a paso
La cadena de montaje de aggregate, viendo lo que sale de cada etapa.

@texto
`aggregate` es una **cadena de montaje**: las fichas entran por arriba y cada etapa las transforma y se las pasa a la siguiente. Las etapas van en una lista `[ ]`.

- `$match`: deja pasar solo las que cumplen.
- `$group`: hace montones y calcula algo de cada montón.
- `$sort`: ordena.
- `$project`: elige y crea campos.

El truco para no perderse es ejecutar **etapa por etapa**.

@codigo mongo
db.pedidos.aggregate([
  { $match: { estado: "entregado" } }
])
@pregunta
¿Cuántas fichas pasan?
@explica
Cinco: 1, 2, 4, 6 y 7. Salen enteras: `$match` filtra, pero no cambia nada.

@texto
En `$group`, `_id` es **por qué** agrupas. Todo lo demás se calcula con un acumulador: `$sum`, `$avg`, `$max`, `$min`.

El `$` delante de un nombre significa «el valor de ese campo»: `"$ciudad"` es la ciudad de cada ficha; `"ciudad"` sería la palabra «ciudad».

@codigo mongo
db.pedidos.aggregate([
  { $match: { estado: "entregado" } },
  { $group: { _id: "$ciudad", gastado: { $sum: "$total" }, pedidos: { $sum: 1 } } },
  { $sort: { gastado: -1 } }
])
@pregunta
Haz los montones en papel. ¿Cuánto suma cada ciudad?
@explica
Madrid 130 (40 + 90), Bilbao 110 (15 + 95) y Sevilla 60. `$sum: "$total"` suma el campo; `$sum: 1` suma un 1 por ficha, es decir, **cuenta**. Quita el `$` de `"$ciudad"` y mira qué pasa: un solo montón.

@reto mongo
Para cada **cliente**, el total **medio** de sus pedidos, sean del estado que sean. Llama al campo `media` y ordena de mayor a menor.
@inicio
db.pedidos.aggregate([

])
@pista
Dos etapas: `$group` con `_id: "$cliente"` y `media: { $avg: "$total" }`, y después `$sort`.
@sol
db.pedidos.aggregate([
  { $group: { _id: "$cliente", media: { $avg: "$total" } } },
  { $sort: { media: -1 } }
])
@orden
@explica
Omar 90, Ana 57.5, Marta 55, Luis 45 y Nora 20.

@texto
Un `$match` **antes** de agrupar filtra fichas. **Después** de agrupar filtra montones, y solo puede usar los campos que has creado. Es la diferencia entre `WHERE` y `HAVING` en Hive.

@reto mongo
Clientes con **más de un pedido**: enseña cuántos tienen, en un campo `pedidos`. Ordena por nombre.
@inicio
db.pedidos.aggregate([

])
@pista
Agrupa contando, luego `{ $match: { pedidos: { $gt: 1 } } }` y al final ordena por `_id`, que ahora es el nombre.
@sol
db.pedidos.aggregate([
  { $group: { _id: "$cliente", pedidos: { $sum: 1 } } },
  { $match: { pedidos: { $gt: 1 } } },
  { $sort: { _id: 1 } }
])
@orden
@explica
Ana, Luis y Marta, con 2 cada uno. Tras el `$group` el nombre ya no está en `cliente`, sino en `_id`.

@reto mongo
Este código tiene **tres fallos**. Debería dar lo gastado por ciudad en pedidos entregados, de mayor a menor. Arréglalo.
@inicio
db.pedidos.aggregate([
  { $group: { _id: "ciudad", gastado: { $sum: "total" } } },
  { $match: { estado: "entregado" } },
  { $sort: { gastado: -1 } }
])
@pista
Dos `$` que faltan y una etapa en mal sitio.
@sol
db.pedidos.aggregate([
  { $match: { estado: "entregado" } },
  { $group: { _id: "$ciudad", gastado: { $sum: "$total" } } },
  { $sort: { gastado: -1 } }
])
@orden
@explica
Sin `$`, agrupaba por la palabra «ciudad» y sumaba un texto, que da 0. Y después de agrupar ya no existe `estado`, así que ese `$match` lo tiraba todo. Lo peor es que **no daba error**: solo salía vacío.

# mongo-listas | big | b8 | Mongo 3: listas y otras colecciones
$unwind para abrir listas y $lookup para juntar colecciones.

@texto
Cada pedido lleva dentro la lista `lineas`. Para sumar por producto hay que sacar cada línea a su propia ficha. Eso hace `$unwind`: un pedido con 3 líneas se convierte en 3 fichas iguales salvo por la línea.

@codigo mongo
db.pedidos.aggregate([
  { $match: { _id: { $in: [1, 2] } } },
  { $unwind: "$lineas" },
  { $project: { "lineas.producto": 1, "lineas.uds": 1 } }
])
@pregunta
Entran 2 pedidos. ¿Cuántas fichas salen?
@explica
Tres: el pedido 1 tenía dos líneas y el 2, una. Fíjate en que `lineas` ya no es una lista `[ ]`, sino una sola línea `{ }`.

@reto mongo
**Unidades vendidas de cada producto** contando todos los pedidos, en un campo `uds`, de más a menos.
@inicio
db.pedidos.aggregate([

])
@pista
`$unwind`, luego `$group` con `_id: "$lineas.producto"` y `$sum: "$lineas.uds"`, y al final `$sort`.
@sol
db.pedidos.aggregate([
  { $unwind: "$lineas" },
  { $group: { _id: "$lineas.producto", uds: { $sum: "$lineas.uds" } } },
  { $sort: { uds: -1 } }
])
@explica
`$unwind`, `$group` y `$sort` es el trío que más se repite. Si se te olvida el `$unwind`, agrupas por la lista entera de productos.

@reto mongo
**Dinero por producto** (precio × unidades) solo de pedidos **entregados**, en un campo `dinero`, de más a menos.
@inicio
db.pedidos.aggregate([

])
@pista
Dentro del `$sum` cabe una cuenta: `{ $sum: { $multiply: ["$lineas.precio", "$lineas.uds"] } }`.
@sol
db.pedidos.aggregate([
  { $match: { estado: "entregado" } },
  { $unwind: "$lineas" },
  { $group: { _id: "$lineas.producto", dinero: { $sum: { $multiply: ["$lineas.precio", "$lineas.uds"] } } } },
  { $sort: { dinero: -1 } }
])
@orden
@explica
Zapatillas 120, botas 90, camiseta 75, gorra 10 y calcetines 5. El `$match` va primero: cuantas menos fichas entren en la cadena, menos trabajo.

@texto
`$lookup` busca en **otra colección** y mete lo que encuentra en una **lista**:

- `from`: en qué colección busco.
- `localField`: mi campo.
- `foreignField`: el campo de allí con el que tiene que coincidir.
- `as`: cómo llamo a la lista.

@codigo mongo
db.pedidos.aggregate([
  { $match: { _id: 2 } },
  { $lookup: { from: "clientes", localField: "cliente", foreignField: "_id", as: "quien" } },
  { $project: { cliente: 1, quien: 1 } }
])
@pregunta
¿`quien` será una ficha o una lista?
@explica
Una **lista**, aunque solo haya uno: `[{ _id: "Luis", edad: 45 }]`. Por eso casi siempre va seguido de `{ $unwind: "$quien" }`.

@reto mongo
Para cada pedido **enviado**, enseña `cliente`, `total` y la `edad` del cliente, sin `_id`.
@inicio
db.pedidos.aggregate([

])
@pista
`$match`, `$lookup` en `clientes`, `$unwind` y un `$project` con `edad: "$quien.edad"`.
@sol
db.pedidos.aggregate([
  { $match: { estado: "enviado" } },
  { $lookup: { from: "clientes", localField: "cliente", foreignField: "_id", as: "quien" } },
  { $unwind: "$quien" },
  { $project: { _id: 0, cliente: 1, total: 1, edad: "$quien.edad" } }
])
@explica
Luis con 45 y Nora con 23. En un `$project`, `edad: "$quien.edad"` crea un campo nuevo con ese valor.

# mongo-cambiar | big | b7 b12 | Mongo 4: añadir, cambiar y borrar
insert, update y delete, y el fallo que borra media ficha.

@texto
Cada vez que ejecutas una celda, los datos vuelven a empezar como estaban. Rompe lo que quieras.

- `insertOne({ })`, `insertMany([ ])`: añadir.
- `updateOne(condición, cambio)`, `updateMany(...)`: cambiar la primera que encuentre, o todas.
- `deleteOne(condición)`, `deleteMany(condición)`: borrar.

El **cambio** lleva siempre un operador: `$set` pone un valor, `$inc` suma, `$push` mete en una lista, `$unset` quita un campo.

@codigo mongo
db.pedidos.updateMany(
  { estado: "enviado" },
  { $set: { estado: "entregado" }, $inc: { total: 3 } }
);
db.pedidos.find({ _id: { $in: [5, 8] } }, { estado: 1, total: 1 });
@pregunta
Antes valían 30 y 20. ¿Cómo quedan?
@explica
Los dos «entregado», con 33 y 23. Primero sale un resumen: `matchedCount` son las que cumplían y `modifiedCount` las que han cambiado.

@codigo mongo falla
db.clientes.updateOne({ _id: "Ana" }, { edad: 32 })
@pregunta
¿Qué falta?
@explica
`$set`: tiene que ser `{ $set: { edad: 32 } }`. Con `replaceOne` no habría error, y sería peor: la ficha entera se cambiaría por `{ edad: 32 }` y se perdería el email.

@reto mongo
Añade a la lista `lineas` del pedido **4** unos calcetines (`producto: "calcetines"`, `tipo: "ropa"`, `precio: 5`, `uds: 2`) y súmale 10 al `total`. Hazlo en una sola orden.
@inicio
db.pedidos.updateOne(
  { _id: 4 },
  {  }
)
@pista
`$push: { lineas: { ... } }` y, tras una coma, `$inc: { total: 10 }`.
@sol
db.pedidos.updateOne(
  { _id: 4 },
  { $push: { lineas: { producto: "calcetines", tipo: "ropa", precio: 5, uds: 2 } }, $inc: { total: 10 } }
)
@pruebas
db.pedidos.find().sort({ _id: 1 })
@explica
`$push` añade al final de la lista. Con `$set: { lineas: ... }` habrías machacado la camiseta.

@reto mongo
Borra los pedidos **cancelados** y pon a los clientes **sin email** el campo `avisar: true`.
@inicio

@pista
Son dos órdenes. Para «no tiene este campo»: `{ email: { $exists: false } }`.
@sol
db.pedidos.deleteMany({ estado: "cancelado" });
db.clientes.updateMany({ email: { $exists: false } }, { $set: { avisar: true } });
@pruebas
db.pedidos.find({}, { _id: 1 }).sort({ _id: 1 });
db.clientes.find().sort({ _id: 1 });
@explica
Van con `Many` porque puede haber varios. `updateOne` solo cambiaría a Luis y se dejaría a Nora.

# hive | big | b13 | Hive: SQL sobre ficheros
SELECT, GROUP BY, HAVING y JOIN con las mismas ventas.

@texto
Hive te deja preguntar con SQL a ficheros enormes. Se **escribe** en un orden y se **piensa** en otro:

- Se escribe: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`.
- Se piensa: de qué tabla, qué filas, qué montones, qué montones me quedo, qué enseño, en qué orden.

Hay tres tablas: `pedidos`, `lineas` y `clientes`.

@codigo hive
SELECT cliente, total
FROM pedidos
WHERE ciudad = 'Madrid'
ORDER BY total DESC;
@pregunta
¿Qué filas salen y en qué orden?
@explica
Omar 90, Ana 75 y Ana 40. En SQL la igualdad es un solo `=`, y `DESC` es de mayor a menor.

@codigo hive
SELECT ciudad, COUNT(*) AS pedidos, SUM(total) AS gastado
FROM pedidos
WHERE estado = 'entregado'
GROUP BY ciudad
ORDER BY gastado DESC;
@pregunta
Es la misma consulta que hiciste en Mongo. ¿Qué cifras salen?
@explica
Madrid 130, Bilbao 110 y Sevilla 60. `WHERE` es el `$match`, `GROUP BY` es el `_id` del `$group`, y `SUM` y `COUNT` son los acumuladores.

@codigo hive falla
SELECT ciudad, cliente, SUM(total)
FROM pedidos
GROUP BY ciudad;
@pregunta
¿Por qué falla?
@explica
En el montón de Madrid están Ana y Omar: ¿qué cliente pondría? Todo lo del `SELECT` tiene que estar en el `GROUP BY` o dentro de un `SUM`, `COUNT`, etc.

@reto hive
Clientes que han gastado **más de 80 en total**, con esa suma llamada `gastado`, de mayor a menor.
@inicio
SELECT
FROM pedidos
@pista
Filtras montones, así que va con `HAVING SUM(total) > 80`, después del `GROUP BY`.
@sol
SELECT cliente, SUM(total) AS gastado
FROM pedidos
GROUP BY cliente
HAVING SUM(total) > 80
ORDER BY gastado DESC;
@explica
Ana 115, Marta 110 y, empatados, Luis y Omar con 90. `WHERE` va antes de agrupar y mira filas; `HAVING` va después y mira montones.

@texto
`JOIN` pega dos tablas por un campo común, que se dice en `ON`. Con un alias corto (`pedidos p`) escribes `p.id`.

- `JOIN`: solo las filas con pareja.
- `LEFT JOIN`: todas las de la izquierda; si no hay pareja, `NULL`.

@codigo hive
SELECT c.nombre, COUNT(p.id) AS pedidos
FROM clientes c
LEFT JOIN pedidos p ON p.cliente = c.nombre
GROUP BY c.nombre
ORDER BY c.nombre;
@pregunta
Pau no ha comprado nunca. ¿Sale? ¿Con cuánto?
@explica
Sale con **0**, gracias al `LEFT`. Con `JOIN` a secas desaparecería. Se cuenta `p.id` y no `*`, porque la fila de Pau existe, aunque con el pedido en `NULL`: `COUNT(*)` daría 1.

@reto hive
**Dinero por producto** (precio × unidades) en pedidos **entregados**, en una columna `dinero`, de más a menos.
@inicio
SELECT
FROM lineas l
JOIN pedidos p ON
@pista
Se unen con `l.pedido = p.id`. La cuenta es `SUM(l.precio * l.uds)`.
@sol
SELECT l.producto, SUM(l.precio * l.uds) AS dinero
FROM lineas l
JOIN pedidos p ON l.pedido = p.id
WHERE p.estado = 'entregado'
GROUP BY l.producto
ORDER BY dinero DESC;
@orden
@explica
Los mismos números que en Mongo: zapatillas 120, botas 90, camiseta 75, gorra 10 y calcetines 5. En Mongo las líneas iban dentro y se abrían con `$unwind`; aquí están en otra tabla y se unen con `JOIN`.

@texto
Lo que aquí **no** se puede ejecutar, pero sí pueden pedirte: crear la tabla y cargar el fichero. Apréndelo así:

`CREATE TABLE pedidos (id INT, cliente STRING, total INT) ROW FORMAT DELIMITED FIELDS TERMINATED BY ',';`

`LOAD DATA INPATH '/datos/pedidos.csv' INTO TABLE pedidos;`

# pig | big | b11 | Pig: una relación detrás de otra
LOAD, FILTER, GROUP y FOREACH, mirando la bolsa por dentro.

@texto
Pig es una receta: cada línea crea una **relación** (una tabla intermedia con nombre) a partir de otra.

- `LOAD` lee el fichero y `AS (...)` pone nombre y tipo a las columnas.
- `FILTER ... BY` deja pasar filas. Para comparar, `==`.
- `DUMP` la enseña. Sin `DUMP` ni `STORE` no se ejecuta nada.

@codigo pig
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
E = FILTER P BY estado == 'entregado';
DUMP E;
@pregunta
¿Cuántas filas salen?
@explica
Cinco. Cada fila sale entre paréntesis: en Pig se llama **tupla**.

@texto
`GROUP` es lo que más cuesta. No calcula nada: hace **bolsas**. Cada fila que sale tiene dos cosas: `group` (por lo que agrupaste) y una bolsa con las filas enteras, que se llama **como la relación agrupada**.

@codigo pig
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
E = FILTER P BY estado == 'entregado';
G = GROUP E BY ciudad;
DESCRIBE G;
DUMP G;
@pregunta
¿Cuántas filas tiene `G`? ¿Cómo se llama la bolsa?
@explica
Tres, una por ciudad, y la bolsa se llama `E`. La bolsa va entre llaves `{ }`. Por eso después se escribe `SUM(E.total)`: «suma los `total` de la bolsa `E`».

@codigo pig
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
E = FILTER P BY estado == 'entregado';
G = GROUP E BY ciudad;
R = FOREACH G GENERATE group AS ciudad, SUM(E.total) AS gastado;
O = ORDER R BY gastado DESC;
DUMP O;
@pregunta
Tercera vez que ves esta consulta. ¿Qué sale?
@explica
`(Madrid,130)`, `(Bilbao,110)` y `(Sevilla,60)`. `FOREACH ... GENERATE` es «para cada fila, saca esto». Cambia `SUM(E.total)` por `SUM(P.total)` y mira el error: en `G` no hay ninguna `P`.

@reto pig
**Cuántos pedidos tiene cada cliente**, sean del estado que sean, ordenados por nombre.
@inicio
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);

@pista
`GROUP P BY cliente`, después `FOREACH` con `group` y `COUNT(P)`, `ORDER` y `DUMP`.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
G = GROUP P BY cliente;
R = FOREACH G GENERATE group AS cliente, COUNT(P) AS n;
O = ORDER R BY cliente;
DUMP O;
@orden
@explica
A `COUNT` se le da la bolsa: `COUNT(P)`. `group` va en minúsculas, porque es el nombre del campo; `GROUP`, en mayúsculas, es la orden.

@texto
**Contar palabras** es el ejemplo clásico de Hadoop, y tiene dos piezas nuevas:

- `TOKENIZE(linea)` parte un texto en palabras y las mete en una bolsa.
- `FLATTEN(bolsa)` vuelca la bolsa: una fila por palabra. Es el `$unwind` de Pig.

@codigo pig
L = LOAD '/datos/notas.txt' AS (linea:chararray);
W = FOREACH L GENERATE FLATTEN(TOKENIZE(linea)) AS palabra;
G = GROUP W BY palabra;
R = FOREACH G GENERATE group, COUNT(W);
DUMP R;
@pregunta
El fichero tiene 3 líneas: «big data es mucho dato», «pig lee dato a dato» y «big big data». ¿Cuántas veces sale «big»? ¿Y «dato»?
@explica
Las dos, 3 veces. En MapReduce, el `FLATTEN` es el **map** (saca cada palabra con un 1) y el `GROUP` con `COUNT` es el **reduce** (junta las iguales y suma).

@reto pig
**Dinero por tipo de producto** (`ropa` y `calzado`), con precio × unidades, contando todas las líneas. De mayor a menor.
@inicio
L = LOAD '/datos/lineas.csv' USING PigStorage(',')
    AS (pedido:int, producto:chararray, tipo:chararray, precio:int, uds:int);

@pista
Primero calcula el importe de cada línea: `D = FOREACH L GENERATE tipo, precio * uds AS importe;`. Luego agrupa `D`.
@sol
L = LOAD '/datos/lineas.csv' USING PigStorage(',')
    AS (pedido:int, producto:chararray, tipo:chararray, precio:int, uds:int);
D = FOREACH L GENERATE tipo, precio * uds AS importe;
G = GROUP D BY tipo;
R = FOREACH G GENERATE group AS tipo, SUM(D.importe) AS dinero;
O = ORDER R BY dinero DESC;
DUMP O;
@orden
@explica
La cuenta va **antes** de agrupar. `SUM(L.precio * L.uds)` no funciona en Pig: `L.precio` es una bolsa entera y las bolsas no se multiplican.

# tres | big | b8 b11 b13 | La misma pregunta en tres lenguajes
Ropa vendida por ciudad, en Mongo, en Hive y en Pig.

@texto
Si ves que los tres hacen lo mismo, tienes un solo tema en vez de tres. Esta es la chuleta:

- **Filtrar filas:** `$match` · `WHERE` · `FILTER ... BY`
- **Agrupar:** `$group` con `_id` · `GROUP BY` · `GROUP ... BY`
- **Sumar y contar:** `$sum: "$x"` y `$sum: 1` · `SUM(x)` y `COUNT(*)` · `SUM(R.x)` y `COUNT(R)`
- **Filtrar montones:** otro `$match` detrás · `HAVING` · otro `FILTER` detrás
- **Abrir o unir:** `$unwind` y `$lookup` · `JOIN` · `FLATTEN` y `JOIN`
- **Ordenar:** `$sort: { x: -1 }` · `ORDER BY x DESC` · `ORDER R BY x DESC`

La pregunta, siempre la misma: **unidades de ropa por ciudad, solo las ciudades con más de 3, de mayor a menor**.

@reto mongo
En **Mongo**. Llama `uds` a la suma.
@inicio
db.pedidos.aggregate([

])
@pista
Cinco etapas: abrir la lista, dejar la ropa (`"lineas.tipo": "ropa"`), agrupar por `"$ciudad"`, dejar las de más de 3 y ordenar.
@sol
db.pedidos.aggregate([
  { $unwind: "$lineas" },
  { $match: { "lineas.tipo": "ropa" } },
  { $group: { _id: "$ciudad", uds: { $sum: "$lineas.uds" } } },
  { $match: { uds: { $gt: 3 } } },
  { $sort: { uds: -1 } }
])
@explica
Madrid 6; Sevilla, Bilbao y Valencia, 4. El `$match` de la ropa va **después** del `$unwind`: antes dejaría pasar pedidos enteros, con sus zapatillas incluidas.

@reto hive
En **Hive**, con las columnas `ciudad` y `uds`.
@inicio
SELECT
FROM pedidos p
JOIN lineas l ON l.pedido = p.id
@pista
`WHERE l.tipo = 'ropa'`, `GROUP BY p.ciudad`, `HAVING SUM(l.uds) > 3`.
@sol
SELECT p.ciudad, SUM(l.uds) AS uds
FROM pedidos p
JOIN lineas l ON l.pedido = p.id
WHERE l.tipo = 'ropa'
GROUP BY p.ciudad
HAVING SUM(l.uds) > 3
ORDER BY uds DESC;
@explica
Los mismos números. El orden de las cláusulas es fijo: `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.

@reto pig
En **Pig**. Tras un `JOIN`, si un campo está en las dos relaciones se distingue con `P::id`.
@inicio
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
L = LOAD '/datos/lineas.csv' USING PigStorage(',')
    AS (pedido:int, producto:chararray, tipo:chararray, precio:int, uds:int);

@pista
`F = FILTER L BY tipo == 'ropa';`, `J = JOIN P BY id, F BY pedido;`, `G = GROUP J BY ciudad;` y `SUM(J.uds)`. Después otro `FILTER`, `ORDER` y `DUMP`.
@sol
P = LOAD '/datos/pedidos.csv' USING PigStorage(',')
    AS (id:int, cliente:chararray, ciudad:chararray, fecha:chararray, estado:chararray, total:int);
L = LOAD '/datos/lineas.csv' USING PigStorage(',')
    AS (pedido:int, producto:chararray, tipo:chararray, precio:int, uds:int);
F = FILTER L BY tipo == 'ropa';
J = JOIN P BY id, F BY pedido;
G = GROUP J BY ciudad;
S = FOREACH G GENERATE group AS ciudad, SUM(J.uds) AS uds;
M = FILTER S BY uds > 3;
O = ORDER M BY uds DESC;
DUMP O;
@explica
Más líneas, las mismas ideas. Filtrar la ropa antes del `JOIN` hace que haya menos que unir.

@texto
**Ahora, sin ordenador.** Cierra la tapa, coge un folio y escribe las tres de memoria. Donde te atasques, vuelve a esa lección. En el examen no hay botón de ejecutar.
