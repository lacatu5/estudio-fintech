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
