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
