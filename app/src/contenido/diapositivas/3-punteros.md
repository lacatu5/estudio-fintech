# c9 | Punteros inteligentes


## La idea: un objeto que hace el delete por ti | memoria 7
Un puntero inteligente es un objeto de la **pila** que guarda un puntero al **montón**. Cuando muere, libera.

~~~tabla
Tipo | Cuántos dueños | Se copia | Se mueve
`std::unique_ptr<T>` | uno | No | Sí
`std::shared_ptr<T>` | varios, con contador | Sí | Sí
`std::weak_ptr<T>` | ninguno, solo mira | Sí | Sí
~~~
Todos están en `<memory>`.

? ¿Por qué el `delete` en un destructor es más fiable que escribirlo tú?
= Se ejecuta por cualquier salida: `return`, final de bloque o excepción.

## unique_ptr: un solo dueño | memoria 9-12
~~~cpp
#include <iostream>
#include <memory>
int main() {
    auto p = std::make_unique<int>(42);
    std::cout << *p << "\n";
    p.reset();
    std::cout << (p == nullptr) << "\n";
}
~~~
~~~sale
42
1
~~~
* 4: `make_unique` reserva el entero y se lo da a `p`. No escribes `new`.
| pila p = @x
| monton x = 42
* 5: Se usa como un puntero normal: `*` y `->`.
* 6: `reset()` libera ya y deja `p` vacío.
| pila p = nullptr
| monton x liberado = 42
* 7: Al morir un `p` vacío no pasa nada.
? Y si no hubieras puesto `reset()`, ¿se perdería la memoria?
= No: al llegar a la `}` el destructor de `p` libera.

## No se copia, se mueve | memoria 14
~~~cpp mal
#include <memory>
#include <utility>
int main() {
    auto a = std::make_unique<int>(1);
    auto b = std::move(a);
    auto c = b;
}
~~~
* 4: `a` es el dueño.
| pila a = @x
| monton x = 1
* 5: La propiedad **pasa** a `b`. `a` se queda en `nullptr`.
| pila a = nullptr
| pila b = @x
| monton x = 1
* 6: Copiar crearía dos dueños. **No compila**.
? Tras mover, ¿se puede hacer `*a`?
= No: `a` es nulo. Puedes preguntarlo con `if (a)`.

## Fuente y sumidero | memoria 16
~~~cpp
#include <iostream>
#include <memory>
std::unique_ptr<int> fuente() { return std::make_unique<int>(7); }
void sumidero(std::unique_ptr<int> p) { std::cout << *p << " "; }
void mira(const int * p) { std::cout << *p << " "; }
int main() {
    auto x = fuente();
    mira(x.get());
    sumidero(std::move(x));
    std::cout << (x ? "lleno" : "vacío") << "\n";
}
~~~
~~~sale
7 7 vacío
~~~
* 3,7: Una **fuente** devuelve un `unique_ptr`: entrega la propiedad.
| pila x = @b
| monton b = 7
* 5,8: Para **prestar** sin ceder, se pasa `get()` (o una referencia).
* 4,9: Un **sumidero** lo recibe por valor: se queda con él y lo libera al terminar.
| pila x = nullptr
| monton b liberado = 7
* 10: `x` ya no tiene nada.
? ¿Por qué hace falta `std::move` en la línea 9?
= Porque `x` tiene nombre y `unique_ptr` no se puede copiar.

## vecnum con tamaño y capacidad | memoria 20-27
Reservar memoria es caro. Así que se pide **de más** y se va llenando.

~~~cpp
#include <memory>
class vecnum {
public:
    vecnum() = default;
    explicit vecnum(int n)
        : tamanyo_{n}, capacidad_{n},
          buffer_{std::make_unique<double[]>(n)} {}
private:
    int tamanyo_ = 0;
    int capacidad_ = 0;
    std::unique_ptr<double[]> buffer_{};
};
~~~
* 9: Cuántos elementos **hay**.
| pila v {tamanyo_=3; capacidad_=6; buffer_=@b}
| monton b = 1 2 3 _ _ _
* 10: Cuántos **caben** sin pedir más memoria.
* 11: El bloque, con dueño: no hace falta destructor.
* 5-7: Al construir con `n`, caben justo `n` y **hay** `n` (ceros).
? ¿Qué relación se cumple siempre?
= `0 <= tamanyo_ <= capacidad_`. Es la invariante.

