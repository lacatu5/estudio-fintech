# practica-1 | cpp | cf1 c4 c6 | Práctica 1: la clase matrix | practica
El laboratorio 1 entero, con punteros normales y la hoja en blanco.

@texto
Aquí no hay código de partida: **lo escribes todo tú**. Si no hiciste esta práctica en su día, es el momento.

Cada ejercicio añade una tarea a la misma clase. Con «Partir del ejercicio anterior» te traes lo que ya tenías. Si te quedas en blanco, pide la pista, y si ni así, mira la solución, ciérrala y escríbela de memoria.

@reto cpp
Escribe la clase `matrix` completa, de números `double`, con un puntero normal (`double *`):

- Constructor **sin parámetros**: matriz de 0 × 0, sin memoria.
- Constructor con `filas` y `columnas`: reserva la memoria con todo a cero.
- **Destructor**.
- Funciones `filas()` y `columnas()`.
- `operator()(i, j)`, que da acceso al elemento para leerlo y cambiarlo.
@pista
Empieza por lo privado: `filas_`, `columnas_` y `buffer_`, con `= 0` y `= nullptr`. Así el constructor vacío es solo `matrix() = default;`. El elemento (i, j) está en `buffer_[i * columnas_ + j]`.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};
@pruebas
long antes = bloques_vivos;
{
    matrix v;
    COMPRUEBA("la matriz vacía es de 0 × 0", v.filas() == 0 && v.columnas() == 0);
    matrix a{2, 3};
    COMPRUEBA("filas() y columnas() dan 2 y 3", a.filas() == 2 && a.columnas() == 3);
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    a(0, 2) = 5; a(1, 0) = 7;
    COMPRUEBA("cada (i, j) es una casilla distinta", a(0, 2) == 5 && a(1, 0) == 7 && a(0, 0) == 0);
}
COMPRUEBA("el destructor libera la memoria", bloques_vivos == antes);
@explica
Al escribir un constructor con parámetros, C++ deja de regalarte el vacío, y por eso hay que ponerlo. El `{}` de `new double[...]{}` es lo que pone los ceros.

@reto cpp
Haz que se pueda escribir una matriz con `std::cout << m`. Va **fuera** de la clase. Cada fila en una línea, con los números separados por comas y **sin coma al final**:

`1,2`

`3,4`
@sigue
@pista
La función se llama `operator<<`, recibe `std::ostream & os` y `const matrix & m`, y devuelve `os`. Escribe la coma antes de cada número, menos del primero.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};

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
matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
std::ostringstream s; s << a;
COMPRUEBA("escribe 1,2 y 3,4 en dos líneas", s.str() == "1,2\n3,4\n");
std::ostringstream t; t << a << a;
COMPRUEBA("se puede encadenar", t.str() == "1,2\n3,4\n1,2\n3,4\n");
std::ostringstream u; u << matrix{};
COMPRUEBA("la matriz vacía no escribe nada", u.str().empty());
@explica
Se devuelve `os` por referencia para poder encadenar: `std::cout << a << b`. Usa `filas()` y `columnas()` porque desde fuera no se puede tocar lo privado.

@reto cpp
Añade el **constructor de copia** y la **asignación por copia**. Copiar una matriz tiene que dar otra independiente.
@sigue
@pista
Son `matrix(const matrix & m)` y `matrix & operator=(const matrix & m)`. En la asignación: comprueba que no sea ella misma, reserva el bloque nuevo, copia, libera el viejo y devuelve `*this`.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    matrix(const matrix & m) :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{new double[m.filas_ * m.columnas_]} {
        std::copy_n(m.buffer_, filas_ * columnas_, buffer_);
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        double * nuevo = new double[m.filas_ * m.columnas_];
        std::copy_n(m.buffer_, m.filas_ * m.columnas_, nuevo);
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = nuevo;
        return *this;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};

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
    matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    matrix b{a};
    COMPRUEBA("la copia tiene los mismos números", b.filas() == 2 && b(0, 0) == 1 && b(1, 1) == 4);
    b(0, 0) = 50;
    COMPRUEBA("cambiar la copia no cambia la original", a(0, 0) == 1);
    matrix c{3, 5}; c = a;
    COMPRUEBA("c = a cambia el tamaño y copia", c.filas() == 2 && c.columnas() == 2 && c(1, 0) == 3);
    c(1, 0) = 9;
    COMPRUEBA("tras c = a siguen siendo independientes", a(1, 0) == 3);
    matrix & mismo = a; a = mismo;
    COMPRUEBA("a = a no rompe nada", a(1, 1) == 4);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
Reservar el bloque nuevo **antes** de soltar el viejo tiene premio: si no hay memoria y `new` falla, la matriz se queda como estaba. Es la garantía fuerte, y es buen material para la pregunta de teoría.

@reto cpp
Añade el **constructor de movimiento** y la **asignación por movimiento**. La matriz de la que se mueve queda en 0 × 0.
@sigue
@pista
`matrix(matrix && m) noexcept` y `matrix & operator=(matrix && m) noexcept`. No se reserva nada: te quedas con su puntero y dejas el suyo a `nullptr`.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    matrix(const matrix & m) :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{new double[m.filas_ * m.columnas_]} {
        std::copy_n(m.buffer_, filas_ * columnas_, buffer_);
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        double * nuevo = new double[m.filas_ * m.columnas_];
        std::copy_n(m.buffer_, m.filas_ * m.columnas_, nuevo);
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = nuevo;
        return *this;
    }

    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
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

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};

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
    matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    long n = bloques_vivos;
    matrix b{std::move(a)};
    COMPRUEBA("mover no reserva memoria", bloques_vivos == n);
    COMPRUEBA("la nueva tiene los números", b.filas() == 2 && b(1, 1) == 4);
    COMPRUEBA("la original queda en 0 × 0", a.filas() == 0 && a.columnas() == 0);
    matrix c{3, 3}; c = std::move(b);
    COMPRUEBA("asignar moviendo pasa los números", c.columnas() == 2 && c(0, 1) == 2);
    COMPRUEBA("y vacía la de origen", b.filas() == 0);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
