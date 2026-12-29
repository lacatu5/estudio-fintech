const C1=['double {x:total} = 0;     {c:// v guarda 5 y 7}','void suma(int i) {','    {x:total} += v[i];','}','int main() {','    std::thread {a:a}{suma, 0};','    std::thread {b:b}{suma, 1};','    {a:a}.join(); {b:b}.join();','}'];
const C2=['std::thread {a:a}{suma, 0};','{a:a}.join();       {c:// espera aquí}','','std::jthread {b:b}{suma, 1};','{c:// espera él solo al morir}','','std::thread c{suma, 0};','c.detach();     {c:// va por su cuenta}'];
const C3=['void dobla(double & x) { x *= 2; }','','double {x:total} = 6;','std::thread {a:a}{dobla, {x:total}};       {c:// no compila}','std::thread {b:b}{dobla, std::ref({x:total})};  {c:// sí}','{b:b}.join();'];
const C4=['std::vector<std::jthread> equipo;','for (int i = 0; i < 2; ++i) {','    equipo.emplace_back(suma, i);','}','std::cout << std::this_thread::get_id();'];
const C5=['std::atomic<int> {x:veces}{0};','void anota() {','    ++{x:veces};     {c:// un solo paso}','}'];
const CODES=[C1,C2,C3,C4,C5];
const L={lugar:'Hilos',zonas:['Hilos','Memoria compartida'],
 objs:{a:[30,'a','hilo'],b:[58.5,'b','hilo'],p:[87,'x','hilo']},
 blks:{V:[30,'v (vecnum)','x',2],T:[58.5,'total','x',1],N:[87,'veces (atomic)','x',1]},
 def:{code:C1,np:'main',xV:['5','7'],xT:['0'],xN:['0']},
 portada:{a:1,b:1,V:1,T:1,pa:'T',pb:'T'},
 huecos:['void dobla(double & x) { x *= 2; }','','std::atomic<int> veces{0};    {c:// contador seguro}','std::⟦thread|tipo de un hilo⟧ a{suma, 0};','a.⟦join|esperar⟧();','std::⟦jthread|espera solo⟧ b{suma, ⟦1|la otra casilla⟧};','double total = 6;','std::jthread c{dobla, std::⟦ref|no copiar⟧(total)};'],
 pista:'thread necesita join y jthread no. Para que el hilo cambie tu variable, std::ref.'};
const BASE={V:1,T:1};
const DOS={...BASE,a:1,b:1,pa:'T',pb:'T'};
const S=[
{k:[[0,{hi:[],p:1}],['cocineros',{a:1}],['cocinero',{b:1}],['olla',{T:1,pa:'T',pb:'T'}]]},
{k:[[0,{...BASE,hi:[],p:1}],['objeto',{hi:[6]}],['Arranca',{a:1,pa:'T'}],['b',{hi:[7],b:1,pb:'T'}],['principal',{dp:'sigue'}]]},
{k:[[0,{...DOS,p:1,hi:[8]}],['espera',{dp:'espera'}],['cierra',{hi:[9]}],['golpe',{mal:'p',dp:'terminate'}]],
 q:{p:'Un std::thread muere sin join ni detach.',o:['Se espera solo','El programa termina de golpe','No compila'],ok:1,w:'Su destructor llama a std::terminate. Con std::jthread sí se espera solo.'}},
{k:[[0,{...DOS,code:C2,hi:[1,2]}],['jthread',{hi:[4,5]}],['detach',{hi:[7,8]}]]},
{k:[[0,{code:C3,hi:[],T:1,xT:['6']}],['copia',{hi:[4],a:1,da:'6'}],['referencia',{hi:[1]}],['compila',{hi:[4],mal:'a'}],['stdref',{hi:[5],mal:0,b:1,pb:'T'}]]},
{k:[[0,{...DOS,hi:[6,7]}],['antes',{db:'acaba 1.º',da:'acaba 2.º'}],['distinto',{da:'acaba 1.º',db:'acaba 2.º'}],['depende',{da:'?',db:'?'}]]},
{k:[[0,{code:C4,hi:[],a:1,b:1}],['mover',{hi:[1]}],['vector',{hi:[2,3,4]}],['número',{hi:[5],da:'id 1',db:'id 2'}]]},
{k:[[0,{...DOS,hi:[3]}],['leer',{da:'leer',db:'leer'}],['sumar',{da:'sumar',db:'sumar'}],['guardar',{da:'guardar',db:'guardar'}],['vez',{kT:['x']}]],
 q:{p:'¿Qué puede quedar en total?',o:['Siempre 12','12, 5 o 7','Siempre 0'],ok:1,w:'Si los dos leen el 0 antes de que el otro guarde, una suma se pierde.'}},
{k:[[0,{...DOS,hi:[3]}],['lee',{da:'lee 0'}],['lee/2',{db:'lee 0'}],['guarda',{da:'guarda 5',xT:['5'],kT:['a']}],['guarda/2',{db:'guarda 7',xT:['7'],kT:['b']}],['perdido',{mal:'a'}],['carrera',{hi:[6,7]}]]},
{k:[[0,{...DOS,hi:[3],xT:['7'],kT:['x']}],['leen',{pa:'V',pb:'V',kT:[]}],['falla',{pa:'T',pb:'T',mal:'a'}]],
 q:{p:'¿Hay carrera si los dos solo leen v?',o:['Sí, siempre que haya dos hilos','No, porque nadie escribe en v','Solo si v es muy grande'],ok:1,w:'Para que haya carrera alguien tiene que escribir.'}},
{k:[[0,{code:C5,a:1,b:1,N:1,pa:'N',pb:'N',hi:[1]}],['uno',{hi:[3]}],['partir',{kN:['x']}],['Primero',{xN:['1'],da:'suma 1'}],['otro',{xN:['2'],db:'suma 1'}]]},
{k:[[0,{...DOS,hi:[6]}],['muera',{hi:[8]}],['copian',{code:C3,hi:[5]}],['carrera',{code:C1,hi:[3],kT:['x']}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...DOS}]],q:'huecos'}
];
