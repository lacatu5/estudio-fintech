const C1=['{c:// v es un vecnum: 1 2 3 4}','oneapi::tbb::parallel_for(0, 4, [&](int i) {','    v[i] *= 2;','});'];
const C1b=['oneapi::tbb::parallel_for(1, 4, [&](int i) {','    v[i] = v[i - 1] + 1;   {c:// mal: mira la otra}','});'];
const CM=['parallel_for(0, a.filas(), [&](int i) {','    for (int j = 0; j < b.columnas(); ++j) {','        double s = 0;','        for (int k = 0; k < a.columnas(); ++k)','            s += a(i, k) * b(k, j);','        {x:r}(i, j) = s;','    }','});'];
const CS=['double s = 0;','oneapi::tbb::parallel_for(0, 4, [&](int i) {','    s += v[i];     {c:// mal: carrera}','});'];
const C2=['double s = oneapi::tbb::parallel_reduce(','  oneapi::tbb::blocked_range<int>{0, 4},','  0.0,','  [&](const auto & r, double acc) {','    for (int i = r.begin(); i < r.end(); ++i)','      acc += v[i];','    return acc;','  },','  [](double x, double y) { return x + y; });'];
const C2m=['double m = oneapi::tbb::parallel_reduce(','  oneapi::tbb::blocked_range<int>{0, 4},','  std::numeric_limits<double>::lowest(),','  [&](const auto & r, double acc) {','    for (int i = r.begin(); i < r.end(); ++i)','      acc = std::max(acc, v[i]);','    return acc; },','  [](double x, double y) {','    return std::max(x, y); });'];
const CP=['const double dx = 1.0 / n;','double s = parallel_reduce(','  blocked_range<long>{0, n}, 0.0,','  [=](const auto & r, double acc) {','    for (long i = r.begin(); i < r.end(); ++i) {','      double x = (i + 0.5) * dx;','      acc += 1.0 / (1.0 + x * x); }','    return acc; }, std::plus<double>{});','double pi = 4 * dx * s;'];
const C3=['double mn = 0, mx = 0;','oneapi::tbb::parallel_invoke(','    [&] { {a:mn} = minimo(v); },','    [&] { {b:mx} = maximo(v); });'];
const CODES=[C1,C1b,CM,CS,C2,C2m,CP,C3];
const L={lugar:'Paralelismo con oneTBB',zonas:['Tareas','Memoria'],
 objs:{a:[36,'a','tarea'],b:[78,'b','tarea']},
 blks:{V:[30,'v (vecnum)','x',4],P:[58.5,'parciales','x',2],M:[58.5,'mn y mx','x',2],R:[87,'resultado','x',1],F:[30,'filas de r','x',2,2,true]},
 def:{code:C1,na:'T1',nb:'T2',xV:['1','2','3','4'],xF:['fila 0','fila 1']},
 portada:{a:1,b:1,V:1,pa:'V',pb:'V',kV:['a','a','b','b']},
 huecos:['double s = oneapi::tbb::parallel_reduce(','  oneapi::tbb::blocked_range<int>{0, ⟦4|fin del rango⟧},','  ⟦0.0¦0.¦.0¦double{0}¦double{}|la identidad⟧,','  [&](const auto & r, double acc) {','    for (int i = r.begin(); i < r.end(); ++i)','      ⟦acc|dónde se suma⟧ += v[i];','    return ⟦acc|qué devuelve⟧;','  },','  [](double x, double y) { return ⟦x+y¦y+x|juntar⟧; });'],
 pista:'Rango, identidad, sumar sobre acc y devolverlo, y juntar dos. La identidad es 0.0: con 0 a secas el total sería un int y perdería los decimales.'};
