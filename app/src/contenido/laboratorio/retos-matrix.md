# matriz-basico | cpp | c1 | Con matrix: variables, if y bucles | matriz
Una matriz guardada en un std::vector, y dos funciones que la recorren.

@reto cpp
Escribe la clase `matrix`, una tabla de números `double`. Es la que irás completando tema a tema, así que escríbela con calma.

- Datos privados: `filas_` y `columnas_` (de tipo `std::size_t`) y `buffer_` (`std::vector<double>`) con `filas * columnas` casillas. La casilla `(i, j)` es `i * columnas_ + j`.
- Constructor `matrix(std::size_t filas, std::size_t columnas)`: todo a cero.
- `filas()` y `columnas()`, marcadas `const`.
- Dos `operator()(std::size_t i, std::size_t j)`: `double & operator()` para escribir, y `double operator() const` para solo leer.
- Fuera de la clase, `double suma(const matrix & m)`: la suma de todas las casillas.
- Fuera de la clase, `int cuenta_positivos(const matrix & m)`: cuántas casillas son **mayores que cero**.
@inicio
// Escribe aquí la clase matrix y las funciones suma y cuenta_positivos
#include <cstddef>
#include <vector>
@pista
La clase tiene esta forma: `class matrix {`, luego `public:` con el constructor y las funciones, luego `private:` con los datos, y al final `};`. El constructor no lleva tipo delante y rellena los datos tras dos puntos: `: filas_{filas}, columnas_{columnas}, buffer_(filas * columnas) {}`. En `buffer_` van paréntesis: con llaves tendría una sola casilla. Para recorrer: un `for` con `i` por las filas y dentro otro con `j` por las columnas.
@sol
#include <cstddef>
#include <vector>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_(filas * columnas) {}

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::vector<double> buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}
@pruebas
matrix m{2, 3};
COMPRUEBA("filas() y columnas() dan 2 y 3", m.filas() == 2 && m.columnas() == 3);
COMPRUEBA("empieza a cero", suma(m) == 0 && cuenta_positivos(m) == 0);
m(0, 2) = 5.5; m(1, 0) = 7; m(1, 2) = -2;
COMPRUEBA("cada (i, j) es una casilla distinta", m(0, 2) == 5.5 && m(1, 0) == 7 && m(0, 0) == 0);
COMPRUEBA("suma(m) es 10.5, sin perder los decimales", suma(m) == 10.5);
const matrix & solo_leer = m;
COMPRUEBA("una matriz const se puede leer", solo_leer.filas() == 2 && solo_leer.columnas() == 3 && solo_leer(0, 2) == 5.5);
COMPRUEBA("hay 2 positivos, el cero no cuenta", cuenta_positivos(m) == 2);
@explica
Dos bucles, uno dentro de otro, pasan por todas las casillas. El acumulador empieza en cero antes de los bucles, y el `if` decide qué casillas cuentan.

# matriz-punteros | cpp | c3 | Con matrix: punteros y referencias | matriz
Llega a cada casilla de la matriz con un puntero y con una referencia.

@reto cpp
Tu `matrix` guardaba los números en un `std::vector`. Ahora la memoria la pides tú.

- **Cambia** `buffer_` a `double * buffer_`, pedido con `new double[...]{}` en el constructor.
- **Añade** el destructor, con `delete[]`.
- **Añade** `double * casilla(std::size_t i, std::size_t j)`: devuelve la **dirección** de la casilla `(i, j)`.
- **Añade**, fuera de la clase, `void intercambia(double & a, double & b)`: cambia entre sí los valores de `a` y `b`.