## Ampliar la capacidad | memoria 36-42
~~~cpp
#include <algorithm>
#include <memory>
struct vecnum {
    int tamanyo_ = 0, capacidad_ = 0;
    std::unique_ptr<double[]> buffer_{};
    void reserva(int n) {
        if (n <= capacidad_) { return; }
        auto nuevo = std::make_unique<double[]>(n);
        std::copy_n(buffer_.get(), tamanyo_, nuevo.get());
        buffer_ = std::move(nuevo);
        capacidad_ = n;
    }
};
~~~
* 7: Si ya cabe, no hay nada que hacer.
| pila buffer_ = @a
| monton a = 1 2 3
* 8: Bloque nuevo, más grande.
| pila buffer_ = @a
| pila nuevo = @b
| monton a = 1 2 3
| monton b = 0 0 0 0 0 0
* 9: Se copian los que hay.
| pila buffer_ = @a
| pila nuevo = @b
| monton a = 1 2 3
| monton b = 1 2 3 0 0 0
* 10-11: Mover el `unique_ptr` **libera solo** el viejo.
| pila buffer_ = @b
| pila nuevo = nullptr
| monton a liberado = 1 2 3
| monton b = 1 2 3 0 0 0
? ¿Y si `make_unique` lanza una excepción?
= El objeto sigue intacto: todavía no se había tocado. Garantía fuerte.

## agrega_final, bien hecho | memoria 48-51
~~~cpp
#include <algorithm>
#include <iostream>
#include <memory>
struct vecnum {
    int tamanyo_ = 0, capacidad_ = 0;
    std::unique_ptr<double[]> buffer_{};
    void reserva(int n) {
        auto nuevo = std::make_unique<double[]>(n);
        std::copy_n(buffer_.get(), tamanyo_, nuevo.get());
        buffer_ = std::move(nuevo);
        capacidad_ = n;
    }
    void agrega_final(double x) {
        if (tamanyo_ == capacidad_) { reserva(capacidad_ == 0 ? 4 : capacidad_ * 2); }
        buffer_[tamanyo_] = x;
        ++tamanyo_;
    }
};
int main() {
    vecnum v;
    for (int i = 0; i < 5; ++i) { v.agrega_final(i); }
    std::cout << v.tamanyo_ << " " << v.capacidad_ << "\n";
}
~~~
~~~sale
5 8
~~~
* 14: Solo se amplía **si está lleno**, y se dobla (desde 4 si está vacío).
* 15-16: Se escribe en la primera casilla libre y se cuenta uno más.
| pila v {tamanyo_=5; capacidad_=8; buffer_=@b}
| monton b = 0 1 2 3 4 _ _ _
? Un vector multiplica su capacidad por 1,8. ¿Qué pasa si la capacidad es 1?
= `1.8 * 1` convertido a entero es 1: no crece y se escribe fuera. Hay que asegurar al menos una más.

## shared_ptr: varios dueños y un contador | memoria 61-73
~~~cpp
#include <iostream>
#include <memory>
int main() {
    auto a = std::make_shared<int>(5);
    std::cout << a.use_count();
    {
        auto b = a;
        std::cout << a.use_count();
    }
    std::cout << a.use_count() << "\n";
}
~~~
~~~sale
121
~~~
* 4-5: El objeto y, al lado, un **contador** de dueños.
| pila a = @x
| monton x [1 dueño] = 5
* 7-8: Copiar un `shared_ptr` suma uno.
| pila a = @x
| pila b = @x
| monton x [2 dueños] = 5
* 9: Al morir `b`, resta uno.
| pila a = @x
| monton x [1 dueño] = 5
* 10-11: Cuando el contador llega a **0**, se libera.
? ¿Cuánto vale `use_count()` después de `auto c = std::move(a);`?
= `c.use_count()` sigue en 1 y `a.use_count()` es 0: mover no suma dueños.

## make_shared, y preguntar si hay algo | memoria 83; memoria 90-96
~~~cpp
#include <iostream>
#include <memory>
#include <string>
int main() {
    auto p = std::make_shared<std::string>(3, 'x');
    std::shared_ptr<std::string> q;
    if (p) { std::cout << *p << " " << p->size(); }
    if (!q) { std::cout << " q vacío\n"; }
}
~~~
~~~sale
xxx 3 q vacío
~~~
* 5: `make_shared` pasa lo de los paréntesis al constructor del objeto. Además hace **una sola** reserva para objeto y contador.
* 6: Vacío, sin dueño de nada.
* 7-8: Un puntero inteligente en un `if` es cierto si tiene algo. `get()` da el puntero crudo.
? Con `shared_ptr`, ¿qué operaciones no tiene `unique_ptr`?
= Copiar y consultar `use_count()`.