const DOS={a:1,b:1,V:1,pa:'V',pb:'V'};
const REP={kV:['a','a','b','b']};
const S=[
{k:[[0,{V:1,hi:[]}],['Dices',{hi:[2]}],['tareas',{a:1,b:1,pa:'V',pb:'V'}],['trozo',{...REP}]]},
{k:[[0,{...DOS,hi:[2]}],['multiplica',{hi:[3]}],['primeras',{kV:['a','a','',''],da:'i = 0, 1',xV:['2','4','3','4']}],['últimas',{...REP,db:'i = 2, 3',xV:['2','4','6','8']}]],
 q:{p:'¿En qué orden se hacen las vueltas?',o:['De la 0 a la 3, siempre','En cualquier orden','De la 3 a la 0'],ok:1,w:'Cada vuelta puede ir en un núcleo distinto. No sabes cuál acaba antes.'}},
{k:[[0,{...DOS,...REP,hi:[2,3,4]}],['independiente',{hi:[3]}],['necesita',{code:C1b,hi:[2],kV:['a','x','b','b'],db:'pide v[1]'}],['mal',{mal:'b'}]]},
{k:[[0,{code:CM,hi:[],a:1,b:1,F:1}],['tres',{hi:[1,2,4]}],['fuera',{hi:[1]}],['enteras',{pa:'F',pb:'F',kF:['a','b'],hi:[6]}],['dentro',{hi:[2,3,4,5]}]],
 q:{p:'¿Por qué no hay carrera al escribir en r?',o:['Cada tarea escribe en sus filas','Porque r es una referencia','Porque r es constante'],ok:0,w:'Ninguna casilla la tocan dos tareas. De a y b solo se lee.'}},
{k:[[0,{...DOS,...REP,code:CS,hi:[2]}],['misma',{hi:[3],R:1,xR:['0'],pa:'R',pb:'R'}],['carrera',{mal:'a',kR:['x'],xR:['?']}],['cerrojo',{mal:0,db:'espera'}]]},
{k:[[0,{...DOS,...REP,code:C2,hi:[1]}],['caja',{P:1,xP:['?','?'],pa:'P',pb:'P',kP:['a','b']}],['junten',{R:1}],['rango',{hi:[2]}],['identidad',{hi:[3]}],['trozo',{hi:[4,5,6,7,8]}],['juntar',{hi:[9]}]]},
{k:[[0,{...DOS,code:C2,hi:[2]}],['identidad',{hi:[3],da:'acc = 0',db:'acc = 0'}],['trozo',{hi:[4,5,6,7,8],...REP}],['juntar',{hi:[9]}]],
 q:{p:'¿Cuál es la identidad del producto?',o:['0','1','El primer número'],ok:1,w:'Multiplicar por 1 no cambia nada. Empezando en 0, todo daría 0.'}},
{k:[[0,{...DOS,...REP,code:C2,hi:[4,5,6,7],P:1,da:'acc = 0',db:'acc = 0'}],['primera',{da:'acc = 1'}],['tres',{da:'acc = 3',xP:['3','?'],kP:['a']}],['segunda',{db:'acc = 3'}],['siete',{db:'acc = 7',xP:['3','7'],kP:['a','b']}],['juntan',{hi:[9],R:1}],['diez',{xR:['10']}]]},
{k:[[0,{...DOS,...REP,code:C2m,hi:[]}],['mayor',{hi:[8,9],P:1,xP:['2','4'],R:1,xR:['4']}],['identidad',{hi:[3]}],['lowest',{hi:[3]}]],
 q:{p:'Números negativos, máximo desde 0.0. ¿Qué sale?',o:['El mayor de ellos','0, que está mal','No compila'],ok:1,w:'El 0 le gana a todos los negativos. La identidad del máximo es el valor más bajo que existe.'}},
{k:[[0,{code:CP,hi:[],a:1,b:1,P:1}],['parte',{hi:[1]}],['barrita',{hi:[6,7]}],['suma',{hi:[2,3]}],['multiplica',{hi:[9],R:1,xR:['3.14…']}]]},
{k:[[0,{...DOS,code:C3,hi:[2],M:1}],['mínimo',{hi:[3],da:'mínimo',xM:['1','?'],kM:['a']}],['máximo',{hi:[4],db:'máximo',xM:['1','4'],kM:['a','b']}],['línea',{hi:[2,3,4]}]]},
{k:[[0,{...DOS,...REP,hi:[2,3,4]}],['números',{code:C2,hi:[1],P:1,xP:['3','7'],R:1,xR:['10']}],['distintos',{code:C3,hi:[2],P:0,R:0,M:1,xM:['1','4']}],['última',{hi:[]}]]},
{k:[[0,{...DOS,...REP,code:null,P:1}]],q:'huecos'}
];
