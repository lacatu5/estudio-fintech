// Ejercicios de Big Data para hacer en papel. Salen de las prácticas, con otro enunciado y más cortos.
// g: grupo para el simulacro; f: qué se pide; d: de dónde sale; cri: un criterio, un punto.
const r = String.raw;

export const DATOS_BIG = {
  taps: { t: "Un documento de la colección taps", c: r`{
  _id: "GT30989/06/2/2025",
  billing: "February 2025",
  TOTAL: 16.72,
  Client: { DNI: "83383980X", Name: "Jaime",
            Surname: ["Aliaga", "Sanz"],  // con uno, es un texto
            Email: "jaime5@correo.com" },
  contract: { country: "France",
              product: { "monthly fee": 10, zapping: 5 } },
  Movies: [ { Title: "Lawrence of Arabia", "Viewing PCT": 99,
              Details: { Year: 1962, Country: "UK", Duration: 227,
                         Director: { Name: "David Lean" },
                         Cast: { Stars: [{ Player: "Claude Rains" }] },
                         Keywords: ["arab", "desert"] } } ],
  Series: [ { Title: "Lost", Season: 5, "Viewing PCT": 4 } ]
}` },
  cafe: { t: "Los dos ficheros del café", c: r`cafe.csv     barcode, tm, coffea, varietal, origen, ...
ventas.csv   id_venta, nombre, apellido, email, f_pedido, f_entrega, prod, cantidad, direccion

ventas.prod es el barcode del café vendido` },
  tv: { t: "La tabla de la práctica de Cassandra", c: r`CREATE TABLE consumo_cliente_mes (
  dni text, anio int, mes int,
  peliculas bigint, minutos_peliculas double,
  episodios bigint, minutos_series double,
  PRIMARY KEY ((dni, anio), mes)
);` },
};