Con esto tienes las cinco piezas: destructor, dos copias y dos movimientos. Es la **regla de los cinco**: si tu clase gestiona memoria a mano y escribes una, escribe todas.

@reto cpp
Añade la **suma** (`a + b`) y el **producto** (`a * b`). Si los tamaños no encajan, lanza `std::invalid_argument`.
@sigue
@pista
Los dos son `const` y devuelven una matriz nueva. La suma exige mismas filas y columnas; el producto, que las columnas de la primera sean las filas de la segunda, y lleva tres bucles.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    matrix(const matrix & m) :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{new double[m.filas_ * m.columnas_]} {
        std::copy_n(m.buffer_, filas_ * columnas_, buffer_);
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        double * nuevo = new double[m.filas_ * m.columnas_];
        std::copy_n(m.buffer_, m.filas_ * m.columnas_, nuevo);
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = nuevo;
        return *this;
    }

    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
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

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }
    matrix operator*(const matrix & m) const {
        if (columnas_ != m.filas_) {
            throw std::invalid_argument{"no se pueden multiplicar"};
        }
        matrix r{filas_, m.columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < m.columnas_; ++j) {
                for (std::size_t k = 0; k < columnas_; ++k) {
                    r(i, j) += (*this)(i, k) * m(k, j);
                }
            }
        }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};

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
matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
matrix s = a + a;
COMPRUEBA("a + a dobla cada casilla", s(0, 0) == 2 && s(0, 1) == 4 && s(1, 1) == 8);
matrix p = a * a;
COMPRUEBA("a * a es 7, 10, 15, 22", p(0, 0) == 7 && p(0, 1) == 10 && p(1, 0) == 15 && p(1, 1) == 22);
matrix f{1, 2}; f(0, 0) = 1; f(0, 1) = 1;
matrix q = f * a;
COMPRUEBA("1 × 2 por 2 × 2 da 1 × 2", q.filas() == 1 && q.columnas() == 2 && q(0, 0) == 4 && q(0, 1) == 6);
LANZA("sumar tamaños distintos lanza std::invalid_argument", std::invalid_argument, a + f);
LANZA("multiplicar lo que no encaja también", std::invalid_argument, a * f);
@explica
`(*this)(i, j)` es el elemento (i, j) de la matriz de la izquierda. Esta clase entera es, con otros nombres, un ejercicio de examen muy probable.

@reto cpp
Ahora el **programa entero**, con la clase y su `main`. En `main`:

- Crea `m1` de 2 × 2 con 1, 2, 3 y 4.
- Crea `m2` como copia de `m1` y pon un 0 en su casilla (0, 0).
- Escribe `m1:` y la matriz, `m2:` y la matriz, y `suma:` y `m1 + m2`. Cada título en su línea.
@sigue
@pista
Deja la clase como estaba y escribe debajo `int main() { ... }`. Un título se escribe con `std::cout << "m1:\n";`.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, buffer_{new double[filas * columnas]{}} {}
    ~matrix() { delete[] buffer_; }

    matrix(const matrix & m) :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{new double[m.filas_ * m.columnas_]} {
        std::copy_n(m.buffer_, filas_ * columnas_, buffer_);
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        double * nuevo = new double[m.filas_ * m.columnas_];
        std::copy_n(m.buffer_, m.filas_ * m.columnas_, nuevo);
        delete[] buffer_;
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        buffer_ = nuevo;
        return *this;
    }

    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{m.buffer_} {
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

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }
    matrix operator*(const matrix & m) const {
        if (columnas_ != m.filas_) {
            throw std::invalid_argument{"no se pueden multiplicar"};
        }
        matrix r{filas_, m.columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < m.columnas_; ++j) {
                for (std::size_t k = 0; k < columnas_; ++k) {
                    r(i, j) += (*this)(i, k) * m(k, j);
                }
            }
        }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    double * buffer_ = nullptr;
};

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

int main() {
    matrix m1{2, 2};
    m1(0, 0) = 1;
    m1(0, 1) = 2;
    m1(1, 0) = 3;
    m1(1, 1) = 4;
    matrix m2{m1};
    m2(0, 0) = 0;
    std::cout << "m1:\n" << m1;
    std::cout << "m2:\n" << m2;
    std::cout << "suma:\n" << m1 + m2;
}
@salida
m1:
1,2
3,4
m2:
0,2
3,4
suma:
1,4
6,8
@explica
Que `m1` siga teniendo un 1 en la esquina demuestra que tu copia es de verdad. Sin constructor de copia, aquí saldría un 0 y el programa acabaría liberando dos veces el mismo bloque.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# practica-2 | cpp | c9 cf1 c6 | Práctica 2: una matriz que crece | practica
El laboratorio 2: unique_ptr, reservar y redimensionar.

@texto
La misma clase, con dos cambios:

- El puntero pasa a ser `std::unique_ptr<double[]>`, que libera solo.
- Hay un dato nuevo, `capacidad_`: cuántos números **caben** en el bloque, aunque la matriz use menos. Es como tener un armario más grande de lo que llenas.

@reto cpp
Escribe `matrix` desde cero con `std::unique_ptr<double[]>`:

- Los dos constructores, vacío y con tamaño.
- Copia y movimiento, cada uno con su constructor y su asignación.
- `filas()`, `columnas()`, `capacidad()` y `operator()(i, j)`.