El resto (`filas()`, `columnas()`, los dos `operator()`) se queda como está.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_`, un constructor `(filas, columnas)`, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El puntero se rellena en la lista del constructor: `buffer_{new double[filas * columnas]{}}`. El destructor es `~matrix() { delete[] buffer_; }`. La dirección de la casilla es `&buffer_[i * columnas_ + j]`. Para intercambiar, guarda primero `a` en una variable auxiliar.
@sol
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    ~matrix() { delete[] buffer_; }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix m{2, 3};
    COMPRUEBA("la matriz pide su bloque con new[]", bloques_vivos == antes + 1);
    COMPRUEBA("filas() y columnas() dan 2 y 3", m.filas() == 2 && m.columnas() == 3);
    COMPRUEBA("empieza a cero", m(0, 0) == 0 && m(1, 2) == 0);
    for (int i = 0; i < 2; ++i) for (int j = 0; j < 3; ++j) m(i, j) = 10 * i + j;
    bool distintas = true;
    for (int i = 0; i < 2; ++i) for (int j = 0; j < 3; ++j) distintas = distintas && m(i, j) == 10 * i + j;
    COMPRUEBA("cada (i, j) es una casilla distinta", distintas);
    double * p = m.casilla(1, 2);
    *p = 5;
    COMPRUEBA("escribir por el puntero cambia la casilla", m(1, 2) == 5);
    double & r = m(0, 1);
    r = 8;
    COMPRUEBA("escribir por la referencia cambia la casilla", *m.casilla(0, 1) == 8);
    COMPRUEBA("puntero y referencia llegan al mismo sitio", &m(1, 1) == m.casilla(1, 1));
    intercambia(m(0, 1), m(1, 2));
    COMPRUEBA("intercambia cambia las dos casillas", m(0, 1) == 5 && m(1, 2) == 8);
}
COMPRUEBA("el destructor libera la memoria", bloques_vivos == antes);
@explica
`casilla` da la dirección y por eso hay que poner `*` para llegar al número. La referencia ya es la propia casilla con otro nombre: se usa sin símbolos.

# matriz-constructores | cpp | c6 | Con matrix: constructor y destructor | matriz
Dos constructores, un destructor y un explicit para tu matriz.

@reto cpp
A tu `matrix` con puntero **añádele** una sola cosa: un segundo constructor.

- `matrix(std::size_t n)`: matriz cuadrada de `n × n` a cero.
- Un número suelto **no** debe convertirse solo en una matriz.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
Lleva `explicit` delante. Su lista es `filas_{n}, columnas_{n}, buffer_{new double[n * n]{}}`.
@sol
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix a{2, 3};
    COMPRUEBA("filas() y columnas() dan 2 y 3", a.filas() == 2 && a.columnas() == 3);
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    a(0, 2) = 5; a(1, 0) = 7;
    COMPRUEBA("cada (i, j) es una casilla distinta", a(0, 2) == 5 && a(1, 0) == 7 && a(0, 0) == 0);
    const matrix & solo_leer = a;
    COMPRUEBA("filas() y columnas() valen en una matriz const", solo_leer.filas() == 2 && solo_leer.columnas() == 3);
    matrix c(4);
    COMPRUEBA("con un solo número sale una cuadrada", c.filas() == 4 && c.columnas() == 4 && c(3, 3) == 0);
    COMPRUEBA("cada matriz pide su bloque", bloques_vivos == antes + 2);
}
COMPRUEBA("el destructor libera la memoria", bloques_vivos == antes);
COMPRUEBA("un número no se convierte solo en matriz", !std::is_convertible_v<std::size_t, matrix> && !std::is_convertible_v<int, matrix>);
@explica
La lista de inicialización da valor a los datos al nacer. El destructor devuelve lo que pidió `new`, y `explicit` impide que un número se convierta en matriz sin que lo pidas.

# matriz-copia | cpp | c6 | Con matrix: constructor de copia | matriz
Haz que copiar una matriz cree un bloque propio.

@reto cpp
**Añade** el constructor de copia: `matrix(const matrix & o)`.

- Las comprobaciones leen una matriz `const`, así que necesitas los **dos** `operator()`: `double & operator()` para escribir y `double operator() const` para leer.
- La copia pide **su propio bloque** y copia en él los números de `o`.
- Cambiar la copia no puede tocar el original.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <algorithm>
#include <cstddef>
@pista
En la lista, copia `filas_` y `columnas_` de `o` y pide `new double[o.filas_ * o.columnas_]`. Dentro de las llaves, `std::copy_n(o.buffer_, filas_ * columnas_, buffer_);`
@sol
#include <algorithm>
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix & o)
        : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{new double[o.filas_ * o.columnas_]} {
        std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix a{2, 3};
    a(0, 0) = 1; a(0, 2) = 3; a(1, 0) = 4; a(1, 2) = 6;
    const matrix & original = a;
    matrix b{original};
    COMPRUEBA("la copia tiene el mismo tamaño", b.filas() == 2 && b.columnas() == 3);
    COMPRUEBA("la copia tiene los mismos números", b(0, 0) == 1 && b(0, 2) == 3 && b(1, 0) == 4 && b(1, 2) == 6);
    COMPRUEBA("una matriz const se puede leer", original.filas() == 2 && original.columnas() == 3 && original(1, 2) == 6);
    COMPRUEBA("la copia pide su propio bloque", &b(0, 0) != &a(0, 0) && bloques_vivos == antes + 2);
    b(1, 2) = 99;
    COMPRUEBA("cambiar la copia no toca el original", a(1, 2) == 6);
}
COMPRUEBA("cada una libera lo suyo", bloques_vivos == antes);
@explica
Sin constructor de copia, las dos matrices compartirían el bloque y se liberaría dos veces. Copiar bien es pedir otro bloque del mismo tamaño y pasar los números.

# matriz-asignacion | cpp | c6 | Con matrix: operador de asignación | matriz
Haz que b = a funcione entre dos matrices que ya existen.

@reto cpp
**Añade** el operador de asignación: `matrix & operator=(const matrix & v)`.

- Copia el tamaño y los números de `v` en un bloque propio.
- Libera el bloque viejo y devuelve `*this`.
- Asignarse a sí misma no puede romper nada.

Cuidado: las dos matrices pueden tener **tamaños distintos**.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <algorithm>
#include <cstddef>
@pista
El orden: comprueba `this == &v`, pide el bloque nuevo en un auxiliar, copia, haz `delete[] buffer_`, apunta al auxiliar, actualiza `filas_` y `columnas_` y `return *this;`.
@sol
#include <algorithm>
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix & o)
        : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{new double[o.filas_ * o.columnas_]} {
        std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
    }

    matrix & operator=(const matrix & v) {
        if (this == &v) { return *this; }
        double * aux = new double[v.filas_ * v.columnas_];
        std::copy_n(v.buffer_, v.filas_ * v.columnas_, aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = v.filas_;
        columnas_ = v.columnas_;
        return *this;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix a{2, 3};
    a(0, 0) = 1; a(1, 2) = 6;
    matrix b{1, 1};
    matrix & res = (b = a);
    COMPRUEBA("devuelve el propio objeto", &res == &b);
    COMPRUEBA("copia el tamaño", b.filas() == 2 && b.columnas() == 3);
    COMPRUEBA("copia los números", b(0, 0) == 1 && b(1, 2) == 6);
    COMPRUEBA("tiene su propio bloque y libera el viejo", &b(0, 0) != &a(0, 0) && bloques_vivos == antes + 2);
    const matrix & solo_leer = a;
    COMPRUEBA("una matriz const se puede leer", solo_leer.filas() == 2 && solo_leer.columnas() == 3 && solo_leer(1, 2) == 6);
    b(1, 2) = 99;
    COMPRUEBA("cambiar b no toca a", a(1, 2) == 6);
    matrix & mismo = a;
    a = mismo;
    COMPRUEBA("asignarse a sí misma no rompe nada", a(0, 0) == 1 && a(1, 2) == 6 && bloques_vivos == antes + 2);
    matrix c{3, 3};
    c = b = a;
    COMPRUEBA("se puede encadenar c = b = a", c.filas() == 2 && c(1, 2) == 6 && b(1, 2) == 6);
}
COMPRUEBA("no queda memoria sin liberar", bloques_vivos == antes);
@explica
Primero se pide y se copia, y solo después se suelta lo viejo. Devolver `*this` permite escribir `c = b = a`.

# matriz-movimiento | cpp | c7 | Con matrix: el movimiento | matriz
Lo mismo que con vecnum: tu matriz se queda con los datos de otra sin copiarlos.

@reto cpp
**Añade** el constructor de movimiento y la asignación de movimiento, los dos `noexcept`.

- La nueva se queda con el bloque de la otra, sin pedir memoria ni copiar números.
- La matriz de la que se mueve queda con 0 filas, 0 columnas y `nullptr`.
- Moverse a sí misma no puede romper nada.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El constructor de movimiento copia los tres miembros en la lista `:` y después vacía el origen. La asignación hace antes dos cosas más: mirar `this == &m` y `delete[] buffer_`.
@sol
#include <algorithm>
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix & o)
        : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{new double[o.filas_ * o.columnas_]} {
        std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
    }

    matrix & operator=(const matrix & v) {
        if (this == &v) { return *this; }
        double * aux = new double[v.filas_ * v.columnas_];
        std::copy_n(v.buffer_, v.filas_ * v.columnas_, aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = v.filas_;
        columnas_ = v.columnas_;
        return *this;
    }

    matrix(matrix && m) noexcept
        : filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
    }

    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = m.buffer_;
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
        return *this;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix a{2, 3};
    COMPRUEBA("empieza con todo a cero", a(0, 0) == 0 && a(1, 2) == 0);
    a(1, 2) = 5;
    const double * datos = &a(0, 0);
    long bloques = bloques_vivos;
    matrix b{std::move(a)};
    COMPRUEBA("construir moviendo no reserva memoria", bloques_vivos == bloques);
    COMPRUEBA("la nueva tiene tamaño y datos", b.filas() == 2 && b.columnas() == 3 && b(1, 2) == 5);
    COMPRUEBA("no copia: se queda el mismo bloque", &b(0, 0) == datos);
    COMPRUEBA("la original queda vacía", a.filas() == 0 && a.columnas() == 0);
    matrix c{4, 4};
    c = std::move(b);
    COMPRUEBA("asignar moviendo suelta el bloque viejo", bloques_vivos == bloques);
    COMPRUEBA("el destino tiene tamaño y datos", c.filas() == 2 && c.columnas() == 3 && c(1, 2) == 5);
    COMPRUEBA("asignar tampoco copia: mismo bloque", &c(0, 0) == datos);
    COMPRUEBA("el origen queda vacío", b.filas() == 0 && b.columnas() == 0);
    matrix & mismo = c;
    c = std::move(mismo);
    COMPRUEBA("moverse a sí misma no rompe nada", c.filas() == 2 && c.columnas() == 3 && c(1, 2) == 5);
    COMPRUEBA("el constructor es noexcept", noexcept(matrix(std::move(c))));
    COMPRUEBA("la asignación es noexcept", noexcept(a = std::move(c)));
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
Mover no toca ningún número: cambian de dueño un puntero y dos tamaños. Vaciar el origen evita la doble liberación, porque `delete[] nullptr` no hace nada. Como no se pide memoria, se puede prometer `noexcept`.

# matriz-excepciones | cpp | c8 | Con matrix: excepciones | matriz
Lanzar cuando piden algo imposible y cargar datos nuevos sin romper la matriz si algo falla.

@reto cpp
**Añade** dos funciones que lanzan excepciones, y marca `filas()` y `columnas()` como `noexcept`.

- `double & posicion(std::size_t i, std::size_t j) const`: devuelve la casilla `(i, j)`. Si `i` o `j` se salen, lanza `std::out_of_range`.
- `void carga(std::size_t filas, std::size_t columnas, const std::vector<double> & datos)`: cambia el tamaño y copia los `datos` por filas. Si `datos.size()` no es `filas * columnas`, lanza `std::invalid_argument`.

`carga` debe dar la **garantía fuerte**: si lanza, la matriz queda como estaba. Comprueba y pide memoria antes de tocar nada. Las comprobaciones hacen fallar `new` a propósito.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
#include <stdexcept>
#include <vector>
@pista
En `posicion`: `if (...) { throw std::out_of_range{"fuera"}; }`. En `carga`: primero mira el tamaño de `datos`, después pide el bloque nuevo en un puntero auxiliar y copia. Solo al final haz `delete[]` y cambia los miembros.
@sol
#include <algorithm>
#include <cstddef>
#include <stdexcept>
#include <vector>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix & o)
        : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{new double[o.filas_ * o.columnas_]} {
        std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
    }

    matrix & operator=(const matrix & v) {
        if (this == &v) { return *this; }
        double * aux = new double[v.filas_ * v.columnas_];
        std::copy_n(v.buffer_, v.filas_ * v.columnas_, aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = v.filas_;
        columnas_ = v.columnas_;
        return *this;
    }

    matrix(matrix && m) noexcept
        : filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
    }

    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = m.buffer_;
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
        return *this;
    }

    std::size_t filas() const noexcept { return filas_; }
    std::size_t columnas() const noexcept { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    double & posicion(std::size_t i, std::size_t j) const {
        if (i >= filas_ || j >= columnas_) { throw std::out_of_range{"fuera"}; }
        return buffer_[i * columnas_ + j];
    }

    void carga(std::size_t filas, std::size_t columnas, const std::vector<double> & datos) {
        if (datos.size() != filas * columnas) { throw std::invalid_argument{"tamanyo"}; }
        double * aux = new double[filas * columnas];
        std::copy_n(datos.data(), datos.size(), aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = filas;
        columnas_ = columnas;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
long antes = bloques_vivos;
{
    matrix a{2, 3};
    a.posicion(1, 2) = 5;
    COMPRUEBA("posicion lee y escribe", a.posicion(1, 2) == 5 && a.posicion(0, 0) == 0);
    LANZA("lanza si la fila se sale", std::out_of_range, a.posicion(2, 0));
    LANZA("lanza si la columna se sale", std::out_of_range, a.posicion(0, 3));
    LANZA("carga lanza si faltan datos", std::invalid_argument, a.carga(3, 3, std::vector<double>{1, 2}));
    COMPRUEBA("tras el fallo, el tamaño no cambia", a.filas() == 2 && a.columnas() == 3);
    COMPRUEBA("tras el fallo, los datos siguen", a.posicion(1, 2) == 5);
    LANZA("carga lanza si sobran datos", std::invalid_argument, a.carga(1, 1, std::vector<double>{1, 2}));
    a.carga(3, 2, std::vector<double>{1, 2, 3, 4, 5, 6});
    COMPRUEBA("carga cambia el tamaño", a.filas() == 3 && a.columnas() == 2);
    COMPRUEBA("y copia los datos por filas", a.posicion(0, 1) == 2 && a.posicion(1, 0) == 3 && a.posicion(2, 1) == 6);
    const matrix & leer = a;
    COMPRUEBA("filas y columnas son const y noexcept", noexcept(leer.filas()) && noexcept(leer.columnas()));

    // A partir de aquí, el siguiente new de 37 números falla a propósito
    static const void * viejo = nullptr;
    static bool falla = false, liberado = false;
    int engancha(void (*)(const volatile void *, std::size_t), void (*)(const volatile void *))
        __asm__("___sanitizer_install_malloc_and_free_hooks");
    engancha([](const volatile void *, std::size_t n) {
                 if (falla && n == 37 * sizeof(double)) { falla = false; --bloques_vivos; throw std::bad_alloc{}; }
             },
             [](const volatile void * p) { if (p == viejo) { liberado = true; } });
    const std::vector<double> muchos(37, 1.0);
    viejo = &a.posicion(0, 0);
    falla = true;
    LANZA("si new falla, sale std::bad_alloc", std::bad_alloc, a.carga(1, 37, muchos));
    falla = false;
    viejo = nullptr;
    COMPRUEBA("si new falla, el bloque viejo no se ha soltado", !liberado);
    COMPRUEBA("si new falla, el tamaño no cambia", a.filas() == 3 && a.columnas() == 2);
    COMPRUEBA("si new falla, los datos siguen", !liberado && a.posicion(2, 1) == 6);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
Primero va lo que puede fallar (la comprobación y `new`) y después lo que no falla: `delete[]` y copiar punteros y números. Así, si salta la excepción, la matriz no se ha tocado.

# matriz-operadores | cpp | c4 | Con matrix: los operadores | matriz
Paréntesis, suma y salida por pantalla para tu matriz.

@reto cpp
**Añade** dos operadores, **fuera** de la clase. Los dos `operator()` ya los tienes: el `const` tiene que devolver `double`, sin `&`.

- `matrix operator+(const matrix & a, const matrix & b)`: las dos son del mismo tamaño. Devuelve una matriz nueva.
- `std::ostream & operator<<(std::ostream & os, const matrix & m)`: cada fila en una línea, números separados por comas, sin coma al final y con salto de línea tras cada fila.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` los dos `operator()` y el constructor de copia.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
#include <iostream>
@pista
`operator+` y `operator<<` van fuera de la clase y usan solo `filas()`, `columnas()` y los paréntesis. En `operator<<`, escribe la coma antes de cada número menos del primero.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix & o)
        : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{new double[o.filas_ * o.columnas_]} {
        std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
    }

    matrix & operator=(const matrix & v) {
        if (this == &v) { return *this; }
        double * aux = new double[v.filas_ * v.columnas_];
        std::copy_n(v.buffer_, v.filas_ * v.columnas_, aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = v.filas_;
        columnas_ = v.columnas_;
        return *this;
    }

    matrix(matrix && m) noexcept
        : filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
    }

    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = m.buffer_;
        m.filas_ = 0;
        m.columnas_ = 0;
        m.buffer_ = nullptr;
        return *this;
    }

    std::size_t filas() const noexcept { return filas_; }
    std::size_t columnas() const noexcept { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    double & posicion(std::size_t i, std::size_t j) const {
        if (i >= filas_ || j >= columnas_) { throw std::out_of_range{"fuera"}; }
        return buffer_[i * columnas_ + j];
    }

    void carga(std::size_t filas, std::size_t columnas, const std::vector<double> & datos) {
        if (datos.size() != filas * columnas) { throw std::invalid_argument{"tamanyo"}; }
        double * aux = new double[filas * columnas];
        std::copy_n(datos.data(), datos.size(), aux);
        delete[] buffer_;
        buffer_ = aux;
        filas_ = filas;
        columnas_ = columnas;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}

matrix operator+(const matrix & a, const matrix & b) {
    matrix r{a.filas(), a.columnas()};
    for (std::size_t i = 0; i < a.filas(); ++i) {
        for (std::size_t j = 0; j < a.columnas(); ++j) {
            r(i, j) = a(i, j) + b(i, j);
        }
    }
    return r;
}

std::ostream & operator<<(std::ostream & os, const matrix & m) {
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (j > 0) { os << ","; }
            os << m(i, j);
        }
        os << "\n";
    }
    return os;
}
@pruebas
long antes = bloques_vivos;
{
    matrix z{2, 3};
    COMPRUEBA("empieza con todo a cero", z(0, 0) == 0 && z(1, 2) == 0);
    matrix u{2, 3}, v{2, 3};
    for (std::size_t i = 0; i < 2; ++i) for (std::size_t j = 0; j < 3; ++j) { u(i, j) = i * 10 + j; v(i, j) = 100; }
    COMPRUEBA("cada (i, j) es una casilla distinta", u(0, 2) == 2 && u(1, 0) == 10 && u(1, 2) == 12);
    matrix w = u + v;
    COMPRUEBA("suma dos matrices distintas, no cuadradas", w.filas() == 2 && w.columnas() == 3 && w(0, 0) == 100 && w(0, 2) == 102 && w(1, 0) == 110 && w(1, 2) == 112);
    matrix copia{u};
    COMPRUEBA("la copia tiene el mismo tamaño y datos", copia.filas() == 2 && copia.columnas() == 3 && copia(0, 2) == 2 && copia(1, 2) == 12);
    std::ostringstream ancha; ancha << u;
    COMPRUEBA("una matriz no cuadrada se escribe bien", ancha.str() == "0,1,2\n10,11,12\n");
    matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    const matrix & c = a;
    COMPRUEBA("una matriz const se puede leer", c(1, 0) == 3);
    COMPRUEBA("una matriz const no se puede escribir", ![](auto & m) { return requires { m(0, 0) = 1.0; }; }(c));
    matrix s = c + c;
    COMPRUEBA("la suma es casilla a casilla", s(0, 0) == 2 && s(1, 1) == 8);
    COMPRUEBA("sumar no cambia las originales", a(0, 0) == 1 && a(1, 1) == 4);
    matrix d{a};
    d(0, 0) = 9;
    COMPRUEBA("la copia es independiente", a(0, 0) == 1);
    std::ostringstream o; o << c << s;
    COMPRUEBA("se escribe por filas y se encadena", o.str() == "1,2\n3,4\n2,4\n6,8\n");
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
El paréntesis es miembro porque actúa sobre tu matriz. `operator+` y `operator<<` van fuera: reciben todo como parámetros `const` y no tocan lo privado.

# matriz-inteligentes | cpp | c9 | Con matrix: punteros inteligentes | matriz | matriz-movimiento
Tu matriz sin destructor: la memoria la libera un puntero inteligente.

@reto cpp
Partes de tu `matrix` con movimiento. Ahora la memoria la libera sola un puntero inteligente, así que **sobra código**.

- **Cambia** `buffer_` a `std::unique_ptr<double[]>`, creado con `std::make_unique`.
- **Borra** el destructor, el constructor de copia, las dos asignaciones y `casilla`. La matriz **no** se debe poder copiar.
- **Deja** el constructor de movimiento, ahora con `std::move` del puntero.
- **Añade** `bool vacia() const`: verdadero si no hay bloque.
- **Añade** `const std::unique_ptr<double[]> & bloque() const`: devuelve `buffer_` sin copiarlo, para poder mirarlo.
- **Añade**, fuera de la clase, `std::shared_ptr<matrix> crea_compartida(std::size_t filas, std::size_t columnas)`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_`, un constructor `(filas, columnas)`, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
#include <memory>
#include <utility>
@pista
`std::make_unique<double[]>(n)` ya da ceros. En el constructor de movimiento usa `std::move(m.buffer_)` y pon a cero los números de `m`. La función es una línea con `std::make_shared<matrix>`.
@sol
#include <cstddef>
#include <memory>
#include <utility>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas},
          buffer_{std::make_unique<double[]>(filas * columnas)} {}

    matrix(matrix && m) noexcept
        : filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    bool vacia() const { return buffer_ == nullptr; }
    const std::unique_ptr<double[]> & bloque() const { return buffer_; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::unique_ptr<double[]> buffer_;
};

std::shared_ptr<matrix> crea_compartida(std::size_t filas, std::size_t columnas) {
    return std::make_shared<matrix>(filas, columnas);
}
@pruebas
{
    matrix a{2, 3};
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    COMPRUEBA("bloque() devuelve el unique_ptr, sin copiarlo", std::is_same_v<decltype(a.bloque()), const std::unique_ptr<double[]> &>);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && a(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    const double * antes = a.bloque().get();
    matrix b{std::move(a)};
    COMPRUEBA("b recibe los datos", b(1, 2) == 12 && b.filas() == 2 && b.columnas() == 3);
    COMPRUEBA("mover traspasa el mismo bloque, sin copiar", b.bloque().get() == antes && !b.vacia());
    COMPRUEBA("a queda vacía", a.vacia() && a.filas() == 0 && a.columnas() == 0);
    COMPRUEBA("solo hay un bloque", bloques_vivos == 1);
    COMPRUEBA("no se puede copiar", !std::is_copy_constructible_v<matrix>);
    COMPRUEBA("el movimiento es noexcept", std::is_nothrow_move_constructible_v<matrix>);
    auto p = crea_compartida(2, 3);
    COMPRUEBA("la compartida tiene el tamaño pedido", p->filas() == 2 && p->columnas() == 3);
    {
        auto q = p;
        (*q)(0, 1) = 4;
        COMPRUEBA("dos dueños", p.use_count() == 2);
    }
    COMPRUEBA("vuelve a un dueño y conserva el dato", p.use_count() == 1 && (*p)(0, 1) == 4);
}
COMPRUEBA("al final no queda ningún bloque", bloques_vivos == 0);
@explica
El `unique_ptr` libera el bloque solo, así que no hay destructor que olvidar. Mover traspasa la dirección, pero los números normales hay que ponerlos a cero a mano.

# matriz-herencia | cpp | c10 | Con matrix: herencia y virtual | matriz | matriz-constructores
Una matriz abstracta y dos hijas que la resumen de forma distinta.

@reto cpp
Partes de tu `matrix` con puntero y la conviertes en la clase **madre** de otras dos.

En `matrix`:

- **Cambia** `private` por `protected`.
- **Haz** el destructor `virtual`.
- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `virtual double resumen() const = 0;`

Dos clases hijas, con un constructor `(filas, columnas)`:

- `matrix_suma`: `resumen()` devuelve la suma de todas las casillas.
- `matrix_max`: `resumen()` devuelve la mayor. Además pide memoria propia, `double * marcas_` con una casilla por columna, a la que se accede con `double & marca(std::size_t j)`, y la libera en su destructor.

Se van a borrar a través de un `matrix *`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El destructor de `matrix` tiene que ser `virtual`. En `matrix_suma`, `using matrix::matrix;` hereda el constructor, y `override` va al final de `resumen() const`.
@sol
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    virtual ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    virtual double resumen() const = 0;

protected:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

class matrix_suma : public matrix {
public:
    using matrix::matrix;
    double resumen() const override {
        double s = 0;
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) { s += buffer_[i]; }
        return s;
    }
};

class matrix_max : public matrix {
public:
    matrix_max(std::size_t filas, std::size_t columnas)
        : matrix{filas, columnas}, marcas_{new double[columnas]{}} {}
    ~matrix_max() override { delete[] marcas_; }

    double & marca(std::size_t j) { return marcas_[j]; }
    double resumen() const override {
        double m = buffer_[0];
        for (std::size_t i = 1; i < filas_ * columnas_; ++i) {
            if (buffer_[i] > m) { m = buffer_[i]; }
        }
        return m;
    }

private:
    double * marcas_;
};
@pruebas
COMPRUEBA("matrix es abstracta", std::is_abstract_v<matrix>);
COMPRUEBA("el destructor de matrix es virtual", std::has_virtual_destructor_v<matrix>);
{
    matrix * a = new matrix_suma{2, 2};
    COMPRUEBA("las casillas empiezan a cero", a->resumen() == 0);
    (*a)(0, 0) = 1; (*a)(0, 1) = 5; (*a)(1, 0) = 2; (*a)(1, 1) = 3;
    COMPRUEBA("la suma es 11", a->resumen() == 11);
    COMPRUEBA("no se puede copiar", !std::is_copy_constructible_v<matrix_suma> && !std::is_copy_assignable_v<matrix_suma>);
    matrix_suma t{2, 3};
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { t(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && t(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    delete a;
    matrix_max * m = new matrix_max{2, 3};
    (*m)(0, 0) = -4; (*m)(0, 1) = -1; (*m)(0, 2) = -9; (*m)(1, 0) = -3; (*m)(1, 1) = -5; (*m)(1, 2) = -2;
    m->marca(2) = 1;
    const matrix & r = *m;
    COMPRUEBA("con negativos, el máximo es -1", r.resumen() == -1);
    (*m)(1, 2) = 7;
    COMPRUEBA("el máximo puede ser la última casilla", r.resumen() == 7);
    matrix * p = m;
    delete p;
}
COMPRUEBA("al borrar por matrix * no queda ningún bloque", bloques_vivos == 0);
@explica
`virtual` hace que mande el objeto real, también al destruirlo. Sin destructor virtual, `marcas_` se habría perdido.

# matriz-plantillas | cpp | c11 | Con matrix: plantillas y lambdas | matriz | matriz-constructores
Tu matriz para cualquier tipo, que acepta lambdas.

@reto cpp
Partes de tu `matrix` con puntero y la conviertes en la plantilla `matrix<T>`, para cualquier tipo.

- **Cambia** `double` por `T` en el puntero, en el `new` y en los dos `operator()` (el `const` devuelve `const T &`).
- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `int cuenta(F pred) const`, plantilla sobre `F`: cuántas casillas cumplen `pred(casilla)`.
- **Añade** `void transforma(F f)`, plantilla sobre `F`: cambia cada casilla por `f(casilla)`.
- **Borra** lo que solo sirve para `double`: `casilla`, `suma`, `cuenta_positivos`, `intercambia` y el constructor de un número.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
Encima de la clase va `template <typename T>`, y encima de cada una de las dos funciones, `template <typename F>`. `new T[n]{}` da los valores iniciales.
@sol
#include <cstddef>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new T[filas * columnas]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    template <typename F>
    int cuenta(F pred) const {
        int n = 0;
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) {
            if (pred(buffer_[i])) { ++n; }
        }
        return n;
    }

    template <typename F>
    void transforma(F f) {
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) { buffer_[i] = f(buffer_[i]); }
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    T * buffer_;
};
@pruebas
{
    matrix<int> a{2, 3};
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && a(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    a(0, 0) = 1; a(0, 1) = 2; a(0, 2) = 3; a(1, 0) = 4; a(1, 1) = 0; a(1, 2) = 5;
    int k = 2;
    const matrix<int> & r = a;
    COMPRUEBA("cuenta con una lambda que captura k", r.cuenta([k](int x) { return x > k; }) == 3);
    a.transforma([&k](int x) { return x * k; });
    COMPRUEBA("transforma todas las casillas", a(0, 0) == 2 && a(1, 0) == 8 && a(1, 1) == 0 && a(1, 2) == 10);
    matrix<double> d{1, 2};
    d(0, 1) = 2.5;
    d.transforma([](double x) { return x + 1; });
    COMPRUEBA("sirve con decimales", d(0, 0) == 1 && d(0, 1) == 3.5);
    matrix<std::string> t{1, 2};
    t(0, 0) = "sol";
    COMPRUEBA("sirve con textos", t.cuenta([](const std::string & s) { return s.empty(); }) == 1);
    COMPRUEBA("no se puede copiar", !std::is_copy_constructible_v<matrix<int>> && !std::is_copy_assignable_v<matrix<int>>);
}
COMPRUEBA("al final no queda ningún bloque", bloques_vivos == 0);
@explica
El compilador fabrica una clase por cada `T` y una función por cada lambda. Por eso todo el código de una plantilla tiene que estar a la vista.

# matriz-contenedores | cpp | c12 | Con matrix: vector e iteradores | matriz | matriz-basico
Tu matriz sobre un vector, con iteradores para usar los algoritmos.

@reto cpp
Vuelves a tu primera `matrix`, la del `std::vector`, para usar la biblioteca estándar.

- **Añade** `begin()` y `end()`, que devuelven los iteradores de `buffer_`.
- **Añade** `void ordena()`: ordena todas las casillas de menor a mayor con `std::sort`.
- **Añade** `void agrega_fila(const std::vector<double> & fila)`: añade una fila al final. Si no tiene `columnas_` números, lanza `std::invalid_argument`.
- **Añade** `std::map<double, int> cuenta_valores() const`: cuántas veces sale cada número.
@inicio
// Escribe aquí tu clase matrix
#include <algorithm>
#include <map>
#include <stdexcept>
#include <vector>
@pista
`auto begin() { return buffer_.begin(); }` y lo mismo con `end`. Para añadir la fila, `push_back` número a número y suma uno a `filas_`. Para contar, `++m[x]`.
@sol
#include <algorithm>
#include <cstddef>
#include <map>
#include <stdexcept>
#include <vector>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_(filas * columnas) {}

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    auto begin() { return buffer_.begin(); }
    auto end() { return buffer_.end(); }

    void ordena() { std::sort(buffer_.begin(), buffer_.end()); }

    void agrega_fila(const std::vector<double> & fila) {
        if (fila.size() != columnas_) { throw std::invalid_argument{"tamanyo de fila"}; }
        for (double x : fila) { buffer_.push_back(x); }
        ++filas_;
    }

    std::map<double, int> cuenta_valores() const {
        std::map<double, int> m;
        for (double x : buffer_) { ++m[x]; }
        return m;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::vector<double> buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}
@pruebas
matrix a{2, 3};
COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = 10 * i + j; } }
bool casillas = true;
for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && a(i, j) == 10 * i + j; } }
COMPRUEBA("cada (i, j) tiene su casilla", casillas);
a(0, 0) = 8; a(0, 1) = 2; a(0, 2) = 9; a(1, 0) = 5; a(1, 1) = 2; a(1, 2) = 1;
double suma = 0;
for (double x : a) { suma += x; }
COMPRUEBA("se puede recorrer con for", suma == 27);
COMPRUEBA("end - begin son 6 casillas", a.end() - a.begin() == 6);
a.ordena();
COMPRUEBA("queda ordenada", a(0, 0) == 1 && a(0, 1) == 2 && a(0, 2) == 2 && a(1, 0) == 5 && a(1, 1) == 8 && a(1, 2) == 9);
a.agrega_fila({1, 8, 7});
COMPRUEBA("hay una fila más", a.filas() == 3 && a(2, 0) == 1 && a(2, 1) == 8 && a(2, 2) == 7);
LANZA("una fila corta lanza std::invalid_argument", std::invalid_argument, a.agrega_fila({1}));
LANZA("una fila larga lanza std::invalid_argument", std::invalid_argument, a.agrega_fila({1, 2, 3, 4}));
COMPRUEBA("una fila mala no cambia la matriz", a.filas() == 3 && a.end() - a.begin() == 9);
const matrix & r = a;
auto m = r.cuenta_valores();
COMPRUEBA("cuenta los repetidos", m[1] == 2 && m[2] == 2 && m[8] == 2 && m[5] == 1 && m[7] == 1 && m[9] == 1 && m.size() == 6);
@explica
Con `begin()` y `end()` tu matriz sirve en un `for` y en los algoritmos. Ojo: después de `agrega_fila` los iteradores antiguos ya no valen.

# matriz-hilos | cpp | c13 | Con matrix: sumar con dos hilos | matriz | matriz-constructores
Suma todos los elementos de la matriz con dos hilos y un cerrojo.

@reto cpp hilos
Partes de tu `matrix` con puntero.

- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `double suma() const`, dentro de la clase, que lance **dos** hilos. El primero suma la primera mitad de `buffer_` y el segundo el resto. Los dos suman en la **misma** variable `total`, protegida con un solo `std::mutex` y un `std::lock_guard`. Espera a los dos con `join` y devuelve `total`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <mutex>
#include <thread>
@pista
Dentro de `suma`: `double total = 0;`, `std::mutex m;` y `int mitad = filas_ * columnas_ / 2;`. Cada hilo recibe una lambda `[&] { ... }` (una función sin nombre; `[&]` le deja usar las variables de fuera) con un `for`: `std::thread a{[&] { ... }};`. Dentro va el `for`, y dentro del `for`, el `std::lock_guard<std::mutex> l{m};` antes de sumar.
@sol
#include <cstddef>
#include <mutex>
#include <thread>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    double suma() const {
        double total = 0;
        std::mutex m;
        std::size_t n = filas_ * columnas_;
        std::size_t mitad = n / 2;
        std::thread a{[&] {
            for (std::size_t i = 0; i < mitad; ++i) {
                std::lock_guard<std::mutex> l{m};
                total += buffer_[i];
            }
        }};
        std::thread b{[&] {
            for (std::size_t i = mitad; i < n; ++i) {
                std::lock_guard<std::mutex> l{m};
                total += buffer_[i];
            }
        }};
        a.join();
        b.join();
        return total;
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
// cuenta los hilos que se crean (macOS)
using gancho_t = void (*)(unsigned, void *, void *, std::size_t);
gancho_t instala(gancho_t) __asm__("_pthread_introspection_hook_install");
static int creados = 0;
static gancho_t previo = nullptr;
struct gancho {
    __attribute__((disable_sanitizer_instrumentation)) static void f(unsigned e, void * h, void * d, std::size_t n) {
        if (e == 1) { __atomic_fetch_add(&creados, 1, __ATOMIC_SEQ_CST); }
        if (previo) { previo(e, h, d, n); }
    }
};
previo = instala(gancho::f);
{
    matrix a(2, 3);
    COMPRUEBA("una matriz nueva suma 0", a.suma() == 0);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = i * 3 + j + 1; } }
    const matrix & c = a;
    COMPRUEBA("se lee también en una matriz const", c(1, 2) == 6);
    const int antes = __atomic_load_n(&creados, __ATOMIC_SEQ_CST);
    COMPRUEBA("1 + 2 + 3 + 4 + 5 + 6 = 21", c.suma() == 21);
    COMPRUEBA("suma lanza dos hilos", __atomic_load_n(&creados, __ATOMIC_SEQ_CST) - antes == 2);
    COMPRUEBA("llamarla otra vez da lo mismo", c.suma() == 21);
    matrix impar(3, 3);
    for (int i = 0; i < 3; ++i) { for (int j = 0; j < 3; ++j) { impar(i, j) = 0.5; } }
    COMPRUEBA("9 veces 0.5 suman 4.5 (número impar y decimales)", impar.suma() == 4.5);
    matrix uno(1, 1);
    uno(0, 0) = 7;
    COMPRUEBA("con un solo elemento da 7", uno.suma() == 7);
    matrix grande(100, 100);
    for (int i = 0; i < 100; ++i) { for (int j = 0; j < 100; ++j) { grande(i, j) = 1; } }
    COMPRUEBA("10000 unos suman 10000", grande.suma() == 10000);
    COMPRUEBA("la copia y la asignación están borradas", !std::is_copy_constructible_v<matrix> && !std::is_copy_assignable_v<matrix>);
}
COMPRUEBA("el destructor libera el bloque", bloques_vivos == 0);
@explica
El cerrojo es uno solo y los dos hilos lo comparten. Cerrar en cada vuelta es lento: en un programa real cada hilo sumaría en su propia variable y solo al final se juntarían.

# matriz-tbb | cpp | c14 | Con matrix: for y reduce con oneTBB | matriz
Multiplica la matriz por un número y súmala entera usando oneTBB.

@reto cpp
Ahora reparte el trabajo oneTBB en vez de tus hilos. Aquí es una imitación que va en orden y no paraleliza, pero se escribe igual que la biblioteca real.

- **Cambia** `suma()`: borra los dos hilos y el cerrojo, y usa `oneapi::tbb::parallel_reduce` sobre un `oneapi::tbb::blocked_range<std::size_t>`.
- **Añade** `void escala(double k)`: multiplica cada casilla por `k` con `oneapi::tbb::parallel_for`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <oneapi/tbb.h>
@pista
Para `escala`: `parallel_for(std::size_t{0}, filas_ * columnas_, [&](std::size_t i) { ... });`. Para `suma`, los cuatro argumentos son el rango, `0.0`, la lambda `(const auto & r, double acc)` que devuelve `acc` y la lambda que junta dos valores.
@sol
#include <cstddef>
#include <oneapi/tbb.h>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    void escala(double k) {
        oneapi::tbb::parallel_for(std::size_t{0}, filas_ * columnas_, [&](std::size_t i) { buffer_[i] *= k; });
    }

    double suma() const {
        return oneapi::tbb::parallel_reduce(
            oneapi::tbb::blocked_range<std::size_t>{0, filas_ * columnas_},
            0.0,
            [&](const auto & r, double acc) {
                for (std::size_t i = r.begin(); i < r.end(); ++i) { acc += buffer_[i]; }
                return acc;
            },
            [](double x, double y) { return x + y; });
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}
@pruebas
{
    matrix a(2, 3);
    COMPRUEBA("una matriz nueva suma 0", a.suma() == 0);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = i * 3 + j + 1; } }
    const matrix & c = a;
    COMPRUEBA("1 + 2 + 3 + 4 + 5 + 6 = 21", c.suma() == 21);
    a.escala(2);
    COMPRUEBA("escala multiplica el primero", c(0, 0) == 2);
    COMPRUEBA("escala multiplica el último", c(1, 2) == 12);
    COMPRUEBA("después de escalar suma 42", c.suma() == 42);
    matrix uno(1, 1);
    uno(0, 0) = 5;
    COMPRUEBA("con un solo elemento suma 5", uno.suma() == 5);
    uno(0, 0) = 2.5;
    COMPRUEBA("no pierde los decimales: suma 2.5", uno.suma() == 2.5);
    a.escala(0.5);
    COMPRUEBA("escalar por 0.5 deja la suma otra vez en 21", c.suma() == 21 && c(1, 2) == 6);
    COMPRUEBA("la copia y la asignación están borradas", !std::is_copy_constructible_v<matrix> && !std::is_copy_assignable_v<matrix>);
}
COMPRUEBA("el destructor libera el bloque", bloques_vivos == 0);
@explica
En `escala` cada tarea escribe en sus propias posiciones, así que no hay carrera. En `suma` cada trozo tiene su acumulador y la última lambda los junta.

# matriz-amdahl | cpp | c5 | Con matrix: Amdahl en un producto | matriz
Calcula cuánto se puede acelerar un producto de matrices que tiene una parte secuencial.

@reto cpp
Un programa prepara los datos (parte secuencial, tarda `t_sec` segundos) y luego multiplica dos matrices (parte que se reparte). Cada multiplicación de dos números tarda `t_mul` segundos.

- **Añade**, dentro de la clase, `void producto(const matrix & a, const matrix & b)`: guarda en este objeto `a` por `b`. Puedes suponer que los tamaños encajan.
- **Añade**, fuera, `double fraccion(const matrix & a, const matrix & b, double t_mul, double t_sec)`: devuelve **F**, la parte del tiempo que se puede repartir. El producto hace `a.filas() * b.columnas() * a.columnas()` multiplicaciones.
- **Añade**, fuera, `double aceleracion(double F, double p)`: la fórmula de Amdahl, con `S' = p`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El tiempo del producto es el número de multiplicaciones por `t_mul`. **F** es ese tiempo dividido entre el tiempo total, que incluye `t_sec`. Y `S = 1 / ((1 - F) + F / p)`.
@sol
#include <cstddef>
#include <oneapi/tbb.h>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    void escala(double k) {
        oneapi::tbb::parallel_for(std::size_t{0}, filas_ * columnas_, [&](std::size_t i) { buffer_[i] *= k; });
    }

    double suma() const {
        return oneapi::tbb::parallel_reduce(
            oneapi::tbb::blocked_range<std::size_t>{0, filas_ * columnas_},
            0.0,
            [&](const auto & r, double acc) {
                for (std::size_t i = r.begin(); i < r.end(); ++i) { acc += buffer_[i]; }
                return acc;
            },
            [](double x, double y) { return x + y; });
    }

    void producto(const matrix & a, const matrix & b) {
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                double s = 0;
                for (std::size_t k = 0; k < a.columnas_; ++k) { s += a(i, k) * b(k, j); }
                (*this)(i, j) = s;
            }
        }
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

