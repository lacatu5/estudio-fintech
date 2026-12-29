const C1=['template <typename T>','class vecnum {','    int tamanyo_;','    T * buffer_;','public:','    explicit vecnum(int n)','        : tamanyo_{n}, buffer_{new T[n]{}} {}','    ~vecnum() { delete[] buffer_; }','};'];
const C2=['vecnum<int> {a:a}{3};','vecnum<double> {b:b}{3};'];
const C3=['template <typename T>','T mayor(T x, T y) {','    return (x < y) ? y : x;','}','mayor(3, 8);            {c:// T es int}','mayor(3, 8.5);          {c:// no compila}','mayor<double>(3, 8.5);  {c:// sí: T es double}'];
const C4=['template <typename T, int N>','struct array {','    T vec[N];','    int tamanyo() const { return N; }','};','array<int, 3> {a:a}{1, 2, 3};','array<double, 2> {b:b}{1.5, 2.5};'];
const C5=['void imprime() { }   {c:// ya no queda nada}','','template <typename T, typename... Resto>','void imprime(T x, Resto... r) {','    std::cout << x << " ";','    imprime(r...);','}','imprime(1, 2.5, "hola");'];
const CODES=[C1,C2,C3,C4,C5];
const L={lugar:'Plantillas',zonas:['Nombres','Memoria'],objs:{a:[30,'a','objeto'],b:[58.5,'b','objeto'],c:[87,'x','sale']},blks:{A:[30,'casillas int','a',3],B:[58.5,'casillas double','b',3],T:[87,'la plantilla','x',1,3,true],P:[58.5,'el paquete','x',3,3,true]},
 def:{code:C1,xA:['0','0','0'],xB:['0.0','0.0','0.0'],xT:['T'],xP:['1','2.5','hola'],nc:'mayor'},portada:{T:1},
 huecos:['⟦template|anuncia que hay un hueco⟧ <typename T>','class vecnum {','    int tamanyo_ = 0;','    ⟦T|tipo de casilla⟧ * buffer_{};','};','vecnum<⟦double¦float¦long double|con decimales⟧> {b:b};','','template <typename T, ⟦int¦std::size_t¦size_t|un número⟧ N>','struct array { T vec[N]; };'],
 pista:'T es el hueco del tipo. Al usar la plantilla dices el tipo entre < y >. El tamaño del array es un parámetro que no es un tipo.'};
const DOSV={a:1,b:1,A:1,B:1,pa:'A',pb:'B'};
const S=[
{k:[[0,{hi:[]}],['enteros',{a:1,na:'entero'}],['palabras',{b:1,nb:'palabra'}],['plantilla',{T:1,a:0,b:0}]]},
{k:[[0,{hi:[1],T:1}],['Dentro',{hi:[4]}],['demás',{hi:[2,3,4,5,6,7,8,9]}]]},
{k:[[0,{code:C2,hi:[],T:1}],['int',{hi:[1],a:1,xT:['int']}],['fabrica',{A:1,pa:'A'}],['double',{hi:[2],b:1,xT:['double']}],['otra',{B:1,pb:'B'}],['instanciar',{xT:['T']}]],
 q:{p:'vecnum<int> y vecnum<double>. ¿Cuántas clases?',o:['Una sola para los dos','Dos distintas','Ninguna hasta que se ejecuta'],ok:1,w:'El compilador fabrica una clase por cada tipo que usas, con la misma plantilla.'}},
{k:[[0,{code:C2,hi:[],T:1,...DOSV}],['enteros',{hi:[1]}],['decimales',{hi:[2]}],['ejecuta',{T:0,hi:[]}]]},
{k:[[0,{code:C3,hi:[1,2],T:1}],['mayor',{hi:[3]}],['enteros',{hi:[5],xT:['int'],c:1,dc:'8'}],['decimal',{hi:[6],xT:['¿?'],mal:'c',dc:'?'}]]},
{k:[[0,{code:C3,hi:[1],T:1}],['signo',{hi:[3]}],['palabras',{xT:['string'],c:1,dc:'"sol"'}],['error',{xT:['punto'],mal:'c',dc:'?'}]],
 q:{p:'¿Cuándo salta el error si el tipo no sabe compararse?',o:['Al compilar','Al llamar, en marcha','Nunca: devuelve basura'],ok:0,w:'El compilador fabrica la versión de ese tipo, ve que falta el operador y se queja.'}},
{k:[[0,{code:C4,hi:[1]}],['array',{hi:[2,3,4,5]}],['tamaño/2',{hi:[6],a:1,A:1,xA:['1','2','3']}],['objeto',{hi:[3],pa:'A'}],['crecer',{hi:[1]}]]},
{k:[[0,{code:C5,hi:[]}],['puntos',{hi:[3],P:1,xP:['?','?','?']}],['cantidad',{hi:[8],xP:['1','2.5','hola']}]]},
{k:[[0,{code:C5,hi:[4],P:1,nc:'salida'}],['primero',{hi:[5],c:1,dc:'1',kP:['x']}],['resto',{hi:[6],xP:['?','2.5','hola'],kP:['','x','']}],['queda',{hi:[1],dc:'1 2.5 …',xP:['?','?','?'],kP:[]}]],
 q:{p:'Sin la versión vacía de imprime, ¿qué pasa?',o:['Termina igual','No compila','Imprime sin parar'],ok:1,w:'La última llamada es imprime() sin nada, y no habría ninguna función que la acepte.'}},
{k:[[0,{hi:[1,2,3,4,5,6,7,8,9],T:1}],['fabricar',{code:C2,hi:[1,2],...DOSV}],['escondes',{T:0,A:0,B:0,pa:0,pb:0,mal:'a'}]]},
{k:[[0,{code:C2,hi:[],T:1}],['herencia',{T:0,a:1,na:'herencia',da:'en marcha'}],['plantillas',{T:1,b:1,nb:'plantilla',db:'compilar'}]]},
{k:[[0,{hi:[1],T:1}],['hueco',{hi:[4]}],['versión',{code:C2,hi:[1,2],...DOSV}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,T:1}]],q:'huecos'}
];