**Sin** ningún `delete`.
@pista
Se reserva con `std::make_unique<double[]>(filas * columnas)`. Para usar `std::copy_n` necesitas el puntero de dentro: `buffer_.get()`. Al mover, `buffer_{std::move(m.buffer_)}` ya deja el otro a `nullptr`.
@sol
#include <algorithm>
#include <cstddef>
#include <memory>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, capacidad_{filas * columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        matrix copia{m};
        *this = std::move(copia);
        return *this;
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, capacidad_{m.capacidad_},
        buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        capacidad_ = m.capacidad_;
        buffer_ = std::move(m.buffer_);
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
        return *this;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    std::size_t capacidad() const { return capacidad_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::size_t capacidad_ = 0;
    std::unique_ptr<double[]> buffer_;
};
@pruebas
long antes = bloques_vivos;
{
    matrix v; COMPRUEBA("vacía: 0 × 0 y capacidad 0", v.filas() == 0 && v.capacidad() == 0);
    matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
    COMPRUEBA("2 × 2 tiene capacidad 4", a.capacidad() == 4);
    matrix b{a}; b(0, 0) = 9;
    COMPRUEBA("la copia es independiente", a(0, 0) == 1 && b(1, 1) == 4);
    matrix c; c = a; c(0, 1) = 8;
    COMPRUEBA("la asignación también", a(0, 1) == 2 && c(1, 0) == 3);
    matrix d{std::move(a)};
    COMPRUEBA("mover vacía la original", d(1, 1) == 4 && a.filas() == 0 && a.capacidad() == 0);
    c = std::move(d);
    COMPRUEBA("asignar moviendo también", c(0, 1) == 2 && d.columnas() == 0);
}
COMPRUEBA("no quedan bloques sin liberar", bloques_vivos == antes);
@explica
No hace falta destructor: el de `unique_ptr` libera. Pero la **copia** sí hay que escribirla, porque un `unique_ptr` no se copia. Y al mover hay que poner a 0 las filas y columnas del otro: solo el puntero se vacía solo.

@reto cpp
Añade `void reservar(std::size_t n, std::size_t m)`, que asegura que **caben** n × m números:

