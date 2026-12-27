# empezar | cpp | c1 | Tu primer programa
Variables, decisiones y bucles. Aquí se empieza de cero.

@texto
Un programa es una lista de órdenes que el ordenador sigue **de arriba abajo**, una por línea. En C++ siempre empieza por `main`.

- `#include <iostream>` trae lo necesario para escribir en pantalla.
- `std::cout << algo` escribe `algo`. Lee `<<` como «manda esto a la pantalla».
- `"\n"` es un salto de línea.
- Cada orden acaba en `;`.

@codigo cpp
#include <iostream>

int main() {
    int edad = 25;
    edad = edad + 1;
    std::cout << "Tengo " << edad << "\n";
}
@pregunta
¿Qué número sale?
@explica
`edad = edad + 1` no es una ecuación. Se lee de derecha a izquierda: calcula `edad + 1` (26) y **guárdalo** en `edad`. El `=` guarda; para preguntar si dos cosas son iguales se usa `==`.

@texto
Al crear una variable dices de qué tipo es: `int` para enteros, `double` para decimales, `bool` para verdadero o falso y `std::string` para texto.

El tipo importa más de lo que parece. Fíjate en esta división:

@codigo cpp
#include <iostream>

int main() {
    int a = 7;
    int b = 2;
    std::cout << a / b << "\n";
    std::cout << a % b << "\n";
    std::cout << 7.0 / 2 << "\n";
}
@pregunta
Son tres números, uno por línea. ¿Cuáles?
@explica
Entre dos enteros, la división **tira los decimales**: 7 / 2 da 3. El `%` da lo que sobra: 1. Si uno de los dos tiene decimales, el resultado también los tiene: 3.5. Es una trampa típica al calcular una media.

@texto
`if` decide y `for` repite. Un `for` tiene tres partes: **dónde empieza**, **mientras se cumpla qué** sigue y **qué cambia** en cada vuelta.

@codigo cpp
#include <iostream>

int main() {
    int suma = 0;
    for (int i = 1; i <= 5; ++i) {
        if (i % 2 == 0) {
            suma += i;
        }
    }
    std::cout << suma << "\n";
}
@pregunta
Síguelo en papel con dos columnas, `i` y `suma`. ¿Qué sale?
@explica
`i` vale 1, 2, 3, 4, 5. Solo el 2 y el 4 son pares, así que suma 2 + 4 = **6**. `suma += i` es lo mismo que `suma = suma + i`. Hacer esa tablita en papel es justo lo que te pedirá el examen con «cuál es el resultado».

@reto cpp
Escribe una función `factorial` que reciba un entero `n` y devuelva 1 × 2 × 3 × … × n. El factorial de 0 es 1.

Una **función** es una receta con nombre: le das datos entre paréntesis y te devuelve un resultado con `return`.
@inicio
int factorial(int n) {
    int resultado = 1;
    // Multiplica resultado por 1, por 2, por 3... hasta n

    return resultado;
}
@pista
Un `for` con `i` desde 1 hasta `n`, incluido. Dentro, `resultado = resultado * i;`
@sol
int factorial(int n) {
    int resultado = 1;
    for (int i = 1; i <= n; ++i) {
        resultado = resultado * i;
    }
    return resultado;
}
@pruebas
COMPRUEBA("factorial(1) es 1", factorial(1) == 1);
COMPRUEBA("factorial(5) es 120", factorial(5) == 120);
COMPRUEBA("factorial(0) es 1", factorial(0) == 1);
@explica
Se empieza en 1, y no en 0, porque multiplicar por 0 lo borra todo. Con `n = 0` el bucle no da ni una vuelta y se devuelve el 1 inicial. Este patrón (una variable que acumula y un bucle) sale en casi todos los ejercicios.

# funciones | cpp | c2 c3 | Funciones: copia o referencia
Por qué unas funciones cambian tus variables y otras no.

@texto
Al pasar una variable a una función, C++ hace una **fotocopia**. La función puede pintarrajear la copia y tu original sigue igual.

Si pones `&` después del tipo, recibe una **referencia**: otro nombre para la misma variable. Lo que cambie, lo cambia en la tuya.

@codigo cpp
#include <iostream>

void con_copia(int x) { x = 100; }
void con_referencia(int & x) { x = 100; }

int main() {
    int a = 1;
    int b = 1;
    con_copia(a);
    con_referencia(b);
    std::cout << a << " " << b << "\n";
}
@pregunta
¿Cuánto valen `a` y `b`?
@explica
`a` sigue en **1**: se cambió su fotocopia. `b` vale **100**: `x` era otro nombre de `b`. La única diferencia entre las dos funciones es el `&`.

@texto
Fotocopiar un número no cuesta nada, pero fotocopiar un millón de números sí. Por eso los objetos grandes se reciben con `const &`:

- `&`: no hagas copia.
- `const`: prometo no cambiarlo.

Si rompes la promesa, el compilador no te deja. Ejecuta esto, que está mal a propósito:

@codigo cpp falla
#include <vector>

void vacia(const std::vector<int> & v) {
    v.push_back(1);
}

