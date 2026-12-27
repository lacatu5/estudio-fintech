# c13 | Hilos y sincronización


## Concurrencia y paralelismo | intro 8; intro 10
- **Concurrencia:** varias tareas en marcha, aunque se turnen en un solo núcleo.
- **Paralelismo:** varias tareas ejecutándose **a la vez**, en núcleos distintos.

* Con un núcleo, dos hilos van a ratos.
| hilo Hilo 1: tarea A; -espera; tarea A
| hilo Hilo 2: -espera; tarea B; -espera
* Con dos núcleos, a la vez: eso es paralelismo.
| hilo Núcleo 1: tarea A *2; _ 
| hilo Núcleo 2: tarea B; _ *2
? Un programa concurrente, ¿es siempre paralelo?
= No. En un solo núcleo es concurrente y no paralelo.

## Lanzar y esperar | hilos 6; hilos 14
~~~cpp hilos
#include <iostream>
#include <thread>
int a = 0, b = 0;
void f() { a = 1; }
void g(int x) { b = x; }
int main() {
    std::thread t1{f};
    std::thread t2{g, 2};
    t1.join();
    t2.join();
    std::cout << a + b << "\n";
}
~~~
~~~sale
3
~~~
* 7: El hilo **arranca al construirse**. No hay un «empezar» aparte.
| hilo main: !lanza; _ *3
| hilo t1: _; f(); _ *2
* 8: Los argumentos van detrás de la función.
| hilo main: !lanza; !lanza; _ *2
| hilo t1: _; f() *2; _
| hilo t2: _ *2; g(2); _
* 9-10: `join()` **espera** a que termine.
| hilo main: !lanza; !lanza; -join *2; !imprime
| hilo t1: _; f() *2; _ *2
| hilo t2: _ *2; g(2) *2; _
* 11: Solo después de los dos `join` es seguro leer `a` y `b`.
? ¿Se puede copiar un `std::thread`?
= No. Se **mueve**, y el original se queda sin hilo.

## Argumentos: se copian | hilos 7; intro 16
~~~cpp hilos
#include <functional>
#include <iostream>
#include <thread>
void suma(int & r) { r += 5; }
int main() {
    int x = 0, y = 0;
    std::thread t1{suma, std::ref(x)};
    std::thread t2{[&y] { suma(y); }};
    t1.join();
    t2.join();
    std::cout << x << " " << y << "\n";
}
~~~
~~~sale
5 5
~~~
* 4: `suma` quiere modificar.
* 7: El constructor **copia** los argumentos; para pasar una referencia, `std::ref`.
* 8: La otra forma: una lambda que captura por referencia.
? ¿Y `std::thread t{suma, x};`?
= No compila: la copia interna no se puede atar a `int &`.

## Olvidar el join | hilos 16-20
~~~cpp choca
#include <thread>
void g() {}
int main() {
    std::thread t{g};
}
~~~
* 5: Se destruye un `thread` que aún está **unible**: `std::terminate()`.
~~~tabla
Opción | Qué hace
`t.join()` | espera al hilo
`t.detach()` | lo suelta; sigue solo (evítalo)
`std::jthread` (C++20) | su destructor hace `join()` solo
~~~
? ¿Cuál es la solución que aguanta excepciones?
= `std::jthread`: el `join` ocurre aunque salgas por un `throw`.

## Hilos sueltos, this_thread y thread_local | hilos 21-33
- Tras `detach()` no sabes cuándo acaba. Si usa variables locales que ya murieron, explota.
- `std::this_thread::get_id()`, `yield()`, `sleep_for(100ms)`, `sleep_until(t)`.
- `static`: **una** copia para todos. `thread_local`: **una por hilo**.

~~~cpp hilos
#include <iostream>
#include <thread>
thread_local int mio = 0;
void f() {
    for (int i = 0; i < 1000; ++i) { ++mio; }
}
int main() {
    std::thread a{f}, b{f};
    a.join(); b.join();
    std::cout << mio << "\n";
}
~~~
~~~sale
0
~~~
* 3-5: Cada hilo suma en **su** `mio`: no hay carrera.
* 10: `main` tiene el suyo, que nadie tocó.
? ¿Qué se evita usando `thread_local` para una caché de resultados?
= La sincronización. A cambio, algún cálculo se repite en cada hilo.