- Si ya caben, no hace nada.
- Si no caben, pide un bloque nuevo y copia lo que había.
- El tamaño de la matriz y sus números **no cambian**.
@sigue
@pista
Compara `n * m` con `capacidad_`. Crea el bloque nuevo en una variable, copia `filas_ * columnas_` números y al final `buffer_ = std::move(nuevo);`.
@sol
#include <algorithm>
#include <cstddef>
#include <memory>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, capacidad_{filas * columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        matrix copia{m};
        *this = std::move(copia);
        return *this;
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, capacidad_{m.capacidad_},
        buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        capacidad_ = m.capacidad_;
        buffer_ = std::move(m.buffer_);
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
        return *this;
    }

    void reservar(std::size_t n, std::size_t m) {
        if (n * m <= capacidad_) { return; }
        auto nuevo = std::make_unique<double[]>(n * m);
        std::copy_n(buffer_.get(), filas_ * columnas_, nuevo.get());
        buffer_ = std::move(nuevo);
        capacidad_ = n * m;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    std::size_t capacidad() const { return capacidad_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::size_t capacidad_ = 0;
    std::unique_ptr<double[]> buffer_;
};
@pruebas
matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
a.reservar(10, 10);
COMPRUEBA("ahora caben 100", a.capacidad() == 100);
COMPRUEBA("sigue siendo de 2 × 2", a.filas() == 2 && a.columnas() == 2);
COMPRUEBA("con los mismos números", a(0, 0) == 1 && a(0, 1) == 2 && a(1, 0) == 3 && a(1, 1) == 4);
a.reservar(1, 1);
COMPRUEBA("pedir menos no hace nada", a.capacidad() == 100);
matrix v; v.reservar(2, 3);
COMPRUEBA("funciona con una vacía", v.capacidad() == 6 && v.filas() == 0);
@explica
Es lo que hace `reserve` en `std::vector`. Al asignar el bloque nuevo, el `unique_ptr` suelta el viejo. Y como el nuevo se crea primero, si falla no se ha tocado nada.

@reto cpp
Añade `void redimensionar(std::size_t n, std::size_t m)`, que cambia el tamaño a n × m:

- Lo que cabe se queda en su **misma fila y columna**.
- Las casillas nuevas valen 0.
- Si no hay sitio, usa `reservar`.
@sigue
@pista
Guarda antes una copia: `matrix vieja{*this};`. Luego recorre el tamaño nuevo: si (i, j) existía en la vieja, cópialo; si no, pon un 0.
@sol
#include <algorithm>
#include <cstddef>
#include <memory>
#include <utility>

class matrix {
public:
    matrix() = default;
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas}, capacidad_{filas * columnas},
        buffer_{std::make_unique<double[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        matrix copia{m};
        *this = std::move(copia);
        return *this;
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, capacidad_{m.capacidad_},
        buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        capacidad_ = m.capacidad_;
        buffer_ = std::move(m.buffer_);
        m.filas_ = 0;
        m.columnas_ = 0;
        m.capacidad_ = 0;
        return *this;
    }

    void reservar(std::size_t n, std::size_t m) {
        if (n * m <= capacidad_) { return; }
        auto nuevo = std::make_unique<double[]>(n * m);
        std::copy_n(buffer_.get(), filas_ * columnas_, nuevo.get());
        buffer_ = std::move(nuevo);
        capacidad_ = n * m;
    }

    void redimensionar(std::size_t n, std::size_t m) {
        matrix vieja{*this};
        reservar(n, m);
        filas_ = n;
        columnas_ = m;
        for (std::size_t i = 0; i < n; ++i) {
            for (std::size_t j = 0; j < m; ++j) {
                if (i < vieja.filas_ && j < vieja.columnas_) {
                    (*this)(i, j) = vieja(i, j);
                } else {
                    (*this)(i, j) = 0;
                }
            }
        }
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    std::size_t capacidad() const { return capacidad_; }
    double & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::size_t capacidad_ = 0;
    std::unique_ptr<double[]> buffer_;
};
@pruebas
matrix a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
a.redimensionar(3, 3);
COMPRUEBA("ahora es de 3 × 3", a.filas() == 3 && a.columnas() == 3);
COMPRUEBA("cada número sigue en su fila y columna", a(0, 0) == 1 && a(0, 1) == 2 && a(1, 0) == 3 && a(1, 1) == 4);
COMPRUEBA("lo nuevo vale 0", a(0, 2) == 0 && a(1, 2) == 0 && a(2, 0) == 0 && a(2, 2) == 0);
a.redimensionar(2, 1);
COMPRUEBA("al encoger recorta", a.filas() == 2 && a.columnas() == 1 && a(0, 0) == 1 && a(1, 0) == 3);
a.redimensionar(2, 2);
COMPRUEBA("al volver a crecer no reaparece lo recortado", a(0, 1) == 0 && a(1, 1) == 0 && a(1, 0) == 3);
@explica
No vale copiar el bloque entero: al cambiar las columnas, el (1, 0) pasa de la posición `1 * 2 + 0` a la `1 * 3 + 0`. Por eso se copia casilla a casilla, y desde una copia, para no pisar números que aún no has leído.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# practica-3 | cpp | c9 c11 cf1 | Práctica 3: matriz genérica y map | practica
El laboratorio 3: plantillas y funciones que reciben funciones.

@texto
Tu matriz solo guarda `double`. Con una **plantilla** la misma clase sirve para cualquier tipo: `matrix<int>`, `matrix<double>`, `matrix<std::string>`.

El cambio es casi mecánico: `template <typename T>` encima de la clase y `T` donde pone `double`.

@reto cpp
Escribe la clase genérica `matrix<T>` con `std::unique_ptr<T[]>`:

- Constructor con filas y columnas.
- Copia y movimiento, cada uno con su constructor y su asignación.
- `operator+` y `operator*` (el producto de matrices). Si los tamaños no encajan, lanzan `std::invalid_argument`.
- `filas()`, `columnas()` y `operator()(i, j)`.
- `operator<<` fuera de la clase, también genérico, con el formato de la práctica 1.
@pista
Dentro de la clase se escribe `matrix` a secas; fuera hay que poner `matrix<T>`. El `operator<<` lleva su propio `template <typename T>` encima.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<T[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        auto aux = std::make_unique<T[]>(m.filas_ * m.columnas_);
        std::copy_n(m.buffer_.get(), m.filas_ * m.columnas_, aux.get());
        buffer_ = std::move(aux);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        return *this;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        buffer_ = std::move(m.buffer_);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        m.filas_ = 0;
        m.columnas_ = 0;
        return *this;
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

    matrix operator*(const matrix & m) const {
        if (columnas_ != m.filas_) {
            throw std::invalid_argument{"tamaños que no encajan"};
        }
        matrix r{filas_, m.columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < m.columnas_; ++j) {
                for (std::size_t k = 0; k < columnas_; ++k) {
                    r(i, j) += (*this)(i, k) * m(k, j);
                }
            }
        }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::unique_ptr<T[]> buffer_;
};

template <typename T>
std::ostream & operator<<(std::ostream & os, const matrix<T> & m) {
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
matrix<int> a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
matrix<int> b{a}; auto c = a + b;
std::ostringstream s; s << c;
COMPRUEBA("con enteros: 2,4 y 6,8", s.str() == "2,4\n6,8\n");
matrix<double> d{1, 2}; d(0, 0) = 1.5; d(0, 1) = 2.5;
matrix<double> e{std::move(d)};
COMPRUEBA("con decimales, moviendo", e(0, 1) == 2.5 && d.filas() == 0);
matrix<std::string> t{1, 1}; t(0, 0) = "ab";
COMPRUEBA("con textos", (t + t)(0, 0) == "abab");
matrix<int> f{1, 2};
LANZA("con tamaños distintos lanza std::invalid_argument", std::invalid_argument, a + f);
auto p = a * a;
COMPRUEBA("el producto a * a", p(0, 0) == 7 && p(0, 1) == 10 && p(1, 0) == 15 && p(1, 1) == 22);
auto q = f * a;
COMPRUEBA("1 × 2 por 2 × 2 da 1 × 2", q.filas() == 1 && q.columnas() == 2);
LANZA("un producto que no encaja lanza std::invalid_argument", std::invalid_argument, a * f);
matrix<int> g{1, 1}; g = a; g(0, 0) = 9;
COMPRUEBA("asignar copia: g cambia y a no", g.filas() == 2 && g(1, 1) == 4 && a(0, 0) == 1);
matrix<int> h{1, 1}; h = std::move(g);
COMPRUEBA("asignar moviendo: h recibe y g queda vacía", h(0, 0) == 9 && g.filas() == 0 && g.columnas() == 0);
@explica
Las plantillas van enteras en el `.hpp`: el compilador necesita ver el código para fabricar la versión de cada tipo. Aquí sumar textos funciona porque `std::string` tiene `+`; un tipo sin `+` daría error al compilar.

@reto cpp
Añade la función miembro `map(func)`: devuelve una matriz nueva en la que cada elemento es `func(elemento)`. Tiene que admitir una función normal y una lambda.
@sigue
@pista
El tipo de `func` también es un hueco: `template <typename F>` y debajo `matrix map(F func) const`.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<T[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        auto aux = std::make_unique<T[]>(m.filas_ * m.columnas_);
        std::copy_n(m.buffer_.get(), m.filas_ * m.columnas_, aux.get());
        buffer_ = std::move(aux);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        return *this;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        buffer_ = std::move(m.buffer_);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        m.filas_ = 0;
        m.columnas_ = 0;
        return *this;
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

    matrix operator*(const matrix & m) const {
        if (columnas_ != m.filas_) {
            throw std::invalid_argument{"tamaños que no encajan"};
        }
        matrix r{filas_, m.columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < m.columnas_; ++j) {
                for (std::size_t k = 0; k < columnas_; ++k) {
                    r(i, j) += (*this)(i, k) * m(k, j);
                }
            }
        }
        return r;
    }

    template <typename F>
    matrix map(F func) const {
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = func((*this)(i, j));
            }
        }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::unique_ptr<T[]> buffer_;
};

template <typename T>
std::ostream & operator<<(std::ostream & os, const matrix<T> & m) {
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
matrix<int> a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
auto b = a.map([](int x) { return 2 * x; });
COMPRUEBA("duplicar con una lambda", b(0, 0) == 2 && b(0, 1) == 4 && b(1, 1) == 8);
COMPRUEBA("la original no cambia", a(1, 1) == 4);
int mas = 10;
auto c = a.map([&](int x) { return x + mas; });
COMPRUEBA("con una lambda que captura", c(1, 0) == 13);
int (*normal)(int) = [](int x) { return -x; };
const matrix<int> k{a};
COMPRUEBA("con una función normal y una matriz const", k.map(normal)(1, 0) == -3);
@explica
`map` no sabe qué hace `func`; solo la llama en cada casilla. Es la misma idea que el **map** de MapReduce. Es `const` porque no toca la matriz original.

@reto cpp
El **programa entero**. Con tu clase:

- Una función `int duplicate(int a)` que devuelva el doble.
- En `main`, una `matrix<int>` de 2 × 2 con 1, 2, 3 y 4. Escribe `original:` y la matriz; luego `duplicate:` y su `map` con `duplicate`.
- Una `matrix<double>` de 1 × 2 con 1.5 y 2.5. Escribe `mitad:` y su `map` con una lambda que divida entre 2.
@sigue
@pista
Se pasa el nombre de la función, sin paréntesis: `m1.map(duplicate)`. Con paréntesis la estarías llamando.
@sol
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<T[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        auto aux = std::make_unique<T[]>(m.filas_ * m.columnas_);
        std::copy_n(m.buffer_.get(), m.filas_ * m.columnas_, aux.get());
        buffer_ = std::move(aux);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        return *this;
    }
    matrix & operator=(matrix && m) noexcept {
        if (this == &m) { return *this; }
        buffer_ = std::move(m.buffer_);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        m.filas_ = 0;
        m.columnas_ = 0;
        return *this;
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

    matrix operator*(const matrix & m) const {
        if (columnas_ != m.filas_) {
            throw std::invalid_argument{"tamaños que no encajan"};
        }
        matrix r{filas_, m.columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < m.columnas_; ++j) {
                for (std::size_t k = 0; k < columnas_; ++k) {
                    r(i, j) += (*this)(i, k) * m(k, j);
                }
            }
        }
        return r;
    }

    template <typename F>
    matrix map(F func) const {
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = func((*this)(i, j));
            }
        }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::unique_ptr<T[]> buffer_;
};

