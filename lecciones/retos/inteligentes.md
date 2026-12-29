# matriz-inteligentes | cpp | c9 | Con matrix: punteros inteligentes | matriz | matriz-movimiento
Tu matriz sin destructor: la memoria la libera un puntero inteligente.

@reto cpp
Partes de tu `matrix` con movimiento. Ahora la memoria la libera sola un puntero inteligente, así que sobra el destructor. Lo demás se queda, como en tu práctica 1.

- **Cambia** `buffer_` a `std::unique_ptr<double[]>`, creado con `std::make_unique`.
- **Borra** el destructor y `casilla`.
- **Reescribe** el constructor de copia y la asignación por copia: cada matriz con su propio bloque, pedido con `std::make_unique`.
- **Reescribe** el constructor y la asignación de movimiento, los dos `noexcept`, con `std::move` del puntero. La otra queda en 0 × 0 y sin bloque.
- **Añade** `bool vacia() const`: verdadero si no hay bloque.
- **Añade** `const std::unique_ptr<double[]> & bloque() const`: devuelve `buffer_` sin copiarlo, para poder mirarlo.
- **Añade**, fuera de la clase, `std::shared_ptr<matrix> crea_compartida(std::size_t filas, std::size_t columnas)`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_`, un constructor `(filas, columnas)`, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <algorithm>
#include <cstddef>
#include <memory>
#include <utility>
@pista
`std::make_unique<double[]>(n)` ya da ceros. Un `unique_ptr` no se copia: pide otro bloque y copia los números con `std::copy_n(m.buffer_.get(), cuantos, buffer_.get())`. Al mover usa `std::move(m.buffer_)` y pon a cero las filas y columnas de `m`. La función es una línea con `std::make_shared<matrix>`.
@sol
#include <algorithm>
#include <cstddef>
#include <memory>
#include <utility>

class matrix {
public:
    matrix(std::size_t filas, std::size_t columnas)
        : filas_{filas}, columnas_{columnas},
          buffer_{std::make_unique<double[]>(filas * columnas)} {}

    matrix(const matrix & m)
        : filas_{m.filas_}, columnas_{m.columnas_},
          buffer_{std::make_unique<double[]>(m.filas_ * m.columnas_)} {
        std::copy_n(m.buffer_.get(), filas_ * columnas_, buffer_.get());
    }

    matrix & operator=(const matrix & m) {
        if (this == &m) { return *this; }
        auto aux = std::make_unique<double[]>(m.filas_ * m.columnas_);
        std::copy_n(m.buffer_.get(), m.filas_ * m.columnas_, aux.get());
        buffer_ = std::move(aux);
        filas_ = m.filas_;
        columnas_ = m.columnas_;
        return *this;
    }

    matrix(matrix && m) noexcept
        : filas_{m.filas_}, columnas_{m.columnas_}, buffer_{std::move(m.buffer_)} {
        m.filas_ = 0;
        m.columnas_ = 0;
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

    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }
    double & operator()(std::size_t i, std::size_t j) { return buffer_[i * columnas_ + j]; }
    double operator()(std::size_t i, std::size_t j) const { return buffer_[i * columnas_ + j]; }

    bool vacia() const { return buffer_ == nullptr; }
    const std::unique_ptr<double[]> & bloque() const { return buffer_; }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::unique_ptr<double[]> buffer_;
};

std::shared_ptr<matrix> crea_compartida(std::size_t filas, std::size_t columnas) {
    return std::make_shared<matrix>(filas, columnas);
}
@pruebas
{
    matrix a{2, 3};
    COMPRUEBA("empieza a cero", a(0, 0) == 0 && a(1, 2) == 0);
    COMPRUEBA("bloque() devuelve el unique_ptr, sin copiarlo", std::is_same_v<decltype(a.bloque()), const std::unique_ptr<double[]> &>);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = 10 * i + j; } }
    bool casillas = true;
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { casillas = casillas && a(i, j) == 10 * i + j; } }
    COMPRUEBA("cada (i, j) tiene su casilla", casillas);
    const double * antes = a.bloque().get();
    matrix b{std::move(a)};
    COMPRUEBA("b recibe los datos", b(1, 2) == 12 && b.filas() == 2 && b.columnas() == 3);
    COMPRUEBA("mover traspasa el mismo bloque, sin copiar", b.bloque().get() == antes && !b.vacia());
    COMPRUEBA("a queda vacía", a.vacia() && a.filas() == 0 && a.columnas() == 0);
    COMPRUEBA("solo hay un bloque", bloques_vivos == 1);
    COMPRUEBA("los dos movimientos son noexcept", std::is_nothrow_move_constructible_v<matrix> && std::is_nothrow_move_assignable_v<matrix>);
    {
        const matrix & original = b;
        matrix c{original};
        COMPRUEBA("la copia tiene el mismo tamaño y datos", c.filas() == 2 && c.columnas() == 3 && c(0, 2) == 2 && c(1, 2) == 12);
        COMPRUEBA("la copia tiene su propio bloque", c.bloque().get() != b.bloque().get() && bloques_vivos == 2);
        c(1, 2) = 99;
        COMPRUEBA("cambiar la copia no toca el original", b(1, 2) == 12);
        matrix d{1, 1};
        d = original;
        COMPRUEBA("d = b cambia el tamaño y copia", d.filas() == 2 && d.columnas() == 3 && d(1, 0) == 10 && d(1, 2) == 12);
        COMPRUEBA("tras d = b cada una tiene su bloque", d.bloque().get() != b.bloque().get() && bloques_vivos == 3);
        const matrix & misma = d;
        d = misma;
        COMPRUEBA("asignarse a sí misma no rompe nada", d.filas() == 2 && d(1, 2) == 12);
        const double * suyo = c.bloque().get();
        d = std::move(c);
        COMPRUEBA("d = std::move(c) se queda con el bloque de c", d.bloque().get() == suyo && d(1, 2) == 99 && c.vacia() && c.filas() == 0 && c.columnas() == 0);
        COMPRUEBA("el bloque viejo de d se libera", bloques_vivos == 2);
    }
    auto p = crea_compartida(2, 3);
    COMPRUEBA("la compartida tiene el tamaño pedido", p->filas() == 2 && p->columnas() == 3);
    {
        auto q = p;
        (*q)(0, 1) = 4;
        COMPRUEBA("dos dueños", p.use_count() == 2);
    }
    COMPRUEBA("vuelve a un dueño y conserva el dato", p.use_count() == 1 && (*p)(0, 1) == 4);
}
COMPRUEBA("al final no queda ningún bloque", bloques_vivos == 0);
@explica
El `unique_ptr` libera el bloque solo, así que no hay destructor que olvidar. Pero no se copia: la copia la escribes tú, con otro bloque. Mover traspasa la dirección, pero los números normales hay que ponerlos a cero a mano.