## El problema de los ciclos | memoria 100
~~~cpp
#include <iostream>
#include <memory>
struct nodo {
    std::shared_ptr<nodo> otro;
    ~nodo() { std::cout << "muere "; }
};
int main() {
    {
        auto a = std::make_shared<nodo>();
        auto b = std::make_shared<nodo>();
        a->otro = b;
        b->otro = a;
    }
    std::cout << "fin\n";
}
#> extern "C" const char * __asan_default_options() { return "detect_leaks=0"; }
~~~
~~~sale
fin
~~~
* 9-10: Dos nodos, un dueño cada uno.
| pila a = @x
| pila b = @y
| monton x [1 dueño] {otro=nullptr}
| monton y [1 dueño] {otro=nullptr}
* 11-12: Se apuntan el uno al otro: dos dueños cada uno.
| pila a = @x
| pila b = @y
| monton x [2 dueños] {otro=@y}
| monton y [2 dueños] {otro=@x}
* 13: Mueren `a` y `b`… pero cada nodo sigue teniendo un dueño: el otro.
| monton x perdido {otro=@y}
| monton y perdido {otro=@x}
* 14: Ningún destructor se ha ejecutado. **Goteo.**
? ¿Cómo se rompe el círculo?
= Haciendo que una de las dos flechas sea `weak_ptr`: apunta sin ser dueño.

## weak_ptr: mirar sin ser dueño | memoria 104-116
~~~cpp
#include <iostream>
#include <memory>
int main() {
    std::weak_ptr<int> w;
    {
        auto s = std::make_shared<int>(9);
        w = s;
        if (auto t = w.lock()) { std::cout << *t << " " << s.use_count() << " "; }
    }
    std::cout << w.expired() << "\n";
}
~~~
~~~sale
9 2 1
~~~
* 6-7: `w` apunta al objeto de `s` pero **no suma** dueño.
| pila s = @x
| pila w = @x
| monton x [1 dueño] = 9
* 8: Para usarlo hay que pedir un `shared_ptr` con `lock()`. Vacío si ya no existe.
| pila s = @x
| pila w = @x
| pila t = @x
| monton x [2 dueños] = 9
* 10: Muerto `s`, `expired()` dice que sí.
| pila w = @x
| monton x liberado = 9
? Construir un `shared_ptr` directamente desde un `weak_ptr` caducado, ¿qué hace?
= Lanza `std::bad_weak_ptr`. `lock()` devuelve uno vacío sin lanzar.

## Lista doblemente enlazada | memoria 121-152
Cada nodo es dueño del **siguiente** (`shared_ptr`) y solo mira al **anterior** (`weak_ptr`, la flecha punteada). Un nodo **centinela** sin dato marca el principio y ahorra casos especiales.

~~~cpp
#include <memory>
struct nodo {
    double valor = 0;
    std::shared_ptr<nodo> sig_;
    std::weak_ptr<nodo> ant_;
};
void inserta_despues(std::shared_ptr<nodo> a, double x) {
    auto n = std::make_shared<nodo>();
    n->valor = x;
    n->sig_ = a->sig_;
    n->ant_ = a;
    if (a->sig_) { a->sig_->ant_ = n; }
    a->sig_ = n;
}
~~~
* 8-9: El nodo nuevo, todavía suelto.
| pila a = @c
| pila n = @nuevo
| monton c [centinela] {sig_=@u}
| monton u {valor=1; ant_=@c}
| monton nuevo {valor=2; sig_=nullptr; ant_=nullptr}
* 10-11: **Primero** el nuevo apunta a sus dos vecinos.
| pila a = @c
| pila n = @nuevo
| monton c [centinela] {sig_=@u}
| monton u {valor=1; ant_=@c}
| monton nuevo {valor=2; sig_=@u; ant_=@c}
* 12-13: Después los vecinos apuntan al nuevo.
| pila a = @c
| pila n = @nuevo
| monton c [centinela] {sig_=@nuevo}
| monton u {valor=1; ant_=@nuevo}
| monton nuevo {valor=2; sig_=@u; ant_=@c}
? Si haces primero `a->sig_ = n;`, ¿qué pierdes?
= El acceso al resto de la lista: nadie más era dueño del siguiente y se destruye.