int main() {
    std::vector<int> v{1, 2, 3};
    vacia(v);
}
@pregunta
¿En qué línea se quejará?
@explica
En la **4**: `push_back` añade un elemento, y `v` es `const`. Los mensajes del compilador son largos, pero lo importante es el número de línea y la primera frase.

@texto
Regla para el examen:

- Número suelto que solo lees: `int x`.
- Algo grande que solo lees: `const std::vector<double> & v`.
- Algo que la función tiene que cambiar: `std::vector<double> & v`.

@reto cpp
Escribe `intercambia`, que reciba dos enteros y cambie sus valores entre sí. Si `a` vale 1 y `b` vale 2, después `a` vale 2 y `b` vale 1.
@inicio
void intercambia(int a, int b) {

}
@pista
Faltan dos `&`. Y necesitas una tercera variable para no perder un valor: como cambiar el contenido de dos vasos.
@sol
void intercambia(int & a, int & b) {
    int guardado = a;
    a = b;
    b = guardado;
}
@pruebas
int a = 1; int b = 2;
intercambia(a, b);
COMPRUEBA("a vale ahora lo que valía b", a == 2);
COMPRUEBA("b vale ahora lo que valía a", b == 1);
@explica
Sin los `&` la función intercambia dos fotocopias y no pasa nada fuera. Sin `guardado`, al hacer `a = b` se pierde el valor original de `a`.

@reto cpp
Escribe `media`, que reciba un `std::vector<double>` y devuelva la media de sus elementos. Si está vacío, lanza `std::invalid_argument`.
@inicio
#include <stdexcept>
#include <vector>

double media(const std::vector<double> & v) {

}
@pista
Primero el caso raro: `if (v.empty()) { throw std::invalid_argument{"vector vacío"}; }`. Después suma en un bucle y divide entre `v.size()`.
@sol
#include <stdexcept>
#include <vector>

double media(const std::vector<double> & v) {
    if (v.empty()) {
        throw std::invalid_argument{"vector vacío"};
    }
    double suma = 0.0;
    for (std::size_t i = 0; i < v.size(); ++i) {
        suma += v[i];
    }
    return suma / v.size();
}
@pruebas
COMPRUEBA("la media de 2, 4 y 9 es 5", media({2, 4, 9}) == 5);
COMPRUEBA("la media de 1 y 2 es 1.5", media({1, 2}) == 1.5);
LANZA("con un vector vacío lanza std::invalid_argument", std::invalid_argument, media({}));
@explica
`throw` corta la función en ese punto: lo de abajo ya no se ejecuta. `std::size_t` es un entero sin negativos, el que se usa para posiciones y tamaños. El examen da puntos por el `const &`, por comprobar el error y por el bucle.

# memoria | cpp | c3 | Punteros y memoria dinámica
new, delete y los tres fallos clásicos, provocados a propósito.

@texto
La memoria es una calle muy larga de casillas numeradas. El número de una casilla es su **dirección**, y un **puntero** es una variable que guarda una dirección.

- `&a`: la dirección de `a`.
- `int * p`: `p` guarda la dirección de un entero.
- `*p`: ve a esa dirección y usa lo que hay.

@codigo cpp
#include <iostream>

int main() {
    int a = 5;
    int * p = &a;
    *p = 8;
    std::cout << a << "\n";
}
@pregunta
No hemos tocado `a` directamente. ¿Qué vale?
@explica
**8**. `p` tiene la dirección de `a`, y `*p = 8` escribe en esa casilla. Ojo con el asterisco: en `int * p` forma parte del tipo; en `*p = 8` significa «lo que hay ahí».

@texto
Con `new` pides memoria mientras el programa funciona, y **te toca devolverla**:

- `new double[n]` se devuelve con `delete[]`.
- `new double` se devuelve con `delete`.

@codigo cpp
#include <iostream>

int main() {
    int n = 3;
    double * p = new double[n]{};
    p[0] = 1.5;
    p[2] = 4;
    for (int i = 0; i < n; ++i) {
        std::cout << p[i] << " ";
    }
    std::cout << "\n";
    delete[] p;
}
@pregunta
¿Qué tres números salen?
@explica
`1.5 0 4`. Las llaves `{}` del final ponen todo a cero; sin ellas, `p[1]` tendría basura. `p[i]` va a la casilla que está `i` puestos después de `p`.

@texto
**Fallo 1: salirse.** Con tamaño 3 las posiciones son 0, 1 y 2. C++ no avisa por sí solo; aquí he puesto un vigilante que sí lo hace.

@codigo cpp falla
int main() {
    int n = 3;
    int * p = new int[n]{};
    for (int i = 0; i <= n; ++i) {
        p[i] = i;
    }
    delete[] p;
}
@pregunta
¿Qué carácter sobra?
@explica
El `=` de `i <= n`: llega a la posición 3, que no existe. Un bucle sobre un array es siempre `i < n`.

@texto
**Fallo 2: liberar dos veces.** Copiar un puntero copia la dirección, no los datos. Los dos apuntan al mismo sitio.