template <typename T>
std::ostream & operator<<(std::ostream & os, const matrix<T> & m) {
    for (std::size_t i = 0; i < m.filas(); ++i) {
        for (std::size_t j = 0; j < m.columnas(); ++j) {
            if (j > 0) { os << ","; }
            os << m(i, j);
        }
        os << "\n";
    }
    return os;
}

int duplicate(int a) { return 2 * a; }

int main() {
    matrix<int> m1{2, 2};
    m1(0, 0) = 1;
    m1(0, 1) = 2;
    m1(1, 0) = 3;
    m1(1, 1) = 4;
    std::cout << "original:\n" << m1;
    std::cout << "duplicate:\n" << m1.map(duplicate);

    matrix<double> m2{1, 2};
    m2(0, 0) = 1.5;
    m2(0, 1) = 2.5;
    std::cout << "mitad:\n" << m2.map([](double x) { return x / 2; });
}
@salida
original:
1,2
3,4
duplicate:
2,4
6,8
mitad:
0.75,1.25
@explica
Cada uso de `map` con una función distinta hace que el compilador fabrique una versión distinta. Todo se decide al compilar, así que no cuesta nada al ejecutar.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# practica-4 | cpp | c13 c14 cf1 | Práctica 4: map y reduce en paralelo | practica
El laboratorio 4: repartir una matriz entre varios hilos.

@texto
Este laboratorio está montado alrededor de dos funciones, `par_map(func, núcleos)` y `par_reduce(func, inicial, núcleos)`.

Pieza nueva: `std::async` arranca una tarea en otro hilo y te da un `std::future`, un vale para recoger el resultado. `get()` espera a que acabe y te lo entrega.

`auto f = std::async(std::launch::async, [] { return 2 + 2; });` y después `f.get()` da 4.

@reto cpp hilos
Escribe tu `matrix<T>` con una función `par_map(func, num_cores)` que haga lo mismo que `map`, pero **repartiendo las filas** entre `num_cores` tareas. Si `num_cores` es menor que 1, lanza `std::invalid_argument`.

