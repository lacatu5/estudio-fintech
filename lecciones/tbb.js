const C1=['{c:// v es un vecnum: 1 2 3 4}','oneapi::tbb::parallel_for(0, 4, [&](int i) {','    v[i] *= 2;','});'];
const C2=['double s = oneapi::tbb::parallel_reduce(','  oneapi::tbb::blocked_range<int>{0, 4},','  0.0,','  [&](const auto & r, double acc) {','    for (int i = r.begin(); i < r.end(); ++i)','      acc += v[i];','    return acc;','  },','  [](double x, double y) { return x + y; });'];
const C3=['double mn = 0, mx = 0;','oneapi::tbb::parallel_invoke(','    [&] { {a:mn} = minimo(v); },','    [&] { {b:mx} = maximo(v); });'];
const CODES=[C1,C2,C3];
const L={lugar:'Paralelismo con oneTBB',zonas:['Tareas','Memoria'],
 objs:{a:[36,'a','tarea'],b:[78,'b','tarea']},
 blks:{V:[30,'v (vecnum)','x',4],P:[58.5,'parciales','x',2],M:[58.5,'mn y mx','x',2],R:[87,'s','x',1]},
 def:{code:C1,na:'T1',nb:'T2',xV:['1','2','3','4']},
 portada:{a:1,b:1,V:1,pa:'V',pb:'V',kV:['a','a','b','b']},
 huecos:['double s = oneapi::tbb::parallel_reduce(','  oneapi::tbb::blocked_range<int>{0, ⟦4|fin del rango⟧},','  ⟦0.0¦0.¦.0¦double{0}¦double{}|la identidad⟧,','  [&](const auto & r, double acc) {','    for (int i = r.begin(); i < r.end(); ++i)','      ⟦acc|dónde se suma⟧ += v[i];','    return ⟦acc|qué devuelve⟧;','  },','  [](double x, double y) { return ⟦x+y¦y+x|juntar⟧; });'],
 pista:'Rango, identidad, sumar sobre acc y devolverlo, y juntar dos. La identidad es 0.0: con 0 a secas el total sería un int y perdería los decimales.'};
const DOS={a:1,b:1,V:1,pa:'V',pb:'V'};
const REP={kV:['a','a','b','b']};
const S=[
{k:[[0,{...DOS,hi:[1]}],['bucle',{hi:[2]}],['multiplica',{hi:[3]}],['reparten',{...REP,da:'i = 0, 1',db:'i = 2, 3'}],['casillas',{xV:['2','4','6','8']}]],
 q:{p:'¿En qué orden se hacen las vueltas?',o:['De la 0 a la 3, siempre','En cualquier orden','De la 3 a la 0'],ok:1,w:'Cada vuelta puede ir en un núcleo distinto. No sabes cuál acaba antes.'}},
{k:[[0,{...DOS,...REP,hi:[2,3,4],xV:['2','4','6','8']}],['independiente',{hi:[3]}],['suya',{da:'v[0] v[1]',db:'v[2] v[3]'}],['anterior',{kV:['a','x','b','b'],db:'pide v[1]',mal:'b'}]],
 q:{p:'¿Y si todas suman en una misma variable s?',o:['Sale bien siempre','Hay una carrera de datos','No compila'],ok:1,w:'Varias tareas escribirían en la misma caja sin orden. Para eso hay otra herramienta.'}},
{k:[[0,{...DOS,code:C2,hi:[1]}],['rango',{hi:[2]}],['identidad',{hi:[3],da:'acc = 0',db:'acc = 0'}],['trozo',{hi:[4,5,6,7,8],...REP}],['juntar',{hi:[9]}]],
 q:{p:'¿Cuál es la identidad del producto?',o:['0','1','El primer número'],ok:1,w:'Multiplicar por 1 no cambia nada. Empezando en 0, todo daría 0.'}},
{k:[[0,{...DOS,...REP,code:C2,hi:[4,5,6,7],P:1,da:'acc = 0',db:'acc = 0'}],['primera',{da:'acc = 1'}],['tres',{da:'acc = 3',xP:['3','?'],kP:['a']}],['segunda',{db:'acc = 3'}],['siete',{db:'acc = 7',xP:['3','7'],kP:['a','b']}],['combinan',{hi:[9],R:1}],['diez',{xR:['10']}]]},
{k:[[0,{...DOS,...REP,code:C2,hi:[4,5,6,7],P:1,xP:['3','7'],kP:['a','b'],R:1,xR:['10'],da:'acc = 3',db:'acc = 7'}],['turno',{db:'espera',mal:'b'}],['propia',{db:'acc = 7',mal:0}],['juntan',{hi:[9]}]]},
{k:[[0,{...DOS,code:C3,hi:[1],M:1}],['lambdas',{hi:[3,4]}],['mínimo',{hi:[3],da:'mínimo',xM:['1','?'],kM:['a']}],['máximo',{hi:[4],db:'máximo',xM:['1','4'],kM:['a','b']}],['línea',{hi:[2,3,4]}]],
 q:{p:'¿Por qué aquí no hay carrera?',o:['Cada una escribe en su variable','Las lambdas van siempre en orden','Porque v es pequeño'],ok:0,w:'Una escribe mn y la otra mx. Del vecnum solo leen.'}},
{k:[[0,{...DOS,...REP,code:null,P:1}]],q:'huecos'}
];
