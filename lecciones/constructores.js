const C1=['class vecnum {','    int {b:tamanyo_};','    double * {b:buffer_};','public:','    explicit vecnum(int {a:n})','        : {b:tamanyo_}{{a:n}},','          {b:buffer_}{new double[{a:n}]{}} {}','    ~vecnum() { delete[] {b:buffer_}; }','};'];
const C2=['int main() {','    vecnum {b:v}{3};','}   {c:// aquí muere }{b:v}'];
const C3=['void usa(vecnum v) {}','','usa(vecnum{5});  {c:// bien: lo pides tú}','usa(5);          {c:// no compila}'];
const C4=['int main() {','    vecnum {a:a}{2};','    vecnum {b:b}{3};','    {','        vecnum {x:c}{1};','    }   {c:// aquí muere }{x:c}','}   {c:// aquí mueren }{b:b}{c: y luego }{a:a}'];
const C5=['class chivato {','    char {b:letra_};','public:','    explicit chivato(char x) : {b:letra_}{x} {','        std::cout << "+" << {b:letra_};','    }','    ~chivato() { std::cout << "-" << {b:letra_}; }','};'];
const C6=['int main() {',"    chivato {a:a}{'a'};","    chivato {b:b}{'b'};",'    std::cout << " fin ";','}'];
const CODES=[C1,C2,C3,C4,C5,C6];
// objs: el parámetro n y los dos datos del objeto. blks: memoria pedida con new.
const L={lugar:'Constructor y destructor',zonas:['Pila','Montón'],
 objs:{n:[30,'a','parámetro'],t:[58.5,'b','tamanyo_'],v:[87,'b','buffer_']},blks:{T:[45,'temporal: 5 números','a',5],B:[87,'0x5f20','b',3],M:[58.5,'objetos vivos, en la pila','x',3,3,true]},
 def:{code:C1,xB:['0','0','0'],xT:['0','0','0','0','0'],xM:['?','?','?'],kM:['a','b','x'],nn:'n',nt:'v',nv:'v',dn:'3',dt:'?',dv:'?'},portada:{t:1,v:1,dt:'3',dv:'0x5f20',B:1,pv:'B'},
 huecos:['class vecnum {','    int {b:tamanyo_};','    double * {b:buffer_};','public:','    ⟦explicit|no convertir solo⟧ vecnum(int {a:n})','        : {b:tamanyo_}{⟦n|valor inicial⟧},','          {b:buffer_}{⟦new double[n]{}¦new double[n]()¦new double[tamanyo_]{}¦new double[tamanyo_]()¦new double[n]{0}|bloque a ceros⟧} {}','    ⟦~vecnum|destructor⟧() { ⟦delete[] buffer_|qué libera⟧; }','};'],
 pista:'Naranja son los datos del objeto. El constructor los llena y el destructor libera.'};
const OBJ={t:1,v:1,dt:'3',dv:'0x5f20',B:1,pv:'B'};
const S=[
{k:[[0,{hi:[]}],['objeto',{t:1,v:1}],['trastero',{B:1}],['papel',{pv:'B',dv:'0x5f20',dt:'3'}]]},
{k:[[0,{hi:[1]}],['tamaño',{t:1,hi:[2]}],['puntero',{v:1,hi:[3]}],['privado',{hi:[2,3]}],['detrás',{hi:[4,5,6,7,8]}]]},
{k:[[0,{hi:[5,6,7],t:1,v:1}],['creamos',{code:C2,hi:[2]}],['llega',{code:C1,hi:[5],n:1}],['Detrás',{hi:[6,7]}],['tamaño',{hi:[6],dt:'3'}],['puntero',{hi:[7]}]],
 q:{p:'¿Qué tiene que hacer la línea del puntero?',o:['Pedir un bloque para tres números','Guardar el 3 dentro de buffer_','Nada: el vector ya está listo'],ok:0,w:'buffer_ es un puntero. Tiene que apuntar a un bloque donde quepan los números.'}},
{k:[[0,{hi:[7],n:1,t:1,v:1,dt:'3'}],['Reserva',{B:1,xB:['?','?','?']}],['guarda',{dv:'0x5f20',pv:'B'}]]},
{k:[[0,{...OBJ,n:1,code:C1,hi:[7],xB:['?','?','?']}],['trastos',{by:'B'}],['basura',{xB:['81','?','-4']}],['cero',{xB:['0','0','0'],by:0}],['listo',{n:0,hi:[]}]],
 q:{p:'Cuando v muera, ¿quién libera ese bloque?',o:['Se libera solo','Un destructor que escribas tú','El constructor'],ok:1,w:'Lo pedido con new no se devuelve solo. Al morir un puntero no se libera lo que apunta.'}},
{k:[[0,{code:C2,hi:[2],...OBJ}],['llave',{hi:[3]}],['Desaparecen',{t:0,v:0,pv:0}],['nadie',{cB:'leak'}]]},
{k:[[0,{code:C1,hi:[],...OBJ}],['destructor',{hi:[8]}],['devuelve',{cB:'free',pv:0}],['regla',{hi:[7,8]}]]},
{k:[[0,{code:C4,hi:[],M:1}],['main',{hi:[1]}],['a',{hi:[2],xM:['a','?','?']}],['b',{hi:[3],xM:['a','b','?']}],['c',{hi:[5],xM:['a','b','c']}],['cierran',{hi:[6],xM:['a','b','?']}],['final',{hi:[7]}],['b/2',{xM:['a','?','?']}],['a/2',{xM:['?','?','?']}]]},
{k:[[0,{code:C4,hi:[7],M:1,xM:['a','b','?']}],['muere',{xM:['a','?','?']}],['clase',{code:C5,hi:[1],xM:['?','?','?']}],['más',{hi:[5]}],['menos',{hi:[7]}],['sale',{code:C6,hi:[2,3,4,5],xM:['a','b','?']}]],
 q:{p:'¿Qué sale por pantalla?',o:['+a+b fin -a-b','+a+b fin -b-a','+a+b fin'],ok:1,w:'Primero nacen a y b, luego se escribe fin, y en la llave final mueren al revés: b y después a.'}},
{k:[[0,{code:C1,hi:[5]}],['función',{code:C3,hi:[1]}],['cinco',{hi:[4],n:1,dn:'5'}],['fabrica',{T:1}],['Con',{T:0,n:0}]],
 q:{p:'Si borras explicit, ¿qué hace usa(5)?',o:['No compila','Crea un vecnum que contiene un 5','Crea un vecnum de cinco ceros'],ok:2,w:'Llama al constructor con n igual a cinco, sin que tú lo hayas pedido.'}},
{k:[[0,{...OBJ,code:C1,hi:[2,3]}],['lista',{hi:[6,7]}],['tamaño',{hi:[2]}],['puntero',{hi:[3]}],['lista/2',{hi:[6,7]}]]},
{k:[[0,{...OBJ,code:C1,hi:[5,6,7]}],['destructor',{hi:[8]}],['varios',{code:C4,hi:[],t:0,v:0,pv:0,B:0,M:1,xM:['a','b','?']}],['muere',{hi:[7],xM:['a','?','?']}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...OBJ}]],q:'huecos'}
];
