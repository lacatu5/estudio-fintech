const C1=['std::mutex {x:m};','void suma(int i) {','    {x:m}.lock();','    total += v[i];','    {x:m}.unlock();','}'];
const C2=['std::mutex {x:m};         {c:// uno para todos}','void suma(int i) {','    std::lock_guard<std::mutex> l{{x:m}};','    total += v[i];','}   {c:// aquí se suelta m}'];
const C3=['{c:// hilo a}','std::lock_guard l1{m1};','std::lock_guard l2{m2};','{c:// hilo b}','std::lock_guard l1{m2};','std::lock_guard l2{m1};','','std::scoped_lock l{m1, m2};   {c:// las dos}'];
const C4=['std::shared_mutex {x:m};','double lee(int i) {','    std::shared_lock l{{x:m}};   {c:// juntos}','    return v[i];','}','void escribe(int i, double d) {','    std::lock_guard l{{x:m}};    {c:// solo uno}','    v[i] = d;','}'];
const C5=['void {a:productor}() {','    { std::lock_guard l{m}; cola.push(7); }','    cv.notify_one();','}','void {b:consumidor}() {','    std::unique_lock l{m};','    cv.wait(l, [] { return !cola.empty(); });','    int p = cola.front(); cola.pop();','}'];
const C6=['thread_local int {x:n} = 0;','','void trabaja() {','    ++{x:n};    {c:// la de este hilo}','}'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'Cerrojos',zonas:['Hilos','Memoria compartida'],
 objs:{a:[30,'a','hilo'],b:[58.5,'b','hilo'],x:[87,'x','cerrojo']},
 blks:{T:[30,'total','x',1],K:[58.5,'llaves','x',2],Q:[58.5,'cola','x',3],N:[58.5,'n de a y n de b','x',2],V:[30,'v (vecnum)','x',2]},
 def:{code:C1,nx:'m',dx:'libre',xT:['0'],xK:['m1','m2'],xQ:['·','·','·'],xN:['0','0'],xV:['5','7']},
 portada:{a:1,b:1,x:1,T:1,pa:'T',pb:'T'},
 huecos:['std::⟦mutex|la llave⟧ m; std::condition_variable cv;','void mete(int p) {','  { std::⟦lock_guard¦scoped_lock¦unique_lock|la suelta sola⟧ l{m}; cola.push(p); }','  cv.⟦notify_one¦notify_all|avisar⟧();','}','void saca() {','  std::⟦unique_lock|se puede soltar⟧ l{m};','  cv.⟦wait|dormir⟧(l, [] { return !cola.empty(); });','  cola.pop(); }'],
 pista:'El que mete avisa. El que saca se duerme con wait, y para eso necesita un unique_lock.'};
const DOS={a:1,b:1,x:1,T:1,pa:'T',pb:'T'};
const LLA={code:C3,a:1,b:1,K:1};
const COL={code:C5,na:'mete',nb:'saca',a:1,b:1,x:1,Q:1,pa:'Q',pb:'Q'};
const S=[
{k:[[0,{...DOS,x:0,hi:[],kT:['x']}],['llave',{x:1,hi:[1]}],['Cogerla',{hi:[3]}],['devolverla',{hi:[5]}]]},
{k:[[0,{...DOS,hi:[3]}],['coge',{dx:'de a',da:'dentro',kT:['a']}],['esperando',{db:'espera'}],['sumar',{hi:[4],xT:['5']}],['suelta',{hi:[5],dx:'libre',da:'fin'}],['entra',{dx:'de b',db:'dentro',kT:['b'],hi:[4]}],['doce',{xT:['12'],db:'fin',dx:'libre'}],['crítica',{hi:[4]}]]},
{k:[[0,{...DOS,hi:[3,5]}],['olvida',{hi:[5]}],['excepción',{hi:[4],mal:'a',dx:'de a'}],['siempre',{db:'espera'}],['objeto',{hi:[]}]]},
{k:[[0,{...DOS,code:C2,hi:[3]}],['Coge',{dx:'de a',da:'dentro'}],['suelta',{hi:[5],dx:'libre',da:'fin'}],['mutex',{hi:[1]}]],
 q:{p:'¿Y si declaras el mutex dentro de suma?',o:['Funciona igual','No protege: cada hilo tiene el suyo','No compila'],ok:1,w:'Con una llave distinta para cada uno, nadie espera a nadie.'}},
{k:[[0,{...LLA,hi:[]}],['primera',{hi:[2],da:'tiene m1',kK:['a','']}],['coge/2',{hi:[5],db:'tiene m2',kK:['a','b']}],['ya',{hi:[3,6]}]],
 q:{p:'a tiene m1 y quiere m2. b, al revés.',o:['Gana el que llegó antes','Se quedan esperando para siempre','Salta una excepción'],ok:1,w:'Es un interbloqueo. El programa no falla ni avisa: se queda parado.'}},
{k:[[0,{...LLA,hi:[3,6],da:'quiere m2',db:'quiere m1',kK:['a','b'],mal:'a'}],['orden',{mal:0,hi:[2,3]}],['scoped_lock',{hi:[8]}]]},
{k:[[0,{code:C4,hi:[],a:1,b:1,x:1,V:1,pa:'V',pb:'V'}],['lectores',{hi:[3],da:'lee',db:'lee',dx:'de lectores'}],['escribe',{hi:[7],da:'escribe',db:'espera',dx:'de a'}]]},
{k:[[0,{...COL,x:0,hi:[]}],['mete',{hi:[2],xQ:['7','·','·']}],['saca',{hi:[8],xQ:['·','·','·']}],['vacía',{hi:[],db:'¿hay algo?'}]]},
{k:[[0,{...COL,hi:[]}],['wait',{hi:[7],db:'dormido',dx:'libre'}],['mete',{hi:[2],da:'mete 7',dx:'de a',xQ:['7','·','·']}],['notify_one',{hi:[3],dx:'libre'}],['despertar',{hi:[7],db:'despierta',dx:'de b'}],['sigue',{hi:[8],xQ:['·','·','·'],db:'tiene 7'}]],
 q:{p:'Mientras duerme en wait, ¿quién tiene el mutex?',o:['El que duerme','Nadie: wait lo ha soltado','El programa principal'],ok:1,w:'Si no lo soltara, el productor nunca podría meter nada.'}},
{k:[[0,{...COL,hi:[7]}],['nada',{db:'despierta'}],['vuelve',{db:'dormido'}],['unique_lock',{hi:[6]}]]},
{k:[[0,{code:C6,hi:[1],a:1,b:1,N:1,pa:'N',pb:'N'}],['copia',{kN:['a','b']}],['toca',{hi:[4],xN:['1','1']}],['contar',{hi:[]}]]},
{k:[[0,{...DOS,code:C2,hi:[1,3]}],['llaves',{code:C3,hi:[8]}],['condición',{code:C5,hi:[7]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...COL}]],q:'huecos'}
];
