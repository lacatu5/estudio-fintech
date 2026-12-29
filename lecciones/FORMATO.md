# Cómo se escribe un capítulo

Público: alumno de máster que casi no sabe programar y tiene examen de C++ EN PAPEL. Explicar como a alguien que no sabe nada,
en castellano de España, frases cortas, sin jerga sin explicar, sin raya larga (—), sin palabras de relleno.
Ejemplo de referencia obligatorio: `copia.js` + `copia.txt` y `asignacion.js` + `asignacion.txt`. Léelos antes de empezar.
El ejemplo de clase es SIEMPRE `vecnum` (vector de números: `buffer_`, `tamanyo_`) cuando el tema lo permita.
El temario del curso está en `../app/src/contenido/diapositivas/*.md` y `../app/src/contenido/laboratorio/cpp.md`
(notación del curso: respétala, p. ej. Amdahl con F y S').

Cada capítulo `<nombre>` son 4 ficheros (el reto es opcional): `<nombre>.js`, `<nombre>.txt`, `<nombre>.meta.json`, `retos/<nombre>.md`.

## <nombre>.txt: el guion
Una línea por paso, en el mismo orden que `S`. 9 a 13 pasos, 35 a 55 palabras cada uno (3 a 5 minutos). Si no cabe, el tema se parte en dos lecciones.
Orden: enlace con la lección anterior, para qué sirve, cómo funciona con un ejemplo entero, fallo típico, lo que piden en el examen, resumen y puente a la siguiente.
Una idea por paso. Cada palabra nueva se explica al salir. Mismas imágenes en todas: variable = caja, puntero = papel con una dirección, bloque de memoria = trastero alquilado.
Lo lee una voz sintética: números y símbolos con letras ("cinco", "igual a"). Si en pantalla debe verse distinto de como se dice,
`mostrado|dicho` (una sola palabra a cada lado): `b|be`, `v|ve`, `x|equis`, `std::move|muv`. Evita siglas y código largo en el guion.
El último paso es siempre "Te toca. Completa los N huecos sin mirar atrás."

## <nombre>.js
Define `const C1=[...]` (líneas de código, máximo 9 líneas de 48 caracteres), `const CODES=[C1,...]` (todos los códigos usados),
`const L={...}` y `const S=[...]`. Solo JavaScript plano, sin DOM.
Color de quién es cada cosa dentro del código: `{a:texto}` azul, `{b:texto}` naranja, `{x:texto}` gris, `{c:texto}` comentario tenue.
Dentro de una marca no puede haber llaves.

### L
- `lugar`: texto de cabecera. `zonas:['Izquierda','Derecha']`: rótulos del dibujo (p. ej. ['Pila','Montón'], ['Hilos','Memoria compartida']).
- `avisos`: opcional `{free:'...',boom:'...',leak:'...'}`, textos de los tres estados de bloque (por defecto Liberado / Doble liberación / Sin dueño: fuga).
- `objs:{id:[fila%, 'a'|'b'|'x', rótulo]}`: tarjetas de la izquierda. Máximo 3. id = UNA letra minúscula. Filas: [36,78] con dos, [30,58.5,87] con tres.
  La tarjeta enseña el nombre grande (`n<id>`), el rótulo pequeño (por defecto `buffer_`) y el valor (`d<id>`, máximo 9 caracteres).
- `blks:{ID:[fila%, 'dirección o título', 'a'|'b'|'x', casillas, base, txt]}`: grupos de casillas a la derecha. ID = UNA letra MAYÚSCULA.
  El ancho es casillas/base del total (base por defecto 3, máximo 6 casillas). `txt:true` para casillas con palabras (letra menor;
  máximo 7 caracteres por casilla con 3 casillas, 12 con 2). El título va encima del grupo, en letra mono, máximo 24 caracteres.
- `def`: estado por defecto, siempre con `code:C1` y los valores iniciales `x<ID>:[...]` (cadenas).
- `portada`: estado que se ve antes de empezar.
- `huecos`: líneas de código con 3 a 6 huecos `⟦respuesta|qué se pide⟧`. Respuesta corta (máximo 16 caracteres), sin `|`.
  Se compara ignorando espacios y `this->`. Si hay varias válidas: `⟦1-f¦(1-f)|...⟧`.
- `pista`: frase que sale si falla.

### Estado (lo que cambia cada paso)
`<id>`:1 muestra la tarjeta · `<ID>`:1 muestra el grupo · `p<id>`:'A' flecha de la tarjeta al grupo (0 la quita) · `n<id>` nombre ·
`d<id>` valor · `x<ID>` casillas ('?' = vacía, sale tenue) · `k<ID>`:['a','b',...] color de cada casilla (opcional) ·
`c<ID>`: '' | 'free' | 'boom' | 'leak' · `by`:'A' resalta la primera casilla · `bad`:'a' flecha en rojo · `mal`:'a' tarjeta con borde rojo ·
`hi`:[n,...] líneas de código resaltadas (desde 1, seguidas) · `code`: C1, C2... o null (solo en el paso de huecos).

### S
`{k:[[momento, cambios], ...], q}`. `momento` es 0 o una palabra MOSTRADA del guion de ese paso, sin puntuación ('uno/2' = segunda vez).
OJO: el PRIMER elemento `[0,{...}]` de cada paso debe traer TODO el estado con el que arranca el paso (no hereda del anterior);
los siguientes solo lo que cambia. Que el dibujo cambie a menudo y a la vez que se nombra cada cosa.
`q`: pregunta al acabar el paso `{p:'pregunta',o:['tres','opciones','cortas'],ok:índice,w:'por qué'}` (opciones de máximo 40 caracteres;
la correcta no siempre en la misma posición), o nada (pasa solo al siguiente), o `'huecos'` (solo y siempre el último, con `code:null`).
Entre 2 y 4 preguntas por capítulo, separadas: cada una para la voz.

El dibujo tiene que explicar el concepto de verdad (memoria, qué apunta a qué, quién hace qué). Si el tema no es de memoria,
usa tarjetas y grupos como actores y casillas (hilos y contador, procesadores y tramos de tiempo, clase base y derivada...).

## <nombre>.meta.json
`{"orden": n, "titulo": "Corto, máximo 34 caracteres", "entrada": "Una o dos frases: qué vas a entender.", "tema": "c7"}`

## retos/<nombre>.md: "lo mismo con la matriz"
Ejercicio final: el alumno escribe CASI DE CERO, en un editor vacío, lo mismo del capítulo pero en la clase `matrix` de su práctica
(`filas_`, `columnas_`, `buffer_` (`double *` salvo que el tema pida otra cosa), `operator()(i, j)` sobre `i * columnas_ + j`).
Se compila de verdad (clang C++20 con sanitizadores) contra las comprobaciones. Ejemplo de estilo:
`../app/src/contenido/laboratorio/practicas-cpp.md`. Formato exacto:

    # matriz-<nombre> | cpp | <tema> | Con matrix: <título> | matriz
    Una frase de resumen.

    @reto cpp
    Enunciado completo: nombres, parámetros y tipos EXACTOS de todo lo que las comprobaciones usan. Lista con "- ".
    Solo párrafos, listas, **negrita** y `código` (sin títulos ni bloques de código).
    @inicio
    // Escribe aquí la clase matrix (una o dos líneas de comentario como mucho, más los #include si no son el objetivo)
    @pista
    ...
    @sol
    código completo que pasa (sin main)
    @pruebas
    sentencias que van dentro de main: COMPRUEBA("texto en español", condición); y LANZA("texto", tipo, expresión);
    Disponible `bloques_vivos` (bloques de new[] sin liberar). Ya están incluidos iostream, sstream, stdexcept, string, utility, vector, cmath, atomic.
    @explica
    Dos o tres frases.

Con hilos: `@reto cpp hilos`. Para oneTBB existe `<oneapi/tbb.h>` como imitación secuencial (../app/pruebas/stubs);
dilo en el enunciado.

## Comprobar (obligatorio antes de entregar)
    node comprueba.mjs <nombre>
Además, compila y ejecuta con `clang++ -std=c++20 -Wall -Wextra -fsanitize=address,undefined` TODO el código que enseñas
(en `.js`, también la versión con los huecos rellenos) montándolo en un programa completo en tu carpeta temporal:
tiene que compilar y comportarse como dice el guion.

El reto parte del reto del tema anterior. Para partir de otro, añade un sexto campo a la cabecera: `| matriz | matriz-copia`. La solución debe ser la del reto de partida más lo nuevo, y el enunciado solo pide lo nuevo.
