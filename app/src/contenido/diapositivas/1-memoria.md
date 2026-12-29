# c3 | Memoria, referencias y punteros


## La memoria son cajas numeradas
Cada variable es una caja con un **nombre**, un **valor** dentro y una **dirección** (dónde está la caja). Casi todo C++ consiste en saber qué caja estás tocando.

~~~cpp
#include <iostream>
int main() {
    int edad = 20;
    int nota = 7;
    edad = nota;
    nota = 9;
    std::cout << edad << " " << nota << "\n";
}
~~~
~~~sale
7 9
~~~
* 3: Se crea la caja `edad` con un 20 dentro.
| marco main
| pila edad = 20
* 4: Otra caja, `nota`, con un 7.
| marco main
| pila edad = 20
| pila nota = 7
* 5: `=` **copia el valor** de una caja en la otra. Las dos cajas siguen siendo distintas.
| marco main
| pila edad = 7
| pila nota = 7
* 6: Por eso cambiar `nota` ahora no toca `edad`.
| marco main
| pila edad = 7
| pila nota = 9

## Referencia: otro nombre para la misma caja
~~~cpp
#include <iostream>
int main() {
    int x = 5;
    int copia = x;
    int & apodo = x;
    apodo = 8;
    std::cout << x << " " << copia << "\n";
}
~~~
~~~sale
8 5
~~~
* 3-4: `copia` es una caja nueva con el mismo 5.
| pila x = 5
| pila copia = 5
* 5: `int &` no crea ninguna caja: `apodo` es **otro nombre** de `x`.
* 6: Escribir en `apodo` es escribir en `x`.
| pila x = 8
| pila copia = 5
? Una referencia, ¿puede empezar sin referirse a nada, o cambiar luego de variable?
= No a las dos. Se ata al nacer (`int & r;` no compila) y `r = y;` no la mueve: copia el valor de `y` en la variable a la que ya se refería.

## Puntero: una caja que guarda una dirección
~~~cpp
#include <iostream>
int main() {
    int x = 42;
    int * p = &x;
    std::cout << *p << "\n";
    *p = 7;
    std::cout << x << "\n";
}
~~~
~~~sale
42
7
~~~
* 3: Una variable normal.
| pila x = 42
* 4: `int *` es «puntero a int». `&x` es «la dirección de x». `p` es una caja cuyo contenido es **dónde está otra**.
| pila x = 42
| pila p = @x
* 5: `*p` significa «sigue la flecha y mira».
* 6-7: Y `*p = 7` es «sigue la flecha y escribe». Ha cambiado `x`.
| pila x = 7
| pila p = @x

## Los dos símbolos cambian de significado según dónde estén
Es lo que más lía al principio. Mira si hay un **tipo delante**.

~~~tabla
Escribes | Dónde | Significa
`int & r = x;` | en una declaración | `r` es una referencia a `x`
`&x` | en una expresión | la dirección de `x`
`int * p;` | en una declaración | `p` es un puntero
`*p` | en una expresión | lo que hay donde apunta `p`
`p->tam` | en una expresión | lo mismo que `(*p).tam`
`nullptr` | donde va un puntero | no apunta a nada
~~~
? Con `int a = 3; int * q = &a; int b = *q; *q = 10;`, ¿cuánto valen `a` y `b`?
= `a` vale 10 y `b` vale 3. `b` se llevó una **copia** del valor antes de que cambiara.

## Pila: lo que se recoge solo
Cada llamada a una función abre un **marco** en la pila con sus variables. Al llegar a la `}`, ese marco desaparece entero.

~~~cpp
#include <iostream>
int doble(int n) {
    int r = 2 * n;
    return r;
}
int main() {
    int a = 21;
    int b = doble(a);
    std::cout << b << "\n";
}
~~~
~~~sale
42
~~~
* 7: `main` abre su marco.
| marco main
| pila a = 21
* 2,8: Al llamar a `doble` se apila otro marco. `n` es una **copia** de `a`.
| marco main
| pila a = 21
| marco doble
| pila n = 21
* 3: `r` vive dentro de `doble`.
| marco main
| pila a = 21
| marco doble
| pila n = 21
| pila r = 42
* 4: Se devuelve el valor y el marco entero se borra. `n` y `r` ya no existen.
| marco main
| pila a = 21
| pila b = 42