Si ya hiciste la práctica 3, copia de allí tu clase y pégala aquí. De ella solo hacen falta el constructor, el movimiento, `filas()`, `columnas()` y `operator()`.
@pista
La parte `p` va de la fila `p * filas_ / partes` a la `(p + 1) * filas_ / partes`. Guarda los `std::future<void>` en un vector y al final haz `get()` de todos. En la lambda, `[&, p]`: todo por referencia, menos `p`, que se copia.
@sol
#include <algorithm>
#include <cstddef>
#include <future>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>
#include <vector>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<T[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

    template <typename F>
    matrix map(F func) const {
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = func((*this)(i, j));
            }
        }
        return r;
    }

    template <typename F>
    matrix par_map(F func, int num_cores) const {
        if (num_cores < 1) { throw std::invalid_argument{"hace falta al menos un núcleo"}; }
        matrix r{filas_, columnas_};
        std::size_t partes = num_cores;
        std::vector<std::future<void>> tareas;
        for (std::size_t p = 0; p < partes; ++p) {
            tareas.push_back(std::async(std::launch::async, [&, p] {
                for (std::size_t i = p * filas_ / partes; i < (p + 1) * filas_ / partes; ++i) {
                    for (std::size_t j = 0; j < columnas_; ++j) {
                        r(i, j) = func((*this)(i, j));
                    }
                }
            }));
        }
        for (auto & t : tareas) { t.get(); }
        return r;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::unique_ptr<T[]> buffer_;
};

template <typename T>
std::ostream & operator<<(std::ostream & os, const matrix<T> & m) {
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
matrix<int> a{5, 3};
for (int i = 0; i < 5; ++i) for (int j = 0; j < 3; ++j) a(i, j) = i * 10 + j;
auto comprueba = [&](int n) { auto r = a.par_map([](int x) { return 2 * x; }, n); for (int i = 0; i < 5; ++i) for (int j = 0; j < 3; ++j) if (r(i, j) != 2 * a(i, j)) return false; return true; };
COMPRUEBA("con 1 núcleo", comprueba(1));
COMPRUEBA("con 2 núcleos y 5 filas, sin perder ninguna", comprueba(2));
COMPRUEBA("con más núcleos que filas", comprueba(8));
LANZA("con 0 núcleos lanza std::invalid_argument", std::invalid_argument, a.par_map([](int x) { return x; }, 0));
@explica
`p` se copia porque el bucle la sigue cambiando mientras los hilos trabajan. No hace falta cerrojo: cada tarea escribe en **sus** filas. Con esa forma de repartir no se pierde ninguna fila aunque la división no sea exacta.

@reto cpp hilos
Añade `T par_reduce(func, inicial, num_cores)`, que junta todos los elementos en un solo valor: con una suma da la suma de todos; con una multiplicación, el producto.

El valor `inicial` se usa **una sola vez**, no una por tarea.
@sigue
@pista
Cada tarea empieza con **su primer elemento** y junta los demás; devuelve un parcial. Al final, en el hilo principal: empieza en `inicial` y junta los parciales.
@sol
#include <algorithm>
#include <cstddef>
#include <future>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>
#include <vector>

template <typename T>
class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas) :
        filas_{filas}, columnas_{columnas},
        buffer_{std::make_unique<T[]>(filas * columnas)} {}

    matrix(const matrix & m) : matrix(m.filas_, m.columnas_) {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }
    matrix(matrix && m) noexcept :
        filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
    }

    matrix operator+(const matrix & m) const {
        if (filas_ != m.filas_ || columnas_ != m.columnas_) {
            throw std::invalid_argument{"tamaños distintos"};
        }
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = (*this)(i, j) + m(i, j);
            }
        }
        return r;
    }

    template <typename F>
    matrix map(F func) const {
        matrix r{filas_, columnas_};
        for (std::size_t i = 0; i < filas_; ++i) {
            for (std::size_t j = 0; j < columnas_; ++j) {
                r(i, j) = func((*this)(i, j));
            }
        }
        return r;
    }

    template <typename F>
    matrix par_map(F func, int num_cores) const {
        if (num_cores < 1) { throw std::invalid_argument{"hace falta al menos un núcleo"}; }
        matrix r{filas_, columnas_};
        std::size_t partes = num_cores;
        std::vector<std::future<void>> tareas;
        for (std::size_t p = 0; p < partes; ++p) {
            tareas.push_back(std::async(std::launch::async, [&, p] {
                for (std::size_t i = p * filas_ / partes; i < (p + 1) * filas_ / partes; ++i) {
                    for (std::size_t j = 0; j < columnas_; ++j) {
                        r(i, j) = func((*this)(i, j));
                    }
                }
            }));
        }
        for (auto & t : tareas) { t.get(); }
        return r;
    }

    template <typename F>
    T par_reduce(F func, T inicial, int num_cores) const {
        if (num_cores < 1) { throw std::invalid_argument{"hace falta al menos un núcleo"}; }
        std::size_t partes = num_cores;
        std::size_t total = filas_ * columnas_;
        std::vector<std::future<T>> tareas;
        for (std::size_t p = 0; p < partes; ++p) {
            std::size_t desde = p * total / partes;
            std::size_t hasta = (p + 1) * total / partes;
            if (desde == hasta) { continue; }
            tareas.push_back(std::async(std::launch::async, [&, desde, hasta] {
                T parcial = buffer_[desde];
                for (std::size_t i = desde + 1; i < hasta; ++i) {
                    parcial = func(parcial, buffer_[i]);
                }
                return parcial;
            }));
        }
        T resultado = inicial;
        for (auto & t : tareas) { resultado = func(resultado, t.get()); }
        return resultado;
    }

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    T & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    const T & operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

private:
    std::size_t filas_ = 0;
    std::size_t columnas_ = 0;
    std::unique_ptr<T[]> buffer_;
};

