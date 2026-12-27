# c1 | Variables, if y bucles


## Un programa entero
~~~cpp
#include <iostream>
int main() {
    std::cout << "Hola" << "\n";
    return 0;
}
~~~
~~~sale
Hola
~~~
* 1: `#include` trae piezas ya hechas. `<iostream>` sirve para leer y escribir.
* 2,5: `main` es por donde empieza el programa. Las llaves marcan dónde empieza y acaba.
* 3: `std::cout <<` manda cosas a la pantalla. `"\n"` es un salto de línea.
* 4: `return 0` significa «ha ido bien».
? ¿Qué termina casi todas las instrucciones?
= El punto y coma `;`.

## Variables: caja con tipo
~~~cpp
#include <iostream>
int main() {
    int edad = 20;
    double nota = 6.5;
    bool aprobado = nota >= 5;
    char letra = 'B';
    const int maximo = 10;
    edad = edad + 1;
    std::cout << edad << " " << aprobado << " " << letra << " " << maximo - nota << "\n";
}
~~~
~~~sale
21 1 B 3.5
~~~
* 3-4: `int` para enteros, `double` para decimales.
* 5-6: `bool` es verdadero o falso (al imprimirlo sale 1 o 0). `char` es **un** carácter, con comillas simples.
* 7: `const`: se le da valor al nacer y ya no cambia.
* 8: `=` no es «igual», es **«guarda aquí»**: calcula la derecha y lo mete en la izquierda.
| pila edad = 21
| pila nota = 6.5
| pila aprobado = true
| pila letra = 'B'
| pila maximo = 10
? Para preguntar «¿son iguales?», ¿qué se escribe?
= `==`. Escribir `=` dentro de un `if` es el despiste clásico.

## La división entera
~~~cpp
#include <iostream>
int main() {
    std::cout << 7 / 2 << "\n";
    std::cout << 7 % 2 << "\n";
    std::cout << 7.0 / 2 << "\n";
    int a = 7, b = 2;
    std::cout << static_cast<double>(a) / b << "\n";
}
~~~
~~~sale
3
1
3.5
3.5
~~~
* 3: Entero entre entero da **entero**: se tira la parte decimal.
* 4: `%` es el resto de la división.
* 5: Si uno de los dos es decimal, el resultado es decimal.
* 6-7: `static_cast<double>(a)` convierte `a` antes de dividir.
? ¿Cuánto vale `double m = (3 + 4) / 2;`?
= 3.0. Primero se divide entre enteros y después se guarda en un `double`.

## Decidir: if y else
~~~cpp
#include <iostream>
int main() {
    int nota = 6;
    if (nota >= 9) {
        std::cout << "sobresaliente\n";
    } else if (nota >= 5 && nota < 9) {
        std::cout << "aprobado\n";
    } else {
        std::cout << "suspenso\n";
    }
}
~~~
~~~sale
aprobado
~~~
* 4-5: Si se cumple, entra; y **ya no mira** las demás.
* 6-7: Segunda condición. `&&` es «y», `||` es «o», `!` es «no».
* 8-9: Lo que queda.
? Con `nota = 10`, ¿cuántos mensajes salen?
= Uno. En una cadena de `if / else if` entra como mucho en una rama.

## Repetir: for
~~~cpp
#include <iostream>
int main() {
    int suma = 0;
    for (int i = 0; i < 4; ++i) {
        suma += i;
    }
    std::cout << suma << "\n";
}
~~~
~~~sale
6
~~~
* 3: La caja donde se acumula empieza a 0.
| pila suma = 0
* 4: Tres partes: **arranque** (`i = 0`), **condición** para seguir (`i < 4`) y **paso** (`++i`, suma uno).
| pila suma = 0
| pila i = 0
* 5: `suma += i` es `suma = suma + i`. Vueltas: i vale 0, 1, 2 y 3.
| pila suma = 6
| pila i = 3
* 7: Con `i = 4` la condición falla y sale.
| pila suma = 6
? ¿Cuántas vueltas da `for (int i = 1; i <= 10; i += 2)`?
= Cinco: 1, 3, 5, 7 y 9.

## Repetir: while
~~~cpp
#include <iostream>
int main() {
    int n = 20, veces = 0;
    while (n > 1) {
        n /= 2;
        ++veces;
    }
    std::cout << veces << "\n";
}
~~~
~~~sale
4
~~~
* 4: «Mientras». Se usa cuando no sabes cuántas vueltas harán falta.
* 5-6: 20 → 10 → 5 → 2 → 1.
? ¿Qué pasa si dentro del `while` no cambia nada de la condición?
= Bucle infinito.