## Montón: lo que pides tú y devuelves tú | constr 19
~~~cpp
#include <iostream>
int main() {
    int n = 3;
    double * v = new double[n] {};
    v[1] = 2.5;
    std::cout << v[0] << " " << v[1] << "\n";
    delete[] v;
}
~~~
~~~sale
0 2.5
~~~
* 3: El tamaño puede salir de una variable, incluso tecleado por el usuario.
| pila n = 3
* 4: `new double[n]` reserva un bloque en el **montón** y devuelve su dirección. Las `{}` lo llenan de ceros; sin ellas hay basura.
| pila n = 3
| pila v = @b
| monton b = 0 0 0
* 5: `v[1]` es «la segunda casilla del bloque». Se cuenta desde 0.
| pila n = 3
| pila v = @b
| monton b = 0 2.5 0
* 7: `delete[]` devuelve el bloque. `v` sigue guardando la dirección, pero ahí ya no hay nada tuyo.
| pila n = 3
| pila v = @b
| monton b liberado = 0 2.5 0
? `new int` y `new int[10]`, ¿con qué se libera cada uno?
= `delete p;` y `delete[] p;`. Mezclarlos es comportamiento no definido.

## Los cuatro desastres | constr 8; constr 12-16
~~~tabla
Desastre | Qué has hecho | Qué pasa
**Goteo** o fuga | `new` sin su `delete` | La memoria se queda ocupada para siempre
**Doble liberación** | dos `delete` del mismo bloque | El programa aborta
**Puntero colgante** | usar algo ya liberado | Lees basura o rompes otra cosa
**Puntero nulo** | `*p` con `p` a `nullptr` | Violación de segmento
~~~
Para cazarlos: **valgrind** (no hay que recompilar, va unas 20 veces más lento, ve lecturas sin iniciar) y **AddressSanitizer** (`-fsanitize=address`, unas 2 veces más lento, ve desbordamientos).

## Encuentra el fallo
~~~cpp
int f(int x) {
    int * p = new int{x};
    if (*p > 2) { return 1; }
    delete p;
    return 0;
}
~~~
* 2: Se reserva un entero en el montón.
| marco f(5)
| pila x = 5
| pila p = @b
| monton b = 5
* 3: Con `x = 5` sale por aquí.
| monton b perdido = 5
? ¿Qué desastre hay y cuándo ocurre?
= Un **goteo** cuando `x > 2`: el `return` se salta el `delete`. El puntero desaparece con el marco y el bloque queda huérfano. La cura es que lo libere un destructor (tema 6) o un `unique_ptr` (tema 9).

## Copiar un puntero no copia lo apuntado
~~~cpp choca
#include <iostream>
int main() {
    int * a = new int{5};
    int * b = a;
    delete a;
    std::cout << *b << "\n";
}
~~~
* 3: Un bloque y un puntero.
| pila a = @x
| monton x = 5
* 4: `b = a` copia **la dirección**. Hay dos flechas y un solo bloque.
| pila a = @x
| pila b = @x
| monton x = 5
* 5: Se libera el bloque. Las dos flechas quedan colgando.
| pila a = @x
| pila b = @x
| monton x liberado = 5
* 6: Leer por `b` es usar memoria liberada.
? Guarda este dibujo: es exactamente lo que le pasa a una clase al copiarse. ¿Cuántos `delete` tocan aquí?
= **Uno** por cada `new`, no uno por cada puntero.