@codigo cpp falla
int main() {
    double * a = new double[4]{};
    double * b = a;
    delete[] a;
    delete[] b;
}
@pregunta
¿Cuántos bloques de memoria hay de verdad?
@explica
Uno solo, con dos punteros. El segundo `delete[]` devuelve algo ya devuelto. Quédate con esta imagen: es **la razón** por la que una clase con memoria necesita su propia copia, y es pregunta fija.

@reto cpp
El **fallo 3** es olvidarse de liberar: una **fuga**. Arregla `suma_cuadrados` para que no deje memoria sin devolver. El resultado ya es correcto.
@inicio
double suma_cuadrados(int n) {
    double * v = new double[n];
    for (int i = 0; i < n; ++i) {
        v[i] = i * i;
    }
    double suma = 0;
    for (int i = 0; i < n; ++i) {
        suma += v[i];
    }
    return suma;
}
@pista
Después de `return` no se ejecuta nada, así que tiene que ir antes.
@sol
double suma_cuadrados(int n) {
    double * v = new double[n];
    for (int i = 0; i < n; ++i) {
        v[i] = i * i;
    }
    double suma = 0;
    for (int i = 0; i < n; ++i) {
        suma += v[i];
    }
    delete[] v;
    return suma;
}
@pruebas
long antes = bloques_vivos;
double r = suma_cuadrados(4);
COMPRUEBA("suma_cuadrados(4) es 14", r == 14);
COMPRUEBA("no deja memoria sin liberar", bloques_vivos == antes);
@explica
El puntero `v` desaparece al terminar la función, pero el bloque no: nadie sabría ya dónde está. En la siguiente lección esto se automatiza con un **destructor**.

# vecnum | cpp | c4 c6 c7 | vecnum, pieza a pieza
La clase de las prácticas: constructor, destructor, copia y movimiento.

@texto
Una **clase** junta datos y las funciones que los manejan. `vecnum` es una caja con dos cosas: un tamaño y un puntero al bloque donde están los números.

- `private`: solo lo toca la propia clase. Los datos acaban en `_`.
- `public`: lo que se usa desde fuera.
- **Constructor**: se llama como la clase y prepara el objeto.
- **Destructor**: se llama `~vecnum` y se ejecuta **solo** cuando el objeto desaparece.

@codigo cpp
#include <iostream>

class aviso {
public:
    explicit aviso(int n) : n_{n} { std::cout << "nace " << n_ << "\n"; }
    ~aviso() { std::cout << "muere " << n_ << "\n"; }
private:
    int n_;
};

int main() {
    aviso a{1};
    {
        aviso b{2};
    }
    aviso c{3};
}
@pregunta
¿En qué orden salen las seis líneas?
@explica
Un objeto muere en la llave `}` que cierra el bloque donde nació. `b` muere enseguida. Al final de `main` mueren los demás **en orden inverso**: primero 3 y luego 1.

@reto cpp
Completa la clase: el constructor reserva `n` números a cero, el destructor los libera, y `operator[]` da acceso a cada elemento para leer y para escribir.
@inicio
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{nullptr} {}
    ~vecnum() { }

    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return 0; }
    double & operator[](std::size_t i) { return buffer_[0]; }

private:
    std::size_t tamanyo_;
    double * buffer_;
};
@pista
Reservar: `new double[n]{}`. Liberar: `delete[] buffer_;`. Elemento: `buffer_[i]`.
@sol
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }

    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return buffer_[i]; }
    double & operator[](std::size_t i) { return buffer_[i]; }

private:
    std::size_t tamanyo_;
    double * buffer_;
};
@pruebas
long antes = bloques_vivos;
{
    vecnum v(3);
    COMPRUEBA("el tamaño es 3", v.tamanyo() == 3);
    COMPRUEBA("reserva memoria", bloques_vivos == antes + 1);
    if (bloques_vivos == antes + 1) {
        COMPRUEBA("empieza a cero", v[0] == 0 && v[1] == 0 && v[2] == 0);
        v[1] = 7;
        const vecnum & c = v;
        COMPRUEBA("v[1] = 7 se guarda", c[1] == 7 && c[0] == 0);
    }
}
COMPRUEBA("el destructor libera la memoria", bloques_vivos == antes);
@explica
Lo que va tras los dos puntos es la **lista de inicialización**. Hay dos `operator[]`: el que devuelve `double &` permite escribir `v[1] = 7`; el que acaba en `const` sirve para objetos constantes y solo lee.

@texto
¿Y si alguien copia el objeto? Si no dices nada, C++ copia cada dato tal cual, **también la dirección**. Dos objetos, un bloque.

@codigo cpp falla
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
private:
    std::size_t tamanyo_;
    double * buffer_;
};

int main() {
    vecnum a(3);
    vecnum b{a};
}
@pregunta
En `main` no hay ningún `delete`. ¿Qué falla al terminar?
@explica
El destructor de `b` libera el bloque y luego el de `a` libera **el mismo**. Es el fallo 2 de la lección anterior, pero escondido.

