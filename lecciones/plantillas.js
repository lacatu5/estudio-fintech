const C1=['template <typename T>','class vecnum {','    int tamanyo_;','    T * buffer_;','public:','    explicit vecnum(int n)','        : tamanyo_{n}, buffer_{new T[n]{}} {}','    ~vecnum() { delete[] buffer_; }','};'];
const C2=['vecnum<int> {a:a}{3};','vecnum<double> {b:b}{3};'];
const C3=['int k = 5;','auto {a:copia} = [k](int x) { return x > k; };','auto {b:ref} = [&k](int x) { return x > k; };','k = 1;','std::cout << {a:copia}(3) << {b:ref}(3);'];
const C4=['template <typename F>      {c:// dentro de vecnum}','int cuenta(F pred) const {','    int n = 0;','    for (int i = 0; i < tamanyo_; ++i) {','        if (pred(buffer_[i])) { ++n; }','    }','    return n;','}','a.cuenta([&k](int x) { return x > k; }); {c:// fuera}'];
const CODES=[C1,C2,C3,C4];
const L={lugar:'Plantillas y lambdas',avisos:{boom:'Memoria muerta'},zonas:['Nombres','Memoria'],objs:{a:[30,'a','objeto'],b:[58.5,'b','objeto'],c:[87,'x','contador']},blks:{A:[30,'casillas int','a',3],B:[58.5,'casillas double','b',3],T:[87,'el molde','x',1,3,true],F:[30,'guardado en copia','a',1],K:[58.5,'variable k','x',1]},
 def:{code:C1,xA:['1','2','3'],xB:['1.5','2.5','3.5'],xT:['T'],xF:['5'],xK:['5'],nc:'n'},portada:{T:1},
 huecos:['⟦template|anuncia el molde⟧ <typename T>','class vecnum {','    int tamanyo_ = 0;','    ⟦T|tipo de casilla⟧ * buffer_{};','};','vecnum<⟦double¦float¦long double|con decimales⟧> {b:b};','int k = 5;','auto {a:copia} = [⟦k¦=|copiar k⟧](int x){ return x > k; };','auto {b:ref} = [⟦&k¦&|mirar k⟧](int x) { return x > k; };'],
 pista:'T es el hueco del tipo. Sin & es una copia; con & mira la variable.'};
const LAM={code:C3,na:'copia',nb:'ref',a:1,b:1,F:1,K:1,pa:'F',pb:'K'};
const CU={code:C4,nb:'pred',a:1,b:1,A:1,K:1,pa:'A',pb:'K',xK:['1'],c:1};
const S=[
{k:[[0,{hi:[2]}],['molde',{T:1,hi:[1]}],['hueco',{hi:[4]}],['int',{code:C2,hi:[1],a:1}],['double',{hi:[2],b:1}]],
 q:{p:'vecnum<int> y vecnum<double>. ¿Cuántas?',o:['Una sola clase para los dos','Dos clases distintas','Ninguna hasta que el programa corre'],ok:1,w:'El compilador fabrica una clase por cada tipo que usas, con el molde.'}},
{k:[[0,{code:C2,T:1,a:1,b:1}],['distintas',{A:1,pa:'A',xA:['0','0','0'],B:1,pb:'B',xB:['0','0','0']}],['lambdas',{code:C3,hi:[1],A:0,B:0,T:0,a:0,b:0,pa:0,pb:0}],['corchetes',{hi:[2,3]}],['copia',{hi:[2],a:1,na:'copia',F:1,pa:'F'}],['ref',{hi:[3],b:1,nb:'ref',K:1,pb:'K'}],['pasa',{hi:[4],xK:['1']}]],
 q:{p:'k vale 1. ¿Qué devuelve copia(3)?',o:['Falso: sigue comparando con 5','Verdadero: compara con 1','No compila'],ok:0,w:'[k] copia el valor en el momento de crear la lambda.'}},
{k:[[0,{...LAM,hi:[4],xK:['1']}],['falso',{hi:[5]}],['guardó',{kF:['a']}],['variable',{kF:[],kK:['b']}],['foto',{hi:[2],kK:[],kF:['a']}],['ventana',{hi:[3],kF:[],kK:['b']}]]},
{k:[[0,{...CU,hi:[9],b:0,pb:0,K:0,c:0}],['cuenta',{hi:[2]}],['condición',{b:1,pb:'K',K:1}],['cada',{hi:[4,5,6]}],['guarda',{hi:[9],c:1,dc:'0'}]],
 q:{p:'a es {1, 2, 3} y k vale 1. ¿Cuánto cuenta?',o:['3','1','2'],ok:2,w:'La lambda pregunta si cada número es mayor que 1.'}},
{k:[[0,{...CU,hi:[4,5,6],dc:'2',kA:['','b','b']}],['porque',{hi:[5]}],['aviso',{hi:[9],kA:[]}],['muerta',{cK:'boom'}],['copia',{cK:''}]]},
{k:[[0,{code:C1,T:1,hi:[1,2]}],['entero',{hi:[1,2,3,4,5,6,7,8,9]}],['versión',{code:C2,hi:[1,2],a:1,b:1,A:1,B:1,pa:'A',pb:'B',xA:['0','0','0'],xB:['0','0','0']}],['escondes',{T:0,hi:[]}]]},
{k:[[0,{code:null,T:1}]],q:'huecos'}
];