## Qué te pueden pedir
- Decir qué imprime un fragmento con bucles e `if`.
- Escribir un recorrido que sume, cuente o busque el máximo.
- Fallos que restan: `<=` donde iba `<`, división entera, `=` en lugar de `==`, acumulador sin iniciar.

# c2 | Funciones, string y vector


## Función: un trozo con nombre
~~~cpp
#include <iostream>
int mayor(int a, int b) {
    if (a > b) { return a; }
    return b;
}
void saluda() { std::cout << "hola "; }
int main() {
    saluda();
    std::cout << mayor(3, 8) << "\n";
}
~~~
~~~sale
hola 8
~~~
* 2: Tipo que devuelve, nombre y **parámetros** con su tipo.
* 3-4: `return` devuelve el valor y **sale** de la función.
* 6,8: `void` significa que no devuelve nada.
* 9: Los **argumentos** 3 y 8 se copian en `a` y `b`.
? Si una función declarada `int` llega al final sin `return`, ¿qué pasa?
= Comportamiento no definido. Todos los caminos deben devolver algo.

## vector: una lista que crece
~~~cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{4, 7, 1};
    v.push_back(9);
    v[0] = 2;
    std::cout << v.size() << " " << v[0] << " " << v[3] << "\n";
}
~~~
~~~sale
4 2 9
~~~
* 4: `vector<int>`: muchos `int` seguidos.
| monton v [v] = 4 7 1
* 5: `push_back` añade **al final**.
| monton v [v] = 4 7 1 9
* 6: `v[i]` accede a la posición `i`, contando desde **0**.
| monton v [v] = 2 7 1 9
* 7: `size()` dice cuántos hay.
? En un vector de tamaño 4, ¿cuál es el último índice válido?
= 3. `v[4]` se sale: con `[]` no hay aviso; con `v.at(4)` se lanza `std::out_of_range`.

## Recorrer un vector
~~~cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3};
    for (int x : v) { x *= 10; }
    std::cout << v[0] << " ";
    for (int & x : v) { x *= 10; }
    std::cout << v[0] << "\n";
    int suma = 0;
    for (std::size_t i = 0; i < v.size(); ++i) { suma += v[i]; }
    std::cout << suma << "\n";
}
~~~
~~~sale
1 10
60
~~~
* 5-6: `for (int x : v)`: `x` es una **copia** de cada elemento. El vector no cambia.
* 7-8: Con `&`, `x` **es** el elemento. Ahora sí cambia.
* 9-11: Con índice, cuando necesitas la posición.
? Para recorrer un vector de cadenas sin copiarlas ni modificarlas…
= `for (const std::string & s : v)`

## string: texto
~~~cpp
#include <iostream>
#include <string>
int main() {
    std::string s = "Ana";
    s += " García";
    std::cout << s.substr(0, 3) << " " << s.find(' ') << "\n";
    std::cout << (s > "Zoe" ? "después" : "antes") << "\n";
}
~~~
~~~sale
Ana 3
antes
~~~
* 4-5: `std::string` guarda texto y se puede alargar con `+=`.
* 6: `substr(desde, cuántos)` recorta; `find` da la posición de lo que buscas.
* 7: Se comparan por orden alfabético. `condición ? si : no` es un `if` en una línea.
? `std::getline(std::cin, s)` frente a `std::cin >> s`: ¿qué cambia?
= `>>` lee hasta el primer espacio; `getline` lee la línea entera.

## Parámetros: copia o referencia
~~~tabla
Escribes | Se copia | Puede cambiar el original | Úsalo para
`f(int x)` | Sí | No | tipos pequeños
`f(vector<int> & v)` | No | Sí | rellenar o modificar
`f(const vector<int> & v)` | No | No | **leer** algo grande
~~~
? ¿Cuál usarías para una función que ordena un vector?
= `std::vector<int> & v`: tiene que modificar el original.

## Qué te pueden pedir
- Escribir una función que reciba un `vector` y devuelva suma, máximo o cuántos cumplen algo.
- Completar la firma correcta (copia, referencia o `const` referencia).
- Fallos que restan: olvidar `&` cuando había que modificar, salirse del índice, olvidar `std::`.

# c4 | Clases