## Cómo pasar cosas a una función
~~~cpp
#include <iostream>
#include <string>
void a(int x) { x = 1; }
void b(int & x) { x = 2; }
void c(int * x) { *x = 3; }
int lee(const std::string & s) { return s.size(); }
int main() {
    int n = 0;
    a(n);   std::cout << n;
    b(n);   std::cout << n;
    c(&n);  std::cout << n;
    std::cout << " " << lee("hola") << "\n";
}
~~~
~~~sale
023 4
~~~
* 3,9: **Por valor:** `x` es una copia. `n` sigue valiendo 0.
* 4,10: **Por referencia:** `x` es `n` con otro nombre. Cambia a 2.
* 5,11: **Por puntero:** se pasa la dirección y se escribe siguiendo la flecha.
* 6,12: **Por `const` referencia:** ni copia ni deja modificar. Es lo normal para objetos grandes.
? ¿Cómo declaras una función que solo **lee** un `vector<double>` enorme?
= `double suma(const std::vector<double> & v);`

# c6 | Constructores, destructores y copia


~~~pieza vec
#include <iostream>
#include <initializer_list>
#include <algorithm>
~~~

## Qué queremos construir: vecnum | constr 5-7
Un vector de números cuyo tamaño se decide al ejecutar. Por dentro: un entero y un puntero a un bloque del montón.

~~~cpp con=vec
class vecnum {
public:
    int tamanyo() const { return tamanyo_; }
private:
    int tamanyo_;
    double * buffer_;
};
~~~
* 1,7: `class` define un tipo nuevo.
* 4-6: **Privado**: los datos. Desde fuera no se tocan.
| pila v {tamanyo_=5; buffer_=@b}
| monton b = 0 0 0 0 0
* 2-3: **Público**: lo que se puede usar. El `const` del final promete no cambiar el objeto.
? Ese bloque del montón, ¿quién lo pide y quién lo devuelve?
= El **constructor** lo pide al nacer el objeto. El **destructor** lo devuelve al morir. Así quien usa la clase nunca escribe `new` ni `delete`.

## Constructor: deja el objeto listo | constr 39; constr 63-64
~~~cpp con=vec
class vecnum {
public:
    vecnum() : tamanyo_{0}, buffer_{nullptr} {}
    explicit vecnum(int n)
        : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
private:
    int tamanyo_;
    double * buffer_;
};
int main() {
    vecnum v{3};
}
~~~
* 12: `vecnum v{3};` llama al constructor que recibe un `int`.
| pila v {tamanyo_=?; buffer_=?}
* 4-5: La **lista de iniciación**, o lista de inicialización (lo que va tras `:`) da valor a los miembros antes de entrar en las llaves.
| pila v {tamanyo_=3; buffer_=@b}
| monton b = 0 0 0
* 3: El constructor **por defecto** (sin argumentos) deja un vector vacío y válido.
* 6,13: Al llegar a la `}` se llama solo al **destructor**, que devuelve el bloque.
| monton b liberado = 0 0 0
? Los miembros se inician en un orden concreto. ¿El de la lista o el de la declaración en la clase?
= El de la **declaración**. Aquí `tamanyo_` antes que `buffer_`, escribas lo que escribas en la lista.

## Destructor: las reglas | constr 22; constr 25
- Se llama `~NombreDeLaClase`, sin parámetros y sin tipo de retorno.
- Solo hay **uno**.
- Se ejecuta **solo**: al salir del bloque, al hacer `delete` del objeto, o al morir el objeto que lo contiene.
- Si no lo escribes, el compilador genera uno que destruye cada miembro. **Un puntero crudo no libera nada** al destruirse.

~~~cpp
#include <iostream>
struct ruido {
    char c;
    ~ruido() { std::cout << c; }
};
int main() {
    ruido a{'a'};
    { ruido b{'b'}; }
    ruido d{'d'};
    std::cout << "-";
}
~~~
~~~sale
b-da
~~~
* 7: Nace `a`.
* 8: `b` nace y muere dentro de sus llaves: sale la primera letra.
* 9-10: Nace `d` y se imprime el guion.
* 4,11: Al salir de `main` mueren **en orden inverso** al que nacieron.
? Antes de ver la salida: ¿en qué orden aparecen las letras?
= `b-da`. El último en nacer es el primero en morir.