## Carrera de datos | intro 15; intro 19
Hay carrera cuando **dos hilos** tocan el mismo dato, **al menos uno escribe** y nada los ordena. Es comportamiento no definido.

~~~cpp carrera
#include <thread>
int x = 0;
void f() {
    for (int i = 0; i < 100000; ++i) { ++x; }
}
int main() {
    std::thread a{f}, b{f};
    a.join(); b.join();
}
~~~
* 2: Un dato compartido.
* 4: `++x` son **tres** pasos: leer, sumar y guardar.
| hilo Hilo 1: lee 5; -; guarda 6; -
| hilo Hilo 2: -; lee 5; -; guarda 6
* Dos sumas y queda 6. Se ha perdido una.
? ¿Hay carrera si dos hilos solo **leen** el mismo vector?
= No: hace falta que alguien escriba.

## Mutex: de uno en uno | intro 19; sincr 4-7
~~~cpp hilos
#include <iostream>
#include <mutex>
#include <thread>
int x = 0;
std::mutex m;
void f() {
    for (int i = 0; i < 1000; ++i) {
        m.lock();
        ++x;
        m.unlock();
    }
}
int main() {
    std::thread a{f}, b{f};
    a.join(); b.join();
    std::cout << x << "\n";
}
~~~
~~~sale
2000
~~~
* 5: El cerrojo.
* 8: `lock()`: si otro lo tiene, **espero**.
* 9: Zona protegida: solo un hilo a la vez.
* 10: `unlock()`: dejo pasar.
| hilo Hilo 1: !++x; -; !++x; -
| hilo Hilo 2: -espera; !++x; -espera; !++x
? ¿Qué pasa si el mutex envuelve **todo** el trabajo del hilo?
= Van de uno en uno y no ganas nada: se serializa.

## No uses lock y unlock a mano | intro 21-22; sincr 15-16
~~~cpp hilos
#include <iostream>
#include <mutex>
#include <thread>
int x = 0;
std::mutex m;
void f() {
    std::lock_guard<std::mutex> l{m};
    ++x;
}
int main() {
    std::thread a{f}, b{f};
    a.join(); b.join();
    std::cout << x << "\n";
}
~~~
~~~sale
2
~~~
* 7: `lock_guard` cierra al construirse.
* 9: Y **abre al destruirse**, salgas como salgas: `return` o excepción.
? Es el mismo patrón que en `unique_ptr`. ¿Cómo se llama?
= **RAII**: el recurso se toma en el constructor y se suelta en el destructor.

## Qué guarda usar | sincr 18-20; intro 23
~~~tabla
Guarda | Cuándo
`lock_guard` | lo sencillo: un mutex hasta el final del bloque
`unique_lock` | necesitas abrir antes, abrir más tarde o usar variable condición
`scoped_lock` | **varios** mutex de golpe
`shared_lock` | entrar como **lector** en un `shared_mutex`
~~~
Otros mutex: `recursive_mutex` (el mismo hilo puede cerrarlo varias veces) y `timed_mutex` (`try_lock_for`).

? Una función recursiva que cierra el mismo `std::mutex` en cada llamada…
= Se bloquea a sí misma. Hace falta `recursive_mutex`, o reorganizar el código.

## Interbloqueo | sincr 22-23
~~~cpp hilos
#include <mutex>
#include <thread>
std::mutex m1, m2;
int n = 0;
void f() { std::scoped_lock l{m1, m2}; ++n; }
void g() { std::scoped_lock l{m2, m1}; ++n; }
int main() {
    std::thread a{f}, b{g};
    a.join(); b.join();
}
~~~
* Con dos `lock_guard` en orden contrario, cada hilo puede quedarse con uno y esperar el otro. Para siempre.
| hilo f: !coge m1; -espera m2 *3
| hilo g: !coge m2; -espera m1 *3
* 5-6: `scoped_lock` los coge **todos o ninguno**, en cualquier orden.
| hilo f: !coge m1 y m2; _ *2
| hilo g: -espera; !coge m2 y m1; _
? ¿Otra forma de evitarlo sin `scoped_lock`?
= Que todos cojan los mutex siempre **en el mismo orden**.

