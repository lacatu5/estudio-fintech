const C1=['class vecnum {','    int {b:tamanyo_};','    double * {b:buffer_};','public:','    explicit vecnum(int {a:n})','        : {b:tamanyo_}{{a:n}},','          {b:buffer_}{new double[{a:n}]{}} {}','    ~vecnum() { delete[] {b:buffer_}; }','};'];
const C2=['int main() {','    vecnum {b:v}{3};','}   {c:// aquí muere }{b:v}'];
const C3=['void usa(vecnum v) {}','','usa(vecnum{5});  {c:// bien: lo pides tú}','usa(5);          {c:// no compila}'];
const CODES=[C1,C2,C3];
// objs: el parámetro n y los dos datos del objeto. blks: memoria pedida con new.
const L={lugar:'Constructor y destructor',zonas:['Pila','Montón'],
 objs:{n:[30,'a','parámetro'],t:[58.5,'b','tamanyo_'],v:[87,'b','buffer_']},blks:{T:[45,'temporal: 5 números','a',5],B:[87,'0x5f20','b',3]},
 def:{code:C1,xB:['0','0','0'],xT:['0','0','0','0','0'],nn:'n',nt:'v',nv:'v',dn:'3',dt:'?',dv:'?'},portada:{t:1,v:1,dt:'3',dv:'0x5f20',B:1,pv:'B'},
 huecos:['class vecnum {','    int {b:tamanyo_};','    double * {b:buffer_};','public:','    ⟦explicit|no convertir solo⟧ vecnum(int {a:n})','        : {b:tamanyo_}{⟦n|valor inicial⟧},','          {b:buffer_}{⟦new double[n]{}¦new double[n]()¦new double[tamanyo_]{}¦new double[tamanyo_]()¦new double[n]{0}|bloque a ceros⟧} {}','    ⟦~vecnum|destructor⟧() { ⟦delete[] buffer_|qué libera⟧; }','};'],
 pista:'Naranja son los datos del objeto. El constructor los llena y el destructor libera.'};
const OBJ={t:1,v:1,dt:'3',dv:'0x5f20',B:1,pv:'B'};
const S=[
{k:[[0,{hi:[1]}],['entero',{t:1,hi:[2]}],['puntero',{v:1,hi:[3]}],['constructor',{hi:[5,6,7]}]]},
{k:[[0,{code:C2,hi:[2],t:1,v:1}],['llega',{code:C1,hi:[5],n:1}],['lista',{hi:[6,7]}],['recibe',{hi:[6],dt:'3'}]],
 q:{p:'¿Qué tiene que hacer la línea siguiente?',o:['Pedir un bloque para tres números','Guardar el 3 dentro de buffer_','Nada: el vector ya está listo'],ok:0,w:'buffer_ es un puntero. Tiene que apuntar a un bloque donde quepan los números.'}},
{k:[[0,{hi:[7],n:1,t:1,v:1,dt:'3'}],['pide',{B:1,xB:['?','?','?']}],['cero',{xB:['0','0','0']}],['guarda',{dv:'0x5f20',pv:'B'}],['listo',{n:0,hi:[]}]],
 q:{p:'Cuando v muera, ¿quién libera ese bloque?',o:['Se libera solo','Un destructor que escribas tú','El constructor'],ok:1,w:'Lo pedido con new no se devuelve solo. Al morir un puntero no se libera lo que apunta.'}},
{k:[[0,{code:C2,hi:[2],...OBJ}],['llave',{hi:[3]}],['desaparecen',{t:0,v:0,pv:0}],['dueño',{cB:'leak'}],['destructor',{code:C1,hi:[8]}],['libera',{cB:'free'}]]},
{k:[[0,{...OBJ,n:1,code:C1,hi:[6,7]}],['declarados',{hi:[2,3]}],['Aquí',{hi:[2]}],['después',{hi:[3]}],['lista/2',{hi:[6,7]}]]},
{k:[[0,{...OBJ,n:1,code:C1,hi:[7],xB:['?','?','?']}],['basura',{by:'B'}],['cero',{xB:['0','0','0'],by:0}],['copia',{hi:[]}]]},
{k:[[0,{code:C1,hi:[5]}],['convertir',{code:C3,hi:[3]}],['pasarle',{hi:[4]}],['cinco',{n:1,dn:'5',T:1}],['Con',{T:0,n:0}]],
 q:{p:'Si borras explicit, ¿qué hace usa(5)?',o:['No compila','Crea un vecnum que contiene un 5','Crea un vecnum de cinco ceros'],ok:2,w:'Llama al constructor con n igual a cinco, sin que tú lo hayas pedido.'}},
{k:[[0,{code:null,...OBJ}]],q:'huecos'}
];
