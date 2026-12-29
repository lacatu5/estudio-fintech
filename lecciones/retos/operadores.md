# matriz-operadores | cpp | c4 | Con matrix: los operadores | matriz
Paréntesis, suma y salida por pantalla para tu matriz.

@reto cpp
**Añade** dos operadores, **fuera** de la clase. Los dos `operator()` ya los tienes: el `const` tiene que devolver `double`, sin `&`.

- `matrix operator+(const matrix & a, const matrix & b)`: las dos son del mismo tamaño. Devuelve una matriz nueva.
- `std::ostream & operator<<(std::ostream & os, const matrix & m)`: cada fila en una línea, números separados por comas, sin coma al final y con salto de línea tras cada fila.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
#include <iostream>
@pista
`operator+` y `operator<<` van fuera de la clase y usan solo `filas()`, `columnas()` y los paréntesis. En `operator<<`, escribe la coma antes de cada número menos del primero.
@sol
#include <cstddef>
#include <iostream>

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
    std::ostringstream ancha; ancha << u;
    COMPRUEBA("una matriz no cuadrada se escribe bien", ancha.str() == "0,1,2\n10,11,12\n");
    matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    const matrix & c = a;
    COMPRUEBA("una matriz const se puede leer", c(1, 0) == 3);
    COMPRUEBA("una matriz const no se puede escribir", ![](auto & m) { return requires { m(0, 0) = 1.0; }; }(c));
    matrix s = c + c;
    COMPRUEBA("la suma es casilla a casilla", s(0, 0) == 2 && s(1, 1) == 8);
    COMPRUEBA("sumar no cambia las originales", a(0, 0) == 1 && a(1, 1) == 4);
    std::ostringstream o; o << c << s;
    COMPRUEBA("se escribe por filas y se encadena", o.str() == "1,2\n3,4\n2,4\n6,8\n");
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
El paréntesis es miembro porque actúa sobre tu matriz. `operator+` y `operator<<` van fuera: reciben todo como parámetros `const` y no tocan lo privado.