## Llaves o paréntesis: no es lo mismo | constr 42; constr 58-61
~~~cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> a(10);
    std::vector<int> b{10};
    std::cout << a.size() << " " << b.size() << "\n";
}
~~~
~~~sale
10 1
~~~
* 4: Paréntesis: «dame un vector **de tamaño** 10».
| monton a [a: diez ceros] = 0 0 0 0 0
* 5: Llaves: «dame un vector **con estos valores**». Uno solo, el 10.
| monton b [b: un solo elemento] = 10
* 6: Si la clase tiene un constructor de `std::initializer_list`, las llaves lo prefieren.
? `vecnum v{4, 2};` y `vecnum w(4);` ¿Qué contiene cada uno?
= `v` tiene dos elementos, 4 y 2 (lista). `w` tiene cuatro ceros (constructor de `int`).

## explicit: sin conversiones por sorpresa | constr 55
~~~cpp mal
struct vecnum {
    explicit vecnum(int n) : tam{n} {}
    int tam;
};
void usa(vecnum v) {}
int main() {
    usa(vecnum{5});
    usa(5);
}
~~~
* 2: Un constructor de **un solo argumento** sirve, sin querer, para convertir un `int` en `vecnum`.
* 7: Pedirlo a las claras está bien.
* 8: Con `explicit` esto **no compila**. Sin él, crearía un vector de 5 elementos a tus espaldas.
? Regla para el examen: ¿qué constructores se marcan `explicit`?
= Los que se pueden llamar con un solo argumento.

## Si no escribes nada, ¿qué pasa? | constr 33-37; constr 46-50
~~~tabla
Situación | Constructor por defecto
No declaras ningún constructor | Lo genera el compilador
Declaras cualquier otro constructor | **Desaparece**
Lo quieres de vuelta | `vecnum() = default;`
Lo quieres prohibir | `vecnum() = delete;`
~~~
? Ojo con los tipos primitivos: si un `int` miembro no lo inicia nadie, ¿cuánto vale?
= Basura. Inícialo siempre, en la lista o en la declaración: `int tamanyo_ = 0;`

## Copiar un objeto: lo que hace el compilador | copia 7
`vecnum w{v};` construye una copia. Si no dices cómo, se copia **miembro a miembro**: el entero, y el puntero **tal cual**.

~~~cpp con=vec choca
class vecnum {
public:
    explicit vecnum(int n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
private:
    int tamanyo_;
    double * buffer_;
};
int main() {
    vecnum v1{3};
    vecnum v2{v1};
}
~~~
* 10: `v1` pide su bloque.
| pila v1 {tamanyo_=3; buffer_=@b}
| monton b = 0 0 0
* 11: La copia por defecto copia la dirección: **comparten** bloque.
| pila v1 {tamanyo_=3; buffer_=@b}
| pila v2 {tamanyo_=3; buffer_=@b}
| monton b = 0 0 0
* 12: Muere `v2` y libera el bloque. `v1` queda colgando.
| pila v1 {tamanyo_=3; buffer_=@b}
| monton b liberado = 0 0 0
* 4: Muere `v1` y lo libera **otra vez**: `double free detected`.
? ¿Qué habría que hacer en la línea 11 para que no pase?
= Darle a `v2` **su propio bloque** y copiar dentro los valores. Eso es el constructor de copia.

## Constructor de copia | copia 19-20
~~~cpp con=vec
class vecnum {
public:
    explicit vecnum(int n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
    vecnum(const vecnum & v)
        : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]}
    {
        std::copy_n(v.buffer_, tamanyo_, buffer_);
    }
private:
    int tamanyo_;
    double * buffer_;
};
int main() {
    vecnum v1{3};
    vecnum v2{v1};
}
~~~
* 15: `v1`, con su bloque.
| pila v1 {tamanyo_=3; buffer_=@a}
| monton a = 0 0 0
* 5,16: Se llama al **constructor de copia**: recibe `const vecnum &` (el original, sin copiarlo ni tocarlo).
* 6: Copia el tamaño y pide un bloque **nuevo** igual de grande.
| pila v1 {tamanyo_=3; buffer_=@a}
| pila v2 {tamanyo_=3; buffer_=@b}
| monton a = 0 0 0
| monton b = ? ? ?
* 8: `copy_n(origen, cuántos, destino)` pasa los valores uno a uno.
| pila v1 {tamanyo_=3; buffer_=@a}
| pila v2 {tamanyo_=3; buffer_=@b}
| monton a = 0 0 0
| monton b = 0 0 0
* 4: Ahora cada destructor libera lo suyo.
? ¿Por qué el parámetro tiene que ser una referencia y no `vecnum v`?
= Pasar por valor **copia**, y para copiar hay que llamar al constructor de copia: se llamaría a sí mismo sin fin. Ni siquiera compila.

