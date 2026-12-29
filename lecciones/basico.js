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
{k:[[0,{hi:[]}],['caja',{n:1}],['Esta',{hi:[1]}]]},
{k:[[0,{n:1,hi:[2]}],['guarda',{dn:'6'}]],
 q:{p:'Luego escribes nota = nota * 2. ¿Cuánto vale?',o:['6','12','Da un error'],ok:1,w:'Primero se calcula la derecha, seis por dos, y el resultado se guarda en nota.'}},
{k:[[0,{n:1,dn:'6',hi:[4]}],['entra',{hi:[5]}],['no',{hi:[6,7,8]}]],
 q:{p:'¿Y si nota valiera justo 5?',o:['Escribe aprobado','Escribe suspenso','No escribe nada'],ok:0,w:'El signo >= significa mayor o igual, así que el cinco entra.'}},
{k:[[0,{code:C2,hi:[]}],['fila',{V:1,hi:[1]}],['cuatro',{kV:['x']}],['siete',{kV:[null,'x']}],['uno',{kV:[null,null,'x']}]]},
{k:[[0,{code:C2,V:1,hi:[1]}],['cuatro',{kV:['x']}],['siete',{kV:[null,'x']}],['dos',{kV:[null,null,'x']}],['tres',{kV:[]}],['última',{kV:[null,null,'x']}]],
 q:{p:'¿Qué vale v[1]?',o:['4','1','7'],ok:2,w:'Se cuenta desde cero: v[0] es 4, v[1] es 7 y v[2] es 1.'}},
{k:[[0,{...VEC,hi:[2]}],['repetir',{hi:[4,5,6]}],['bucle',{hi:[4]}],['contador',{i:1}],['casilla/2',{kV:['x']}]]},
{k:[[0,{...VEC,i:1,hi:[2]}],['primera',{hi:[5],kV:['x']}],['cuatro/2',{ds:'4'}],['segunda',{di:'1',kV:[null,'x']}],['once',{ds:'11'}],['tercera',{di:'2',kV:[null,null,'x']}],['doce',{ds:'12'}],['Ahora',{di:'3',kV:[],hi:[4]}]],
 q:{p:'¿Cuántas vueltas ha dado el bucle?',o:['Dos','Tres','Cuatro'],ok:1,w:'Entra con i igual a 0, 1 y 2. Con 3 ya no es menor que el tamaño.'}},
{k:[[0,{code:C2,V:1,s:1,i:1,di:'0',ds:'0',hi:[4]}],['cero',{kV:['x']}],['uno',{di:'1',ds:'4',kV:[null,'x']}],['dos',{di:'2',ds:'11',kV:[null,null,'x']}],['vuelta',{di:'3',ds:'12',kV:[]}],['existe',{hi:[5]}]]},
{k:[[0,{code:C3,V:1,hi:[]}],['función',{hi:[1,2,3,4,5,6,7]}],['das',{hi:[1]}],['trabajo',{s:1,hi:[2,3,4,5]}],['devuelve',{ds:'12',hi:[6]}],['guardamos',{hi:[9],ns:'r'}],['const',{hi:[1]}]]},
{k:[[0,{code:C1,n:1,dn:'6',hi:[1,2]}],['if',{hi:[4,5,6,7,8]}],['for',{code:C2,n:0,V:1,s:1,ds:'12',hi:[4,5,6]}],['función',{code:C3,hi:[1,2,3,4,5,6,7]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,V:1,s:1,ns:'r',ds:'12'}]],q:'huecos'}
];
