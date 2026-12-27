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