@reto cpp
Añade el **constructor de copia** (reserva un bloque nuevo y copia los números) y el **constructor de movimiento** (se queda con el bloque del otro y lo deja vacío).
@inicio
#include <algorithm>
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }

    // Copia
    vecnum(const vecnum & v) : tamanyo_{0}, buffer_{nullptr} {

    }

    // Movimiento
    vecnum(vecnum && v) noexcept : tamanyo_{0}, buffer_{nullptr} {

    }

    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return buffer_[i]; }
    double & operator[](std::size_t i) { return buffer_[i]; }

private:
    std::size_t tamanyo_;
    double * buffer_;
};
@pista
Copia: `tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]}` y dentro `std::copy_n(v.buffer_, v.tamanyo_, buffer_);`. Movimiento: `tamanyo_{v.tamanyo_}, buffer_{v.buffer_}` y dentro deja `v` con 0 y `nullptr`.
@sol
#include <algorithm>
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }

    // Copia
    vecnum(const vecnum & v) : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]} {
        std::copy_n(v.buffer_, v.tamanyo_, buffer_);
    }

    // Movimiento
    vecnum(vecnum && v) noexcept : tamanyo_{v.tamanyo_}, buffer_{v.buffer_} {
        v.tamanyo_ = 0;
        v.buffer_ = nullptr;
    }

    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return buffer_[i]; }
    double & operator[](std::size_t i) { return buffer_[i]; }

private:
    std::size_t tamanyo_;
    double * buffer_;
};
@pruebas
long antes = bloques_vivos;
{
    vecnum a(3); a[0] = 1; a[2] = 3;
    vecnum b{a};
    COMPRUEBA("la copia tiene el mismo tamaño", b.tamanyo() == 3);
    if (b.tamanyo() == 3) {
        COMPRUEBA("la copia tiene los mismos números", b[0] == 1 && b[1] == 0 && b[2] == 3);
        b[0] = 50;
        COMPRUEBA("cambiar la copia no cambia el original", a[0] == 1);
    }
    long bloques = bloques_vivos;
    vecnum c{std::move(a)};
    COMPRUEBA("mover no reserva memoria", bloques_vivos == bloques);
    COMPRUEBA("el nuevo tiene los números", c.tamanyo() == 3 && c[2] == 3);
    COMPRUEBA("el original queda con tamaño 0", a.tamanyo() == 0);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
Copiar es **fotocopiar**: dos bloques. Mover es **entregar el original**: un bloque que cambia de dueño. El `nullptr` del origen es imprescindible: `delete[] nullptr` no hace nada, y así solo libera el nuevo dueño. `noexcept` promete que mover no falla, porque no reserva memoria.

@reto cpp
Falta el **operador de asignación por copia**, el de `b = a` cuando `b` **ya existe**. La diferencia es que `b` tiene un bloque viejo que hay que sustituir. Orden: **pedir, copiar, soltar, apuntar**; así, si `new` falla, `b` se queda como estaba.
@antes
#include <algorithm>
#include <cstddef>

class vecnum {
public:
    explicit vecnum(std::size_t n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
    vecnum(const vecnum & v) : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]} {
        std::copy_n(v.buffer_, v.tamanyo_, buffer_);
    }
    vecnum & operator=(const vecnum & v);   // la escribes tú, fuera de la clase
    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return buffer_[i]; }
    double & operator[](std::size_t i) { return buffer_[i]; }
