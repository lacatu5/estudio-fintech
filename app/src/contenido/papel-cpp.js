// Ejercicios de C++ para hacer en papel. Salen de los labs y de los ejemplos de clase, reducidos.
// g: grupo para el simulacro; f: qué se pide; d: de dónde sale; cri: un criterio, un punto.
const r = String.raw;

export const DATOS_CPP = {
  matriz: { t: "La clase de los labs", c: r`class matrix {
public:
    // ...
    double & operator()(int i, int j)       { return buffer_[i * columnas_ + j]; }
    double   operator()(int i, int j) const { return buffer_[i * columnas_ + j]; }
private:
    int filas_ = 0;
    int columnas_ = 0;
    double * buffer_ = nullptr;     // un bloque de filas_ * columnas_
};` },
};

const L1 = "Lab 1", L2 = "Lab 2", L3 = "Lab 3", L4 = "Lab 4";
export const PAPEL_CPP = [
  // Escribir
  { id: "pc-ctor", s: "c6", g: "escribir", f: "Escribe", ctx: "matriz", d: L1,
    q: "Escribe el constructor <code>matrix(int n, int m)</code>, que deja todo a cero, y el destructor.",
    pi: "El constructor pide memoria. Lo que pides con <code>new[]</code> se devuelve con <code>delete[]</code>.",
    sol: r`matrix(int n, int m)
    : filas_{n}, columnas_{m}, buffer_{new double[n * m]{}} {}

~matrix() { delete[] buffer_; }`,
    cri: ["Inicializa las dos dimensiones", "Reserva <code>n * m</code> elementos con <code>new double[…]</code>", "Los deja a cero con <code>{}</code> o con un bucle", "El destructor usa <code>delete[]</code>, con corchetes"],
    x: "<p>Las llaves vacías detrás de <code>new double[n * m]</code> ponen todo a cero. Sin ellas habría basura.</p>" },
  { id: "pc-copia", s: "c6", g: "escribir", f: "Escribe", ctx: "matriz", d: L1,
    q: "Escribe el constructor de copia y la asignación de copia de <code>matrix</code>.",
    pi: "Copiar es pedir un bloque nuevo y copiar los números, no el puntero. En la asignación ya había un bloque viejo.",
    sol: r`matrix(const matrix & o)
    : filas_{o.filas_}, columnas_{o.columnas_},
      buffer_{new double[o.filas_ * o.columnas_]} {
    std::copy_n(o.buffer_, filas_ * columnas_, buffer_);
}

matrix & operator=(const matrix & o) {
    if (this == &o) return *this;
    double * nuevo = new double[o.filas_ * o.columnas_];
    std::copy_n(o.buffer_, o.filas_ * o.columnas_, nuevo);
    delete[] buffer_;
    buffer_ = nuevo;
    filas_ = o.filas_;
    columnas_ = o.columnas_;
    return *this;
}`,
    cri: ["Las dos reciben <code>const matrix &amp;</code>", "Piden un bloque nuevo y copian los elementos", "La asignación comprueba la autoasignación o no la necesita por copiar antes de borrar", "Libera el bloque viejo sin perder memoria", "Actualiza las dimensiones y devuelve <code>*this</code>"],
    x: "<p>Reservar y copiar antes de borrar tiene premio: si <code>new</code> lanza una excepción, la matriz se queda como estaba.</p>" },
  { id: "pc-mover", s: "c7", g: "escribir", f: "Escribe", ctx: "matriz", d: L1,
    q: "Escribe el constructor de movimiento y la asignación de movimiento.",
    pi: "Mover es quedarse con el puntero del otro y dejar al otro vacío, para que su destructor no borre nada tuyo.",
    sol: r`matrix(matrix && o) noexcept
    : filas_{o.filas_}, columnas_{o.columnas_}, buffer_{o.buffer_} {
    o.filas_ = 0;
    o.columnas_ = 0;
    o.buffer_ = nullptr;
}

matrix & operator=(matrix && o) noexcept {
    if (this == &o) return *this;
    delete[] buffer_;
    filas_ = o.filas_;
    columnas_ = o.columnas_;
    buffer_ = o.buffer_;
    o.filas_ = 0;
    o.columnas_ = 0;
    o.buffer_ = nullptr;
    return *this;
}`,
    cri: ["Reciben <code>matrix &amp;&amp;</code>", "Copian el puntero, sin reservar ni copiar elementos", "Dejan el origen con <code>nullptr</code> y tamaño cero", "La asignación libera antes lo que tenía", "Marcan <code>noexcept</code>"],
    x: "<p>Si no pones el origen a <code>nullptr</code>, los dos destructores borran el mismo bloque.</p>" },
  { id: "pc-suma", s: "cf1", g: "escribir", f: "Escribe", ctx: "matriz", d: L1,
    q: "Escribe <code>operator+</code> como función miembro. Si las dimensiones no coinciden, lanza <code>std::invalid_argument</code>.",
    pi: "No modifica ninguna de las dos: crea una tercera, la rellena y la devuelve.",
    sol: r`matrix operator+(const matrix & o) const {
    if (filas_ != o.filas_ || columnas_ != o.columnas_) {
        throw std::invalid_argument("dimensiones distintas");
    }
    matrix res(filas_, columnas_);
    for (int i = 0; i < filas_; ++i) {
        for (int j = 0; j < columnas_; ++j) {
            res(i, j) = (*this)(i, j) + o(i, j);
        }
    }
    return res;
}`,
    cri: ["Devuelve una matriz nueva por valor", "Recibe <code>const &amp;</code> y el método es <code>const</code>", "Comprueba las dos dimensiones y lanza la excepción", "Recorre con dos bucles y usa <code>(*this)(i, j)</code>"],
    x: "<p>El <code>const</code> del final promete que sumar no cambia la matriz de la izquierda.</p>" },
  { id: "pc-reservar", s: "cf1", g: "escribir", f: "Escribe", d: L2,
    q: "La matriz tiene <code>filas_</code>, <code>columnas_</code>, <code>capacidad_</code> (huecos reservados) y <code>double * buffer_</code>. Escribe <code>void reservar(int n, int m)</code>: asegura sitio para <code>n × m</code> elementos sin cambiar el tamaño ni los datos.",
    pi: "Solo hay que hacer algo si no cabe. Entonces: bloque nuevo, copiar lo que hay, borrar el viejo.",
    sol: r`void reservar(int n, int m) {
    if (n * m <= capacidad_) return;
    double * nuevo = new double[n * m]{};
    std::copy_n(buffer_, filas_ * columnas_, nuevo);
    delete[] buffer_;
    buffer_ = nuevo;
    capacidad_ = n * m;
}`,
    cri: ["No hace nada si ya cabe", "Reserva el bloque nuevo y copia los elementos que había", "Libera el viejo y cambia el puntero", "Actualiza <code>capacidad_</code> y no toca filas ni columnas"],
    x: "<p>Capacidad es cuánto cabe y tamaño es cuánto hay. Como en <code>std::vector</code>.</p>" },
  { id: "pc-redim", s: "cf1", g: "escribir", f: "Escribe", d: L2,
    q: "Con los mismos miembros, escribe <code>void redimensionar(int n, int m)</code>: la matriz pasa a ser de <code>n × m</code>, cada elemento que siga existiendo se queda en su fila y columna, y lo nuevo vale cero.",
    pi: "Si cambia el número de columnas, el elemento (i, j) cambia de posición en el bloque. Lo más fácil es montar un bloque nuevo.",
    sol: r`void redimensionar(int n, int m) {
    double * nuevo = new double[n * m]{};
    for (int i = 0; i < std::min(n, filas_); ++i) {
        for (int j = 0; j < std::min(m, columnas_); ++j) {
            nuevo[i * m + j] = buffer_[i * columnas_ + j];
        }
    }
    delete[] buffer_;
    buffer_ = nuevo;
    filas_ = n;
    columnas_ = m;
    capacidad_ = n * m;
}`,
    cri: ["Bloque nuevo de <code>n * m</code> a cero", "Recorre solo hasta el mínimo de filas y de columnas", "Calcula el destino con <code>i * m + j</code> y el origen con <code>i * columnas_ + j</code>", "Libera el viejo y actualiza filas, columnas y capacidad"],
    x: "<p>El error típico es copiar el bloque de golpe: al cambiar las columnas, los números se corren de sitio.</p>" },
  { id: "pc-plantilla", s: "c11", g: "escribir", f: "Escribe", d: L3,
    q: "Escribe una clase <code>matrix&lt;T&gt;</code> mínima: constructor con filas y columnas, <code>operator()</code> para leer y escribir, y <code>map(f)</code>, que devuelve otra matriz con <code>f</code> aplicada a cada elemento. Puedes usar <code>std::vector</code>.",
    pi: "<code>template &lt;typename T&gt;</code> delante de la clase y otro <code>template &lt;typename F&gt;</code> delante de <code>map</code>.",
    sol: r`template <typename T>
class matrix {
public:
    matrix(int n, int m) : filas_{n}, columnas_{m}, datos_(n * m) {}
    T & operator()(int i, int j)             { return datos_[i * columnas_ + j]; }
    const T & operator()(int i, int j) const { return datos_[i * columnas_ + j]; }

    template <typename F>
    matrix map(F f) const {
        matrix res(filas_, columnas_);
        for (int i = 0; i < filas_; ++i) {
            for (int j = 0; j < columnas_; ++j) {
                res(i, j) = f((*this)(i, j));
            }
        }
        return res;
    }
private:
    int filas_, columnas_;
    std::vector<T> datos_;
};`,
    cri: ["Declara <code>template &lt;typename T&gt;</code> y usa <code>T</code> para los datos", "Da las dos versiones de <code>operator()</code>, la que escribe devuelve referencia", "<code>map</code> es una plantilla sobre la función", "<code>map</code> crea y devuelve una matriz nueva, sin tocar la original"],
    x: "<p>Con <code>std::vector</code> no escribes destructor, copia ni movimiento: ya lo hace él. Es la regla del cero.</p>" },
  { id: "pc-parmap", s: "c13", g: "escribir", f: "Escribe", d: L4,
    q: "Escribe <code>std::vector&lt;double&gt; par_map(const std::vector&lt;double&gt; &amp; v, F f, int hilos)</code>: aplica <code>f</code> a cada elemento repartiendo el trabajo entre <code>hilos</code> hilos.",
    pi: "Cada hilo se ocupa de un tramo. El último se queda con lo que sobre. Al final, <code>join</code> a todos.",
    sol: r`template <typename F>
std::vector<double> par_map(const std::vector<double> & v, F f, int hilos) {
    std::vector<double> res(v.size());
    std::vector<std::thread> t;
    std::size_t trozo = v.size() / hilos;
    for (int h = 0; h < hilos; ++h) {
        std::size_t ini = h * trozo;
        std::size_t fin = (h == hilos - 1) ? v.size() : ini + trozo;
        t.emplace_back([&, ini, fin] {
            for (std::size_t i = ini; i < fin; ++i) res[i] = f(v[i]);
        });
    }
    for (auto & x : t) x.join();
    return res;
}`,
    cri: ["Crea el resultado con su tamaño antes de lanzar hilos", "Reparte tramos que no se solapan y no olvida el resto", "La lambda captura <code>ini</code> y <code>fin</code> por valor", "Hace <code>join</code> de todos antes de devolver", "No usa mutex: cada hilo escribe en posiciones distintas"],
    x: "<p>Capturar <code>ini</code> por referencia es el fallo clásico: cambia en la siguiente vuelta mientras el hilo aún lo está leyendo.</p>" },
  { id: "pc-parreduce", s: "c13", g: "escribir", f: "Escribe", d: L4,
    q: "Escribe una función que sume un <code>std::vector&lt;double&gt;</code> con <code>std::async</code> en dos mitades.",
    pi: "Una mitad se lanza en otra tarea y la otra la haces tú. <code>get()</code> espera y te da el resultado.",
    sol: r`double suma_par(const std::vector<double> & v) {
    auto medio = v.begin() + v.size() / 2;
    auto primera = std::async(std::launch::async, [&] {
        return std::accumulate(v.begin(), medio, 0.0);
    });
    double segunda = std::accumulate(medio, v.end(), 0.0);
    return primera.get() + segunda;
}`,
    cri: ["Parte el vector en dos con iteradores o índices correctos", "Lanza una mitad con <code>std::async</code>", "Suma la otra mitad sin esperar antes", "Une con <code>get()</code>", "No comparte ninguna variable que se escriba"],
    x: "<p>Si llamas a <code>get()</code> antes de sumar la segunda mitad, vuelve a ser secuencial.</p>" },
  { id: "pc-prodcons", s: "c13", g: "escribir", f: "Completa", d: "Ejemplo productor_consumidor",
    q: "Un hilo mete números en una cola y otro los saca. Escribe los huecos 1 a 5.",
    cod: r`std::queue<int> cola;
std::mutex m;
std::condition_variable cv;

void productor() {
    for (int i = 0; i < 10; ++i) {
        std::lock_guard l{___1___};
        cola.push(i);
        cv.___2___();
    }
}
void consumidor() {
    for (int i = 0; i < 10; ++i) {
        std::___3___ l{m};
        while (cola.___4___()) cv.wait(___5___);
        std::cout << cola.front() << " ";
        cola.pop();
    }
}`,
    sol: r`1  m
2  notify_one
3  unique_lock
4  empty
5  l`,
    cri: ["1: <code>m</code>", "2: <code>notify_one</code>", "3: <code>unique_lock</code>, porque <code>wait</code> tiene que soltar el cerrojo", "4: <code>empty</code>", "5: <code>l</code>"],
    x: "<p><code>wait</code> suelta el mutex, duerme y lo vuelve a coger al despertar. El <code>while</code> vuelve a comprobar, por si se despierta sin motivo.</p>" },
  { id: "pc-cuenta", s: "c12", g: "escribir", f: "Escribe", d: "Ejemplo contenedores",
    q: "Escribe una función que reciba un vector de palabras y devuelva cuántas veces sale cada una. Escribe después el bucle que lo imprime en orden alfabético.",
    pi: "Un contenedor que guarda parejas clave y valor, ya ordenadas por la clave.",
    sol: r`std::map<std::string, int> cuenta(const std::vector<std::string> & v) {
    std::map<std::string, int> res;
    for (const auto & p : v) ++res[p];
    return res;
}

// para imprimirlo
for (const auto & [palabra, n] : cuenta(v)) {
    std::cout << palabra << " " << n << "\n";
}`,
    cri: ["Usa <code>std::map</code>, que mantiene las claves ordenadas", "Recibe el vector por <code>const &amp;</code>", "Incrementa con <code>++res[p]</code>", "Recorre las parejas e imprime clave y valor"],
    x: "<p><code>res[p]</code> crea la palabra con un 0 si no estaba. <code>unordered_map</code> también contaría, pero no saldría en orden.</p>" },

  // Explicar y decir qué imprime
  { id: "pc-traza", s: "c7", g: "leer", f: "Explica", d: L1,
    q: "¿Qué imprime? Di en cada línea de <code>main</code> a qué se llama.",
    cod: r`#include <iostream>
#include <utility>
struct M {
    M()             { std::cout << "nuevo "; }
    M(const M &)    { std::cout << "copia "; }
    M(M &&) noexcept { std::cout << "mueve "; }
    M & operator=(const M &) { std::cout << "asigna "; return *this; }
    ~M()            { std::cout << "fin "; }
};
int main() {
    M a;
    M b = a;
    M c = std::move(a);
    b = c;
}`,
    sol: r`nuevo copia mueve asigna fin fin fin`,
    cri: ["<code>M a;</code> construye: «nuevo»", "<code>M b = a;</code> es copia, no asignación", "<code>std::move(a)</code> elige el movimiento", "<code>b = c;</code> es asignación porque <code>b</code> ya existía", "Tres «fin» al salir, uno por objeto"],
    x: "<p>El signo <code>=</code> en una declaración construye. Solo es asignación si el objeto ya existía.</p>" },
  { id: "pc-virtual", s: "c10", g: "leer", f: "Explica", d: "Ejemplo herencia_dinamica",
    q: "¿Qué imprime y por qué? ¿Qué cambiaría sin la palabra <code>virtual</code>?",
    cod: r`#include <iostream>
#include <memory>
#include <vector>
struct figura {
    virtual void pinta() const { std::cout << "figura "; }
    virtual ~figura() = default;
};
struct cuadro : figura {
    void pinta() const override { std::cout << "cuadro "; }
};
int main() {
    std::vector<std::unique_ptr<figura>> v;
    v.push_back(std::make_unique<cuadro>());
    v.push_back(std::make_unique<figura>());
    for (const auto & f : v) f->pinta();
}`,
    sol: r`cuadro figura`,
    cri: ["Sale «cuadro figura»", "Explica que manda el tipo real del objeto, no el del puntero", "Sin <code>virtual</code> saldría «figura figura» (y <code>override</code> daría error)", "Explica que el destructor virtual es para destruir bien a través de la base"],
    x: "<p>Con <code>virtual</code> se decide al ejecutar. Sin él, al compilar, mirando el tipo del puntero.</p>" },
  { id: "pc-futuro", s: "c13", g: "leer", f: "Explica", d: "Ejemplo future",
    q: "¿Qué imprime y cuánto tarda, aproximadamente? Explica qué hace <code>get()</code>.",
    cod: r`#include <chrono>
#include <future>
#include <iostream>
#include <thread>
int doble(int x, int espera) {
    std::this_thread::sleep_for(std::chrono::seconds(espera));
    return 2 * x;
}
int main() {
    auto a = std::async(std::launch::async, doble, 5, 2);
    auto b = std::async(std::launch::async, doble, 7, 1);
    std::cout << a.get() << " ";
    std::cout << b.get() << "\n";
}`,
    sol: r`10 14     (unos 2 segundos)`,
    cri: ["Sale «10 14», en ese orden", "Tarda unos 2 s y no 3, porque van a la vez", "<code>get()</code> espera a que la tarea termine y devuelve su valor", "El orden lo da el orden de los <code>get()</code>, no quién acaba antes"],
    x: "<p><code>b</code> termina primero, pero su resultado se queda guardado hasta que lo pides.</p>" },
  { id: "pc-hilos", s: "c13", g: "leer", f: "Explica", d: "Ejemplo threads",
    q: "Di todas las salidas posibles. ¿Qué pasa si quitas los <code>join</code>?",
    cod: r`#include <iostream>
#include <thread>
int main() {
    std::thread t1{[] { std::cout << "A"; }};
    std::thread t2{[] { std::cout << "B"; }};
    t1.join();
    t2.join();
    std::cout << "C\n";
}`,
    sol: r`ABC    o    BAC`,
    cri: ["Puede salir ABC o BAC", "C sale siempre al final", "<code>join</code> espera a que el hilo acabe", "Sin <code>join</code>, al destruir un hilo sin unir se llama a <code>std::terminate</code>"],
    x: "<p>El orden entre hilos no está garantizado. Lo único seguro es lo que viene después de los <code>join</code>.</p>" },
  { id: "pc-tbb", s: "c14", g: "leer", f: "Explica", d: "Ejemplo tbb",
    q: "Explica qué calcula y para qué sirve cada una de las dos lambdas.",
    cod: r`double s = oneapi::tbb::parallel_reduce(
    oneapi::tbb::blocked_range<std::size_t>{0, v.size()},
    0.0,
    [&](const auto & r, double acc) {
        for (auto i = r.begin(); i != r.end(); ++i) acc += v[i] * v[i];
        return acc;
    },
    [](double a, double b) { return a + b; });`,
    txt: "<p>Calcula la suma de los cuadrados de <code>v</code>. TBB parte el rango de índices en trozos. La primera lambda acumula un trozo, empezando por lo que ya llevaba (<code>acc</code>). La segunda une los resultados de dos trozos. El <code>0.0</code> es el elemento neutro de la suma.</p>",
    cri: ["Dice que suma los cuadrados", "La primera lambda acumula un trozo del rango", "La segunda combina dos resultados parciales", "El <code>0.0</code> es el neutro: no cambia la suma", "No hace falta mutex porque cada trozo usa su propio acumulador"],
    x: "<p>Es el patrón map y reduce del lab 4, con TBB haciendo el reparto por ti.</p>" },
  { id: "pc-lambda", s: "c11", g: "leer", f: "Explica", d: "Ejemplo lambdas y algoritmos",
    q: "¿Qué imprime? Explica la diferencia entre capturar <code>k</code> y <code>n</code>.",
    cod: r`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{3, 8, 1, 9, 4};
    int k = 3, n = 0;
    auto grande = [k, &n](int x) { if (x > k) ++n; return x > k; };
    k = 100;
    auto c = std::count_if(v.begin(), v.end(), grande);
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    std::cout << c << " " << n << " " << v[0] << v[4] << "\n";
}`,
    sol: r`3 3 91`,
    cri: ["<code>k</code> se copia al crear la lambda: sigue valiendo 3", "<code>n</code> va por referencia: cambia el de fuera", "<code>count_if</code> da 3 (8, 9 y 4)", "El orden es de mayor a menor: imprime 9 y 1 pegados"],
    x: "<p>Por valor es una foto del momento en que se crea. Por referencia es la variable de verdad.</p>" },

  // Encontrar fallos
  { id: "pc-copia-rota", s: "c6", g: "fallos", f: "Corrige", d: L1,
    q: "Esta clase revienta al copiarla. Di los fallos y escríbela bien.",
    cod: r`class vec {
public:
    vec(int n) : n_{n}, p_{new double[n]} {}
    ~vec() { delete p_; }
    vec(const vec & o) : n_{o.n_}, p_{o.p_} {}
private:
    int n_;
    double * p_;
};`,
    sol: r`class vec {
public:
    vec(int n) : n_{n}, p_{new double[n]{}} {}
    ~vec() { delete[] p_; }
    vec(const vec & o) : n_{o.n_}, p_{new double[o.n_]} {
        std::copy_n(o.p_, n_, p_);
    }
    vec & operator=(const vec & o) {
        if (this == &o) return *this;
        double * nuevo = new double[o.n_];
        std::copy_n(o.p_, o.n_, nuevo);
        delete[] p_;
        p_ = nuevo;
        n_ = o.n_;
        return *this;
    }
private:
    int n_;
    double * p_;
};`,
    cri: ["<code>delete</code> debe ser <code>delete[]</code>", "La copia comparte el puntero: doble liberación", "La copia correcta reserva y copia los elementos", "Falta la asignación de copia (regla de los tres)"],
    x: "<p>Si escribes destructor, casi seguro te toca escribir copia y asignación.</p>" },
  { id: "pc-carrera", s: "c13", g: "fallos", f: "Corrige", d: L4,
    q: "Es el <code>par_reduce</code> de un compañero: a veces suma mal. Di por qué y arréglalo.",
    cod: r`double suma(const std::vector<double> & v, int hilos) {
    double total = 0;
    std::vector<std::thread> t;
    std::size_t trozo = v.size() / hilos;
    for (int h = 0; h < hilos; ++h) {
        t.emplace_back([&] {
            for (std::size_t i = h * trozo; i < (h + 1) * trozo; ++i)
                total += v[i];
        });
    }
    for (auto & x : t) x.join();
    return total;
}`,
    sol: r`double suma(const std::vector<double> & v, int hilos) {
    std::vector<double> parcial(hilos, 0.0);
    std::vector<std::thread> t;
    std::size_t trozo = v.size() / hilos;
    for (int h = 0; h < hilos; ++h) {
        std::size_t ini = h * trozo;
        std::size_t fin = (h == hilos - 1) ? v.size() : ini + trozo;
        t.emplace_back([&, h, ini, fin] {
            double s = 0;
            for (std::size_t i = ini; i < fin; ++i) s += v[i];
            parcial[h] = s;
        });
    }
    for (auto & x : t) x.join();
    return std::accumulate(parcial.begin(), parcial.end(), 0.0);
}`,
    cri: ["<code>total += v[i]</code> desde varios hilos es una condición de carrera", "<code>h</code> está capturado por referencia y cambia", "Se pierde el resto cuando la división no es exacta", "Arregla con un acumulador por hilo (o un mutex)", "Une los parciales después del <code>join</code>"],
    x: "<p>Un mutex dentro del bucle también sería correcto, pero los hilos se pasarían el tiempo esperando.</p>" },
  { id: "pc-producto-roto", s: "cf1", g: "fallos", f: "Corrige", ctx: "matriz", d: L1,
    q: "Este producto de matrices tiene tres fallos. Escríbelo bien.",
    cod: r`matrix operator*(const matrix & o) const {
    matrix res(filas_, columnas_);
    for (int i = 0; i < filas_; ++i) {
        for (int j = 0; j < o.columnas_; ++j) {
            double s;
            for (int k = 0; k < columnas_; ++k) {
                s += (*this)(i, j) * o(k, j);
            }
            res(i, j) = s;
        }
    }
    return res;
}`,
    sol: r`matrix operator*(const matrix & o) const {
    matrix res(filas_, o.columnas_);
    for (int i = 0; i < filas_; ++i) {
        for (int j = 0; j < o.columnas_; ++j) {
            double s = 0;
            for (int k = 0; k < columnas_; ++k) {
                s += (*this)(i, k) * o(k, j);
            }
            res(i, j) = s;
        }
    }
    return res;
}`,
    cri: ["El resultado es <code>filas_ × o.columnas_</code>", "<code>s</code> empieza en 0", "El primer factor es <code>(i, k)</code>, no <code>(i, j)</code>"],
    x: "<p>Fila i por columna j: <code>k</code> recorre las dos a la vez.</p>" },
  { id: "pc-unique", s: "c9", g: "fallos", f: "Corrige", d: L1,
    q: "Esto no compila. Di qué líneas fallan y por qué, y escribe la función <code>main</code> arreglada para que <code>b</code> se quede con el número.",
    cod: r`void usa(std::unique_ptr<int> p) { std::cout << *p << "\n"; }

int main() {
    auto a = std::make_unique<int>(7);
    std::unique_ptr<int> b = a;
    usa(b);
    std::cout << *b << "\n";
}`,
    sol: r`int main() {
    auto a = std::make_unique<int>(7);
    std::unique_ptr<int> b = std::move(a);
    std::cout << *b << "\n";   // o usa(std::move(b)) al final
    usa(std::move(b));
}`,
    cri: ["<code>b = a</code> no compila: <code>unique_ptr</code> no se copia", "<code>usa(b)</code> tampoco: también copiaría", "Traspasa con <code>std::move</code>", "No usa un puntero después de haberlo movido"],
    x: "<p>Un solo dueño. Para pasarlo hay que decirlo con <code>std::move</code>, y el anterior se queda vacío.</p>" },
  { id: "pc-iterador", s: "c12", g: "fallos", f: "Corrige", d: "Ejemplo contenedores",
    q: "Quiere borrar los pares de un vector y a veces revienta o se salta alguno. Di por qué y arréglalo.",
    cod: r`void quita_pares(std::vector<int> & v) {
    for (auto it = v.begin(); it != v.end(); ++it) {
        if (*it % 2 == 0) v.erase(it);
    }
}`,
    sol: r`void quita_pares(std::vector<int> & v) {
    for (auto it = v.begin(); it != v.end(); ) {
        if (*it % 2 == 0) it = v.erase(it);
        else ++it;
    }
}`,
    cri: ["<code>erase</code> invalida el iterador", "Además, tras borrar, el <code>++</code> se salta un elemento", "Guarda lo que devuelve <code>erase</code>", "Solo avanza cuando no borra"],
    x: "<p><code>erase</code> devuelve el iterador al elemento siguiente. Úsalo.</p>" },

  // Teoría escrita y cálculo
  { id: "pc-concurrencia", s: "c13", g: "teoria", f: "Explica", d: "Temario de hilos",
    q: "Diferencia entre concurrencia y paralelismo. Pon un ejemplo de cada uno.",
    txt: "<p>Concurrencia es tener varias tareas empezadas que avanzan intercalándose; puede pasar con un solo núcleo. Paralelismo es que varias se ejecuten en el mismo instante; necesita varios núcleos. Ejemplo de concurrencia: un servidor que atiende otra petición mientras una espera al disco. Ejemplo de paralelismo: sumar dos mitades de un vector en dos núcleos.</p>",
    cri: ["Concurrencia: tareas que se solapan intercaladas", "Paralelismo: ejecución simultánea", "Solo el paralelismo exige varios núcleos", "Da un ejemplo correcto de cada uno"],
    x: "" },
  { id: "pc-raii", s: "c9", g: "teoria", f: "Explica", d: "Temario de gestión de memoria",
    q: "¿Qué es RAII? Da dos ejemplos de la biblioteca y di qué problema evita.",
    txt: "<p>Se adquiere el recurso en el constructor y se libera en el destructor. Así se libera solo al salir del ámbito, también si hay una excepción o un <code>return</code> por medio. Ejemplos: <code>std::unique_ptr</code> con memoria y <code>std::lock_guard</code> con un mutex.</p>",
    cri: ["Adquirir en el constructor", "Liberar en el destructor", "Funciona también con excepciones", "Dos ejemplos válidos"],
    x: "" },
  { id: "pc-punteros", s: "c9", g: "teoria", f: "Explica", d: "Temario de punteros inteligentes",
    q: "Compara <code>unique_ptr</code>, <code>shared_ptr</code> y <code>weak_ptr</code>. ¿Cuándo usas cada uno?",
    txt: "<p><code>unique_ptr</code>: un solo dueño, no se copia, se mueve; es la opción por defecto. <code>shared_ptr</code>: varios dueños con un contador; se libera cuando muere el último; cuesta más. <code>weak_ptr</code>: mira un objeto de un <code>shared_ptr</code> sin ser dueño; sirve para romper ciclos.</p>",
    cri: ["<code>unique_ptr</code>: dueño único, se mueve y no se copia", "<code>shared_ptr</code>: contador de dueños", "<code>weak_ptr</code>: no cuenta como dueño", "Dice que los ciclos de <code>shared_ptr</code> no se liberan y <code>weak_ptr</code> los rompe"],
    x: "" },
  { id: "pc-contenedores", s: "c12", g: "teoria", f: "Explica", d: "Temario de la STL",
    q: "<code>vector</code>, <code>list</code> y <code>map</code>: cómo guardan los datos, qué hacen bien y qué iterador permiten.",
    txt: "<p><code>vector</code>: un bloque seguido; acceso por índice inmediato y recorrido muy rápido; insertar en medio obliga a desplazar; iterador de acceso aleatorio. <code>list</code>: nodos enlazados; insertar y borrar en un sitio conocido es barato; no hay índice; iterador bidireccional, por eso <code>std::sort</code> no vale y usa <code>lista.sort()</code>. <code>map</code>: árbol ordenado por clave; buscar e insertar en tiempo logarítmico; iterador bidireccional.</p>",
    cri: ["<code>vector</code>: memoria seguida y acceso por índice", "<code>list</code>: nodos, inserción barata, sin índice", "<code>map</code>: claves ordenadas, búsqueda logarítmica", "Acierta los iteradores: aleatorio solo en <code>vector</code>"],
    x: "" },
  { id: "pc-amdahl", s: "c5", g: "calculo", f: "Escribe", d: "Tema de rendimiento",
    q: "El 80 % de un programa es paralelizable y tienes 8 núcleos. Calcula la aceleración según Amdahl y según Gustafson, y el límite de Amdahl con infinitos núcleos. Escribe las fórmulas.",
    pi: "F es la parte paralelizable. Amdahl fija el tamaño del problema; Gustafson lo deja crecer.",
    sol: r`Amdahl      S = 1 / ((1 - F) + F/N) = 1 / (0,2 + 0,8/8) = 1 / 0,3 = 3,33
Límite      1 / (1 - F) = 1 / 0,2 = 5
Gustafson   S = (1 - F) + F·N = 0,2 + 0,8·8 = 6,6`,
    cri: ["Escribe bien la fórmula de Amdahl", "Amdahl: 3,33", "Límite: 5", "Escribe bien la fórmula de Gustafson", "Gustafson: 6,6"],
    x: "<p>Gustafson sale mayor porque supone que con más núcleos haces un problema más grande en el mismo tiempo. Cuidado: en Gustafson la fracción se mide sobre el programa ya en paralelo.</p>" },
  { id: "pc-amdahl2", s: "c5", g: "calculo", f: "Escribe", d: "Tema de rendimiento",
    q: "Con 4 núcleos un programa va 2,5 veces más rápido. Según Amdahl, ¿qué fracción es paralelizable? ¿Cuánto daría con 16 núcleos?",
    pi: "Pon 2,5 en la fórmula y despeja F.",
    sol: r`2,5 = 1 / (1 - F + F/4)
1 - 0,75·F = 0,4
F = 0,8

Con 16:  1 / (0,2 + 0,8/16) = 1 / 0,25 = 4`,
    cri: ["Plantea la ecuación con 2,5", "Despeja bien: F = 0,8", "Con 16 núcleos: 4", "Comenta que cuadruplicar núcleos no cuadruplica la aceleración"],
    x: "<p>De 4 a 16 núcleos solo pasa de 2,5 a 4. La parte secuencial manda.</p>" },
].map((x) => ({ ...x, k: "papel" }));
