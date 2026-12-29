const C0=['class vecnum {','    {c:// datos, y constructor y destructor}','public:','    int tamanyo() const { return tamanyo_; }','};','','vecnum {a:a}{3};         {c:// dentro: 1 2 3}','int n = {a:a}.tamanyo();  {c:// n vale 3}'];
const C1=['double operator[](int i) const {','    return buffer_[i];','}','double & operator[](int i) {','    return buffer_[i];','}','','{a:a}[1] = 7;   {c:// es a.operator[](1) = 7}'];
const C2=['vecnum operator+(const vecnum & {a:a},','                 const vecnum & {b:b}) {','    vecnum {x:r}{{a:a}.tamanyo()};','    for (int i = 0; i < {a:a}.tamanyo(); ++i) {','        {x:r}[i] = {a:a}[i] + {b:b}[i];','    }','    return {x:r};','}','vecnum c = {a:a} + {b:b};'];
const C3=['std::ostream & operator<<(std::ostream & {x:os},','                          const vecnum & {a:v}) {','    for (int i = 0; i < {a:v}.tamanyo(); ++i) {','        {x:os} << {a:v}[i] << " ";','    }','    return {x:os};','}','std::cout << {a:a} << "\\n";'];
const CODES=[C0,C1,C2,C3];
const L={lugar:'Clases y operadores',zonas:['Objetos','Memoria y pantalla'],
 objs:{a:[30,'a'],b:[58.5,'b'],c:[87,'x']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',3],N:[87,'0x9a40','x',3],P:[58.5,'pantalla','x',3,3,true]},
 def:{code:C1,xA:['1','2','3'],xB:['10','20','30'],da:'0x5f20',db:'0x7c80',dc:'0x9a40'},portada:{a:1,A:1,pa:'A'},
 huecos:['double operator[](int i) ⟦const|promete no cambiar nada⟧;','double ⟦&|para poder escribir⟧ operator[](int i);','{c:// dentro del for de operator+}','r[i] = ⟦a[i] + b[i]¦b[i] + a[i]|la suma⟧;','std::ostream & operator<<(std::ostream & os,','                          const vecnum & v) {','    for (int i = 0; i < v.tamanyo(); ++i)','        os << ⟦v[i]|qué número se escribe⟧ << " ";','    return ⟦os|para poder encadenar⟧; }'],
 pista:'const va en la que solo lee y & en la que deja escribir. operator<< devuelve la misma salida que recibe.'};
const UNO={a:1,A:1,pa:'A'};
const SUMA={a:1,b:1,A:1,B:1,pa:'A',pb:'B',code:C2,xA:['1','7','3']};
const SAL={a:1,A:1,pa:'A',P:1,code:C3,na:'v',xA:['1','7','3']};
const S=[
{k:[[0,{code:C0,hi:[]}],['Aquí',{a:1,hi:[7]}],['flecha',{A:1,pa:'A'}],['privados',{hi:[2]}],['tamaño',{hi:[4]}]]},
{k:[[0,{...UNO,code:C0,hi:[4]}],['punto',{hi:[8]}],['paréntesis',{hi:[4,5,6,7,8]}]]},
{k:[[0,{...UNO,hi:[]}],['segundo',{kA:['','b','']}],['función',{hi:[1,2,3,4,5,6],kA:[]}],['uses',{hi:[8]}]]},
{k:[[0,{...UNO,hi:[1,2,3,4,5,6]}],['arriba',{hi:[1]}],['copia',{hi:[2]}],['leer',{hi:[1,2,3]}]],
 q:{p:'¿Cuál puede usar un vector constante?',o:['La que acaba en const','La que devuelve double &','Cualquiera de las dos'],ok:0,w:'Con un objeto const solo se pueden llamar las funciones marcadas const.'}},
{k:[[0,{...UNO,hi:[4,5,6]}],['referencia',{hi:[4]}],['casilla',{hi:[5],kA:['','b','']}],['siete',{hi:[8]}],['cambia',{xA:['1','7','3']}]],
 q:{p:'Sin el &, ¿qué pasa con a[1] = 7?',o:['Cambia el vector igual','No compila','Cambia una copia sin avisar'],ok:1,w:'La función devolvería un número suelto, una copia temporal. A eso no se le puede asignar nada.'}},
{k:[[0,{...SUMA,hi:[9]}],['fuera',{hi:[1,2]}],['Crea',{hi:[3],c:1,nc:'r',N:1,pc:'N',xN:['0','0','0']}],['sumando',{hi:[4,5,6]}],['once',{xN:['11','0','0']}],['veintisiete',{xN:['11','27','0']}],['treinta',{xN:['11','27','33']}],['devuelve',{hi:[7]}]]},
{k:[[0,{...SUMA,hi:[7],c:1,nc:'r',N:1,pc:'N',xN:['11','27','33']}],['nace',{hi:[3]}],['muere',{hi:[7],cN:'free'}],['apodo/2',{bad:'c'}],['entrega',{bad:0,cN:''}],['quedas',{nc:'c',hi:[9]}]]},
{k:[[0,{...SAL,P:0,hi:[8]}],['pantalla/2',{P:1}]],
 q:{p:'¿Puede ir este operador dentro de vecnum?',o:['Sí, igual que los corchetes','No: a la izquierda va std::cout','No: solo puede haber uno dentro'],ok:1,w:'Dentro de la clase, lo de la izquierda es el propio objeto. Aquí a la izquierda está std::cout, la pantalla.'}},
{k:[[0,{...SAL,hi:[1,2]}],['Escribe',{hi:[3,4,5]}],['número',{xP:['1','?','?']}],['número/2',{xP:['1','7','?']}],['final',{xP:['1','7','3'],hi:[6]}],['encadenar',{hi:[8]}]]},
{k:[[0,{...UNO,xA:['1','7','3'],hi:[1,2,3,4,5,6]}],['suma',{code:C2,hi:[1,2]}],['salida',{code:C3,na:'v',hi:[1,2]}],['crear',{code:C2,na:'a',hi:[7]}],['existía',{code:C3,na:'v',hi:[6]}],['próxima',{hi:[]}]]},
{k:[[0,{...SAL,code:null,xP:['1','7','3']}]],q:'huecos'}
];