private:
    std::size_t tamanyo_;
    double * buffer_;
};
@inicio
vecnum & vecnum::operator=(const vecnum & v) {
    // 1. Si es él mismo, no hagas nada
    // 2. Reserva un bloque auxiliar y copia en él
    // 3. Libera el bloque viejo
    // 4. Apunta al auxiliar y actualiza el tamaño

    return *this;
}
@pista
`this` es un puntero al propio objeto. El paso 1 es `if (this == &v) { return *this; }`.
@sol
vecnum & vecnum::operator=(const vecnum & v) {
    if (this == &v) { return *this; }
    double * aux = new double[v.tamanyo_];
    std::copy_n(v.buffer_, v.tamanyo_, aux);
    delete[] buffer_;
    buffer_ = aux;
    tamanyo_ = v.tamanyo_;
    return *this;
}
@pruebas
long antes = bloques_vivos;
{
    vecnum a(3); a[0] = 1; a[2] = 3;
    vecnum b(5);
    b = a;
    COMPRUEBA("b tiene el tamaño de a", b.tamanyo() == 3);
    COMPRUEBA("b tiene los números de a", b[0] == 1 && b[2] == 3);
    b[0] = 9;
    COMPRUEBA("siguen siendo independientes", a[0] == 1);
    vecnum & mismo = a;
    a = mismo;
    COMPRUEBA("a = a no rompe nada", a.tamanyo() == 3 && a[2] == 3);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
El auxiliar da la **garantía fuerte**: si `new` falla, no se ha borrado nada. El paso 1 solo evita trabajar de más en `a = a`. Se devuelve `*this`, el propio objeto, para poder encadenar `a = b = c`. `vecnum::` indica que la función es de la clase, porque está escrita fuera.

# matrices | cpp | c6 cf1 | Matrices como en el laboratorio
Una tabla guardada en una sola fila de memoria, sumas y multiplicación.

@texto
La memoria es una fila, no una tabla. Una matriz de 2 × 3 se guarda poniendo una fila detrás de otra:

`fila 0: a b c` y `fila 1: d e f` se guardan como `a b c d e f`.

Para llegar a la fila `i`, columna `j`, te saltas `i` filas enteras y avanzas `j`: posición **`i * columnas + j`**.

@codigo cpp
#include <iostream>

int main() {
    const int columnas = 3;
    int m[] = {10, 20, 30, 40, 50, 60};
    std::cout << m[1 * columnas + 0] << "\n";
    std::cout << m[0 * columnas + 2] << "\n";
}
@pregunta
Dibuja la tabla de 2 × 3. ¿Qué hay en (1, 0) y en (0, 2)?
@explica
En (1, 0), posición 3: **40**. En (0, 2), posición 2: **30**. Se multiplica por el número de **columnas**, porque es lo que mide cada fila. Multiplicar por las filas es el error más común.

@reto cpp
Completa la clase `matrix` de la práctica con `std::unique_ptr`: el acceso `m(i, j)` y la suma. Si los tamaños no coinciden, lanza `std::invalid_argument`.
@inicio
#include <cstddef>
#include <memory>
#include <stdexcept>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }

    double & operator()(std::size_t i, std::size_t j) const {
        return buffer_[0];
    }

    matrix operator+(const matrix & m) const {
        matrix r{filas_, columnas_};

        return r;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::unique_ptr<double[]> buffer_;
};
@pista
En la suma, dos `for`, uno para las filas y otro para las columnas. Tu propio elemento se escribe `(*this)(i, j)`.
@sol
#include <cstddef>
#include <memory>
#include <stdexcept>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }

    double & operator()(std::size_t i, std::size_t j) const {
        return buffer_[i * columnas_ + j];
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::unique_ptr<double[]> buffer_;
};
@pruebas
matrix a{2, 3}; matrix b{2, 3};
for (int i = 0; i < 2; ++i) for (int j = 0; j < 3; ++j) a(i, j) = i * 10 + j;
for (int i = 0; i < 2; ++i) for (int j = 0; j < 3; ++j) b(i, j) = 1;
COMPRUEBA("cada (i, j) es una casilla distinta", a(0, 0) == 0 && a(0, 2) == 2 && a(1, 0) == 10 && a(1, 2) == 12);
matrix c = a + b;
COMPRUEBA("la suma va casilla a casilla", c(0, 0) == 1 && c(0, 2) == 3 && c(1, 2) == 13);
COMPRUEBA("sumar no cambia las originales", a(1, 2) == 12 && b(0, 0) == 1);
matrix d{3, 2};
LANZA("con tamaños distintos lanza std::invalid_argument", std::invalid_argument, a + d);
@explica
`std::make_unique<double[]>(n)` reserva `n` números a cero y los libera sin que escribas `delete[]`. La suma devuelve una matriz nueva y por eso es `const`.

@texto
**Multiplicar** no es casilla a casilla. El resultado en (i, j) sale de recorrer a la vez la **fila i** de la primera y la **columna j** de la segunda, multiplicando y sumando:

`r(i,j) = a(i,0)·b(0,j) + a(i,1)·b(1,j) + …`

Por eso las **columnas de la primera** tienen que ser tantas como las **filas de la segunda**.

@reto cpp
Escribe `multiplica`. Lanza `std::invalid_argument` si las matrices no se pueden multiplicar.
@antes
#include <cstddef>
#include <memory>
#include <stdexcept>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) : filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}
    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }
private:
    std::size_t filas_;
    std::size_t columnas_;
    std::unique_ptr<double[]> buffer_;
};
@inicio
matrix multiplica(const matrix & a, const matrix & b) {
    matrix r{a.filas(), b.columnas()};

    return r;
}
@pista
Tres bucles: `i` recorre las filas de `a`, `j` las columnas de `b` y `k` las columnas de `a`. Dentro: `r(i, j) += a(i, k) * b(k, j);`
@sol
matrix multiplica(const matrix & a, const matrix & b) {
    if (a.columnas() != b.filas()) {
        throw std::invalid_argument{"no se pueden multiplicar"};
    }
    matrix r{a.filas(), b.columnas()};
    for (std::size_t i = 0; i < a.filas(); ++i) {
        for (std::size_t j = 0; j < b.columnas(); ++j) {
            for (std::size_t k = 0; k < a.columnas(); ++k) {
                r(i, j) += a(i, k) * b(k, j);
            }
        }
    }
    return r;
}
@pruebas
matrix a{2, 3}; matrix b{3, 2};
double n = 1;
for (int i = 0; i < 2; ++i) for (int j = 0; j < 3; ++j) a(i, j) = n++;
for (int i = 0; i < 3; ++i) for (int j = 0; j < 2; ++j) b(i, j) = n++;
LANZA("2×3 por 2×3 lanza std::invalid_argument", std::invalid_argument, multiplica(a, a));
matrix r = multiplica(a, b);
COMPRUEBA("2×3 por 3×2 da 2×2", r.filas() == 2 && r.columnas() == 2);
COMPRUEBA("el (0, 0) es 1·7 + 2·9 + 3·11 = 58", r(0, 0) == 58);
COMPRUEBA("el resto también", r(0, 1) == 64 && r(1, 0) == 139 && r(1, 1) == 154);
@explica
`k` es el que avanza por la fila de `a` y baja por la columna de `b`. En el examen, escribe primero los tres `for` con sus límites: con eso ya tienes medio ejercicio.

