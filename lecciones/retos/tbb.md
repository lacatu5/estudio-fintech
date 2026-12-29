# matriz-tbb | cpp | c14 | Con matrix: for y reduce con oneTBB | matriz
Multiplica la matriz por un número y súmala entera usando oneTBB.

@reto cpp
Ahora reparte el trabajo oneTBB en vez de tus hilos. Aquí es una imitación que va en orden y no paraleliza, pero se escribe igual que la biblioteca real.

- **Cambia** `suma()`: borra los dos hilos y el cerrojo, y usa `oneapi::tbb::parallel_reduce` sobre un `oneapi::tbb::blocked_range<std::size_t>`.
- **Añade** `void escala(double k)`: multiplica cada casilla por `k` con `oneapi::tbb::parallel_for`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`. La copia y la asignación van con `= delete`.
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