## Qué te pueden pedir
- Elegir `unique_ptr`, `shared_ptr` o `weak_ptr` y justificarlo.
- Decir el `use_count()` en cada línea.
- Completar `reserva`, `agrega_final` o la inserción en la lista.
- Fallos que restan: copiar un `unique_ptr`, crear ciclos de `shared_ptr`, usar un `weak_ptr` sin `lock()`.

# c10 | Herencia y polimorfismo


~~~pieza fig
#include <iostream>
#include <memory>
#include <vector>
~~~

## Herencia: una clase que es un caso de otra | dynpol 7-18
~~~cpp con=fig
class figura {
public:
    void mueve(int dx) { x_ += dx; }
    int x() const { return x_; }
private:
    int x_ = 0;
};
class circulo : public figura {
    double radio_ = 1;
};
int main() {
    circulo c;
    c.mueve(3);
    std::cout << c.x() << "\n";
}
~~~
~~~sale
3
~~~
* 1-7: La **base**.
| clase figura: x_; mueve(); x()
* 8-10: La **derivada** tiene todo lo de la base más lo suyo. Se lee «un círculo **es una** figura».
| clase figura: x_; mueve(); x()
| clase circulo < figura: radio_
* 13-14: Usa lo heredado como propio.
? ¿Puede `circulo` tocar `x_` directamente?
= No: es `private` de `figura`. Para eso se pone `protected`.

## public, protected, private | dynpol 60-69
~~~tabla
Miembro declarado | Lo ve la propia clase | Las derivadas | El resto
`public` | sí | sí | sí
`protected` | sí | sí | no
`private` | sí | no | no
~~~
En `class d : public b` la relación «es un» se ve desde fuera. Con `class d : b` la herencia es **privada** por defecto y no se puede usar un `d` donde piden un `b`.

? ¿Qué herencia usarás casi siempre?
= `public`.

## Un hijo sirve donde piden al padre | dynpol 37-39
~~~cpp con=fig
struct figura { void nombre() const { std::cout << "figura "; } };
struct circulo : figura { void nombre() const { std::cout << "circulo "; } };
void enseña(const figura & f) { f.nombre(); }
int main() {
    circulo c;
    c.nombre();
    enseña(c);
}
~~~
~~~sale
circulo figura
~~~
* 3,7: Una **referencia** o puntero a la base puede señalar a un `circulo`.
| clase figura: nombre()
| clase circulo < figura: nombre()
* 6: Llamando sobre el círculo, sale el suyo.
* 3: A través de `figura &` sale el de **figura**: el compilador decidió por el tipo de la referencia.
? Eso es vinculación…
= **Temprana** (o estática): se decide al compilar.

## virtual: que decida el objeto | dynpol 73-81
~~~cpp con=fig
struct figura {
    virtual void nombre() const { std::cout << "figura "; }
    virtual ~figura() = default;
};
struct circulo : figura {
    void nombre() const override { std::cout << "circulo "; }
};
void enseña(const figura & f) { f.nombre(); }
int main() {
    enseña(figura{});
    enseña(circulo{});
}
~~~
~~~sale
figura circulo
~~~
* 2: `virtual`: «busca en el objeto real qué versión toca».
| clase figura: virtual nombre(); virtual ~figura()
| clase circulo < figura: nombre() override
* 6: `override` pide al compilador que compruebe que de verdad estás sustituyendo una función virtual.
* 8,10-11: Misma función `enseña`, comportamiento distinto. Vinculación **tardía**. Eso es **polimorfismo**.
? Si escribes mal la firma en el hijo (olvidas el `const`) y no pones `override`, ¿qué pasa?
= Creas una función nueva sin avisar, y se sigue llamando a la de la base.

## Virtual pura y clases abstractas | dynpol 94-98
~~~cpp mal
struct figura {
    virtual double area() const = 0;
    virtual ~figura() = default;
};
struct cuadrado : figura {
    double l = 2;
    double area() const override { return l * l; }
};
int main() {
    cuadrado c;
    figura f;
}
~~~
* 2: `= 0`: la base no sabe hacerlo; **obliga** a las hijas.
| clase figura: area() = 0
| clase cuadrado < figura: area()
* 10: Una hija que la implementa se puede crear.
* 11: De una clase **abstracta** no se pueden crear objetos. Sí punteros y referencias.
? Si `cuadrado` no escribiera `area()`, ¿qué sería?
= También abstracta.

