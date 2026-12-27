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
