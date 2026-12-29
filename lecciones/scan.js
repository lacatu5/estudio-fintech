const C1=['{c:// v: 1 2 3 4    r: los saldos}','r[0] = v[0];','for (int i = 1; i < 4; ++i) {','    r[i] = r[i - 1] + v[i];','}'];
const C2=['oneapi::tbb::parallel_scan(','  oneapi::tbb::blocked_range<int>{0, 4},','  0.0,','  [&](const auto & t, double acc, bool final) {','    for (int i = t.begin(); i < t.end(); ++i) {','      acc += v[i];','      if (final) { r[i] = acc; } }','    return acc; },','  [](double x, double y) { return x + y; });'];
const C3=['using std::execution::par;','','std::sort(par, v.begin(), v.end());','std::transform(par, v.begin(), v.end(),','    v.begin(), [](double x) { return x * 2; });'];
const C4=['std::accumulate(v.begin(), v.end(), 0.0);','{c:// en orden: no se reparte}','','std::reduce(par, v.begin(), v.end(), 0.0);','{c:// en cualquier orden}'];
const C5=['std::inclusive_scan(par, v.begin(), v.end(),','                    r.begin());','','std::for_each(par, v.begin(), v.end(),','    [&](double x) { s += x; });  {c:// mal: carrera}'];
const CODES=[C1,C2,C3,C4,C5];
const L={lugar:'Suma prefija',zonas:['Tareas','Memoria'],objs:{a:[36,'a','tarea'],b:[78,'b','tarea']},blks:{V:[30,'v: movimientos','x',4],R:[58.5,'r: saldos','x',4],P:[87,'suma de cada tarea','x',2]},
 def:{code:C1,na:'T1',nb:'T2',xV:['1','2','3','4'],xR:['?','?','?','?'],xP:['?','?']},portada:{V:1,R:1,a:1,b:1},
 huecos:['oneapi::tbb::parallel_scan(','  oneapi::tbb::blocked_range<int>{0, 4},','  ⟦0.0¦0.¦.0|la identidad⟧,','  [&](const auto & t, double acc, bool final) {','    for (int i = t.begin(); i < t.end(); ++i) {','      acc += ⟦v[i]|el movimiento⟧;','      if (⟦final|¿pasada buena?⟧) { r[i] = acc; } }','    return acc; }, std::plus<double>{});','std::sort(std::execution::⟦par¦par_unseq|en paralelo⟧, b, e);'],
 pista:'Es como parallel_reduce, con un bool más. Solo se escribe cuando es la pasada final.'};
const VR={V:1,R:1};
const DOS={...VR,a:1,b:1,pa:'V',pb:'V',kV:['a','a','b','b']};
const S=[
{k:[[0,{hi:[],V:1}],['saldo',{R:1}],['segundo',{hi:[4],kR:['x','b','','']}],['tercero',{kR:['','x','b','']}],['repartir',{a:1,b:1,kR:[]}]]},
{k:[[0,{...VR,hi:[2,3,4,5]}],['uno/2',{xR:['1','?','?','?']}],['tres/2',{xR:['1','3','?','?']}],['seis',{xR:['1','3','6','?']}],['diez',{xR:['1','3','6','10']}],['dependencia',{hi:[4]}]]},
{k:[[0,{...DOS,hi:[]}],['segunda',{kV:['','','b','b']}],['delante',{kR:['','','x','x']}],['sumar',{P:1,xP:['?','7'],kP:['','b']}]],
 q:{p:'T2 tiene 3 y 4. ¿Qué necesita de T1?',o:['Todos sus saldos','Solo su suma, 3','Nada'],ok:1,w:'Con lo que suman los de delante ya puede empezar: 3 + 3 = 6 y 6 + 4 = 10.'}},
{k:[[0,{...DOS,P:1,xP:['?','7'],hi:[]}],['tres',{xP:['3','7'],kP:['a','']}],['empieza',{db:'desde 3'}],['seis',{xR:['?','?','6','10'],kR:['','','b','b']}],['escriben',{xR:['1','3','6','10'],kR:['a','a','b','b']}]]},
{k:[[0,{...DOS,code:C2,hi:[1]}],['rango',{hi:[2]}],['identidad',{hi:[3]}],['trozo',{hi:[4,5,6,7,8]}],['juntar',{hi:[9]}],['sí',{hi:[4]}]]},
{k:[[0,{...DOS,code:C2,hi:[7]}],['otra',{db:'previa',P:1,xP:['3','7']}],['malo',{mal:'b'}],['pregunta',{mal:0,db:'final',xR:['1','3','6','10']}]],
 q:{p:'¿Y si escribes también cuando final es false?',o:['No pasa nada','Puedes guardar saldos incompletos','No compila'],ok:1,w:'En esa pasada acc todavía no incluye lo que hay delante.'}},
{k:[[0,{...DOS,code:C2,hi:[],P:1,xP:['3','7'],xR:['1','3','6','10']}],['veces',{hi:[6]}],['gratis',{hi:[]}]]},
{k:[[0,{code:C3,V:1,xV:['5','2','8','2'],hi:[]}],['argumento',{hi:[1]}],['sort',{hi:[3],a:1,b:1,xV:['2','2','5','8']}],['seq',{hi:[1]}]]},
{k:[[0,{code:C4,V:1,hi:[1,2]}],['reduce',{hi:[4,5],a:1,b:1}],['orden/2',{kV:['a','b','a','b']}],['resta',{hi:[]}]],
 q:{p:'¿Qué operación sirve para std::reduce?',o:['La resta','El máximo','La división'],ok:1,w:'El máximo da lo mismo en cualquier orden y agrupado como quieras. La resta y la división, no.'}},
{k:[[0,{code:C5,...VR,hi:[1,2],xR:['1','3','6','10']}],['advertencia',{hi:[]}],['compartida',{hi:[4,5],a:1,b:1,mal:'a'}]]},
{k:[[0,{...DOS,hi:[]}],['Muchos',{P:1,xP:['3','7']}],['depende',{code:C2,hi:[7],xR:['1','3','6','10']}],['pregunta',{hi:[]}]]},
{k:[[0,{...DOS,code:C2,hi:[],xR:['1','3','6','10']}]]},
{k:[[0,{code:null,...DOS,xR:['1','3','6','10']}]],q:'huecos'}
];