## Colecciones heterogéneas | dynpol 100
~~~cpp con=fig
struct figura {
    virtual double area() const = 0;
    virtual ~figura() = default;
};
struct cuadrado : figura {
    double area() const override { return 4; }
};
struct circulo : figura {
    double area() const override { return 3.14; }
};
int main() {
    std::vector<std::unique_ptr<figura>> v;
    v.push_back(std::make_unique<cuadrado>());
    v.push_back(std::make_unique<circulo>());
    for (const auto & f : v) { std::cout << f->area() << " "; }
}
~~~
~~~sale
4 3.14
~~~
* 12: Un vector de **punteros a la base**. Un `vector<figura>` no valdría.
| monton v [v: el vector] = _ _
* 13-14: Cada elemento es de una clase distinta.
| clase figura: area() = 0
| clase cuadrado < figura: area()
| clase circulo < figura: area()
* 15: Cada uno responde a su manera.
? ¿Qué pasa si metes un `circulo` **por valor** en una variable `figura` no abstracta?
= **Recorte** (slicing): solo se copia la parte de `figura` y se pierde lo demás.

## Recorte | dynpol 35; dynpol 83
~~~cpp con=fig
struct figura {
    virtual void nombre() const { std::cout << "figura "; }
};
struct circulo : figura {
    double radio = 2;
    void nombre() const override { std::cout << "circulo "; }
};
void porValor(figura f) { f.nombre(); }
void porRef(const figura & f) { f.nombre(); }
int main() {
    circulo c;
    porValor(c);
    porRef(c);
}
~~~
~~~sale
figura circulo
~~~
* 11: Un círculo con su radio.
| pila c {radio=2}
* 8,12: Por valor se **construye una figura** nueva: el radio desaparece.
| pila c {radio=2}
| pila f {tipo=figura}
* 9,13: Por referencia sigue siendo el círculo.
? Regla práctica para funciones que reciben figuras…
= Siempre `const figura &` o puntero.

## Destructor virtual | dynpol 102-109
~~~cpp ub
struct base {
    ~base() {}
};
struct hija : base {
    int * datos = new int[100];
    ~hija() { delete[] datos; }
};
int main() {
    base * p = new hija;
    delete p;
}
~~~
* 9: Un puntero a base a un objeto hijo.
| pila p = @o
| monton o [objeto hija] {datos=@d}
| monton d = ? ? ?
* 10: Sin `virtual`, `delete p` llama **solo** al destructor de `base`. Es comportamiento no definido; aquí se pierde el bloque.
? ¿La regla?
= Si una clase se va a borrar a través de un puntero a ella, su destructor es `virtual`.

## Ocultar no es sobrecargar | dynpol 50-57
~~~cpp mal
struct base {
    void pon(int x) {}
    void pon(double x) {}
};
struct hija : base {
    void pon(const char * s) {}
};
int main() {
    hija h;
    h.pon(3);
}
~~~
* 5-7: Declarar **un** `pon` en la hija **esconde todos** los `pon` de la base.
* 10: Por eso esto no compila.
? ¿Cómo se recuperan?
= `using base::pon;` dentro de `hija`. (Y `using base::base;` hereda los constructores.)

## Imprimir polimórfico y clonar | dynpol 85-89; dynpol 112-121
~~~cpp con=fig
struct figura {
    virtual void inserta(std::ostream & os) const = 0;
    virtual std::unique_ptr<figura> clona() const = 0;
    virtual ~figura() = default;
};
std::ostream & operator<<(std::ostream & os, const figura & f) { f.inserta(os); return os; }
struct circulo final : figura {
    void inserta(std::ostream & os) const override { os << "circulo"; }
    std::unique_ptr<figura> clona() const override { return std::make_unique<circulo>(*this); }
};
int main() {
    circulo c;
    auto d = c.clona();
    std::cout << *d << "\n";
}
~~~
~~~sale
circulo
~~~
* 2,6,8: `operator<<` no puede ser virtual (no es miembro): llama a una función virtual que sí lo es.
| clase figura: inserta() = 0; clona() = 0
| clase circulo < figura: inserta(); clona()
* 3,9,13: `clona` copia el objeto **real** sin saber su tipo.
* 7: `final`: nadie puede heredar de `circulo`.
? ¿Qué son los tipos de retorno **covariantes**?
= Que la hija, al sustituir una virtual que devuelve `base *`, pueda devolver `hija *`. No vale con `unique_ptr`.