double suma(const matrix & m) {
    double total = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            total += m(i, j);
        }
    }
    return total;
}

int cuenta_positivos(const matrix & m) {
    int cuantos = 0;
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (m(i, j) > 0) {
                ++cuantos;
            }
        }
    }
    return cuantos;
}

void intercambia(double & a, double & b) {
    double aux = a;
    a = b;
    b = aux;
}

double fraccion(const matrix & a, const matrix & b, double t_mul, double t_sec) {
    double t_par = static_cast<double>(a.filas() * b.columnas() * a.columnas()) * t_mul;
    return t_par / (t_sec + t_par);
}

double aceleracion(double F, double p) {
    return 1 / ((1 - F) + F / p);
}
@pruebas
{
    matrix a(2, 2), b(2, 2), r(2, 2);
    a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    b(0, 0) = 5; b(0, 1) = 6; b(1, 0) = 7; b(1, 1) = 8;
    r.producto(a, b);
    COMPRUEBA("el producto empieza por 19 y 22", r(0, 0) == 19 && r(0, 1) == 22);
    COMPRUEBA("y sigue con 43 y 50", r(1, 0) == 43 && r(1, 1) == 50);
    double F = fraccion(a, b, 1.0, 2.0);
    COMPRUEBA("8 multiplicaciones de 1 s y 2 s secuenciales: F = 0,8", std::abs(F - 0.8) < 1e-9);
    COMPRUEBA("con 4 procesadores va 2,5 veces más rápido", std::abs(aceleracion(F, 4) - 2.5) < 1e-9);
    COMPRUEBA("con 1 procesador no se gana nada", std::abs(aceleracion(F, 1) - 1) < 1e-9);
    COMPRUEBA("con muchísimos procesadores se acerca a 5", std::abs(aceleracion(F, 1e12) - 5) < 1e-6);
    r.producto(a, b);
    COMPRUEBA("repetir el producto da lo mismo", r(0, 0) == 19 && r(1, 1) == 50);
    matrix e(2, 3), f(3, 2), g(2, 2);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { e(i, j) = i * 3 + j + 1; f(j, i) = 1; } }
    g.producto(e, f);
    COMPRUEBA("2x3 por 3x2: las filas suman 6 y 15", g(0, 0) == 6 && g(0, 1) == 6 && g(1, 0) == 15 && g(1, 1) == 15);
    COMPRUEBA("la copia y la asignación están borradas", !std::is_copy_constructible_v<matrix> && !std::is_copy_assignable_v<matrix>);
    matrix c(2, 3), d(3, 4);
    COMPRUEBA("2x3 por 3x4 son 24 multiplicaciones", std::abs(fraccion(c, d, 1.0, 8.0) - 0.75) < 1e-9);
}
COMPRUEBA("el destructor libera los bloques", bloques_vivos == 0);
@explica
Por muchos procesadores que pongas, la preparación sigue tardando lo mismo: el techo es `1 / (1 - F)`. Con matrices más grandes, **F** sube y el techo también.
