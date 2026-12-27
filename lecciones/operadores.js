const C1=['double operator[](int i) const {','    return buffer_[i];','}','double & operator[](int i) {','    return buffer_[i];','}','','{a:a}[1] = 7;   {c:// es a.operator[](1) = 7}'];
const C2=['vecnum operator+(const vecnum & {a:a},','                 const vecnum & {b:b}) {','    vecnum {x:r}{{a:a}.tamanyo()};','    for (int i = 0; i < {a:a}.tamanyo(); ++i) {','        {x:r}[i] = {a:a}[i] + {b:b}[i];','    }','    return {x:r};','}','vecnum c = {a:a} + {b:b};'];
const C3=['std::ostream & operator<<(std::ostream & {x:os},','                          const vecnum & {a:v}) {','    for (int i = 0; i < {a:v}.tamanyo(); ++i) {','        {x:os} << {a:v}[i] << " ";','    }','    return {x:os};','}','std::cout << {a:a} << "\\n";'];
const CODES=[C1,C2,C3];
const L={lugar:'Clases y operadores',zonas:['Objetos','Memoria y pantalla'],
 objs:{a:[30,'a'],b:[58.5,'b'],c:[87,'x']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',3],N:[87,'0x9a40','x',3],P:[58.5,'pantalla','x',3,3,true]},
 def:{code:C1,xA:['1','2','3'],xB:['10','20','30'],da:'0x5f20',db:'0x7c80',dc:'0x9a40'},portada:{a:1,A:1,pa:'A'},
 huecos:['double operator[](int i) ⟦const|promete no cambiar nada⟧;','double ⟦&|para poder escribir⟧ operator[](int i);','{c:// dentro del for de operator+}','r[i] = ⟦a[i] + b[i]¦b[i] + a[i]|la suma⟧;','std::ostream & operator<<(std::ostream & os,','                          const vecnum & v) {','    for (int i = 0; i < v.tamanyo(); ++i)','        os << ⟦v[i]|qué número se escribe⟧ << " ";','    return ⟦os|para poder encadenar⟧; }'],
 pista:'const va en la que solo lee y & en la que deja escribir. operator<< devuelve la misma salida que recibe.'};
const UNO={a:1,A:1,pa:'A'};
const SUMA={a:1,b:1,A:1,B:1,pa:'A',pb:'B',code:C2,xA:['1','7','3']};
const SAL={a:1,A:1,pa:'A',P:1,code:C3,na:'v',xA:['1','7','3']};
const S=[
{k:[[0,{...UNO,hi:[]}],['miembro',{hi:[1,2,3,4,5,6]}],['corchete',{hi:[8],kA:['','b','']}],['versiones',{hi:[1,2,3,4,5,6],kA:[]}],['una/2',{hi:[1,2,3]}],['otra',{hi:[4,5,6]}]],
 q:{p:'¿Cuál puede usar un vector constante?',o:['La que acaba en const','La que devuelve double &','Cualquiera de las dos'],ok:0,w:'Con un objeto const solo se pueden llamar las funciones marcadas const.'}},
{k:[[0,{...UNO,hi:[1]}],['copia',{hi:[2]}],['referencia',{hi:[4]}],['casilla',{hi:[5]}],['siete',{hi:[8],xA:['1','7','3'],kA:['','b','']}]],
 q:{p:'Sin el &, ¿qué pasa con a[1] = 7?',o:['Cambia el vector igual','No compila','Cambia una copia sin avisar'],ok:1,w:'La función devolvería un número suelto, una copia temporal. A eso no se le puede asignar nada.'}},
{k:[[0,{...SUMA,hi:[9]}],['libre',{hi:[1]}],['Recibe',{hi:[1,2]}],['Crea',{hi:[3],c:1,nc:'r',N:1,pc:'N'}],['suma',{hi:[5],xN:['11','?','?']}],['casilla',{xN:['11','27','?']}],['casilla/2',{xN:['11','27','33']}],['devuelve',{hi:[7],nc:'c'}]]},
{k:[[0,{...SUMA,hi:[3],c:1,nc:'r',N:1,pc:'N',xN:['11','27','33']}],['muere',{hi:[7],cN:'free'}],['existe',{bad:'c'}],['resultado',{bad:0,cN:'',nc:'c',hi:[9]}]]},
{k:[[0,{...SAL,P:0,hi:[8]}],['izquierda',{P:1}]],
 q:{p:'¿Vale un miembro de vecnum para cout << a?',o:['Sí, igual que los corchetes','No: a la izquierda va std::cout','No: solo puede haber un operador miembro'],ok:1,w:'En un operador miembro, lo de la izquierda es el propio objeto. Aquí a la izquierda está std::cout, la salida.'}},
{k:[[0,{...SAL,hi:[]}],['fuera',{hi:[1,2]}],['Recibe',{hi:[1,2]}],['Escribe',{hi:[3,4,5]}],['número',{xP:['1','?','?']}],['número/2',{xP:['1','7','?']}],['corchetes',{xP:['1','7','3']}],['devuelve',{hi:[6]}]]},
{k:[[0,{...SAL,xP:['1','7','3'],hi:[8]}],['devuelve',{hi:[6]}],['siguiente',{hi:[8]}],['cadena',{hi:[1,6]}]]},
{k:[[0,{...SAL,code:null,xP:['1','7','3']}]],q:'huecos'}
];
