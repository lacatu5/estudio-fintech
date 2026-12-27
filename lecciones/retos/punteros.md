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