## ¿Construir o asignar? | copia 19; copia 24
El signo `=` no decide nada. Decide si el objeto de la izquierda **ya existía**.

~~~tabla
Línea | Qué se llama
`vecnum w{v};` | constructor de copia
`vecnum w(v);` | constructor de copia
`vecnum w = v;` | constructor de copia (está naciendo)
`w = v;` | operador de asignación (ya existía)
`f(v);` con `void f(vecnum x)` | constructor de copia
~~~
? Cuenta: `vecnum a{3}; vecnum b = a; vecnum c{2}; c = b;`
= Una construcción por copia (`b`) y una asignación por copia (`c = b`).

## Asignar es más difícil que construir | copia 25
El destino **ya tiene** un bloque. Aprende este orden y no otro: **pedir, copiar, soltar, apuntar**.

~~~cpp con=vec
struct vecnum {
    int tamanyo_;
    double * buffer_;
    explicit vecnum(int n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
    vecnum & operator=(const vecnum & v) {
        if (this == &v) { return *this; }
        double * aux = new double[v.tamanyo_];
        std::copy_n(v.buffer_, v.tamanyo_, aux);
        delete[] buffer_;
        buffer_ = aux;
        tamanyo_ = v.tamanyo_;
        return *this;
    }
};
int main() {
    vecnum v{2}, w{3};
    w = v;
}
~~~
* 18: `w = v;` es en realidad `w.operator=(v)`.
| pila v {tamanyo_=2; buffer_=@a}
| pila w {tamanyo_=3; buffer_=@b}
| monton a = 0 0
| monton b = 0 0 0
* 7: **Auto-asignación:** si me asignan a mí mismo, no hago nada.
* 8-9: **Pido y copio** en un puntero auxiliar. Mi bloque sigue intacto.
| pila v {tamanyo_=2; buffer_=@a}
| pila w {tamanyo_=3; buffer_=@b}
| pila aux = @c
| monton a = 0 0
| monton b = 0 0 0
| monton c = 0 0
* 10-12: **Suelto** el viejo y **apunto** al nuevo. Aquí ya nada puede fallar.
| pila v {tamanyo_=2; buffer_=@a}
| pila w {tamanyo_=2; buffer_=@c}
| monton a = 0 0
| monton b liberado = 0 0 0
| monton c = 0 0
* 13: Devuelvo el propio objeto, por referencia.
**¿Por qué el auxiliar?** `new` puede fallar (no queda memoria) y lanzar una excepción. Si ya hubieras borrado, el objeto quedaría roto. Pidiendo primero, se queda **como estaba**: eso es la **garantía fuerte** (tema 8).
**¿Cuándo hace falta?** Cuando el objeto **ya tiene** algo y lo vas a sustituir: asignación de copia, ampliar capacidad. En un **constructor no**: no hay nada anterior que proteger. Mover tampoco, porque no pide memoria.
? ¿Para qué devuelve `*this`?
= Para poder encadenar: `a = b = c;` es `a.operator=(b.operator=(c))`. `this` es un puntero al objeto y `*this` es el objeto.

## La clase entera, de una vez | copia 35-42
Esto es lo que hay que saber escribir en papel. Siempre en este orden.

~~~cpp
#include <algorithm>
class vecnum {
public:
    explicit vecnum(int n)                                  // 1. constructor
        : tamanyo_{n}, buffer_{new double[n]{}} {}

    ~vecnum() { delete[] buffer_; }                         // 2. destructor