const MQL = "Práctica MQL", PIG = "Práctica Hadoop", CAS = "Práctica Cassandra";
export const PAPEL_BIG = [
  // MongoDB
  { id: "pb-mongo-find", s: "b7", g: "mongo", f: "Escribe", ctx: "taps", d: MQL, e: "consulta 1",
    q: "Las cinco facturas más caras de clientes de Francia (<code>\"France\"</code>). Muestra solo el nombre del cliente y el total.",
    pi: "Es un <code>find</code> con dos huecos, qué busco y qué enseño, y detrás <code>sort</code> y <code>limit</code>.",
    sol: r`db.taps.find(
  { "contract.country": "France" },
  { _id: 0, "Client.Name": 1, TOTAL: 1 }
).sort({ TOTAL: -1 }).limit(5)`,
    cri: ["Filtra con <code>\"contract.country\"</code>, entre comillas porque lleva un punto", "Enseña solo los dos campos y quita <code>_id</code> con un 0", "Ordena de mayor a menor con <code>TOTAL: -1</code>", "Se queda con cinco usando <code>limit(5)</code>"],
    x: "<p>El primer hueco del <code>find</code> elige filas y el segundo elige columnas. <code>_id</code> sale siempre si no lo apagas tú.</p>" },
  { id: "pb-mongo-apellidos", s: "b7", g: "mongo", f: "Corrige", ctx: "taps", d: MQL, e: "consulta 1",
    q: "Debía dar el nombre y el DNI de los franceses con dos apellidos. Tiene tres fallos: escríbela bien.",
    cod: r`db.taps.find(
  { contract.country: "France", "Client.Surname": 2 },
  { _id: 0, "Client.Name", "Client.DNI" }
)`,
    sol: r`db.taps.find(
  { "contract.country": "France", "Client.Surname": { $size: 2 } },
  { _id: 0, "Client.Name": 1, "Client.DNI": 1 }
)`,
    cri: ["Pone comillas en <code>\"contract.country\"</code>", "Usa <code>{ $size: 2 }</code> para pedir una lista de dos elementos", "Añade <code>: 1</code> a los campos que se enseñan"],
    x: "<p><code>\"Client.Surname\": 2</code> busca el número 2, no dos apellidos. <code>$size</code> cuenta los elementos de una lista.</p>" },
  { id: "pb-mongo-regex", s: "b7", g: "mongo", f: "Escribe", ctx: "taps", d: MQL, e: "consulta 2",
    q: "Los correos, sin repetir, que empiezan por «j» y cuyo usuario (lo que va antes de la @) termina en una cifra.",
    pi: "En una expresión regular, <code>^</code> es el principio, <code>\\d</code> una cifra y <code>.*</code> cualquier cosa en medio.",
    sol: r`db.taps.distinct("Client.Email", { "Client.Email": /^j.*\d@/ })`,
    cri: ["Usa <code>distinct</code> para no repetir", "Ancla el principio con <code>^j</code>", "Pide una cifra justo antes de la arroba: <code>\\d@</code>", "Deja sitio en medio con <code>.*</code>"],
    x: "<p>Un cliente tiene una factura por mes, así que su correo sale muchas veces: por eso <code>distinct</code> y no <code>find</code>.</p>" },
  { id: "pb-mongo-keywords", s: "b8", g: "mongo", f: "Escribe", ctx: "taps", d: MQL, e: "consulta 3",
    q: "Las cinco palabras clave (<code>Keywords</code>) más repetidas entre todas las películas vistas, con cuántas veces sale cada una.",
    pi: "<code>Keywords</code> es una lista dentro de otra lista. Hay que abrir primero <code>Movies</code> y después <code>Keywords</code>.",
    sol: r`db.taps.aggregate([
  { $unwind: "$Movies" },
  { $unwind: "$Movies.Details.Keywords" },
  { $group: { _id: "$Movies.Details.Keywords", veces: { $sum: 1 } } },
  { $sort: { veces: -1 } },
  { $limit: 5 }
])`,
    cri: ["Abre <code>Movies</code> con <code>$unwind</code>", "Abre después <code>Movies.Details.Keywords</code>", "Agrupa por la palabra y cuenta con <code>{ $sum: 1 }</code>", "Ordena de mayor a menor y corta en cinco, en ese orden"],
    x: "<p>Cada <code>$unwind</code> convierte una lista en documentos sueltos. Cuando ya hay uno por palabra, contar es sumar 1 por documento.</p>" },
  { id: "pb-mongo-zapping", s: "b8", g: "mongo", f: "Explica", ctx: "taps", d: MQL, e: "consulta 4",
    q: "Di qué pregunta responde este código y qué hace cada paso.",
    cod: r`db.taps.aggregate([
  { $unwind: "$Movies" },
  { $project: { titulo: "$Movies.Title",
                zapping: { $lt: ["$Movies.Viewing PCT", "$contract.product.zapping"] } } },
  { $match: { zapping: true } },
  { $group: { _id: "$titulo", n: { $sum: 1 } } },
  { $sort: { n: -1 } },
  { $limit: 10 }
])`,
    txt: "<p>Las diez películas que más gente dejó a medias enseguida. <code>$unwind</code> crea un documento por película vista. <code>$project</code> se queda con el título y calcula si se vio menos porcentaje que el límite de zapping del contrato. <code>$match</code> deja solo las que lo cumplen. <code>$group</code> cuenta por título. Por último, ordena de más a menos y se queda con diez.</p>",
    cri: ["Dice que son las diez películas con más zapping", "Explica que <code>$unwind</code> da un documento por película vista", "Explica que <code>$lt</code> compara dos campos del mismo documento", "Explica que <code>$group</code> cuenta cuántas veces por título", "Dice que <code>$sort</code> va antes de <code>$limit</code> y por qué: cortar antes daría diez cualesquiera"],
    x: "<p>Empieza siempre por la pregunta que responde y después ve paso a paso. Es lo que más puntos asegura.</p>" },
  { id: "pb-mongo-zapping-roto", s: "b12", g: "mongo", f: "Corrige", ctx: "taps", d: MQL, e: "consulta 4",
    q: "Debía dar las diez series con más zapping. Tiene cuatro fallos: escríbela bien.",
    cod: r`db.taps.aggregate([
  { $match: { "Series.Viewing PCT": { $lt: "$contract.product.zapping" } } },
  { $unwind: "Series" },
  { $group: { _id: "$Series.Title", n: { $count: 1 } } },
  { $limit: 10 },
  { $sort: { n: -1 } }
])`,
    sol: r`db.taps.aggregate([
  { $unwind: "$Series" },
  { $match: { $expr: { $lt: ["$Series.Viewing PCT", "$contract.product.zapping"] } } },
  { $group: { _id: "$Series.Title", n: { $sum: 1 } } },
  { $sort: { n: -1 } },
  { $limit: 10 }
])`,
    cri: ["Pone el dólar en <code>$unwind: \"$Series\"</code> y lo hace antes de filtrar", "Compara dos campos con <code>$expr</code> (o con un <code>$project</code> previo)", "Cuenta con <code>{ $sum: 1 }</code>", "Ordena antes de cortar"],
    x: "<p>Dentro de un <code>$match</code> normal, <code>\"$contract…\"</code> es solo un texto. Para comparar un campo con otro hace falta <code>$expr</code>.</p>" },
  { id: "pb-mongo-actores", s: "b12", g: "mongo", f: "Completa", ctx: "taps", d: MQL, e: "consulta 5",
    q: "Directores que actúan en sus propias películas, con cuántas películas distintas. Escribe lo que falta en los huecos 1 a 4.",
    cod: r`db.taps.aggregate([
  { $unwind: "$Movies" },
  { $group: { _id: "$Movies.Title", d: { $first: "$Movies.Details" } } },
  { ___1___: "$d.Cast.Stars" },
  { $match: { $expr: { ___2___: ["$d.Director.Name", "$d.Cast.Stars.Player"] } } },
  { $group: { _id: ___3___, peliculas: { ___4___: 1 } } }
])`,
    sol: r`1  $unwind
2  $eq
3  "$d.Director.Name"
4  $sum`,
    cri: ["1: <code>$unwind</code>, porque los actores son una lista", "2: <code>$eq</code>, compara director y actor", "3: <code>\"$d.Director.Name\"</code>, con comillas y dólar", "4: <code>$sum</code>, para contar"],
    x: "<p>El primer <code>$group</code> está para que cada película cuente una sola vez, aunque la hayan visto mil personas.</p>" },
  { id: "pb-mongo-media", s: "b8", g: "mongo", f: "Escribe", ctx: "taps", d: MQL, e: "consulta 8",
    q: "Porcentaje medio de visionado de las películas según su país de producción (<code>Details.Country</code>). Solo países con al menos 20 visionados, de mayor a menor media.",
    pi: "El filtro de «al menos 20» se hace sobre grupos ya contados, así que el <code>$match</code> va después del <code>$group</code>.",
    sol: r`db.taps.aggregate([
  { $unwind: "$Movies" },
  { $group: { _id: "$Movies.Details.Country",
              media: { $avg: "$Movies.Viewing PCT" },
              n: { $sum: 1 } } },
  { $match: { n: { $gte: 20 } } },
  { $sort: { media: -1 } }
])`,
    cri: ["Abre <code>Movies</code> antes de agrupar", "Agrupa por <code>\"$Movies.Details.Country\"</code>", "Calcula la media con <code>$avg</code> y cuenta con <code>$sum: 1</code>", "Filtra <code>n</code> después de agrupar", "Ordena por la media con <code>-1</code>"],
    x: "<p>Es la consulta 8 cambiando director por país. En SQL, ese segundo <code>$match</code> sería un <code>HAVING</code>.</p>" },
  { id: "pb-mongo-mapreduce", s: "b3", g: "mongo", f: "Escribe", ctx: "taps", d: MQL, e: "consulta 7",
    q: "Con <code>mapReduce</code>: ingresos (<code>TOTAL</code>) y número de facturas por país. Guarda el resultado en <code>ingresos_pais</code>.",
    pi: "<code>map</code> emite una pareja (clave, valor) por factura. <code>reduce</code> recibe una clave con su lista de valores y los suma.",
    sol: r`var mapa = function () {
  emit(this.contract.country, { ingresos: this.TOTAL, n: 1 });
};
var reduce = function (pais, valores) {
  var r = { ingresos: 0, n: 0 };
  valores.forEach(function (v) {
    r.ingresos += v.ingresos;
    r.n += v.n;
  });
  return r;
};
db.taps.mapReduce(mapa, reduce, { out: "ingresos_pais" })`,
    cri: ["<code>map</code> emite el país como clave, con <code>this</code>", "<code>reduce</code> recorre la lista y acumula las dos cosas", "Suma <code>v.n</code>, no <code>valores.length</code>", "<code>reduce</code> devuelve la misma forma que emite <code>map</code>", "Llama a <code>mapReduce</code> con <code>out</code>"],
    x: "<p>Mongo puede volver a pasar por <code>reduce</code> resultados que ya había sumado. Por eso debe devolver lo mismo que recibe, y contar con <code>length</code> saldría mal.</p>" },
  { id: "pb-mongo-mediareduce", s: "b3", g: "mongo", f: "Corrige", ctx: "taps", d: MQL, e: "consulta 8",
    q: "Quiere el porcentaje medio de visionado por director, pero a veces sale mal. Di por qué y escribe el <code>map</code>, el <code>reduce</code> y el <code>finalize</code> correctos.",
    cod: r`var mapa = function () {
  this.Movies.forEach(function (m) {
    emit(m.Details.Director.Name, m["Viewing PCT"]);
  });
};
var reduce = function (director, valores) {
  return Array.sum(valores) / valores.length;
};`,
    sol: r`var mapa = function () {
  if (!this.Movies) return;
  this.Movies.forEach(function (m) {
    emit(m.Details.Director.Name, { suma: m["Viewing PCT"], n: 1 });
  });
};
var reduce = function (director, valores) {
  var r = { suma: 0, n: 0 };
  valores.forEach(function (v) { r.suma += v.suma; r.n += v.n; });
  return r;
};
var finalize = function (director, r) { return r.suma / r.n; };`,
    cri: ["Explica que la media de medias no es la media de todo", "Emite la suma y el contador por separado", "<code>reduce</code> solo suma, no divide", "Divide al final, en <code>finalize</code>", "Protege el caso de los clientes sin <code>Movies</code>"],
    x: "<p>Ejemplo: 10, 20 y 60 dan media 30. Si primero haces la media de 10 y 20 (15) y luego la de 15 y 60, sale 37,5.</p>" },
  { id: "pb-mongo-update", s: "b7", g: "mongo", f: "Escribe", ctx: "taps", d: "Clase de MongoDB", e: "modificar datos",
    q: "Sube 2 euros la cuota mensual (<code>\"monthly fee\"</code>) a todos los contratos de Francia y, de paso, ponles un campo <code>revisado</code> a <code>true</code>.",
    pi: "Son muchos documentos, así que <code>updateMany</code>. Sumar a un número es <code>$inc</code> y poner un valor es <code>$set</code>.",
    sol: r`db.taps.updateMany(
  { "contract.country": "France" },
  { $inc: { "contract.product.monthly fee": 2 },
    $set: { revisado: true } }
)`,
    cri: ["Usa <code>updateMany</code>, no <code>updateOne</code>", "El primer hueco es el filtro por país", "Suma con <code>$inc</code>", "Pone el campo nuevo con <code>$set</code>"],
    x: "<p>El filtro va primero y el cambio después. Sin <code>$set</code> ni <code>$inc</code>, Mongo no acepta el cambio en <code>updateMany</code>.</p>" },

  // Pig
  { id: "pb-pig-palabras", s: "b11", g: "pig", f: "Escribe", d: PIG, e: "ejercicio 1",
    q: "En Pig, las diez palabras más repetidas del Cantar de Mío Cid. El texto está en <code>miocid.txt</code>. Pasa todo a minúsculas y guarda el resultado en <code>top10</code>.",
    pi: "Cargar líneas, partirlas en palabras, agrupar, contar, ordenar, cortar y guardar. Una línea de Pig para cada verbo.",
    sol: r`lineas   = LOAD 'miocid.txt' USING TextLoader() AS (linea:chararray);
palabras = FOREACH lineas GENERATE FLATTEN(TOKENIZE(LOWER(linea))) AS palabra;
grupos   = GROUP palabras BY palabra;
cuenta   = FOREACH grupos GENERATE group AS palabra, COUNT(palabras) AS n;
orden    = ORDER cuenta BY n DESC;
top      = LIMIT orden 10;
STORE top INTO 'top10';`,
    cri: ["Carga el fichero con <code>LOAD</code> y le da nombre al campo", "Parte en palabras con <code>TOKENIZE</code> y las suelta con <code>FLATTEN</code>", "Agrupa por palabra", "Cuenta con <code>COUNT(palabras)</code>, el nombre de la relación agrupada", "Ordena, corta en diez y guarda con <code>STORE</code>"],
    x: "<p><code>TOKENIZE</code> mete las palabras de una línea en una bolsa. <code>FLATTEN</code> vacía la bolsa: una palabra por fila.</p>" },
  { id: "pb-pig-verbos", s: "b11", g: "pig", f: "Explica", d: PIG, e: "ejercicio 1",
    q: "<code>palabras</code> tiene una palabra por fila. Di qué calcula este código y qué hay en cada relación. ¿Qué saldría con: amar, casa, ver, dar?",
    cod: r`t = FOREACH palabras GENERATE REGEX_EXTRACT(palabra, '^.*(ar|er|ir)$', 1) AS fin;
i = FILTER t BY fin IS NOT NULL;
g = GROUP i BY fin;
r = FOREACH g GENERATE group, COUNT(i);
DUMP r;`,
    txt: "<p>Cuenta cuántas palabras acaban en ar, er e ir. <code>t</code> guarda solo la terminación, o nulo si no acaba así. <code>i</code> quita los nulos. <code>g</code> tiene una fila por terminación, con una bolsa dentro. <code>r</code> cuenta cada bolsa y <code>DUMP</code> lo enseña.</p><p>Con esas cuatro palabras sale <code>(ar,2)</code> y <code>(er,1)</code>.</p>",
    cri: ["Dice que cuenta palabras por terminación ar, er, ir", "Explica que «casa» da nulo y se elimina en el <code>FILTER</code>", "Explica que <code>GROUP</code> deja una bolsa por terminación", "Acierta el resultado: ar 2 y er 1, sin fila para ir"],
    x: "<p>El 1 de <code>REGEX_EXTRACT</code> pide lo que encaja en el primer paréntesis. Ojo: «lugar» también contaría, aunque no sea un verbo.</p>" },
  { id: "pb-pig-origen", s: "b11", g: "pig", f: "Escribe", ctx: "cafe", d: PIG, e: "ejercicio 2",
    q: "En Pig, unidades vendidas y número de ventas de cada país de origen del café. Solo los que pasen de 1000 unidades. Muéstralo por pantalla.",
    pi: "Carga los dos ficheros con <code>PigStorage(',')</code>, únelos por el código del café, agrupa por origen y filtra al final.",
    sol: r`cafe   = LOAD 'cafe.csv' USING PigStorage(',') AS
           (barcode:chararray, tm:chararray, coffea:chararray,
            varietal:chararray, origen:chararray);
ventas = LOAD 'ventas.csv' USING PigStorage(',') AS
           (id_venta:chararray, nombre:chararray, apellido:chararray,
            email:chararray, f_pedido:chararray, f_entrega:chararray,
            prod:chararray, cantidad:int);
cruce  = JOIN ventas BY prod, cafe BY barcode;
grupos = GROUP cruce BY cafe::origen;
total  = FOREACH grupos GENERATE group AS origen,
           SUM(cruce.ventas::cantidad) AS unidades, COUNT(cruce) AS n;
sale   = FILTER total BY unidades > 1000;
DUMP sale;`,
    cri: ["Carga los dos ficheros con <code>PigStorage(',')</code> y pone <code>cantidad:int</code>", "Une con <code>JOIN ventas BY prod, cafe BY barcode</code>", "Agrupa por el origen", "Usa <code>SUM</code> y <code>COUNT</code> sobre la relación agrupada", "Filtra después de sumar y termina con <code>DUMP</code>"],
    x: "<p>No hace falta declarar los campos del final que no usas. Tras un <code>JOIN</code>, <code>cafe::origen</code> quiere decir «el origen que venía de cafe».</p>" },
  { id: "pb-pig-roto", s: "b11", g: "pig", f: "Corrige", ctx: "cafe", d: PIG, e: "ejercicio 2",
    q: "Debía guardar las unidades vendidas de cada producto, solo de pedidos de más de 5 unidades. Tiene cuatro fallos: escríbelo bien.",
    cod: r`v = LOAD 'ventas.csv' USING PigStorage() AS
      (id_venta:chararray, nombre:chararray, apellido:chararray, email:chararray,
       f_pedido:chararray, f_entrega:chararray, prod:chararray, cantidad:int);
g = GROUP v BY prod;
f = FILTER v BY cantidad > 5;
r = FOREACH g GENERATE prod, SUM(cantidad);
STORE r 'unidades';`,
    sol: r`v = LOAD 'ventas.csv' USING PigStorage(',') AS
      (id_venta:chararray, nombre:chararray, apellido:chararray, email:chararray,
       f_pedido:chararray, f_entrega:chararray, prod:chararray, cantidad:int);
f = FILTER v BY cantidad > 5;
g = GROUP f BY prod;
r = FOREACH g GENERATE group AS prod, SUM(f.cantidad) AS unidades;
STORE r INTO 'unidades';`,
    cri: ["Pone la coma en <code>PigStorage(',')</code>: sin ella separa por tabuladores", "Filtra antes de agrupar, y agrupa <code>f</code> en vez de <code>v</code>", "Usa <code>group</code> y <code>SUM(f.cantidad)</code> tras el <code>GROUP</code>", "Añade <code>INTO</code> al <code>STORE</code>"],
    x: "<p>Después de un <code>GROUP</code> cada fila tiene dos cosas: <code>group</code>, que es la clave, y una bolsa con el nombre de la relación. <code>cantidad</code> está dentro de la bolsa.</p>" },
  { id: "pb-pig-distinct", s: "b11", g: "pig", f: "Completa", ctx: "cafe", d: PIG, e: "ejercicio 2",
    q: "<code>detalle</code> une ventas y cafés y tiene <code>origen</code>, <code>varietal</code>, <code>email</code> y <code>cantidad</code>. Falta código para sacar, por origen, varietales distintos, clientes distintos y unidades. Escribe los huecos 1 a 5.",
    cod: r`p = GROUP detalle BY ___1___;
m = FOREACH p {
      va = ___2___ detalle.varietal;
      cl = DISTINCT detalle.___3___;
      GENERATE ___4___ AS origen, COUNT(va) AS varietales,
               COUNT(cl) AS clientes, ___5___(detalle.cantidad) AS unidades;
    };`,
    sol: r`1  origen
2  DISTINCT
3  email
4  group
5  SUM`,
    cri: ["1: <code>origen</code>", "2: <code>DISTINCT</code>", "3: <code>email</code>, que identifica a cada cliente", "4: <code>group</code>", "5: <code>SUM</code>"],
    x: "<p>Entre llaves, el <code>FOREACH</code> puede trabajar la bolsa de cada grupo antes de contarla. Es el equivalente a <code>COUNT(DISTINCT …)</code>.</p>" },

  // Hive
  { id: "pb-hive-tabla", s: "b13", g: "hive", f: "Escribe", d: PIG, e: "ejercicio 3",
    q: "En Hive: crea la base de datos <code>tienda</code> y dentro una tabla <code>cafe</code> con <code>barcode</code>, <code>varietal</code>, <code>origen</code> y <code>precio</code> (con decimales). Los campos van separados por comas y el fichero tiene cabecera. Carga <code>/datos/cafe.csv</code>, que está en tu ordenador.",
    pi: "Son cuatro órdenes: crear la base, usarla, crear la tabla diciendo cómo es el fichero, y cargar.",
    sol: r`CREATE DATABASE tienda;
USE tienda;
CREATE TABLE cafe (
  barcode  STRING,
  varietal STRING,
  origen   STRING,
  precio   DOUBLE
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ','
STORED AS TEXTFILE
TBLPROPERTIES ('skip.header.line.count'='1');
LOAD DATA LOCAL INPATH '/datos/cafe.csv' INTO TABLE cafe;`,
    cri: ["Crea la base y la usa", "Da tipos correctos: <code>STRING</code> y <code>DOUBLE</code>", "Dice que separa por comas: <code>ROW FORMAT DELIMITED FIELDS TERMINATED BY ','</code>", "Se salta la cabecera (o la filtra después)", "Carga con <code>LOAD DATA LOCAL INPATH … INTO TABLE</code>"],
    x: "<p><code>LOCAL</code> quiere decir que el fichero está en tu máquina. Sin <code>LOCAL</code>, Hive lo busca en HDFS y lo mueve.</p>" },
  { id: "pb-hive-origen", s: "b13", g: "hive", f: "Escribe", ctx: "cafe", d: PIG, e: "ejercicio 3",
    q: "En Hive, con las tablas <code>cafe</code> y <code>ventas</code>: de cada origen, cuántos varietales distintos se han vendido, cuántas ventas hay y cuántas unidades. Solo orígenes con 100 ventas o más, de más a menos unidades.",
    pi: "<code>JOIN</code> para unir, <code>GROUP BY</code> para agrupar y <code>HAVING</code> para filtrar grupos.",
    sol: r`SELECT c.origen,
       COUNT(DISTINCT c.varietal) AS varietales,
       COUNT(*) AS n_ventas,
       SUM(v.cantidad) AS unidades
FROM cafe c JOIN ventas v ON c.barcode = v.prod
GROUP BY c.origen
HAVING COUNT(*) >= 100
ORDER BY unidades DESC;`,
    cri: ["Une las tablas por <code>c.barcode = v.prod</code>", "Agrupa por origen", "Cuenta varietales con <code>COUNT(DISTINCT …)</code>", "Saca ventas con <code>COUNT(*)</code> y unidades con <code>SUM</code>", "Filtra con <code>HAVING</code> y ordena con <code>DESC</code>"],
    x: "<p>Es el ejercicio de la práctica con menos columnas. <code>WHERE</code> filtra filas antes de agrupar y <code>HAVING</code> filtra grupos ya hechos.</p>" },
  { id: "pb-hive-roto", s: "b13", g: "hive", f: "Corrige", ctx: "cafe", d: PIG, e: "ejercicio 3",
    q: "Debía dar los clientes (por correo) con más de 3 ventas en 2013 y sus unidades. Tiene cuatro fallos: escríbela bien. <code>f_pedido</code> es un texto como <code>2013-09-01</code>.",
    cod: r`SELECT email, nombre, COUNT(*) AS n, SUM(cantidad) AS unidades
FROM ventas
WHERE f_pedido = '2013' AND COUNT(*) > 3
ORDER BY unidades DESC
GROUP BY email;`,
    sol: r`SELECT email, COUNT(*) AS n, SUM(cantidad) AS unidades
FROM ventas
WHERE f_pedido LIKE '2013%'
GROUP BY email
HAVING COUNT(*) > 3
ORDER BY unidades DESC;`,
    cri: ["Pasa <code>COUNT(*) &gt; 3</code> a un <code>HAVING</code>", "Quita <code>nombre</code> del <code>SELECT</code> o lo añade al <code>GROUP BY</code>", "Busca el año con <code>LIKE '2013%'</code> o con <code>YEAR(f_pedido) = 2013</code>", "Pone <code>GROUP BY</code> antes de <code>ORDER BY</code>"],
    x: "<p>El orden se escribe siempre igual: <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>GROUP BY</code>, <code>HAVING</code>, <code>ORDER BY</code>.</p>" },
  { id: "pb-hive-ratio", s: "b13", g: "hive", f: "Explica", d: PIG, e: "ejercicio 4",
    q: "<code>por_varietal</code> tiene una fila por origen y varietal con sus ventas <code>n</code>. ¿Qué hace esta consulta? ¿Qué sale si en Kenia hay SL28 con 30 y Ruiru con 10, y en Cuba solo Typica con 8?",
    cod: r`WITH t AS (
  SELECT origen, varietal, n,
         SUM(n)   OVER (PARTITION BY origen) AS total,
         COUNT(*) OVER (PARTITION BY origen) AS cuantos
  FROM por_varietal
)
SELECT origen, varietal, ROUND(100.0 * n / total, 2) AS pct
FROM t
WHERE cuantos > 1
ORDER BY origen, varietal;`,
    txt: "<p>Qué porcentaje de las ventas de su país supone cada varietal, solo en países con más de un varietal. La parte del <code>WITH</code> añade a cada fila el total del país y cuántos varietales tiene, sin juntar filas. Después divide, quita los países de uno solo y ordena.</p><p>Sale Kenia Ruiru 25 y Kenia SL28 75. Cuba no sale.</p>",
    cri: ["Dice que es el porcentaje de cada varietal sobre las ventas de su país", "Explica que <code>OVER (PARTITION BY)</code> calcula por país sin perder filas", "Explica que <code>WITH</code> crea una tabla temporal con nombre", "Acierta 25 y 75", "Dice que Cuba desaparece por <code>cuantos &gt; 1</code>"],
    x: "<p>Con <code>GROUP BY</code> quedaría una fila por país y ya no podrías dividir varietal entre total. Con una ventana sí.</p>" },
  { id: "pb-hive-ratio-hueco", s: "b13", g: "hive", f: "Completa", ctx: "cafe", d: PIG, e: "ejercicio 4",
    q: "Porcentaje que supone cada varietal en las ventas de su origen. Escribe los huecos 1 a 5.",
    cod: r`WITH p AS (
  SELECT c.origen, c.varietal, ___1___ AS n
  FROM cafe c JOIN ventas v ON ___2___
  GROUP BY ___3___
)
SELECT origen, varietal,
       ROUND(100.0 * n / SUM(n) ___4___ (___5___ origen), 2) AS pct
FROM p;`,
    sol: r`1  COUNT(*)
2  c.barcode = v.prod
3  c.origen, c.varietal
4  OVER
5  PARTITION BY`,
    cri: ["1: <code>COUNT(*)</code>", "2: <code>c.barcode = v.prod</code>", "3: las dos columnas, <code>c.origen, c.varietal</code>", "4: <code>OVER</code>", "5: <code>PARTITION BY</code>"],
    x: "<p>Primero se cuenta por origen y varietal. Después, la ventana suma dentro de cada origen para poder dividir.</p>" },
  { id: "pb-hive-pig", s: "b13", g: "hive", f: "Escribe", ctx: "cafe", d: PIG, e: "ejercicios 2 y 3",
    q: "La práctica pedía lo mismo en Pig y en Hive. Traduce este Pig a una sola consulta de Hive.",
    cod: r`a = FILTER cafe BY coffea == 'Arabica';
b = GROUP a BY origen;
c = FOREACH b GENERATE group AS origen, COUNT(a) AS n;
d = FILTER c BY n >= 5;
e = ORDER d BY n DESC;
f = LIMIT e 3;
DUMP f;`,
    sol: r`SELECT origen, COUNT(*) AS n
FROM cafe
WHERE coffea = 'Arabica'
GROUP BY origen
HAVING COUNT(*) >= 5
ORDER BY n DESC
LIMIT 3;`,
    cri: ["El primer <code>FILTER</code> pasa a <code>WHERE</code>", "<code>GROUP</code> y <code>FOREACH</code> pasan a <code>GROUP BY</code> y <code>COUNT(*)</code>", "El segundo <code>FILTER</code> pasa a <code>HAVING</code>", "Mantiene <code>ORDER BY n DESC</code> y <code>LIMIT 3</code>"],
    x: "<p>Hay dos <code>FILTER</code> y no son iguales: el de antes de agrupar es <code>WHERE</code> y el de después es <code>HAVING</code>.</p>" },

  // Cassandra
  { id: "pb-cass-clave", s: "b10", g: "cass", f: "Explica", ctx: "tv", d: CAS, e: "informe de cliente",
    q: "Explica cada parte de <code>PRIMARY KEY ((dni, anio), mes)</code>: qué decide el nodo, qué ordena y por qué se puede pedir un rango de meses pero no un rango de años.",
    txt: "<p><code>(dni, anio)</code> es la clave de partición: decide en qué nodo están los datos, y todas las filas de un cliente y un año van juntas. <code>mes</code> es la clave de agrupación: ordena las filas dentro de esa partición. Se puede pedir un rango de meses porque están seguidos y ordenados. Un rango de años no, porque cada año es otra partición y Cassandra necesita el valor exacto para saber a qué nodo ir.</p>",
    cri: ["<code>(dni, anio)</code> es la clave de partición y decide el nodo", "<code>mes</code> es la clave de agrupación y ordena dentro de la partición", "El rango de meses vale porque están juntos y ordenados", "El de años no, porque la partición se busca por valor exacto"],
    x: "<p>Truco: lo que va en el paréntesis de dentro se pregunta con <code>=</code>. Lo de fuera admite <code>&gt;=</code> y <code>&lt;=</code>.</p>" },
  { id: "pb-cass-consulta", s: "b10", g: "cass", f: "Escribe", ctx: "tv", d: CAS, e: "informe de cliente",
    q: "Total de películas y de minutos de película del cliente <code>83383980X</code> en el primer trimestre de 2016.",
    pi: "Pon con <code>=</code> toda la clave de partición y después el rango de meses.",
    sol: r`SELECT SUM(peliculas) AS peliculas,
       SUM(minutos_peliculas) AS minutos
FROM consumo_cliente_mes
WHERE dni = '83383980X' AND anio = 2016
  AND mes >= 1 AND mes <= 3;`,
    cri: ["Da la clave de partición entera: <code>dni</code> y <code>anio</code>", "Pone el DNI entre comillas simples y el año sin comillas", "Usa un rango en <code>mes</code>", "Suma las dos columnas con <code>SUM</code>"],
    x: "<p>Se parece a SQL, pero aquí la tabla se diseñó para esta pregunta. Por eso no hay ningún <code>JOIN</code>.</p>" },
  { id: "pb-cass-rota", s: "b10", g: "cass", f: "Corrige", ctx: "tv", d: CAS, e: "informe de cliente",
    q: "Las dos consultas dan error. Di por qué y arréglalas: la primera quiere febrero y marzo de 2016 y la segunda, enero de 2016.",
    cod: r`SELECT mes, peliculas FROM consumo_cliente_mes
WHERE dni = '83383980X' AND mes >= 2 AND mes <= 3;

SELECT mes, episodios FROM consumo_cliente_mes
WHERE dni = "83383980X" AND anio = 2016 AND mes = 1;`,
    sol: r`SELECT mes, peliculas FROM consumo_cliente_mes
WHERE dni = '83383980X' AND anio = 2016 AND mes >= 2 AND mes <= 3;

SELECT mes, episodios FROM consumo_cliente_mes
WHERE dni = '83383980X' AND anio = 2016 AND mes = 1;`,
    cri: ["Ve que a la primera le falta <code>anio</code>, parte de la clave de partición", "Añade <code>anio = 2016</code> y no <code>ALLOW FILTERING</code>", "Ve que los textos en CQL llevan comillas simples", "Escribe bien las dos"],
    x: "<p><code>ALLOW FILTERING</code> haría que la primera funcionara recorriendo muchos nodos. En una tabla grande es justo lo que se quiere evitar.</p>" },
  { id: "pb-cass-tabla", s: "b10", g: "cass", f: "Completa", d: CAS, e: "informe País-2-País",
    q: "La tabla guarda cuánto se ven en cada país las películas de un país productor, día a día. Se pregunta siempre por país productor, año y mes, y a veces por un rango de días. Escribe los huecos 1 a 4.",
    cod: r`CREATE ___1___ consumo_paises_dia (
  pais_produccion text, anio int, mes int, dia date,
  pais_visualizacion text, visualizaciones bigint,
  PRIMARY KEY ((___2___), ___3___, pais_visualizacion)
);
SELECT dia, visualizaciones FROM consumo_paises_dia
WHERE pais_produccion = 'USA' AND anio = 2016 AND mes = 2
  AND ___4___;                    -- del 1 al 10 de febrero`,
    sol: r`1  TABLE
2  pais_produccion, anio, mes
3  dia
4  dia >= '2016-02-01' AND dia <= '2016-02-10'`,
    cri: ["1: <code>TABLE</code>", "2: las tres columnas por las que siempre se pregunta", "3: <code>dia</code>, para poder pedir rangos", "4: el rango de días, con la fecha entre comillas simples"],
    x: "<p>El método es siempre el mismo: lo que se pregunta con <code>=</code> va en la partición, y lo que se pide por rango va justo después.</p>" },
].map((x) => ({ ...x, k: "papel" }));