## Una clase junta datos y lo que se hace con ellos
~~~cpp
#include <iostream>
class cuenta {
public:
    void ingresa(int x) { saldo_ += x; }
    int saldo() const { return saldo_; }
private:
    int saldo_ = 0;
};
int main() {
    cuenta c;
    c.ingresa(50);
    std::cout << c.saldo() << "\n";
}
~~~
~~~sale
50
~~~
* 2,8: `class cuenta { ... };` define un **tipo** nuevo. No olvides el `;` final.
* 6-7: El **dato** es privado. La barra baja es una costumbre para los miembros.
| pila c {saldo_=0}
* 3-5: Las **funciones miembro** públicas son la única puerta.
* 10-11: `c` es un **objeto** (una caja de tipo `cuenta`). Se usa con `objeto.función()`.
| pila c {saldo_=50}
? ¿Qué pasa si desde `main` escribes `c.saldo_ = 1000;`?
= No compila: es privado.

## public, private y para qué sirve
~~~cpp mal
class cuenta {
    int saldo_ = 0;
public:
    int saldo() const { return saldo_; }
};
int main() {
    cuenta c;
    c.saldo_ = 1000;
}
~~~
* 2: En una `class`, lo que va antes de cualquier etiqueta es **privado**. En un `struct`, público.
* 8: Desde fuera no se puede.
? ¿Qué se gana escondiendo los datos?
= Que la clase controla sus **invariantes**: las reglas que siempre deben cumplirse, como «el saldo no es negativo».

## Funciones const
~~~cpp mal
class punto {
    int x_ = 0;
public:
    int x() { return x_; }
    void mueve() { ++x_; }
};
void muestra(const punto & p) {
    int a = p.x();
}
~~~
* 7: `muestra` promete no modificar `p`.
* 4,8: Pero `x()` no está marcada `const`, así que el compilador **no deja llamarla**.
* 5: `mueve` sí cambia el objeto: nunca podría ser `const`.
? ¿Cómo se arregla?
= `int x() const { return x_; }`. Regla: todo lo que solo lee lleva `const`.

## Separar en .hpp y .cpp
~~~cpp
#include <iostream>
// punto.hpp: lo que la clase ofrece
class punto {
public:
    punto(int x, int y);
    int suma() const;
private:
    int x_, y_;
};
// punto.cpp: cómo lo hace
punto::punto(int x, int y) : x_{x}, y_{y} {}
int punto::suma() const { return x_ + y_; }
#> int main() {}
~~~
* 2-9: La **cabecera** declara. Quien usa la clase hace `#include "punto.hpp"`.
* 10-12: La implementación lleva `punto::` delante para decir de quién es cada función.
? En una cabecera, ¿para qué son `#ifndef`, `#define` y `#endif`?
= Para que no se incluya dos veces el mismo contenido.

## Operadores: que tu tipo se comporte como los demás
~~~cpp
#include <iostream>
class par {
public:
    par(int a, int b) : v_{a, b} {}
    int operator[](int i) const { return v_[i]; }
    int & operator[](int i) { return v_[i]; }
private:
    int v_[2];
};
std::ostream & operator<<(std::ostream & os, const par & p) {
    return os << p[0] << "," << p[1];
}
int main() {
    par p{1, 2};
    p[0] = 9;
    std::cout << p << "\n";
}
~~~
~~~sale
9,2
~~~
* 5: Versión de **lectura**, `const`: devuelve el valor.
* 6,15: Versión de **escritura**: devuelve referencia, por eso `p[0] = 9` funciona.
* 10-12: `operator<<` va **fuera** de la clase y devuelve el flujo para poder encadenar.
? ¿Por qué hay dos `operator[]`?
= Una para objetos `const` (solo leer) y otra para los demás (leer y escribir).

## Qué te pueden pedir
- Escribir una clase con datos privados, constructor y funciones `const`.
- Completar `operator[]` u `operator<<`.
- Fallos que restan: el `;` tras la llave, olvidar `const`, olvidar `clase::` al definir fuera.

# c5 | Rendimiento: Amdahl y Gustafson


## Por qué hay que paralelizar | fundcap 3
La **ley de Moore**: el número de transistores de un chip se duplica cada 12-24 meses. Durante años eso trajo procesadores más rápidos sin hacer nada.

- Desde hacia 2005 la frecuencia casi no sube: en su lugar hay **más núcleos**.
- «Se acabó la comida gratis»: un programa de un solo hilo ya no se acelera solo.

? Tienes 8 núcleos y un programa secuencial. ¿Cuántos usa?
= Uno.

