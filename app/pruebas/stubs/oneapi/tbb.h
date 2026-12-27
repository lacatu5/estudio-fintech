// Imitación secuencial de oneTBB, SOLO para comprobar el código de las diapositivas: no paraleliza nada
#pragma once
#include <cstddef>
namespace oneapi { namespace tbb {
template <typename T> struct blocked_range {
    T ini, fin;
    blocked_range(T a, T b) : ini{a}, fin{b} {}
    T begin() const { return ini; }
    T end() const { return fin; }
    bool empty() const { return !(ini != fin); }
};
template <typename T> blocked_range(T, T) -> blocked_range<T>;
template <typename... F> void parallel_invoke(F &&... f) { (f(), ...); }
template <typename I, typename F> void parallel_for(I a, I b, const F & f) { for (I i = a; i < b; ++i) { f(i); } }
template <typename I, typename F> void parallel_for(I a, I b, I paso, const F & f) { for (I i = a; i < b; i += paso) { f(i); } }
template <typename T, typename F> void parallel_for(const blocked_range<T> & r, const F & f) { f(r); }
// Parte el rango en dos para que la combinación se use de verdad
template <typename T, typename V, typename F, typename J> V parallel_reduce(const blocked_range<T> & r, const V & id, const F & f, const J & j) {
    T medio = r.begin() + (r.end() - r.begin()) / 2;
    return j(f(blocked_range<T>{r.begin(), medio}, V(id)), f(blocked_range<T>{medio, r.end()}, V(id)));
}
template <typename T, typename V, typename F, typename J> V parallel_scan(const blocked_range<T> & r, const V & id, const F & f, const J &) { return f(r, V(id), true); }
} }
namespace tbb = oneapi::tbb;