## Qué te pueden pedir
- Decir qué se imprime con y sin `virtual`.
- Completar `virtual`, `override`, `= 0` y el destructor.
- Explicar recorte y vinculación temprana o tardía.
- Fallos que restan: olvidar el destructor virtual, pasar por valor, olvidar el `const` al sustituir.

# c11 | Plantillas y lambdas


## Una plantilla deja un hueco para el tipo | generic 6; generic 8-14
~~~cpp
#include <iostream>
#include <string>
template <typename T>
class caja {
public:
    explicit caja(T v) : v_{v} {}
    T saca() const { return v_; }
private:
    T v_;
};
int main() {
    caja<int> a{3};
    caja<std::string> b{"hola"};
    std::cout << a.saca() << " " << b.saca() << "\n";
}
~~~
~~~sale
3 hola
~~~
* 3: `T` es un hueco para un tipo.
| clase caja: T v_; T saca()
* 4-10: La clase se escribe **una vez** usando `T`.
* 12-13: El compilador fabrica una clase **distinta** por cada tipo que uses.
| clase caja: T v_; T saca()
| clase caja_int < caja: int v_
| clase caja_string < caja: string v_
? ¿Dónde hay que escribir el código de una plantilla?
= En la **cabecera**: el compilador necesita verlo entero para fabricar cada versión.

## Lo que T tiene que saber hacer | generic 19; generic 27
~~~cpp mal
#include <iostream>
template <typename T>
T mayor(T a, T b) { return a < b ? b : a; }
struct nada {};
int main() {
    std::cout << mayor(2, 7) << mayor(2.5, 1.0);
    mayor(nada{}, nada{});
}
~~~
* 2-3: Plantilla de **función**.
* 6: El tipo se **deduce** de los argumentos.
* 7: `nada` no tiene `<`: el error sale al usarla, no al escribir la plantilla.
? `mayor(2, 7.5)` tampoco compila. ¿Por qué?
= `T` no puede ser a la vez `int` y `double`. Se escribe `mayor<double>(2, 7.5)`.

## Paramétrico, ad hoc y parámetros que no son tipos | generic 21-25
~~~tabla
Clase de polimorfismo | Cómo
**Ad hoc** | escribes varias sobrecargas, una por tipo
**Paramétrico** | una plantilla vale para todos
**De inclusión** | herencia y `virtual` (tema 10)
~~~
Un parámetro de plantilla puede ser un **valor**: en `std::array<double, 4>` el 4 forma parte del tipo y se fija al compilar.

? ¿`array<int,3>` y `array<int,4>` son el mismo tipo?
= No.

## Lambdas: una función sin nombre | generic 32-37
~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{3, 1, 2};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    auto doble = [](int x) { return 2 * x; };
    std::cout << v[0] << v[1] << v[2] << " " << doble(5) << "\n";
}
~~~
~~~sale
321 10
~~~
* 6: `[capturas](parámetros) { cuerpo }`. Aquí le dice a `sort` cómo comparar.
| monton v [v] = 3 2 1
* 7: Se puede guardar en una variable `auto` y llamarla.
? ¿Qué significan los corchetes vacíos?
= Que no usa ninguna variable de fuera.

## Capturas: copia o referencia | generic 40-62
~~~cpp
#include <iostream>
int main() {
    int x = 1;
    auto copia = [x] { return x; };
    auto ref = [&x] { return x; };
    x = 9;
    std::cout << copia() << " " << ref() << "\n";
}
~~~
~~~sale
1 9
~~~
* 3: Una variable.
| pila x = 1
* 4: `[x]` guarda una **copia** en el momento de crear la lambda.
| pila x = 1
| pila copia {x=1}
* 5: `[&x]` guarda una referencia.
| pila x = 1
| pila copia {x=1}
| pila ref {x=@x}
* 6-7: Al cambiar `x`, solo la referencia se entera.
| pila x = 9
| pila copia {x=1}
| pila ref {x=@x}
? ¿Qué hacen `[=]` y `[&]`?
= Capturar por copia o por referencia **todo lo que se use** dentro.

## mutable y la clausura | generic 72; generic 74-76
~~~cpp
#include <iostream>
int main() {
    int n = 0;
    auto cuenta = [n]() mutable { return ++n; };
    cuenta();
    std::cout << cuenta() << " " << n << "\n";
}
~~~
~~~sale
2 0
~~~
* 4: Una copia capturada es `const`; `mutable` deja cambiarla.
| pila n = 0
| pila cuenta {n=0}
* 5-6: La lambda es un **objeto** (la clausura) que recuerda su copia entre llamadas.
| pila n = 0
| pila cuenta {n=2}
? En el fondo, ¿qué es una lambda?
= Un objeto de una clase sin nombre con `operator()`. Lo capturado son sus miembros.