## Muchos lectores, un escritor | sincr 25-28
~~~cpp hilos
#include <iostream>
#include <mutex>
#include <shared_mutex>
#include <thread>
int saldo = 0;
std::shared_mutex m;
void escribe() {
    std::unique_lock l{m};
    saldo += 10;
}
void lee() {
    std::shared_lock l{m};
    int copia = saldo;
    (void) copia;
}
int main() {
    std::thread a{escribe}, b{lee}, c{lee};
    a.join(); b.join(); c.join();
    std::cout << saldo << "\n";
}
~~~
~~~sale
10
~~~
* 8: El escritor entra **solo** (modo exclusivo).
* 12: Los lectores pueden entrar **varios a la vez** (modo compartido).
| hilo escribe: !escribe *2; _ *2
| hilo lee 1: -espera *2; lee *2
| hilo lee 2: -espera *2; lee *2
? ¿Cuándo compensa?
= Cuando se lee mucho más de lo que se escribe.

## Variable condición: dormir hasta que haya algo | intro 26-28; sincr 30-32
~~~cpp hilos
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>
std::queue<int> cola;
std::mutex m;
std::condition_variable cv;
void productor() {
    for (int i = 1; i <= 3; ++i) {
        { std::lock_guard l{m}; cola.push(i); }
        cv.notify_one();
    }
}
void consumidor() {
    for (int i = 0; i < 3; ++i) {
        std::unique_lock l{m};
        cv.wait(l, [] { return !cola.empty(); });
        int x = cola.front();
        cola.pop();
        l.unlock();
        std::cout << x;
    }
}
int main() {
    std::thread p{productor}, c{consumidor};
    p.join(); c.join();
    std::cout << "\n";
}
~~~
~~~sale
123
~~~
* 6-8: Tres piezas: la **cola**, su **mutex** y la **condición**.
* 11-12: El productor mete con el cerrojo puesto y avisa: `notify_one` (o `notify_all`).
* 17-18: `wait` **suelta** el cerrojo, **duerme** y, al despertar, **lo vuelve a coger** y comprueba la condición.
| hilo consumidor: !coge m; -duerme *3; saca
| hilo productor: _; !mete; notify; _ *2
* 19-22: Saca, suelta y trabaja **fuera** del cerrojo.
? ¿Por qué `unique_lock` y no `lock_guard`?
= Porque `wait` necesita abrir y volver a cerrar. `lock_guard` no deja.

## El predicado no es opcional | intro 27
- Puede haber **despertares espurios**: `wait` vuelve sin que nadie haya avisado.
- Puede que **otro consumidor** se haya llevado ya el dato.

~~~tabla
Forma | Equivale a
`cv.wait(l, pred);` | `while (!pred()) { cv.wait(l); }`
~~~
? ¿Qué falla con `if (cola.empty()) cv.wait(l);`?
= Solo comprueba una vez. Al despertar puede seguir vacía. Tiene que ser `while` o el predicado.

## Tareas asíncronas y futuros | intro 32-33; sincr 35-39
~~~cpp hilos
#include <future>
#include <iostream>
#include <stdexcept>
int doble(int x) { return 2 * x; }
int falla() { throw std::runtime_error{"mal"}; }
int main() {
    std::future<int> a = std::async(std::launch::async, doble, 21);
    auto b = std::async(std::launch::async, falla);
    std::cout << a.get() << " " << a.valid() << " ";
    try { b.get(); }
    catch (const std::runtime_error & e) { std::cout << e.what() << "\n"; }
}
~~~
~~~sale
42 0 mal
~~~
* 7: `async` lanza la tarea y te da un **resguardo**: el `future`.
| hilo main: !async; otra cosa; -get *2
| hilo tarea: _; doble(21) *3
* 9: `get()` espera y **mueve** el resultado. Solo una vez: después `valid()` es falso.
* 5,10-11: Si la tarea lanzó, `get()` **relanza** la excepción aquí.
? Necesitas leer el resultado desde varios sitios. ¿Qué usas?
= `shared_future` (con `f.share()`): su `get()` se puede llamar muchas veces.

## Qué te pueden pedir
- Señalar la carrera de datos y arreglarla.
- Escribir un productor y un consumidor con `mutex` y variable condición.
- Explicar interbloqueo y cómo evitarlo.
- Lanzar N hilos en un `vector` y unirlos.
- Fallos que restan: no hacer `join`, olvidar `std::ref`, `wait` sin predicado, dos hilos imprimiendo sin protección.

