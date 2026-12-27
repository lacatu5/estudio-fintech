const C1=['int {a:nota} = 4;','{a:nota} = {a:nota} + 2;','','if ({a:nota} >= 5) {','    std::cout << "aprobado";','} else {','    std::cout << "suspenso";','}'];
const C2=['std::vector<int> {a:v}{4, 7, 1};','int {b:total} = 0;','','for (std::size_t {x:i} = 0; {x:i} < {a:v}.size(); ++{x:i}) {','    {b:total} += {a:v}[{x:i}];','}'];
const C3=['int suma(const std::vector<int> & {a:v}) {','    int {b:total} = 0;','    for (std::size_t {x:i} = 0; {x:i} < {a:v}.size(); ++{x:i}) {','        {b:total} += {a:v}[{x:i}];','    }','    return {b:total};','}','','int {b:r} = suma({a:v});'];
const CODES=[C1,C2,C3];
// objs: variables sueltas. blks: el vector.
const L={lugar:'Lo básico',zonas:['Variables','Vector'],
 objs:{n:[30,'a','int'],s:[58.5,'b','int'],i:[87,'x','contador']},blks:{V:[58.5,'v: casillas 0, 1 y 2','a',3]},
 def:{code:C1,xV:['4','7','1'],nn:'nota',ns:'total',ni:'i',dn:'4',ds:'0',di:'0'},portada:{n:1,s:1,V:1},
 huecos:['int suma(const std::vector<int> & {a:v}) {','    int {b:total} = ⟦0|con qué empieza⟧;','    for (std::size_t {x:i} = 0; {x:i} < ⟦v.size()¦std::size(v)|hasta dónde⟧; ++{x:i}) {','        {b:total} += ⟦v[i]¦v.at(i)|qué se añade⟧;','    }','    return ⟦total|qué se devuelve⟧;','}'],
 pista:'Azul es v, el vector. Naranja es total, lo que vas acumulando.'};
const VEC={code:C2,V:1,s:1};
const S=[
{k:[[0,{hi:[1]}],['creamos',{n:1}],['suma',{hi:[2]}],['guarda',{dn:'6'}]],
 q:{p:'Luego escribes nota = nota * 2. ¿Cuánto vale?',o:['6','12','Da un error'],ok:1,w:'Primero se calcula la derecha, seis por dos, y el resultado se guarda en nota.'}},
{k:[[0,{n:1,dn:'6',hi:[4]}],['entra',{hi:[5]}],['else',{hi:[6,7,8]}],['seis',{hi:[4]}],['escribe',{hi:[5]}]],
 q:{p:'¿Y si nota valiera justo 5?',o:['Escribe aprobado','Escribe suspenso','No escribe nada'],ok:0,w:'El signo >= significa mayor o igual, así que el cinco entra.'}},
{k:[[0,{code:C2,hi:[1]}],['Este',{V:1}],['cuenta',{kV:['x']}],['uno/2',{kV:[null,'x']}],['dos',{kV:[null,null,'x']}],['tamaño',{kV:[]}]],
 q:{p:'¿Qué vale v[1]?',o:['4','1','7'],ok:2,w:'Se cuenta desde cero: v[0] es 4, v[1] es 7 y v[2] es 1.'}},
{k:[[0,{...VEC,hi:[2]}],['bucle',{hi:[4]}],['empieza',{i:1}],['casilla',{hi:[5]}],['cuatro',{ds:'4',kV:['x']}],['once',{di:'1',ds:'11',kV:[null,'x']}],['doce',{di:'2',ds:'12',kV:[null,null,'x']}],['tres',{di:'3',kV:[],hi:[4]}]],
 q:{p:'¿Cuántas vueltas ha dado el bucle?',o:['Dos','Tres','Cuatro'],ok:1,w:'Entra con i igual a 0, 1 y 2. Con 3 ya no es menor que el tamaño.'}},
{k:[[0,{code:C3,V:1,hi:[1]}],['recibe',{hi:[1]}],['suma',{s:1,hi:[2,3,4,5]}],['devuelve',{ds:'12',hi:[6]}],['copia',{hi:[1]}],['llamarla',{hi:[9],ns:'r',ds:'12'}]]},
{k:[[0,{code:C2,V:1,s:1,i:1,di:'0',ds:'0',hi:[4]}],['cero',{di:'0',kV:['x']}],['dos',{di:'2',ds:'12',kV:[null,null,'x']}],['vuelta',{di:'3',kV:[]}],['existe',{hi:[5]}]]},
{k:[[0,{code:null,V:1,s:1,ns:'r',ds:'12'}]],q:'huecos'}
];
