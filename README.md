# Estudio Fintech

App para preparar los cinco exámenes de enero del máster: Mercados, Big Data, Tecnologías, C++ y Sistemas. Parte de cero, se usa en el navegador y funciona en tu propio ordenador, sin cuentas. Solo el chat, que es opcional, necesita conexión.

## Qué hay

| Parte | Contenido |
|---|---|
| **Hoy** | Lo siguiente que toca y el reparto de los temas entre los días que quedan. Eliges cuántas horas estudias al día y lo pendiente se recoloca solo. |
| **Temas** | Los apuntes de las cinco asignaturas, en palabras sencillas, con ejemplos y cuentas hechas. |
| **Practicar** | Unas 600 preguntas por tema o mezcladas, problemas con números nuevos cada vez y ejercicios de papel de Big Data y C++. Lo que fallas vuelve otro día. |
| **Código** | Ejercicios que se ejecutan de verdad: C++, MongoDB, Hive y Pig. |
| **Lecciones con voz** | 58 lecciones con voz y un dibujo que avanza con la explicación: 24 de C++, muchas con un reto de una clase `matrix` al final, 13 de Mercados, 11 de Big Data y 10 de Tecnologías. |
| **Diapositivas** | 14 presentaciones de C++ con código por partes, dibujos y preguntas. |
| **Preguntar** | Un chat, abajo a la derecha, que ve la página y el código que tienes delante. Usa el Claude Code o el Codex que ya tengas instalado. |

## Qué no hay

No están las lecciones con voz de Sistemas ni las que resolvían prácticas de clase. Tampoco los exámenes, los tests, los enunciados ni las diapositivas de los profesores: eso, en Aula Global. Los apuntes y las preguntas son propios. Están hechos con ayuda de IA y pueden tener errores: si algo no cuadra con lo visto en clase, manda la clase.

## Cómo arrancarlo

Hace falta:

- **macOS.** El código que escribes se ejecuta dentro de `sandbox-exec`, que es propio de macOS.
- **Node 24** o posterior (usa el SQLite que trae).
- **Herramientas de Xcode**, para `clang++` y `python3`: `xcode-select --install`.
- **MongoDB**, solo para los ejercicios de Mongo. Con [Homebrew](https://brew.sh): `brew tap mongodb/brew && brew install mongodb-community mongosh`. Sin él, lo demás funciona igual.

```bash
git clone https://github.com/lacatu5/estudio-fintech.git
cd estudio-fintech/app
npm install
npm start
```

Después abre http://127.0.0.1:3100.

Cada `npm start` baja primero lo último de este repositorio (`git pull`) y vuelve a compilar si hay algo nuevo. Tu progreso no se toca. Para arrancar sin actualizar: `SIN_ACTUALIZAR=1 npm start`.

Tu progreso se guarda en `app/data/progreso.db`. Borra la carpeta `app/data` para empezar de cero.

## El chat

El botón redondo de abajo a la derecha abre un chat. La app ejecuta el programa oficial `claude` o `codex` de tu ordenador, con la sesión que ya tengas iniciada. No lleva claves ni las pide, y no usa ningún SDK.

- Instala uno de los dos y ábrelo una vez en la terminal para entrar con tu cuenta. Sin ellos, el resto de la app funciona igual.
- Cada pregunta gasta cuota de **tu** cuenta.
- Con cada pregunta se envía a Anthropic o a OpenAI el texto de la página y el código de tus editores.
- Los modelos se eligen en `app/src/servidor/asistente.ts`.

## Seguridad

La aplicación **ejecuta en tu ordenador el código que escribes**. Cada programa corre sin red, sin poder escribir fuera de su carpeta temporal y con un límite de 8 segundos, pero sí puede leer tus archivos. Por eso:

- El servidor solo escucha en `127.0.0.1`. No lo expongas a tu red ni a internet.
- No ejecutes código de otras personas sin leerlo antes.
- Al arrancar se descarga y se ejecuta lo que haya en este repositorio. Si prefieres revisar los cambios antes, usa `SIN_ACTUALIZAR=1`.

## Comprobar que todo funciona

```bash
cd app
npm test
```

Contesta todas las preguntas bien y mal, ejecuta las 123 celdas del laboratorio y el código de las diapositivas, y compara las salidas. Necesita MongoDB.

## Estructura

```
app/
  src/app/            páginas
  src/componentes/    reproductor de lecciones, visor de diapositivas, editor, chat
  src/servidor/       base de datos, preguntas, ejecución de código, chat
  src/nucleo/         plan de estudio, repaso y problemas con números
  src/contenido/      apuntes, preguntas, diapositivas, laboratorio y lecciones
  public/lecciones/   audio de cada paso
  pruebas/            pruebas y una imitación de oneTBB
lecciones/            fuentes de las lecciones (guion, dibujo, retos)
```

## Cambiar o añadir lecciones

El formato está descrito en [lecciones/FORMATO.md](lecciones/FORMATO.md). Cada lección son tres archivos: `tema.txt` (lo que se dice), `tema.js` (código y dibujo) y `tema.meta.json`.

```bash
cd lecciones
node comprueba.mjs copia   # revisa la forma y compila el reto
node publica.mjs           # pasa las lecciones a la app
```

Si cambias lo que se **dice**, hay que grabar la voz otra vez con `iker.py <tema>`, que solo graba los pasos cambiados y deja el resultado en `lecciones/iker/`. Pasa después `iker/audio` a `audio` y `iker/palabras` a `palabras`. Necesita, en tu máquina y fuera del repositorio, en `voz-abierta/`:

- `phonon/`: el modelo [Phonon](https://huggingface.co/gradium/phonon-40m-es) de Gradium en español y su entorno de Python con `ptts`.
- `whisper/`: un modelo para `whisper-cli`, que saca el tiempo de cada palabra y avisa si la voz se come alguna.

Si cambias un reto en `lecciones/retos/`, vuelve a juntar el archivo que lee la app:

```bash
cd lecciones
for f in basico punteros constructores copia asignacion movimiento excepciones operadores \
  inteligentes herencia plantillas contenedores hilos tbb amdahl; do
  cat retos/$f.md; echo
done > ../app/src/contenido/laboratorio/retos-matrix.md
```

## Límites conocidos

- La voz es sintética, generada en local con [Phonon](https://huggingface.co/gradium/phonon-40m-es), de Gradium (voz «Iker»), con licencia [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.es): los audios no se pueden usar con fines comerciales. Alguna palabra en inglés puede sonar rara.
- Hive se imita con PostgreSQL y Pig con un programa propio. Cassandra se estudia, pero no se ejecuta.
- oneTBB no se usa de verdad: `app/pruebas/stubs` la imita ejecutando las tareas una detrás de otra.
- El reto de hilos comprueba que creas dos hilos, no que trabajen a la vez.
- Pensado para pantalla de ordenador.

## Sobre las soluciones

El repositorio incluye soluciones de ejercicios con la clase `matrix`, habituales en prácticas de asignaturas de C++. Sirven para aprender: si es tu práctica evaluable, escríbela tú.

## Licencia

Sin licencia por ahora: todos los derechos reservados.