# c14 | Paralelismo con oneTBB


## Qué es oneTBB | tbb 6; tbb 9
Una biblioteca para decir **qué se puede hacer a la vez**, sin crear hilos tú. Divides el trabajo en **tareas** y ella las reparte entre los núcleos.

~~~tabla
Patrón | Para
`parallel_invoke` | unas pocas funciones distintas a la vez
`parallel_for` | la misma operación en cada elemento
`parallel_reduce` | resumir todo en un valor
`parallel_scan` | sumas acumuladas
`parallel_for_each`, `parallel_pipeline`, `parallel_sort` | otros
~~~
? ¿Cuántos hilos se crean por cada tarea?
= No hay correspondencia: muchas tareas comparten los hilos que tenga la biblioteca.

## Invocar en paralelo | patrones 6
~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    std::vector<int> v{3, 1, 2}, w{6, 5, 4};
    oneapi::tbb::parallel_invoke(
        [&] { std::sort(v.begin(), v.end()); },
        [&] { std::sort(w.begin(), w.end()); });
    std::cout << v[0] << w[0] << "\n";
}
~~~
~~~sale
14
~~~
* 7-9: Cada argumento es algo invocable **sin parámetros**, normalmente una lambda. Vuelve cuando han acabado todas.
| hilo Núcleo 1: ordena v *2
| hilo Núcleo 2: ordena w *2
? ¿Por qué aquí no hay carrera?
= Cada lambda toca un vector distinto.

## parallel_for por índice | patrones 12-16
~~~cpp
#include <iostream>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    std::vector<int> v{1, 2, 3, 4};
    oneapi::tbb::parallel_for(0, 4, [&](int i) {
        v[i] *= v[i];
    });
    std::cout << v[3] << "\n";
}
~~~
~~~sale
16
~~~
* 6: Sustituye a `for (int i = 0; i < 4; ++i)`. Con cuatro argumentos, `(ini, fin, paso, f)`.
* 7: Cada iteración puede ir en otro núcleo y en **cualquier orden**.
| hilo Núcleo 1: i=0; i=1
| hilo Núcleo 2: i=2; i=3
? ¿Se puede paralelizar `v[i] = v[i-1] + 1`?
= No: cada iteración depende de la anterior. Es una **dependencia de datos** y da una carrera.

## Producto de matrices en paralelo | patrones 17-18
~~~cpp
#include <iostream>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    const int n = 2;
    std::vector<double> a{1, 2, 3, 4}, b{5, 6, 7, 8}, r(4);
    oneapi::tbb::parallel_for(0, n, [&](int i) {
        for (int j = 0; j < n; ++j) {
            double suma = 0;
            for (int k = 0; k < n; ++k) {
                suma += a[i * n + k] * b[k * n + j];
            }
            r[i * n + j] = suma;
        }
    });
    std::cout << r[0] << " " << r[3] << "\n";
}
~~~
~~~sale
19 50
~~~
* 7: Solo se paraleliza el bucle **de fuera**: cada tarea hace filas enteras.
* 9,11: `suma` es local de cada tarea; fila `i` de `a` por columna `j` de `b`.
* 13: Cada tarea escribe en **sus** filas de `r`: no hay carrera.
? Si `suma` se declarase fuera de la lambda y se capturase por referencia…
= Carrera: todas las tareas sumarían en la misma caja.

## Reducir: muchos valores, uno | patrones 22-26
Sumar todo con un `parallel_for` sobre una variable común es una carrera. Se hace por **trozos** y luego se combinan.

* Cada tarea suma su trozo empezando desde el **valor identidad**.
| hilo Tarea 1: 0+1+2 = 3; _
| hilo Tarea 2: 0+3+4 = 7; _
* Al final se **combinan** los parciales.
| hilo Tarea 1: 0+1+2 = 3; !3+7 = 10
| hilo Tarea 2: 0+3+4 = 7; _
La operación tiene que ser **asociativa** y, si el orden no se respeta, también conmutativa.

? ¿Cuál es la identidad de la suma, del producto y del máximo?
= 0, 1 y el menor valor posible: `std::numeric_limits<T>::lowest()`.