template <typename T>
std::ostream & operator<<(std::ostream & os, const matrix<T> & m) {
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
matrix<int> a{2, 2}; a(0, 0) = 1; a(0, 1) = 2; a(1, 0) = 3; a(1, 1) = 4;
auto suma = [](int x, int y) { return x + y; };
auto mult = [](int x, int y) { return x * y; };
COMPRUEBA("la suma de 1, 2, 3 y 4 es 10", a.par_reduce(suma, 0, 2) == 10);
COMPRUEBA("el producto es 24", a.par_reduce(mult, 1, 2) == 24);
COMPRUEBA("el inicial cuenta una sola vez", a.par_reduce(suma, 100, 3) == 110);
COMPRUEBA("con más núcleos que elementos", a.par_reduce(suma, 0, 9) == 10);
matrix<int> b{0, 0};
COMPRUEBA("una matriz vacía da el inicial", b.par_reduce(suma, 7, 2) == 7);
@explica
Si cada tarea empezase en `inicial`, sumar con inicial 10 y 4 tareas daría 30 de más. Solo vale para operaciones en las que da igual cómo agrupes, como sumar o multiplicar; restar no.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.

# programas | cpp | c1 c2 c4 c6 c8 c9 c10 c12 c11 c13 | Programas enteros desde cero | practica
Ocho programas con su main, de fácil a difícil. La hoja está en blanco.

@texto
Solo tienes el enunciado y lo que debe salir por pantalla. Escribe el programa **completo**: los `#include`, lo que necesites y el `main`.

El truco para no bloquearse: apunta primero en pseudocódigo qué pasos hay, y después traduce cada paso a una línea.

@reto cpp
**La tabla del 7.** Escribe del 1 al 5 así, una por línea: `7 x 1 = 7`.
@pista
Un `for` de 1 a 5. Lo fijo va entre comillas y lo que cambia, fuera: `<< "7 x " << i << " = " << 7 * i`.
@sol
#include <iostream>

int main() {
    for (int i = 1; i <= 5; ++i) {
        std::cout << "7 x " << i << " = " << 7 * i << "\n";
    }
}
@salida
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
@explica
Este esqueleto (`#include`, `main`, un bucle y un `cout`) es el de todos los demás. Hazlo hasta que te salga sin mirar.

@reto cpp
**Las notas.** Con las notas 6.5, 4, 9, 7.5 y 3 en un `std::vector<double>`, escribe la media, la más alta y cuántas aprueban (5 o más):

`media: 6`, `maxima: 9` y `aprobados: 3`, una por línea.
@pista
Tres variables antes del bucle: `suma`, `maxima` y `aprobados`. Con un solo bucle basta.
@sol
#include <iostream>
#include <vector>

int main() {
    std::vector<double> notas{6.5, 4, 9, 7.5, 3};
    double suma = 0;
    double maxima = notas[0];
    int aprobados = 0;
    for (double n : notas) {
        suma += n;
        if (n > maxima) { maxima = n; }
        if (n >= 5) { ++aprobados; }
    }
    std::cout << "media: " << suma / notas.size() << "\n";
    std::cout << "maxima: " << maxima << "\n";
    std::cout << "aprobados: " << aprobados << "\n";
}
@salida
media: 6
maxima: 9
aprobados: 3
@explica
La máxima empieza en la primera nota y no en 0: si todos los números fueran negativos, el 0 ganaría sin estar en la lista.

@reto cpp
**Números primos.** Escribe una función `bool es_primo(int n)` y úsala en `main` para escribir los primos del 1 al 30 en una línea, separados por espacios. Un primo solo se divide entre 1 y él mismo, y el 1 no lo es.
@pista
`n % d == 0` significa que `d` divide a `n`. En cuanto encuentras un divisor, `return false`. Si el bucle acaba sin encontrar ninguno, `return true`.
@sol
#include <iostream>

bool es_primo(int n) {
    if (n < 2) { return false; }
    for (int d = 2; d < n; ++d) {
        if (n % d == 0) { return false; }
    }
    return true;
}

int main() {
    for (int i = 1; i <= 30; ++i) {
        if (es_primo(i)) { std::cout << i << " "; }
    }
    std::cout << "\n";
}
@salida
2 3 5 7 11 13 17 19 23 29
@explica
El `return true` va **después** del bucle, no en un `else` dentro: hasta no haber probado todos los divisores no lo sabes.

@reto cpp
**Contar palabras.** Con el vector `{"pan", "sal", "pan", "ajo", "sal", "pan"}`, escribe cada palabra y las veces que sale, en orden alfabético: `ajo 1`, `pan 3`, `sal 2`, una por línea.
@pista
Un `std::map<std::string, int>`. Con `++veces[p]` cuentas; después recorres el mapa, que ya va ordenado.
@sol
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> palabras{"pan", "sal", "pan", "ajo", "sal", "pan"};
    std::map<std::string, int> veces;
    for (const auto & p : palabras) {
        ++veces[p];
    }
    for (const auto & [palabra, n] : veces) {
        std::cout << palabra << " " << n << "\n";
    }
}
@salida
ajo 1
pan 3
sal 2
@explica
Con `std::unordered_map` buscar es más rápido, pero no hay orden garantizado. Esa diferencia es pregunta de teoría.

@reto cpp
**La cuenta del banco.** Una clase `cuenta` con el saldo privado, que empieza en 0:

- `ingresa(double)` suma.
- `retira(double)` resta, y si no hay bastante lanza `std::runtime_error{"saldo insuficiente"}`.
- `saldo()` lo devuelve.

En `main`: ingresa 100, retira 30, escribe `saldo: 70`. Después intenta retirar 500, recoge el error y escribe `error: saldo insuficiente`. Y otra vez `saldo: 70`.
@pista
`try { ... } catch (const std::runtime_error & e) { ... }`, y el texto del error está en `e.what()`.
@sol
#include <iostream>
#include <stdexcept>

class cuenta {
public:
    void ingresa(double x) { saldo_ += x; }
    void retira(double x) {
        if (x > saldo_) { throw std::runtime_error{"saldo insuficiente"}; }
        saldo_ -= x;
    }
    double saldo() const { return saldo_; }

private:
    double saldo_ = 0;
};