# contenedores | cpp | c12 c11 | Contenedores, iteradores y lambdas
vector, map, sort y cómo recorrerlos.

@texto
La biblioteca estándar trae cajas ya hechas:

- `std::vector`: lista que crece. Vas por posición.
- `std::map`: diccionario. Buscas por **clave** y te da un **valor**, siempre ordenado por clave.
- `std::set`: conjunto, sin repetidos y ordenado.

@codigo cpp
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> edad;
    edad["Marta"] = 28;
    edad["Ana"] = 31;
    edad["Marta"] = 29;
    for (const auto & [nombre, n] : edad) {
        std::cout << nombre << " " << n << "\n";
    }
}
@pregunta
¿Cuántas líneas salen y en qué orden?
@explica
Dos: `Ana 31` y `Marta 29`. La clave no se repite, así que el segundo «Marta» sustituye al primero, y se recorre por orden alfabético. `auto` le pide al compilador que ponga él el tipo.

@reto cpp
Escribe `cuenta`: recibe un vector de palabras y devuelve cuántas veces sale cada una.
@inicio
#include <map>
#include <string>
#include <vector>

std::map<std::string, int> cuenta(const std::vector<std::string> & palabras) {
    std::map<std::string, int> r;

    return r;
}
@pista
Si la clave no existe, `r[p]` la crea con un 0. Basta con sumarle 1.
@sol
#include <map>
#include <string>
#include <vector>

std::map<std::string, int> cuenta(const std::vector<std::string> & palabras) {
    std::map<std::string, int> r;
    for (const auto & p : palabras) {
        ++r[p];
    }
    return r;
}
@pruebas
auto r = cuenta({"sol", "mar", "sol", "sol"});
COMPRUEBA("sol sale 3 veces", r["sol"] == 3);
COMPRUEBA("mar sale 1 vez", r["mar"] == 1);
COMPRUEBA("no hay palabras de más", r.size() == 2);
COMPRUEBA("sin palabras, mapa vacío", cuenta({}).empty());
@explica
Es el mismo «contar palabras» de Pig y MapReduce: agrupar y contar. `const auto &` recorre sin fotocopiar cada palabra.

@texto
Un **iterador** es un dedo que señala un elemento. `begin()` señala el primero y `end()` señala **justo después del último**: no hay nada ahí, solo sirve para saber cuándo parar.

- `*it`: el elemento señalado.
- `++it`: pasa al siguiente.

@codigo cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{4, 8, 15};
    for (auto it = v.begin(); it != v.end(); ++it) {
        *it = *it * 2;
    }
    auto ultimo = v.end();
    --ultimo;
    std::cout << v.size() << " " << *ultimo << "\n";
}
@pregunta
¿Qué dos números salen?
@explica
`3 30`. El bucle dobla cada elemento, porque `*it` es el elemento de verdad y no una copia. Desde `end()` hay que retroceder uno para llegar al último.

@texto
Los **algoritmos** (`std::sort`, `std::find`, `std::count_if`) reciben dos iteradores: desde dónde y hasta dónde. Muchos aceptan también una **lambda**, una función sin nombre escrita ahí mismo:

`[](int x) { return x > 10; }`

Entre los corchetes va lo que la lambda puede usar de fuera: `[&]` todo por referencia, `[=]` todo por copia.

@codigo cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{7, 2, 9, 4};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    for (int x : v) { std::cout << x << " "; }
    int limite = 5;
    std::cout << "\n" << std::count_if(v.begin(), v.end(), [&](int x) { return x > limite; }) << "\n";
}
@pregunta
¿Cómo queda ordenado y cuántos pasan el límite?
@explica
`9 7 4 2` y `2`. La lambda de `sort` contesta a «¿va `a` antes que `b`?». Con `a > b`, los grandes primero.

@reto cpp
Convierte la función `maximo` en una **plantilla** que sirva para cualquier tipo: enteros, decimales o textos.
@inicio
int maximo(int a, int b) {
    return a > b ? a : b;
}
@pista
Encima de la función, `template <typename T>`. Después cambia cada `int` por `T`.
@sol
template <typename T>
T maximo(const T & a, const T & b) {
    return a > b ? a : b;
}
@pruebas
COMPRUEBA("con enteros", maximo(3, 8) == 8);
COMPRUEBA("con decimales", maximo(2.5, 2.1) == 2.5);
COMPRUEBA("con textos", maximo(std::string{"ana"}, std::string{"luis"}) == "luis");
@explica
`T` es un hueco. Al llamar con dos `double`, el compilador escribe por ti la versión con `double`. Con `const T &` tampoco se copian los textos largos.

