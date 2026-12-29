# matriz-hilos | cpp | c13 | Con matrix: sumar con dos hilos | matriz | matriz-constructores
Suma todos los elementos de la matriz con dos hilos y un cerrojo.

@reto cpp hilos
Partes de tu `matrix` con puntero.

- **Prohíbe** la copia: constructor de copia y `operator=` con `= delete`.
- **Añade** `double suma() const`, dentro de la clase, que lance **dos** hilos. El primero suma la primera mitad de `buffer_` y el segundo el resto. Los dos suman en la **misma** variable `total`, protegida con un solo `std::mutex` y un `std::lock_guard`. Espera a los dos con `join` y devuelve `total`.

Si empiezas de cero, la clase necesita también `filas_`, `columnas_` y `buffer_`, un constructor `(filas, columnas)` con todo a cero, destructor, `filas()`, `columnas()` y los dos `operator()`.
@inicio
// Escribe aquí tu clase matrix
#include <mutex>
#include <thread>
@pista
Dentro de `suma`: `double total = 0;`, `std::mutex m;` y `std::size_t mitad = filas_ * columnas_ / 2;`. Cada hilo recibe una lambda `[&] { ... }` (una función sin nombre; `[&]` le deja usar las variables de fuera) con un `for`: `std::thread a{[&] { ... }};`. Dentro va el `for`, y dentro del `for`, el `std::lock_guard<std::mutex> l{m};` antes de sumar.
@sol
#include <cstddef>
#include <mutex>
#include <thread>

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

    double suma() const {
        double total = 0;
        std::mutex m;
        std::size_t n = filas_ * columnas_;
        std::size_t mitad = n / 2;
        std::thread a{[&] {
            for (std::size_t i = 0; i < mitad; ++i) {
                std::lock_guard<std::mutex> l{m};
                total += buffer_[i];
            }
        }};
        std::thread b{[&] {
            for (std::size_t i = mitad; i < n; ++i) {
                std::lock_guard<std::mutex> l{m};
                total += buffer_[i];
            }
        }};
        a.join();
        b.join();
        return total;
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
// cuenta los hilos que se crean (macOS)
using gancho_t = void (*)(unsigned, void *, void *, std::size_t);
gancho_t instala(gancho_t) __asm__("_pthread_introspection_hook_install");
static int creados = 0;
static gancho_t previo = nullptr;
struct gancho {
    __attribute__((disable_sanitizer_instrumentation)) static void f(unsigned e, void * h, void * d, std::size_t n) {
        if (e == 1) { __atomic_fetch_add(&creados, 1, __ATOMIC_SEQ_CST); }
        if (previo) { previo(e, h, d, n); }
    }
};
previo = instala(gancho::f);
{
    matrix a(2, 3);
    COMPRUEBA("una matriz nueva suma 0", a.suma() == 0);
    for (int i = 0; i < 2; ++i) { for (int j = 0; j < 3; ++j) { a(i, j) = i * 3 + j + 1; } }
    const matrix & c = a;
    COMPRUEBA("se lee también en una matriz const", c(1, 2) == 6);
    const int antes = __atomic_load_n(&creados, __ATOMIC_SEQ_CST);
    COMPRUEBA("1 + 2 + 3 + 4 + 5 + 6 = 21", c.suma() == 21);
    COMPRUEBA("suma lanza dos hilos", __atomic_load_n(&creados, __ATOMIC_SEQ_CST) - antes == 2);
    COMPRUEBA("llamarla otra vez da lo mismo", c.suma() == 21);
    matrix impar(3, 3);
    for (int i = 0; i < 3; ++i) { for (int j = 0; j < 3; ++j) { impar(i, j) = 0.5; } }
    COMPRUEBA("9 veces 0.5 suman 4.5 (número impar y decimales)", impar.suma() == 4.5);
    matrix uno(1, 1);
    uno(0, 0) = 7;
    COMPRUEBA("con un solo elemento da 7", uno.suma() == 7);
    matrix grande(100, 100);
    for (int i = 0; i < 100; ++i) { for (int j = 0; j < 100; ++j) { grande(i, j) = 1; } }
    COMPRUEBA("10000 unos suman 10000", grande.suma() == 10000);
    COMPRUEBA("la copia y la asignación están borradas", !std::is_copy_constructible_v<matrix> && !std::is_copy_assignable_v<matrix>);
}
COMPRUEBA("el destructor libera el bloque", bloques_vivos == 0);
@explica
El cerrojo es uno solo y los dos hilos lo comparten. Cerrar en cada vuelta es lento: en un programa real cada hilo sumaría en su propia variable y solo al final se juntarían.