## Medir: tiempo y aceleración | fundcap 16-18; fundcap 24
~~~tabla
Medida | Qué es
**Tiempo de respuesta** | todo lo que esperas, con disco y red
**Tiempo de CPU** | solo lo que la CPU trabaja para ti
**Rendimiento** R = 1 / T | más es mejor
**Aceleración** (speedup) | S = T antes / T después
~~~
Los **benchmarks** son programas de prueba para comparar máquinas; los más fiables son aplicaciones reales.

? Antes 10 s, ahora 4 s. ¿Speedup?
= 2,5. Se lee «va 2,5 veces más rápido».

## Amdahl: lo que no mejoras pone el límite | fundcap 31-33
Vas a Barcelona: 2 horas de tren y 1 de controles. Aunque el tren fuera instantáneo, tardarías 1 hora.

~~~tabla
Fórmula | S = 1 / ( (1 − F) + F / S' )
**F** | fracción del tiempo que **sí** mejora (de 0 a 1)
**S'** | cuántas veces más rápida va esa parte
**1 − F** | lo que se queda igual
~~~
* Antes de la mejora, el tiempo es 100: 40 mejorables y 60 que no.
| barra Antes = 100 / 100
* La parte mejorable va 10 veces más rápido: 4. Total 64.
| barra Antes = 100 / 100
| barra Después = 64 / 64
* S = 100 / 64 = **1,5625**. Algo 10 veces mejor solo da un 56 %.

## Receta para el examen | fundcap 34-46
- Saca **F**: qué fracción del tiempo mejora.
- Saca **S'**: cuánto mejora (con p procesadores, S' = p).
- Calcula `(1 − F) + F / S'` y haz **1 entre** eso.
- Tiempo nuevo = tiempo viejo / S.

? El 50 % es paralelizable y hay 32 procesadores. ¿S?
= 1 / (0,5 + 0,5/32) = 1 / 0,515625 = **1,939**.

## Otro resuelto | fundcap 37-46
Un programa tarda 25 s: 20 de cálculo y 5 de disco. Duplicas la velocidad de cálculo.

* F = 20 / 25 = 0,8 y S' = 2.
| barra Cálculo = 20 s / 80
| barra Disco = 5 s / 20
* Abajo: 0,2 + 0,4 = 0,6.
* S = 1 / 0,6 = **1,667**, y el tiempo nuevo es 25 / 1,667 = **15 s**.
| barra Cálculo = 10 s / 40
| barra Disco = 5 s / 20
? Comprobación sin fórmula: ¿salen los mismos 15 s?
= Sí: 20/2 + 5 = 15. Úsalo siempre para revisar.

## El techo de Amdahl
Con infinitos procesadores, F / S' se hace cero y queda **S máx = 1 / (1 − F)**.

* Cuanto más pequeña es la parte secuencial, más alto el techo.
| barra 50 % paralelo = 2 / 5
| barra 75 % paralelo = 4 / 10
| barra 90 % paralelo = 10 / 25
| barra 95 % paralelo = 20 / 50
| barra 97,5 % paralelo = 40 / 100
? Quieres S = 4 con 8 procesadores. ¿Qué fracción debe ser paralela?
= 0,25 = 1 − F + F/8, o sea 0,875 F = 0,75 y **F = 0,857**.

## Gustafson: si hay más manos, se hace más trabajo | fundcap 48-51
Con 10 pintores no pintas la misma casa diez veces más rápido: pintas un edificio en el mismo tiempo.

~~~tabla
Fórmula | S = p + α (1 − p)
**p** | número de procesadores
**α** | fracción **secuencial** medida en la máquina paralela
~~~
* p = 10 y α = 0,2: S = 10 + 0,2 × (−9) = **8,2**.
? ¿Cómo se deduce?
= En paralelo tardas αT + (1 − α)T. Una sola máquina tardaría αT + (1 − α)pT. Al dividir queda α + (1 − α)p.

## La trampa que más puntos quita
~~~tabla
Si el enunciado dice «80 % paralelizable» | Amdahl | Gustafson
La letra vale | F = 0,8 (lo que **sí**) | α = 0,2 (lo que **no**)
Con p = 10 | 1 / (0,2 + 0,08) = 3,57 | 10 + 0,2 × (−9) = 8,2
Tamaño del problema | fijo | crece con p
~~~
? ¿Cuál es la pregunta que responde cada una?
= Amdahl: ¿cuánto tardo menos en lo mismo? Gustafson: ¿cuánto más hago en el mismo tiempo?