# duenos | cpp | c9 c10 | Punteros inteligentes y herencia
Memoria que se libera sola y figuras que saben cuál es su área.

@texto
Un **puntero inteligente** es un puntero que se acuerda de hacer el `delete`.

- `std::unique_ptr`: un solo dueño. No se copia; se mueve.
- `std::shared_ptr`: varios dueños con un contador. Libera cuando se va el último.
- `std::weak_ptr`: mira sin ser dueño. No suma en el contador.

@codigo cpp
#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(5);
    std::cout << a.use_count() << "\n";
    {
        auto b = a;
        *b = 9;
        std::cout << a.use_count() << "\n";
    }
    std::cout << a.use_count() << " " << *a << "\n";
}
@pregunta
Tres líneas. ¿Qué números salen?
@explica
`1`, `2` y `1 9`. Al copiar hay dos dueños, y al cerrarse la llave `b` desaparece y vuelve a haber uno. El 9 se queda, porque los dos señalaban al **mismo** entero.

@codigo cpp falla
#include <memory>

int main() {
    auto a = std::make_unique<int>(5);
    auto b = a;
}
@pregunta
¿Por qué no compila?
@explica
`b = a` copiaría, y un `unique_ptr` solo puede tener un dueño. Se escribe `auto b = std::move(a);`, y entonces `a` se queda en `nullptr`. Cámbialo arriba y vuelve a ejecutar.

@texto
**Herencia**: `circulo` *es una* `figura`. La clase base dice qué se puede pedir y cada hija dice cómo se hace.

- `virtual`: esta función la pueden cambiar las hijas.
- `= 0`: la base no la escribe; las hijas están obligadas. La clase queda **abstracta**.
- `override`: estoy cambiando una función de la base.
- El destructor de la base tiene que ser `virtual`.

@codigo cpp
#include <iostream>

class animal {
public:
    virtual ~animal() = default;
    virtual void habla() const { std::cout << "...\n"; }
    void nombre() const { std::cout << "animal\n"; }
};
class perro : public animal {
public:
    void habla() const override { std::cout << "guau\n"; }
    void nombre() const { std::cout << "perro\n"; }
};

int main() {
    perro p;
    const animal & a = p;
    a.habla();
    a.nombre();
}
@pregunta
`a` se declara como `animal`, pero es un perro. ¿Qué dos palabras salen?
@explica
`guau` y `animal`. Con `virtual` manda **lo que el objeto es de verdad**. Sin `virtual` manda el tipo con el que lo miras. Es la pregunta de teoría más repetida de este tema.

@reto cpp
Escribe `rectangulo`, que herede de `figura`, y `area_total`, que sume las áreas de un vector de figuras.
@antes
#include <memory>
#include <vector>

class figura {
public:
    virtual ~figura() = default;
    virtual double area() const = 0;
};
class cuadrado : public figura {
public:
    explicit cuadrado(double lado) : lado_{lado} {}
    double area() const override { return lado_ * lado_; }
private:
    double lado_;
};
@inicio
class rectangulo : public figura {
public:
    rectangulo(double base, double altura) : base_{base}, altura_{altura} {}

private:
    double base_;
    double altura_;
};

double area_total(const std::vector<std::unique_ptr<figura>> & v) {
    double total = 0;

    return total;
}
@pista
`area` en `rectangulo` es igual que en `cuadrado`, con otra cuenta. En el bucle usa `const auto & f` y `f->area()`: la flecha es «ve a donde apunta y usa esto».
@sol
class rectangulo : public figura {
public:
    rectangulo(double base, double altura) : base_{base}, altura_{altura} {}
    double area() const override { return base_ * altura_; }

private:
    double base_;
    double altura_;
};

double area_total(const std::vector<std::unique_ptr<figura>> & v) {
    double total = 0;
    for (const auto & f : v) {
        total += f->area();
    }
    return total;
}
@pruebas
std::vector<std::unique_ptr<figura>> v;
COMPRUEBA("sin figuras, el área es 0", area_total(v) == 0);
v.push_back(std::make_unique<rectangulo>(2, 5));
COMPRUEBA("un rectángulo de 2 × 5 mide 10", area_total(v) == 10);
v.push_back(std::make_unique<cuadrado>(3));
COMPRUEBA("con un cuadrado de lado 3 suman 19", area_total(v) == 19);
@explica
`area_total` no sabe qué figuras hay ni le importa: cada una calcula lo suyo. En el bucle hace falta `&`, porque un `unique_ptr` no se puede copiar.

# hilos | cpp | c13 c14 c5 | Hilos, cerrojos y Amdahl
Dos cosas a la vez, y lo que pasa cuando se pisan.

@texto
Un **hilo** es otra persona trabajando a la vez en el mismo programa.

- `std::thread t{f};` arranca un hilo que ejecuta `f`.
- `t.join();` espera a que termine. Es **obligatorio** antes de que `t` desaparezca.

Los dos comparten las variables, y ahí está el peligro.

