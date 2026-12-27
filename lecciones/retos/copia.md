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