    vecnum(const vecnum & v)                                // 3. copia
        : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]}
    {
        std::copy_n(v.buffer_, tamanyo_, buffer_);
    }

    vecnum & operator=(const vecnum & v) {                  // 4. asignación
        if (this == &v) { return *this; }
        double * aux = new double[v.tamanyo_];              // pedir
        std::copy_n(v.buffer_, v.tamanyo_, aux);            // copiar
        delete[] buffer_;                                   // soltar
        buffer_ = aux;                                      // apuntar
        tamanyo_ = v.tamanyo_;
        return *this;
    }

    int tamanyo() const { return tamanyo_; }

private:
    int tamanyo_;
    double * buffer_;
};
~~~
**Cómo se distinguen 3 y 4:** en la copia el objeto **está naciendo** (no tiene nada que soltar, y va con lista `:`). En la asignación **ya existía** (tiene un bloque viejo, y por eso hay auxiliar y `return *this`).
**Para añadir el movimiento** (tema 7) son dos funciones más, sin tocar estas cuatro.

## La regla que junta todo | copia 35-42
Si escribes uno de estos tres, casi seguro necesitas los tres: **destructor, constructor de copia y asignación de copia**. Con el movimiento (tema 7) pasan a ser cinco.

~~~tabla
Si el miembro es | Copia por defecto
`double *` con `new` | **Mal**: comparte el bloque
`std::vector<double>` | Bien: copia profunda
`std::unique_ptr<double[]>` | No existe: hay que escribirla
~~~
? Lo cómodo de usar `vector` como miembro, ¿qué te ahorra escribir?
= Las tres. Es la **regla del cero**: si los miembros ya se gestionan solos, no escribas ninguna.

## Qué te pueden pedir
- Escribir constructor, destructor, copia y asignación de una clase con un puntero (es el `vecnum` o la `matrix` de tus prácticas).
- Decir **qué función especial** se llama en cada línea.
- Explicar por qué un programa hace doble liberación.
- Fallos que restan: `delete` en vez de `delete[]`, olvidar la auto-asignación, no devolver `*this`, copiar el puntero en vez de los datos.

# c7 | Movimiento


~~~pieza vec
#include <iostream>
#include <utility>
#include <algorithm>
struct vecnum {
    int tamanyo_ = 0;
    double * buffer_ = nullptr;
    vecnum() = default;
    explicit vecnum(int n) : tamanyo_{n}, buffer_{new double[n]{}} {}
    ~vecnum() { delete[] buffer_; }
    vecnum(const vecnum & v) : tamanyo_{v.tamanyo_}, buffer_{new double[v.tamanyo_]} { std::copy_n(v.buffer_, tamanyo_, buffer_); }
    vecnum & operator=(const vecnum & v) { if (this != &v) { double * aux = new double[v.tamanyo_]; std::copy_n(v.buffer_, v.tamanyo_, aux); delete[] buffer_; buffer_ = aux; tamanyo_ = v.tamanyo_; } return *this; }
    vecnum(vecnum && v) noexcept : tamanyo_{v.tamanyo_}, buffer_{v.buffer_} { v.tamanyo_ = 0; v.buffer_ = nullptr; }
    vecnum & operator=(vecnum && v) noexcept { if (this != &v) { delete[] buffer_; tamanyo_ = v.tamanyo_; buffer_ = v.buffer_; v.tamanyo_ = 0; v.buffer_ = nullptr; } return *this; }
};
~~~

## El problema: copiar para tirar | move 5-14
Intercambiar dos vectores con un auxiliar, solo con copias:

