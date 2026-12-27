# matriz-amdahl | cpp | c5 | Con matrix: Amdahl en un producto | matriz
Calcula cuánto se puede acelerar un producto de matrices que tiene una parte secuencial.

@reto cpp
Un programa prepara los datos (parte secuencial, tarda `t_sec` segundos) y luego multiplica dos matrices (parte que se reparte). Cada multiplicación de dos números tarda `t_mul` segundos.

- **Añade**, dentro de la clase, `void producto(const matrix & a, const matrix & b)`: guarda en este objeto `a` por `b`. Puedes suponer que los tamaños encajan.
- **Añade**, fuera, `double fraccion(const matrix & a, const matrix & b, double t_mul, double t_sec)`: devuelve **F**, la parte del tiempo que se puede repartir. El producto hace `a.filas() * b.columnas() * a.columnas()` multiplicaciones.
- **Añade**, fuera, `double aceleracion(double F, double p)`: la fórmula de Amdahl, con `S' = p`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El tiempo del producto es el número de multiplicaciones por `t_mul`. **F** es ese tiempo dividido entre el tiempo total, que incluye `t_sec`. Y `S = 1 / ((1 - F) + F / p)`.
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

    void producto(const matrix & a, const matrix & b) {
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                double s = 0;
                for (std::size_t k = 0; k < a.columnas_; ++k) { s += a(i, k) * b(k, j); }
                (*this)(i, j) = s;
            }
        }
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

double fraccion(const matrix & a, const matrix & b, double t_mul, double t_sec) {
    double t_par = static_cast<double>(a.filas() * b.columnas() * a.columnas()) * t_mul;
    return t_par / (t_sec + t_par);
}

double aceleracion(double F, double p) {
    return 1 / ((1 - F) + F / p);
}
@pruebas
{
    matrix a(2, 2), b(2, 2), r(2, 2);
    a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    b(0, 0) = 5; b(0, 1) = 6; b(1, 0) = 7; b(1, 1) = 8;
    r.producto(a, b);
    COMPRUEBA("el producto empieza por 19 y 22", r(0, 0) == 19 && r(0, 1) == 22);
    COMPRUEBA("y sigue con 43 y 50", r(1, 0) == 43 && r(1, 1) == 50);
    double F = fraccion(a, b, 1.0, 2.0);
    COMPRUEBA("8 multiplicaciones de 1 s y 2 s secuenciales: F = 0,8", std::abs(F - 0.8) < 1e-9);
    COMPRUEBA("con 4 procesadores va 2,5 veces más rápido", std::abs(aceleracion(F, 4) - 2.5) < 1e-9);
    COMPRUEBA("con 1 procesador no se gana nada", std::abs(aceleracion(F, 1) - 1) < 1e-9);
    COMPRUEBA("con muchísimos procesadores se acerca a 5", std::abs(aceleracion(F, 1e12) - 5) < 1e-6);
    r.producto(a, b);
    COMPRUEBA("repetir el producto da lo mismo", r(0, 0) == 19 && r(1, 1) == 50);
    matrix e(2, 3), f(3, 2), g(2, 2);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { e(i, j) = i * 3 + j + 1; f(j, i) = 1; } }
    g.producto(e, f);
    COMPRUEBA("2x3 por 3x2: las filas suman 6 y 15", g(0, 0) == 6 && g(0, 1) == 6 && g(1, 0) == 15 && g(1, 1) == 15);
    COMPRUEBA("la copia y la asignación están borradas", !std::is_copy_constructible_v<matrix> && !std::is_copy_assignable_v<matrix>);
    matrix c(2, 3), d(3, 4);
    COMPRUEBA("2x3 por 3x4 son 24 multiplicaciones", std::abs(fraccion(c, d, 1.0, 8.0) - 0.75) < 1e-9);
}
COMPRUEBA("el destructor libera los bloques", bloques_vivos == 0);
@explica
Por muchos procesadores que pongas, la preparación sigue tardando lo mismo: el techo es `1 / (1 - F)`. Con matrices más grandes, **F** sube y el techo también.
