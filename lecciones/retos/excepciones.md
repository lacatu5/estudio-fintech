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