~~~cpp con=vec
void intercambia(vecnum & v, vecnum & w) {
    vecnum aux{v};
    v = w;
    w = aux;
}
~~~
* 1: Partimos de dos vectores, cada uno con su bloque.
| pila v {buffer_=@a}
| pila w {buffer_=@b}
| monton a = 1 1 1
| monton b = 2 2
* 2: `aux` pide un bloque y copia los tres elementos.
| pila v {buffer_=@a}
| pila w {buffer_=@b}
| pila aux {buffer_=@c}
| monton a = 1 1 1
| monton b = 2 2
| monton c = 1 1 1
* 3: `v = w` tira el bloque de `v`, pide otro y copia.
| pila v {buffer_=@d}
| pila w {buffer_=@b}
| pila aux {buffer_=@c}
| monton b = 2 2
| monton c = 1 1 1
| monton d = 2 2
* 4: Y lo mismo con `w`. Tres reservas y tres liberaciones para algo que era **cambiar dos flechas**.
? Si pudieras tocar los miembros, ¿qué intercambiarías?
= Solo los dos `tamanyo_` y los dos punteros. Ningún elemento se mueve de sitio.

## Mover es robar los punteros | move 18
El destino se queda con el bloque del origen. El origen queda **vacío pero válido**: aún hay que poder destruirlo.

~~~cpp con=vec
int main() {
    vecnum a{3};
    vecnum b{std::move(a)};
    std::cout << a.tamanyo_ << " " << b.tamanyo_ << "\n";
}
~~~
~~~sale
0 3
~~~
* 2: `a` tiene un bloque.
| pila a {tamanyo_=3; buffer_=@x}
| monton x = 0 0 0
* 3: `b` se construye **moviendo** desde `a`: copia dos números y ningún elemento.
| pila a {tamanyo_=0; buffer_=nullptr}
| pila b {tamanyo_=3; buffer_=@x}
| monton x = 0 0 0
* 4-5: `a` sigue existiendo, vacío. Su destructor hará `delete[] nullptr`, que no hace nada.
? ¿Qué hace `std::move(a)` por sí solo?
= **Nada en memoria.** Solo convierte `a` en algo «de lo que se puede robar». El robo lo hace el constructor o la asignación de movimiento.

## L-valor, r-valor y && | move 30
~~~tabla
Expresión | Es | Se puede robar
`a` (una variable con nombre) | l-valor | No: se copia
`vecnum{3}` (un temporal) | r-valor | Sí
`crea()` (lo que devuelve una función) | r-valor | Sí
`std::move(a)` | r-valor | Sí, lo has autorizado
~~~
El parámetro `vecnum &&` solo acepta r-valores. Así el compilador elige entre copiar y mover.

? Dentro de `void f(vecnum && v)`, ¿`v` es l-valor o r-valor?
= **L-valor**, porque tiene nombre. Para seguir moviéndolo hay que escribir `std::move(v)` otra vez.

## Constructor de movimiento | move 30-33
~~~cpp
struct vecnum {
    int tamanyo_;
    double * buffer_;
    vecnum(vecnum && v) noexcept
        : tamanyo_{v.tamanyo_}, buffer_{v.buffer_}
    {
        v.tamanyo_ = 0;
        v.buffer_ = nullptr;
    }
};
~~~
* 4: Recibe `vecnum &&`, **sin const** (vamos a modificarlo), y promete no lanzar excepciones.
| pila v {tamanyo_=3; buffer_=@x}
| monton x = 7 8 9
* 5: El nuevo se queda el tamaño y **el mismo** puntero.
| pila v {tamanyo_=3; buffer_=@x}
| pila nuevo {tamanyo_=3; buffer_=@x}
| monton x = 7 8 9
* 7-8: Y se vacía el origen. Si te saltas esto, los dos destructores liberan el mismo bloque.
| pila v {tamanyo_=0; buffer_=nullptr}
| pila nuevo {tamanyo_=3; buffer_=@x}
| monton x = 7 8 9
? Las dos líneas que todo el mundo olvida en un examen son…
= `v.tamanyo_ = 0;` y `v.buffer_ = nullptr;`