## El peligro de capturar por referencia | generic 78
~~~cpp choca
#include <functional>
#include <iostream>
std::function<int()> crea() {
    int x = 7;
    return [&x] { return x; };
}
int main() { std::cout << crea()() << "\n"; }
#> extern "C" const char * __asan_default_options() { return "detect_stack_use_after_return=1"; }
~~~
* 4-5: La lambda guarda una referencia a un **local**.
| marco crea
| pila x = 7
| pila lambda {x=@x}
* 7: Al usarla, `crea` ya terminó y `x` no existe.
? ¿Cómo se arregla?
= Capturar por copia: `[x]`.

## Número variable de argumentos | generic 84-99
~~~cpp
#include <iostream>
template <typename T>
void imprime(T x) { std::cout << x << "\n"; }
template <typename T, typename... R>
void imprime(T x, R... resto) {
    std::cout << x << " ";
    imprime(resto...);
}
int main() { imprime(1, "dos", 3.5); }
~~~
~~~sale
1 dos 3.5
~~~
* 4-5: `typename... R` es un **paquete** de tipos; `resto` son los argumentos que sobran.
* 6-7: Se trata el primero y se llama con el resto: recursión que se resuelve al compilar.
* 2-3: El caso de **un solo** argumento para la recursión.
? ¿Cuántas versiones de `imprime` fabrica esta llamada?
= Tres: de tres argumentos, de dos y de uno.

## Qué te pueden pedir
- Convertir una clase o función de `double` en plantilla.
- Escribir la lambda que necesita un algoritmo.
- Decir qué imprime según se capture por copia o referencia.
- Fallos que restan: olvidar `template <typename T>` al definir fuera, olvidar `caja<T>::`, capturar mal.

# c12 | Contenedores e iteradores


## Elegir contenedor | stl 6-16
~~~tabla
Contenedor | Por dentro | Bueno para
`vector` | bloque contiguo que crece | casi todo; acceso por índice
`array<T,N>` | bloque de tamaño fijo | tamaño conocido al compilar
`deque` | trozos | meter y sacar por los **dos** extremos
`list` | nodos enlazados | insertar en medio sin mover
`set` | árbol ordenado | elementos únicos
`map` | árbol ordenado por clave | diccionario clave → valor
`unordered_map` | tabla hash | buscar rápido sin orden
~~~
? ¿Cuál se usa si no hay una razón para otro?
= `vector`.

## Tamaño, capacidad y acceso | stl 28-29; stl 36-39
~~~cpp
#include <iostream>
#include <stdexcept>
#include <vector>
int main() {
    std::vector<int> v;
    v.reserve(10);
    v.push_back(1);
    v.emplace_back(2);
    std::cout << v.size() << " " << (v.capacity() >= 10) << "\n";
    try { v.at(5) = 0; }
    catch (const std::out_of_range &) { std::cout << "fuera\n"; }
}
~~~
~~~sale
2 1
fuera
~~~
* 6: `reserve` pide sitio; **no** añade elementos.
| monton v [tamaño 0, capacidad 10] = _ _ _ _
* 7-8: `push_back` mete un valor; `emplace_back` lo construye dentro.
| monton v [tamaño 2, capacidad 10] = 1 2 _ _
* 10-11: `at` comprueba el rango y lanza; `[]` no.
? Diferencia entre `reserve(10)` y `resize(10)`…
= `resize` sí crea elementos y cambia `size()`.

## Iteradores: punteros de contenedor | stl 31-33
~~~cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{5, 6, 7};
    for (auto it = v.begin(); it != v.end(); ++it) { *it += 1; }
    auto it = v.begin();
    std::cout << *it << " " << *(it + 2) << " " << (v.end() - v.begin()) << "\n";
}
~~~
~~~sale
6 8 3
~~~
* 4: El contenedor.
| monton v = 5 6 7
* 5: `begin()` señala al primero; `end()`, **uno después** del último. `*it` es el elemento.
| pila it = @v+0
| monton v = 6 7 8
* 6-7: En `vector` se puede sumar y restar; en `list` solo `++` y `--`.
| pila it = @v+0
| pila fin = @v+3
| monton v = 6 7 8
? ¿Se puede hacer `*v.end()`?
= No: no señala a ningún elemento.