@codigo cpp hilos falla
#include <iostream>
#include <thread>

int contador = 0;

void suma() {
    for (int i = 0; i < 10000; ++i) { ++contador; }
}

int main() {
    std::thread a{suma};
    std::thread b{suma};
    a.join();
    b.join();
    std::cout << contador << "\n";
}
@pregunta
Debería salir 20000. ¿Saldrá? Ejecútalo varias veces.
@explica
`++contador` son tres pasos: leer, sumar y escribir. Si los dos leen 7, los dos escriben 8 y se pierde una suma. Aunque alguna vez salga 20000, el programa está mal: eso es una **carrera de datos**, y su comportamiento no está definido.

@texto
Un **cerrojo** (`std::mutex`) es la llave del baño: solo entra quien la tiene. `std::lock_guard` la coge al crearse y la suelta al cerrarse la llave `}`, pase lo que pase.

@reto cpp hilos
Protege el contador con un cerrojo.
@inicio
#include <mutex>
#include <thread>

int contador = 0;

void suma() {
    for (int i = 0; i < 10000; ++i) {
        ++contador;
    }
}

int cuenta_con_dos_hilos() {
    contador = 0;
    std::thread a{suma};
    std::thread b{suma};
    a.join();
    b.join();
    return contador;
}
@pista
Una variable `std::mutex m;` junto a `contador`. Dentro del `for`, antes de sumar: `std::lock_guard<std::mutex> l{m};`
@sol
#include <mutex>
#include <thread>

int contador = 0;
std::mutex m;

void suma() {
    for (int i = 0; i < 10000; ++i) {
        std::lock_guard<std::mutex> l{m};
        ++contador;
    }
}

int cuenta_con_dos_hilos() {
    contador = 0;
    std::thread a{suma};
    std::thread b{suma};
    a.join();
    b.join();
    return contador;
}
@pruebas
COMPRUEBA("sale 20000 exacto", cuenta_con_dos_hilos() == 20000);
COMPRUEBA("y otra vez", cuenta_con_dos_hilos() == 20000);
@explica
El cerrojo tiene que ser **el mismo** para los dos hilos: por eso va fuera de la función. Otra solución válida para un número suelto es `std::atomic<int> contador{0};`, sin cerrojo. Pruébala.

@texto
Coger la llave en cada vuelta es lento. Es mejor **repartir**: cada hilo suma su parte en una variable propia y al final se juntan. Es la idea de `parallel_reduce` en oneTBB, y también la de MapReduce.

@reto cpp hilos
Escribe `suma_paralela`: un hilo suma la primera mitad del vector y otro la segunda. Sin cerrojos.
@inicio
#include <thread>
#include <vector>

double suma_paralela(const std::vector<double> & v) {
    std::size_t mitad = v.size() / 2;
    double s1 = 0;
    double s2 = 0;
    // Un hilo suma en s1 de 0 a mitad; otro en s2 de mitad al final

    return s1 + s2;
}
@pista
`std::thread a{[&] { for (std::size_t i = 0; i < mitad; ++i) { s1 += v[i]; } }};` y otro igual para `s2`. Después, los dos `join()`.
@sol
#include <thread>
#include <vector>

double suma_paralela(const std::vector<double> & v) {
    std::size_t mitad = v.size() / 2;
    double s1 = 0;
    double s2 = 0;
    std::thread a{[&] { for (std::size_t i = 0; i < mitad; ++i) { s1 += v[i]; } }};
    std::thread b{[&] { for (std::size_t i = mitad; i < v.size(); ++i) { s2 += v[i]; } }};
    a.join();
    b.join();
    return s1 + s2;
}
@pruebas
COMPRUEBA("1 + 2 + 3 + 4 + 5 = 15", suma_paralela({1, 2, 3, 4, 5}) == 15);
COMPRUEBA("con un vector vacío da 0", suma_paralela({}) == 0);
COMPRUEBA("con 1000 unos da 1000", suma_paralela(std::vector<double>(1000, 1.0)) == 1000);
@explica
No hace falta cerrojo porque cada hilo escribe en **su** variable y del vector solo leen. Los `join` van antes del `return`: si no, sumarías antes de que acabasen.

@texto
¿Cuánto se gana? **Amdahl**: si solo se puede repartir una fracción `F` del trabajo entre `p` procesadores, la aceleración es `S = 1 / ((1 - F) + F / p)`. Lo que no se reparte pone el techo.

@codigo cpp
#include <iostream>

int main() {
    double F = 0.9;
    for (int p : {1, 2, 10, 1000}) {
        std::cout << p << ": " << 1 / ((1 - F) + F / p) << "\n";
    }
}
@pregunta
Con el 90 % repartible y 1000 procesadores, ¿la aceleración se acerca a 1000, a 100 o a 10?
@explica
A **10**. El 10 % que no se reparte sigue tardando lo mismo, así que el máximo es 1 / 0,1 = 10. Cambia `F` a 0.5 y mira el techo. **Gustafson** hace la cuenta al revés: con más procesadores se resuelve un problema más grande, y `S = (1 - F) + F · p`.