## parallel_reduce: los cuatro argumentos | patrones 23; patrones 28
~~~cpp
#include <iostream>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    std::vector<double> v{1, 2, 3, 4};
    double s = oneapi::tbb::parallel_reduce(
        oneapi::tbb::blocked_range<std::size_t>{0, v.size()},
        0.0,
        [&](const auto & r, double acc) {
            for (auto i = r.begin(); i != r.end(); ++i) { acc += v[i]; }
            return acc;
        },
        [](double a, double b) { return a + b; });
    std::cout << s << "\n";
}
~~~
~~~sale
10
~~~
* 7: **Rango**: qué índices. `blocked_range` se puede partir en trozos.
* 8: **Identidad**.
* 9-12: **Reducción**: recibe un trozo y un acumulado, recorre y **devuelve** el acumulado.
* 13: **Combinación** de dos parciales.
? El error más típico en la reducción…
= Empezar en 0 dentro de la lambda en vez de usar el `acc` recibido, u olvidar el `return`.

## El máximo | patrones 29-32
~~~cpp
#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    std::vector<double> v{-5, -2, -9};
    double m = oneapi::tbb::parallel_reduce(
        oneapi::tbb::blocked_range{v.begin(), v.end()},
        std::numeric_limits<double>::lowest(),
        [](const auto & r, double x) {
            for (auto i = r.begin(); i != r.end(); ++i) { x = std::max(x, *i); }
            return x;
        },
        [](double a, double b) { return std::max(a, b); });
    std::cout << m << "\n";
}
~~~
~~~sale
-2
~~~
* 9: El rango también puede ser de **iteradores**.
* 10: `min()` en un `double` es un número **positivo** diminuto: con datos negativos saldría mal.
* 11-15: Igual que la suma, cambiando la operación.
? ¿Y para enteros?
= `min()` sí es el más negativo, pero `lowest()` vale para los dos.

## Suma prefija: parallel_scan | patrones 38-42
De `1 2 3 4` se quiere `1 3 6 10`. Cada resultado depende del anterior, pero TBB lo paraleliza haciendo **dos pasadas**.

~~~cpp
#include <iostream>
#include <vector>
#include <oneapi/tbb.h>
int main() {
    std::vector<int> v{1, 2, 3, 4}, r(4);
    oneapi::tbb::parallel_scan(
        oneapi::tbb::blocked_range<std::size_t>{0, v.size()},
        0,
        [&](const auto & rango, int suma, bool es_final) {
            for (auto i = rango.begin(); i != rango.end(); ++i) {
                suma += v[i];
                if (es_final) { r[i] = suma; }
            }
            return suma;
        },
        [](int a, int b) { return a + b; });
    std::cout << r[0] << " " << r[3] << "\n";
}
~~~
~~~sale
1 10
~~~
* 7-8: Rango **desde 0** e identidad.
* 9: El cuerpo recibe además `es_final`.
* 11: En la pasada previa solo acumula.
* 12: Escribe únicamente en la pasada **final**, cuando la suma de partida ya es la buena.
* 16: La combinación junta parciales.
? ¿Por qué puede ejecutarse dos veces sobre el mismo trozo?
= Primero para saber cuánto suma cada trozo y después para escribir con el acumulado correcto.

## Políticas de ejecución de la STL | tbb 17-19
~~~cpp
#include <algorithm>
#include <execution>
#include <iostream>
#include <numeric>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3};
    std::transform(std::execution::par, v.begin(), v.end(), v.begin(), [](int x) { return x * x; });
    int s = std::reduce(std::execution::par, v.begin(), v.end(), 0);
    std::cout << s << "\n";
}
~~~
~~~sale
14
~~~
* 8-9: Los algoritmos de siempre con un primer argumento más.
~~~tabla
Política | Significa
`seq` | en orden, un hilo
`par` | varios hilos
`unseq` | vectorizado en un hilo
`par_unseq` | varios hilos y vectorizado
~~~
? ¿Con `par` puedes sumar en una variable de fuera desde la lambda?
= No sin sincronizar: sería una carrera. Usa `reduce`.

## Qué te pueden pedir
- Convertir un `for` en `parallel_for` y decir si se puede.
- Completar los cuatro argumentos de `parallel_reduce`.
- Explicar `parallel_scan` y las políticas de ejecución.
- Calcular la aceleración con Amdahl (tema 5).
- Fallos que restan: acumular en una variable compartida, identidad equivocada, paralelizar un bucle con dependencias.
