# matriz-herencia | cpp | c10 | Con matrix: herencia y virtual | matriz | matriz-constructores
Una matriz abstracta y dos hijas que la resumen de forma distinta.

@reto cpp
Partes de tu `matrix` con puntero y la conviertes en la clase **madre** de otras dos.

En `matrix`:

- **Cambia** `private` por `protected`.
- **Haz** el destructor `virtual`.
- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `virtual double resumen() const = 0;`

Dos clases hijas, con un constructor `(filas, columnas)`:

- `matrix_suma`: `resumen()` devuelve la suma de todas las casillas.
- `matrix_max`: `resumen()` devuelve la mayor. Además pide memoria propia, `double * marcas_` con una casilla por columna, a la que se accede con `double & marca(std::size_t j)`, y la libera en su destructor.

Se van a borrar a través de un `matrix *`.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
El destructor de `matrix` tiene que ser `virtual`. En `matrix_suma`, `using matrix::matrix;` hereda el constructor, y `override` va al final de `resumen() const`.
@sol
#include <cstddef>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}

    explicit matrix(std::size_t n)
        : filas_{n}, columnas_{n}, buffer_{new double[n * n]{}} {}

    virtual ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    double * casilla(std::size_t i, std::size_t j) { return &buffer_[i * columnas_ + j]; }

    virtual double resumen() const = 0;

protected:
    std::size_t filas_;
    std::size_t columnas_;
    double * buffer_;
};

class matrix_suma : public matrix {
public:
    using matrix::matrix;
    double resumen() const override {
        double s = 0;
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) { s += buffer_[i]; }
        return s;
    }
};

class matrix_max : public matrix {
public:
    matrix_max(std::size_t filas, std::size_t columnas)
        : matrix{filas, columnas}, marcas_{new double[columnas]{}} {}
    ~matrix_max() override { delete[] marcas_; }

    double & marca(std::size_t j) { return marcas_[j]; }
    double resumen() const override {
        double m = buffer_[0];
        for (std::size_t i = 1; i < filas_ * columnas_; ++i) {
            if (buffer_[i] > m) { m = buffer_[i]; }
        }
        return m;
    }

private:
    double * marcas_;
};
@pruebas
COMPRUEBA("matrix es abstracta", std::is_abstract_v<matrix>);
COMPRUEBA("el destructor de matrix es virtual", std::has_virtual_destructor_v<matrix>);
{
    matrix * a = new matrix_suma{2, 2};
    COMPRUEBA("las casillas empiezan a cero", a->resumen() == 0);
    (*a)(0, 0) = 1; (*a)(0, 1) = 5; (*a)(1, 0) = 2; (*a)(1, 1) = 3;
    COMPRUEBA("la suma es 11", a->resumen() == 11);
    COMPRUEBA("no se puede copiar", !std::is_copy_constructible_v<matrix_suma> && !std::is_copy_assignable_v<matrix_suma>);
    matrix_suma t{2, 3};
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { t(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && t(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    delete a;
    matrix_max * m = new matrix_max{2, 3};
    (*m)(0, 0) = -4; (*m)(0, 1) = -1; (*m)(0, 2) = -9; (*m)(1, 0) = -3; (*m)(1, 1) = -5; (*m)(1, 2) = -2;
    m->marca(2) = 1;
    const matrix & r = *m;
    COMPRUEBA("con negativos, el máximo es -1", r.resumen() == -1);
    (*m)(1, 2) = 7;
    COMPRUEBA("el máximo puede ser la última casilla", r.resumen() == 7);
    matrix * p = m;
    delete p;
}
COMPRUEBA("al borrar por matrix * no queda ningún bloque", bloques_vivos == 0);
@explica
`virtual` hace que mande el objeto real, también al destruirlo. Sin destructor virtual, `marcas_` se habría perdido.