## Asignación de movimiento | move 37-40
~~~cpp
struct vecnum {
    int tamanyo_;
    double * buffer_;
    vecnum & operator=(vecnum && v) noexcept {
        if (this == &v) { return *this; }
        delete[] buffer_;
        tamanyo_ = v.tamanyo_;
        buffer_ = v.buffer_;
        v.tamanyo_ = 0;
        v.buffer_ = nullptr;
        return *this;
    }
};
~~~
* 4: `destino = std::move(v);`
| pila destino {tamanyo_=1; buffer_=@y}
| pila v {tamanyo_=3; buffer_=@x}
| monton y = 5
| monton x = 7 8 9
* 5: Protección contra moverse a uno mismo.
* 6: El destino **libera lo que tenía**.
| pila destino {tamanyo_=1; buffer_=@y}
| pila v {tamanyo_=3; buffer_=@x}
| monton y liberado = 5
| monton x = 7 8 9
* 7-8: Adquiere lo del origen.
| pila destino {tamanyo_=3; buffer_=@x}
| pila v {tamanyo_=3; buffer_=@x}
| monton x = 7 8 9
* 9-11: Vacía el origen y devuelve `*this`.
| pila destino {tamanyo_=3; buffer_=@x}
| pila v {tamanyo_=0; buffer_=nullptr}
| monton x = 7 8 9
? Comparado con el constructor de movimiento, ¿qué dos cosas añade?
= Comprobar `this == &v` y el `delete[]` del bloque propio. El constructor no tenía nada que liberar.

## Cuándo se mueve sin pedirlo | move 25-27
~~~cpp con=vec
vecnum crea() {
    vecnum r{3};
    return r;
}
void usa(vecnum v) {}
int main() {
    vecnum a{2};
    a = crea();
    usa(a);
    usa(std::move(a));
    usa(vecnum{4});
}
~~~
* 1-4,8: `return` de un local: se mueve (o ni eso, el compilador puede **eludir** la copia). Como `crea()` es un temporal, `a =` usa asignación de movimiento.
* 9: `a` tiene nombre: **se copia**.
* 10: Con `std::move`: se mueve. `a` queda vacío.
* 11: Un temporal: se construye directamente en el parámetro.
? ¿Conviene escribir `return std::move(r);`?
= No. Ya se mueve solo, y el `std::move` impide que el compilador elimine la operación por completo.

## Sin movimiento, std::move copia | move 22; move 35
~~~tabla
La clase declara | `b{std::move(a)}` hace
constructor de movimiento | mueve
solo copia o solo destructor | **copia** en silencio
`vecnum(vecnum &&) = delete;` | error de compilación
~~~
? ¿Por qué declarar un destructor apaga el movimiento?
= Porque si tienes algo especial que hacer al morir, el compilador ya no se fía de saber moverte.

## Las funciones que se generan solas | move 49-54
El movimiento implícito solo se genera si **no has declarado ninguna** de estas cinco:

~~~tabla
Función | Firma
Destructor | `~T();`
Constructor de copia | `T(const T &);`
Asignación de copia | `T & operator=(const T &);`
Constructor de movimiento | `T(T &&) noexcept;`
Asignación de movimiento | `T & operator=(T &&) noexcept;`
~~~
Si declaras una, piensa en las cinco: escríbelas o pon `= default` / `= delete`.

? Añades solo `~muestra() { std::cerr << "adiós"; }`. ¿Qué has perdido?
= El movimiento implícito: a partir de ahí los «movimientos» de `muestra` copian.

## Mover una clase con otras dentro | move 46-47
~~~cpp
#include <string>
#include <utility>
#include <vector>
struct muestra {
    std::string id_;
    std::vector<double> datos_;
    muestra(muestra && m) noexcept
        : id_{std::move(m.id_)}, datos_{std::move(m.datos_)} {}
};
~~~
* 5-6: Los miembros ya saben moverse.
* 7: Aunque `m` llegue como `&&`, **tiene nombre**: es un l-valor.
* 8: Sin `std::move` en cada miembro, se **copiarían**.
? ¿Y la versión más corta?
= No escribir nada: sin ninguna de las cinco declaradas, la generada ya mueve miembro a miembro.

## Qué te pueden pedir
- Escribir el constructor y la asignación de movimiento de una clase con puntero.
- Decir si una línea **copia o mueve**.
- Explicar `std::move` y el estado en que queda el origen («válido pero no especificado» en la biblioteca estándar).
- Fallos que restan: no vaciar el origen, poner `const` al parámetro `&&`, olvidar `noexcept` o el `delete[]` en la asignación.