## insert, erase y la invalidación | stl 40
~~~cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 4};
    v.insert(v.begin() + 2, 3);
    v.erase(v.begin());
    for (int x : v) { std::cout << x; }
    std::cout << "\n";
}
~~~
~~~sale
234
~~~
* 4: De partida.
| monton v = 1 2 4
* 5: Inserta **antes** de la posición dada y desplaza el resto.
| monton v = 1 2 3 4
* 6: Borra y junta.
| monton v = 2 3 4
? Guardas un iterador y luego haces `push_back`. ¿Sigue valiendo?
= No te fíes: si el vector se muda de bloque, iteradores, punteros y referencias quedan **invalidados**.

## map | stl 37
~~~cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> m{{"b", 2}, {"a", 1}};
    m["c"] += 3;
    std::cout << m["z"] << " " << m.size() << " ";
    for (const auto & [clave, valor] : m) { std::cout << clave << valor; }
    std::cout << "\n";
}
~~~
~~~sale
0 4 a1b2c3z0
~~~
* 5: Pares clave → valor, **ordenados por clave**.
* 6: `m["c"]` crea la entrada con 0 y le suma 3.
* 7: Ojo: solo por **leer** `m["z"]` se inserta.
* 8: Cada elemento es un par; `[clave, valor]` lo desmonta.
? ¿Cómo se busca sin insertar?
= `m.find(k) != m.end()`, o `m.contains(k)`.

## Los algoritmos trabajan sobre [inicio, fin) | stl 45-47
Reciben dos iteradores. Así **un** algoritmo sirve para todos los contenedores.

~~~tabla
Algoritmo | Qué hace
`for_each(i, f, fun)` | aplica `fun` a cada uno
`all_of` / `any_of` / `none_of` | ¿todos / alguno / ninguno cumple?
`count` / `count_if` | cuántos valen x / cumplen
`find` / `find_if` | iterador al primero, o `fin`
`transform(i, f, d, fun)` | escribe `fun(x)` en `d`
`copy` / `copy_n` / `copy_if` | copia
`fill` / `generate` / `generate_n` | rellena
`remove_if` / `replace_if` | quita / sustituye según condición
`sort`, `accumulate` | ordena; suma (`<numeric>`)
~~~
? ¿Cómo sabes que `find` no ha encontrado nada?
= Devuelve el iterador `fin` que le pasaste.

## Con lambdas | stl 50-58
~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 4};
    auto pares = std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
    auto it = std::find(v.begin(), v.end(), 3);
    std::vector<int> d(v.size());
    std::transform(v.begin(), v.end(), d.begin(), [](int x) { return x * x; });
    std::cout << pares << " " << (it - v.begin()) << " " << d[3] << "\n";
}
~~~
~~~sale
2 2 16
~~~
* 6: Cuenta los que cumplen la lambda.
| monton v = 1 2 3 4
* 7: Devuelve **dónde** está el 3.
| pila it = @v+2
| monton v = 1 2 3 4
* 8: El destino tiene que tener sitio **antes**.
* 9: Cada elemento transformado va al destino.
| pila it = @v+2
| monton v = 1 2 3 4
| monton d = 1 4 9 16
? Con `std::vector<int> d;` vacío, ¿qué pasaría?
= Se escribiría fuera. O se le da tamaño, o se usa `std::back_inserter(d)`.

## remove no borra | stl 62
~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{1, 0, 2, 0, 3};
    auto fin = std::remove(v.begin(), v.end(), 0);
    std::cout << v.size() << " ";
    v.erase(fin, v.end());
    std::cout << v.size() << "\n";
}
~~~
~~~sale
5 3
~~~
* 5: Queremos quitar los ceros.
| monton v = 1 0 2 0 3
* 6-7: `remove` **junta delante** los que se quedan y devuelve dónde acaban. El tamaño no cambia.
| pila fin = @v+3
| monton v = 1 2 3 ? ?
* 8-9: `erase` corta la cola. Se llama *erase-remove*.
| monton v = 1 2 3
? ¿Por qué un algoritmo no puede borrar él solo?
= Solo tiene iteradores, no el contenedor.

## Qué te pueden pedir
- Elegir contenedor y justificarlo.
- Sustituir un bucle por un algoritmo con su lambda.
- Decir `size`, `capacity` o qué iterador queda invalidado.
- Fallos que restan: `end()` como elemento, `m[k]` para consultar, `remove` sin `erase`.