## Caché y localidad | fundcap 54-55
La **caché** es una memoria pequeña y rápida entre el procesador y la memoria grande.

- **Localidad temporal:** lo que acabas de usar lo volverás a usar.
- **Localidad espacial:** usarás lo que está al lado.

? Por eso, ¿una matriz guardada por filas se recorre por filas o por columnas?
= Por **filas**: los vecinos ya vienen en la caché. Por columnas vas saltando.

## Formas de paralelismo en el procesador | fundcap 58; fundcap 64-73
~~~tabla
Nombre | Idea
**DLP** | la misma operación sobre muchos datos
**TLP** | varios hilos con sus propias instrucciones
Multihilo de **grano fino** | cambia de hilo en cada ciclo
Multihilo de **grano grueso** | cambia solo en paradas largas (fallos de caché)
**SMT** | en el mismo ciclo ejecuta instrucciones de varios hilos
~~~
? ¿Cuál es el nombre comercial de SMT en Intel?
= Hyper-Threading.

## Qué te pueden pedir
- Un problema de Amdahl (a veces al revés: hallar F o p) y uno de Gustafson.
- Explicar la diferencia entre las dos.
- Fallos que restan: usar α como F, olvidar el «1 entre», redondear antes de tiempo.

# c8 | Excepciones y noexcept


## Lanzar aquí, tratar allí | noexcept 7
~~~cpp
#include <iostream>
#include <stdexcept>
void valida(int n) {
    if (n < 0) { throw std::invalid_argument{"negativo"}; }
    std::cout << "vale ";
}
int main() {
    try {
        valida(3);
        valida(-1);
        std::cout << "no se ve";
    } catch (const std::invalid_argument & e) {
        std::cout << e.what() << "\n";
    }
}
~~~
~~~sale
vale negativo
~~~
* 8: `try` marca la zona vigilada.
* 9: Con 3 no pasa nada.
* 4,10: Con -1 se **lanza** un objeto y la función se corta ahí.
* 11: Esta línea se salta.
* 12-13: El `catch` del tipo adecuado lo recoge. `what()` da el mensaje.
? ¿Para qué sirve, en una frase?
= Para separar **dónde se detecta** un error de **dónde se trata**, aunque haya varias funciones en medio.

## Cómo capturar | noexcept 10-13
~~~tabla
Forma | Qué pasa
`catch (E e)` | recibe una **copia**
`catch (const E & e)` | sin copia. **La que se usa**
`catch (const std::exception & e)` | recoge todas las estándar
`catch (...)` | recoge cualquier cosa
~~~
Se prueban **en orden**: las específicas arriba, `...` al final.

? Si pones `catch (const std::exception &)` antes que `catch (const std::out_of_range &)`, ¿qué ocurre?
= La segunda no se ejecuta nunca: `out_of_range` deriva de `exception`.

## Desenrollado de pila | noexcept 14; noexcept 17
Al lanzarse, se van destruyendo los objetos locales de cada función hasta llegar al `catch`.

~~~cpp
#include <iostream>
struct ruido {
    char c;
    ~ruido() { std::cout << c; }
};
void h() { ruido a{'h'}; throw 1; }
void g() { ruido b{'g'}; h(); std::cout << "no"; }
int main() {
    try { ruido c{'t'}; g(); }
    catch (int) { std::cout << " capturada\n"; }
}
~~~
~~~sale
hgt capturada
~~~
* 9: `main` crea un objeto dentro del `try` y llama a `g`.
| marco main
| pila c = 't'
* 7: `g` crea el suyo y llama a `h`.
| marco main
| pila c = 't'
| marco g
| pila b = 'g'
* 6: `h` crea el suyo y **lanza**.
| marco main
| pila c = 't'
| marco g
| pila b = 'g'
| marco h
| pila a = 'h'
* 4,10: Se destruyen de dentro hacia fuera y luego entra el `catch`.
| marco main
? Por eso RAII es tan importante. ¿Qué pasaría con un `new` sin su objeto dueño?
= Que se perdería: el desenrollado destruye objetos, pero no hace `delete` de punteros crudos.

## Lo que termina el programa | noexcept 20-24
- Una excepción que **nadie** captura llama a `std::terminate()`.
- Una segunda excepción mientras se desenrolla la primera (por un destructor que lanza) también.
- `terminate()` acaba en `std::abort()`. Con `std::set_terminate` puedes ejecutar algo antes.

