const C1=['double {x:total} = 0;     {c:// v guarda 5 y 7}','void suma(int i) {','    {x:total} += v[i];','}','int main() {','    std::thread {a:a}{suma, 0};','    std::thread {b:b}{suma, 1};','    {a:a}.join(); {b:b}.join();','}'];
const C2=['std::mutex {x:m};  {c:// total y v, como antes}','void suma(int i) {','    std::lock_guard<std::mutex> l{{x:m}};','    total += v[i];','}   {c:// aquí se suelta m}'];
const C3=['std::atomic<int> {x:veces}{0};','void anota() {','    ++{x:veces};     {c:// un solo paso}','}'];
const CODES=[C1,C2,C3];
const L={lugar:'Hilos',zonas:['Hilos','Memoria compartida'],
 objs:{a:[30,'a','hilo'],b:[58.5,'b','hilo'],x:[87,'x','cerrojo']},
 blks:{V:[30,'v (vecnum)','x',2],T:[58.5,'total','x',1],N:[87,'veces (atomic)','x',1]},
 def:{code:C1,nx:'m',xV:['5','7'],xT:['0'],xN:['0']},
 portada:{a:1,b:1,V:1,T:1,pa:'T',pb:'T'},
 huecos:['⟦std::mutex|tipo del cerrojo⟧ {x:m}; {c:// total y v ya están}','void suma(int i) {','    std::lock_guard<std::mutex> l{⟦m|qué cierra⟧};','    total += v[i];','}','int main() {','    ⟦std::thread¦std::jthread|tipo de un hilo⟧ {a:a}{suma, 0};','    std::thread {b:b}{suma, ⟦1|qué posición suma b⟧};','    {a:a}.⟦join|esperar al hilo⟧(); {b:b}.join(); }'],
 pista:'Primero el cerrojo, fuera de la función. Luego cada hilo suma una posición y al final se espera a los dos.'};
const BASE={V:1,T:1};
const DOS={...BASE,a:1,b:1,pa:'T',pb:'T'};
const CER={...DOS,code:C2,x:1,dx:'libre'};
const S=[
{k:[[0,{...BASE,hi:[1]}],['hilo/2',{a:1,hi:[6],pa:'T'}],['hilo/3',{b:1,hi:[7],pb:'T'}],['join',{hi:[8]}]],
 q:{p:'¿Y si te olvidas del join?',o:['El hilo se borra y no pasa nada','El programa termina de golpe','No compila'],ok:1,w:'Destruir un hilo sin join (ni detach) llama a std::terminate.'}},
{k:[[0,{...DOS,hi:[3]}],['leer',{da:'leer',db:'leer'}],['sumar',{da:'sumar',db:'sumar'}],['guardar',{da:'guardar',db:'guardar'}],['misma',{kT:['x']}]],
 q:{p:'¿Qué puede quedar en total?',o:['Siempre 12','Se puede perder una de las dos sumas','El programa no compila'],ok:1,w:'Los dos pueden leer el mismo valor antes de que el otro guarde.'}},
{k:[[0,{...DOS,hi:[3]}],['lee',{da:'lee 0'}],['lee/2',{db:'lee 0'}],['guarda',{da:'guarda 5',xT:['5'],kT:['a']}],['guarda/2',{db:'guarda 7',xT:['7'],kT:['b']}],['perdido',{mal:'a'}],['carrera',{hi:[6,7]}]],
 q:{p:'¿Hay carrera si los dos solo leen v?',o:['Sí, siempre que haya dos hilos','No, porque nadie escribe en v','Solo si v es muy grande'],ok:1,w:'Para que haya carrera alguien tiene que escribir.'}},
{k:[[0,{...CER,hi:[1]}],['coge',{hi:[3],dx:'de a',da:'dentro',kT:['a']}],['espera',{db:'espera'}],['sumar',{hi:[4],xT:['5']}],['suelta',{hi:[5],dx:'libre',da:'fin'}],['entra',{hi:[4],dx:'de b',db:'dentro',kT:['b']}],['doce',{xT:['12'],db:'fin',dx:'libre'}]],
 q:{p:'¿Dónde se declara el mutex?',o:['Fuera: el mismo para los dos hilos','Dentro de suma: uno por hilo','Da igual dónde'],ok:0,w:'Si cada hilo tiene su propio cerrojo, nadie espera a nadie.'}},
{k:[[0,{code:C3,a:1,b:1,N:1,pa:'N',pb:'N',hi:[1]}],['uno',{hi:[3]}],['partir',{kN:['x']}],['primero',{xN:['1'],da:'suma 1'}],['segundo',{xN:['2'],db:'suma 1'}]]},
{k:[[0,{...CER,hi:[3],dx:'de a',da:'dentro',db:'espera'}],['excepción',{hi:[4],mal:'a'}],['siempre',{db:'espera'}],['llaves',{hi:[5],mal:0,xT:['5'],kT:['a'],dx:'libre',da:'fin',db:'dentro'}]]},
{k:[[0,{...CER,code:null}]],q:'huecos'}
];