int main() {
    cuenta c;
    c.ingresa(100);
    c.retira(30);
    std::cout << "saldo: " << c.saldo() << "\n";
    try {
        c.retira(500);
    } catch (const std::runtime_error & e) {
        std::cout << "error: " << e.what() << "\n";
    }
    std::cout << "saldo: " << c.saldo() << "\n";
}
@salida
saldo: 70
error: saldo insuficiente
saldo: 70
@explica
Se comprueba **antes** de restar: así, si falla, la cuenta queda intacta. Las excepciones se recogen por `const &`.

@reto cpp
**Figuras.** Una clase abstracta `figura` con `area()` y `nombre()`, y dos hijas: `cuadrado` (lado) y `rectangulo` (base y altura). En `main`, mete en un vector de `std::unique_ptr<figura>` un cuadrado de lado 3 y un rectángulo de 2 × 5, y recórrelo escribiendo:

`cuadrado 9` y `rectangulo 10`, una por línea.
@pista
Funciones abstractas: `virtual double area() const = 0;`. Para meterlas: `v.push_back(std::make_unique<cuadrado>(3));`.
@sol
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class figura {
public:
    virtual ~figura() = default;
    virtual double area() const = 0;
    virtual std::string nombre() const = 0;
};

class cuadrado : public figura {
public:
    explicit cuadrado(double lado) : lado_{lado} {}
    double area() const override { return lado_ * lado_; }
    std::string nombre() const override { return "cuadrado"; }
private:
    double lado_;
};

class rectangulo : public figura {
public:
    rectangulo(double base, double altura) : base_{base}, altura_{altura} {}
    double area() const override { return base_ * altura_; }
    std::string nombre() const override { return "rectangulo"; }
private:
    double base_;
    double altura_;
};

int main() {
    std::vector<std::unique_ptr<figura>> v;
    v.push_back(std::make_unique<cuadrado>(3));
    v.push_back(std::make_unique<rectangulo>(2, 5));
    for (const auto & f : v) {
        std::cout << f->nombre() << " " << f->area() << "\n";
    }
}
@salida
cuadrado 9
rectangulo 10
@explica
El destructor virtual es obligatorio: el vector borra a través de `figura`, y sin él no se ejecutaría el destructor de la hija.

@reto cpp
**vecnum entero.** Escribe la clase con puntero normal: constructor desde una lista `{1, 2, 3}`, destructor, constructor de copia, `tamanyo()` y los dos `operator[]`. **Prohíbe** la asignación con `= delete`.

En `main`: `vecnum a{1, 2, 3};`, `vecnum b{a};`, pon un 10 en `b[0]` y escribe `a` en una línea y `b` en otra, con espacios.
@pista
El constructor recibe `std::initializer_list<double> l`; tiene `l.size()`, `l.begin()` y `l.end()`. Una función `escribe(const vecnum & v)` te ahorra repetir el bucle.
@sol
#include <algorithm>
#include <cstddef>
#include <initializer_list>
#include <iostream>

class vecnum {
public:
    vecnum(std::initializer_list<double> l) : tamanyo_{l.size()}, buffer_{new double[l.size()]} {
        std::copy(l.begin(), l.end(), buffer_);
    }
    ~vecnum() { delete[] buffer_; }
    vecnum(const vecnum & v) : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]} {
        std::copy_n(v.buffer_, v.tamanyo_, buffer_);
    }
    vecnum & operator=(const vecnum &) = delete;

    std::size_t tamanyo() const { return tamanyo_; }
    double operator[](std::size_t i) const { return buffer_[i]; }
    double & operator[](std::size_t i) { return buffer_[i]; }

private:
    std::size_t tamanyo_;
    double * buffer_;
};

void escribe(const vecnum & v) {
    for (std::size_t i = 0; i < v.tamanyo(); ++i) {
        std::cout << v[i] << " ";
    }
    std::cout << "\n";
}

int main() {
    vecnum a{1, 2, 3};
    vecnum b{a};
    b[0] = 10;
    escribe(a);
    escribe(b);
}
@salida
1 2 3
10 2 3
@explica
`escribe` recibe la caja por `const &`: por eso hace falta el `operator[]` que acaba en `const`.

@reto cpp hilos
**Suma con cuatro hilos.** Suma los números del 1 al 1000 entre **4 hilos**: cada uno suma 250 en una variable suya y, al acabar, añade su parcial a un `total` compartido, protegido con un `std::mutex`. Escribe `total: 500500`.
@pista
Un `std::vector<std::thread>`. El hilo `h` suma de `h * 250 + 1` a `(h + 1) * 250`. La lambda captura `[&, h]`. Los `join`, en **otro** bucle.
@sol
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

int main() {
    int total = 0;
    std::mutex m;
    std::vector<std::thread> hilos;
    for (int h = 0; h < 4; ++h) {
        hilos.emplace_back([&, h] {
            int parcial = 0;
            for (int i = h * 250 + 1; i <= (h + 1) * 250; ++i) {
                parcial += i;
            }
            std::lock_guard<std::mutex> l{m};
            total += parcial;
        });
    }
    for (auto & t : hilos) { t.join(); }
    std::cout << "total: " << total << "\n";
}
@salida
total: 500500
@explica
Si haces `join` dentro del mismo bucle que los crea, cada hilo espera al anterior y no hay paralelismo. Y con el parcial, el cerrojo se coge 4 veces y no 1000.

@texto
**Ahora en papel.** Cierra la tapa y escribe en un folio el ejercicio que más te haya costado. Después pásalo aquí tal cual y mira qué se te escapó: así ves los fallos que cometerás en el examen.
