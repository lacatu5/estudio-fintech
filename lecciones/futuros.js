const C1=['double suma(int desde, int hasta);','','std::future<double> {a:f} =','    std::async(suma, 0, 500);','{c:// ... sigo con otras cosas ...}','double x = {a:f}.get();'];
const C2=['auto {a:f} = std::async(suma, 0, 500);','auto {b:g} = std::async(suma, 500, 1000);','double total = {a:f}.get() + {b:g}.get();'];
const C3=['auto {a:f} = std::async(suma, 0, 500);','double x = {a:f}.get();               {c:// espera}','auto {b:g} = std::async(suma, 500, 1000);','double total = x + {b:g}.get();'];
const C4=['std::async(suma, 0, 500);   {c:// se para aquí}','','std::async(std::launch::async, suma, 0, 500);','std::async(std::launch::deferred, suma, 0, 500);'];
const C5=['double x = {a:f}.get();      {c:// bien}','double y = {a:f}.get();      {c:// mal: ya está vacío}','','std::shared_future<double> {b:s} = {a:f}.share();','auto otra = {b:s};           {c:// se puede copiar}'];
const C6=['auto {a:f} = std::async(tarea);   {c:// aquí falla}','try {','    double x = {a:f}.get();       {c:// aquí salta}','} catch (const std::exception & e) {','    std::cerr << e.what();','}'];
const C7=['std::promise<double> {b:p};','std::future<double> {a:f} = {b:p}.get_future();','','{b:p}.set_value(4.2);      {c:// quien trabaja}','double x = {a:f}.get();    {c:// quien espera}'];
const CODES=[C1,C2,C3,C4,C5,C6,C7];
const L={lugar:'Futuros',zonas:['Tiques','Resultados'],objs:{a:[30,'a','futuro'],b:[58.5,'b','futuro'],m:[87,'x','hilo']},blks:{A:[30,'tarea 1','a',1],B:[58.5,'tarea 2','b',1],T:[87,'total','x',1]},
 def:{code:C1,na:'f',nb:'g',nm:'main',da:'pendiente',db:'pendiente',dm:'sigue',xA:['…'],xB:['…'],xT:['?']},portada:{a:1,b:1,A:1,B:1,pa:'A',pb:'B'},
 huecos:['std::⟦future|el tique⟧<double> f =','    std::⟦async|encargar⟧(suma, 0, 500);','auto g = std::async(suma, 500, 1000);','','double total = f.⟦get|recoger⟧() + g.get();','','std::async(std::launch::⟦async|en otro hilo⟧, suma, 0, 9);'],
 pista:'async encarga y devuelve un future. El valor se recoge con get, una sola vez.'};
const F={a:1,A:1,m:1,pa:'A'};
const DOS={...F,b:1,B:1,pb:'B',code:C2};
const S=[
{k:[[0,{hi:[],m:1}],['pedir',{hi:[4]}],['tique',{a:1}],['comida',{hi:[6],A:1,pa:'A'}]]},
{k:[[0,{hi:[4],m:1}],['función',{hi:[1]}],['tique',{hi:[3],a:1}],['habrá',{A:1,pa:'A'}]]},
{k:[[0,{...F,hi:[5]}],['get',{hi:[6]}],['momento',{xA:['4.2'],da:'listo'}],['esperas',{xA:['…'],da:'pendiente',dm:'espera'}]]},
{k:[[0,{...F,code:C2,hi:[1]}],['otra',{hi:[2],b:1,B:1,pb:'B'}],['juntan',{hi:[3],T:1}],['antes',{code:C3,hi:[2]}]],
 q:{p:'get() de f antes de crear g. ¿Qué pasa?',o:['Va igual de rápido','Se hacen una detrás de otra','No compila'],ok:1,w:'El get espera a la primera tarea, y la segunda aún no se ha encargado.'}},
{k:[[0,{...F,code:C3,hi:[2],dm:'espera'}],['detrás',{hi:[3],xA:['3'],da:'usado',b:1,B:1,pb:'B'}],['encarga',{...DOS,hi:[1,2],xA:['…'],da:'pendiente',dm:'sigue'}],['recoge',{hi:[3],T:1,xA:['3'],xB:['7'],xT:['10']}]]},
{k:[[0,{code:C4,hi:[1],A:1,m:1}],['muere',{dm:'espera'}],['parado',{mal:'m'}],['Guárdalo',{code:C1,hi:[3,4],mal:0,a:1,pa:'A',dm:'sigue'}]]},
{k:[[0,{...F,code:C4,hi:[]}],['launchasync',{hi:[3]}],['launchdeferred',{hi:[4],da:'apuntado'}],['propio',{dm:'la hace él'}]]},
{k:[[0,{...F,code:C5,hi:[1],xA:['4.2'],da:'listo'}],['lleva',{da:'vacío',pa:0}],['segundo',{hi:[2],mal:'a'}],['valid',{mal:0}]],
 q:{p:'¿Cuántas veces puedes llamar a f.get()?',o:['Las que quieras','Una','Una por cada hilo'],ok:1,w:'El primer get mueve el valor fuera. Para varias lecturas está shared_future.'}},
{k:[[0,{...F,code:C5,hi:[4],xA:['4.2'],da:'listo'}],['Sale',{b:1,nb:'s',db:'compartido',pb:'A',pa:0,da:'vacío'}],['copiar',{hi:[5]}]]},
{k:[[0,{...F,code:C6,hi:[1]}],['guarda',{xA:['error'],da:'con error'}],['salta',{hi:[3]}],['catch',{hi:[4,5]}]]},
{k:[[0,{code:C7,hi:[1],b:1,nb:'p',db:'promesa',m:0}],['trabaja',{hi:[4],A:1,pb:'A',xA:['4.2']}],['espera',{hi:[5],a:1,pa:'A',da:'listo'}]]},
{k:[[0,{...DOS,hi:[1,2]}],['get',{hi:[3],T:1}],['Encarga',{hi:[1,2]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,a:1,b:1,A:1,B:1,pa:'A',pb:'B'}]],q:'huecos'}
];