~~~cpp choca
void f() { throw 42; }
int main() { f(); }
~~~
* 1-2: Nadie captura: `terminate`.
? Regla de oro sobre destructores…
= **Un destructor no debe lanzar excepciones.**

## Las tres garantías | noexcept 28-33
Una **invariante** es lo que siempre debe cumplir el objeto. En `vecnum`: `tamanyo_ >= 0`, y el puntero apunta a un bloque de ese tamaño (o es nulo si es 0).

~~~tabla
Garantía | Si la operación lanza… | Exígela en
**Básica** | el objeto sigue siendo válido y no se pierde memoria | todas
**Fuerte** | todo queda **como antes** | las importantes
**No lanza** | nunca lanza | destructores, movimiento, intercambios
~~~
? `vector::push_back` que falla y deja el vector intacto: ¿qué garantía es?
= La fuerte.

## Una asignación que rompe la invariante | noexcept 36-39
Este es el orden **malo** (borrar antes de pedir). Te lo pueden dar para que encuentres el fallo.
~~~cpp
#include <algorithm>
struct vec {
    int tam_;
    double * buf_;
    vec & operator=(const vec & v) {
        tam_ = v.tam_;
        delete[] buf_;
        buf_ = new double[tam_];
        std::copy_n(v.buf_, tam_, buf_);
        return *this;
    }
};
~~~
* 6-7: Se cambia el tamaño y se libera el bloque viejo.
| pila destino {tam_=3; buf_=@x}
| monton x liberado = 1 2 3
* 8: Si `new` lanza `std::bad_alloc`, salimos aquí…
* …y `buf_` apunta a memoria liberada: el destructor la liberará **otra vez**. Ni garantía básica.
? ¿Qué habría que hacer primero?
= Lo que puede fallar: **pedir el bloque nuevo antes de tocar nada**.

## La versión con garantía fuerte | noexcept 42
Es la asignación del tema 6: pedir, copiar, soltar, apuntar.
~~~cpp
#include <algorithm>
struct vec {
    int tam_;
    double * buf_;
    vec & operator=(const vec & v) {
        double * aux = new double[v.tam_];
        std::copy_n(v.buf_, v.tam_, aux);
        delete[] buf_;
        buf_ = aux;
        tam_ = v.tam_;
        return *this;
    }
};
~~~
* 6-7: Todo lo arriesgado va a un bloque **aparte**. Si falla, el objeto no se ha tocado.
| pila destino {tam_=2; buf_=@x}
| pila aux = @y
| monton x = 5 5
| monton y = 1 2 3
* 8-10: Ya solo quedan operaciones que no pueden fallar.
| pila destino {tam_=3; buf_=@y}
| monton x liberado = 5 5
| monton y = 1 2 3
? De paso, ¿qué pasa aquí con la auto-asignación?
= Funciona sin comprobar nada: se copia a `aux` antes de borrar.

## noexcept | noexcept 45; noexcept 50-57
~~~cpp
#include <vector>
int cubo(int x) noexcept { return x * x * x; }
std::vector<int> copia(const std::vector<int> & v) {
    return v;
}
static_assert(noexcept(cubo(2)));
~~~
* 2: `noexcept` **promete** que no salen excepciones.
* 3-5: Esta **no** puede prometerlo: copiar reserva memoria y puede lanzar `bad_alloc`.
* 6: `noexcept(expresión)` es un operador que responde verdadero o falso al compilar.
? El compilador ¿comprueba que la promesa sea cierta?
= No. Si una función `noexcept` deja escapar una excepción, el programa **termina** (`terminate`), y ni siquiera se garantiza que se destruyan los objetos.

## Dónde ponerlo | noexcept 60-61
- **Destructores:** ya son `noexcept` por defecto.
- **Constructor y asignación de movimiento:** márcalos. `std::vector` solo mueve al crecer si el movimiento es `noexcept`; si no, **copia**.
- `posicion(i)` con comprobación de rango lanza: esa **no** es `noexcept`; `operator[]` sin comprobar sí puede.

? ¿Qué pierde un `vector<vecnum>` si olvidas `noexcept` en el movimiento?
= Rendimiento: al redimensionar copia cada elemento.

## Qué te pueden pedir
- Decir qué imprime un programa con `throw`, destructores y `catch`.
- Arreglar una asignación para que tenga garantía fuerte.
- Nombrar y explicar las tres garantías.
- Fallos que restan: capturar por valor, poner `noexcept` en algo que reserva memoria.
