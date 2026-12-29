# matriz-basico | cpp | c1 | Con matrix: variables, if y bucles | matriz
Una matriz guardada en un std::vector, y dos funciones que la recorren.

@reto cpp
Escribe la clase `matrix`, una tabla de números `double`. Es la que irás completando tema a tema, así que escríbela con calma. Las clases se explican en la lección 3: si aún no las has visto, abre la pista, que trae la forma.

- Datos privados: `filas_` y `columnas_` (de tipo `std::size_t`) y `buffer_` (`std::vector<double>`) con `filas * columnas` casillas. La casilla `(i, j)` es `i * columnas_ + j`.
- Constructor `matrix(std::size_t filas, std::size_t columnas)`: todo a cero.
- `filas()` y `columnas()`, marcadas `const`.
- Dos `operator()(std::size_t i, std::size_t j)`: `double & operator()` para escribir, y `double operator() const` para solo leer.
- Fuera de la clase, `double suma(const matrix & m)`: la suma de todas las casillas.
- Fuera de la clase, `int cuenta_positivos(const matrix & m)`: cuántas casillas son **mayores que cero**.
@inicio
// Escribe aquí la clase matrix y las funciones suma y cuenta_positivos
#include <cstddef>
#include <vector>
@pista
La clase tiene esta forma: `class matrix {`, luego `public:` con el constructor y las funciones, luego `private:` con los datos, y al final `};`. El constructor no lleva tipo delante y rellena los datos tras dos puntos: `: filas_{filas}, columnas_{columnas}, buffer_(filas * columnas) {}`. En `buffer_` van paréntesis: con llaves tendría una sola casilla. Para recorrer: un `for` con `i` por las filas y dentro otro con `j` por las columnas.
@sol
#include <cstddef>
#include <vector>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas}, buffer_(filas * columnas) {}

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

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
matrix m{2, 3};
COMPRUEBA("filas() y columnas() dan 2 y 3", m.filas() == 2 && m.columnas() == 3);
COMPRUEBA("empieza a cero", suma(m) == 0 && cuenta_positivos(m) == 0);
m(0, 2) = 5.5; m(1, 0) = 7; m(1, 2) = -2;
COMPRUEBA("cada (i, j) es una casilla distinta", m(0, 2) == 5.5 && m(1, 0) == 7 && m(0, 0) == 0);
COMPRUEBA("suma(m) es 10.5, sin perder los decimales", suma(m) == 10.5);
const matrix & solo_leer = m;
COMPRUEBA("una matriz const se puede leer", solo_leer.filas() == 2 && solo_leer.columnas() == 3 && solo_leer(0, 2) == 5.5);
COMPRUEBA("hay 2 positivos, el cero no cuenta", cuenta_positivos(m) == 2);
@explica
Dos bucles, uno dentro de otro, pasan por todas las casillas. El acumulador empieza en cero antes de los bucles, y el `if` decide qué casillas cuentan.
