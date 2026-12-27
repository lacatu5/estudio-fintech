# matriz-plantillas | cpp | c11 | Con matrix: plantillas y lambdas | matriz | matriz-constructores
Tu matriz para cualquier tipo, que acepta lambdas.

@reto cpp
Partes de tu `matrix` con puntero y la conviertes en la plantilla `matrix<T>`, para cualquier tipo.

- **Cambia** `double` por `T` en el puntero, en el `new` y en los dos `operator()` (el `const` devuelve `const T &`).
- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `int cuenta(F pred) const`, plantilla sobre `F`: cuántas casillas cumplen `pred(casilla)`.
- **Añade** `void transforma(F f)`, plantilla sobre `F`: cambia cada casilla por `f(casilla)`.
- **Borra** lo que solo sirve para `double`: `casilla`, `suma`, `cuenta_positivos`, `intercambia` y el constructor de un número.
@inicio
// Escribe aquí tu clase matrix
#include <cstddef>
@pista
Encima de la clase va `template <typename T>`, y encima de cada una de las dos funciones, `template <typename F>`. `new T[n]{}` da los valores iniciales.
@sol
#include <cstddef>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_{new T[filas * columnas]{}} {}

    ~matrix() { delete[] buffer_; }

    matrix(const matrix &) = delete;
    matrix & operator=(const matrix &) = delete;

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    template <typename F>
    int cuenta(F pred) const {
        int n = 0;
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) {
            if (pred(buffer_[i])) { ++n; }
        }
        return n;
    }

    template <typename F>
    void transforma(F f) {
        for (std::size_t i = 0; i < filas_ * columnas_; ++i) { buffer_[i] = f(buffer_[i]); }
    }

private:
    std::size_t filas_;
    std::size_t columnas_;
    T * buffer_;
};
@pruebas
{
    matrix<int> a{2, 3};
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && a(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    a(0, 0) = 1; a(0, 1) = 2; a(0, 2) = 3; a(1, 0) = 4; a(1, 1) = 0; a(1, 2) = 5;
    int k = 2;
    const matrix<int> & r = a;
    COMPRUEBA("cuenta con una lambda que captura k", r.cuenta([k](int x) { return x > k; }) == 3);
    a.transforma([&k](int x) { return x * k; });
    COMPRUEBA("transforma todas las casillas", a(0, 0) == 2 && a(1, 0) == 8 && a(1, 1) == 0 && a(1, 2) == 10);
    matrix<double> d{1, 2};
    d(0, 1) = 2.5;
    d.transforma([](double x) { return x + 1; });
    COMPRUEBA("sirve con decimales", d(0, 0) == 1 && d(0, 1) == 3.5);
    matrix<std::string> t{1, 2};
    t(0, 0) = "sol";
    COMPRUEBA("sirve con textos", t.cuenta([](const std::string & s) { return s.empty(); }) == 1);
    COMPRUEBA("no se puede copiar", !std::is_copy_constructible_v<matrix<int>> && !std::is_copy_assignable_v<matrix<int>>);
}
COMPRUEBA("al final no queda ningún bloque", bloques_vivos == 0);
@explica
El compilador fabrica una clase por cada `T` y una función por cada lambda. Por eso todo el código de una plantilla tiene que estar a la vista.
