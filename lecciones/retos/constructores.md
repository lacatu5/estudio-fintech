# matriz-constructores | cpp | c4 | Con matrix: constructor y destructor | matriz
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
