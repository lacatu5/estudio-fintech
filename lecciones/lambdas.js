const C1=['int k = 5;','','[k](int x) { return x > k; }','','{c:// [k]      qué se lleva de fuera}','{c:// (int x)  qué recibe}','{c:// { ... }  qué hace}'];
const C2=['int k = 5;','auto {a:copia} = [k](int x) { return x > k; };','auto {b:ref} = [&k](int x) { return x > k; };','k = 1;','std::cout << {a:copia}(3) << {b:ref}(3);'];
const C3=['[]            {c:// nada}','[k]           {c:// copia de k}','[&k]          {c:// referencia a k}','[=]           {c:// copia de todo lo que uses}','[&]           {c:// referencia a todo}','[=, &total]   {c:// copia todo, total por referencia}','[this]        {c:// los datos de mi objeto}'];
const C4=['int k = 5;','auto {a:f} = [k]() mutable { return ++k; };','{a:f}();   {c:// 6}','{a:f}();   {c:// 7}','std::cout << k;   {c:// 5: fuera no cambia}'];
const C5=['auto fabrica() {','    int k = 5;','    return [&k](int x) { return x > k; };','}   {c:// k muere aquí}','','auto {b:f} = fabrica();','{b:f}(3);   {c:// memoria muerta}'];
const C6=['class {c:/* sin nombre */} {','    int {a:k_};                 {c:// la captura}','public:','    bool operator()(int x) const {','        return x > {a:k_};','    }','};'];
const C7=['template <typename F>      {c:// dentro de vecnum}','int cuenta(F pred) const {','    int n = 0;','    for (int i = 0; i < tamanyo_; ++i) {','        if (pred(buffer_[i])) { ++n; }','    }','    return n;','}','a.cuenta([k](int x) { return x > k; });  {c:// fuera}'];
const CODES=[C1,C2,C3,C4,C5,C6,C7];
const L={lugar:'Lambdas',avisos:{boom:'Memoria muerta'},zonas:['Lambdas','Lo que miran'],objs:{a:[30,'a','lambda'],b:[58.5,'b','lambda'],c:[87,'x','contador']},blks:{A:[87,'los números de a','x',3],F:[30,'su copia de k','a',1],K:[58.5,'variable k','x',1]},
 def:{code:C1,xA:['1','2','3'],xF:['5'],xK:['5'],nc:'n',na:'copia',nb:'ref'},portada:{a:1,b:1,F:1,K:1,pa:'F',pb:'K'},
 huecos:['int k = 5;','int total = 0;','auto copia = [⟦k¦=|copiar⟧](int x) {return x > k;};','auto ref = [⟦&k¦&|mirar k⟧](int x) {return x > k;};','auto suma = [⟦&total¦&|que cambie fuera⟧](int x) {','    total += x;','};','⟦auto|tipo de la lambda⟧ otra = suma;'],
 pista:'Sin & es una copia y con & es la variable de verdad. Para cambiar algo de fuera hace falta la referencia.'};
const LAM={code:C2,a:1,b:1,F:1,K:1,pa:'F',pb:'K'};
const S=[
{k:[[0,{hi:[]}],['nombre/2',{a:1,na:'lambda'}],['donde',{hi:[3]}]]},
{k:[[0,{hi:[3]}],['corchetes',{hi:[5]}],['paréntesis',{hi:[6]}],['llaves',{hi:[7]}],['Esta',{hi:[3],a:1,na:'lambda'}]]},
{k:[[0,{code:C3,hi:[],K:1}],['vacíos',{hi:[1],a:1,na:'lambda',mal:'a'}],['pedirla',{hi:[2,3],mal:0}]]},
{k:[[0,{...LAM,hi:[1],a:0,b:0,F:0,pa:0,pb:0}],['copia',{hi:[2],a:1}],['foto',{F:1,pa:'F'}],['signo',{hi:[3],b:1}],['ventana',{pb:'K'}]]},
{k:[[0,{...LAM,hi:[1]}],['creamos',{hi:[2,3]}],['pasa',{hi:[4],xK:['1']}],['preguntamos',{hi:[5]}]],
 q:{p:'k vale 1. ¿Qué devuelve copia(3)?',o:['Falso: compara con 5','Verdadero: compara con 1','No compila'],ok:0,w:'[k] copia el valor en el momento de crear la lambda.'}},
{k:[[0,{...LAM,hi:[5],xK:['1']}],['falso',{da:'false',kF:['a']}],['ventana',{kF:[],kK:['b']}],['verdadero',{db:'true'}],['busca',{hi:[2,3]}],['cambia',{hi:[4]}]]},
{k:[[0,{code:C3,hi:[]}],['igual',{hi:[4]}],['signo',{hi:[5]}],['mezclan',{hi:[6]}]]},
{k:[[0,{code:C4,na:'f',a:1,F:1,K:1,pa:'F',hi:[1]}],['mutable',{hi:[2]}],['foto/2',{hi:[3],xF:['6'],da:'6'}],['confunde',{hi:[4],xF:['7'],da:'7'}],['fuera/2',{hi:[5]}]],
 q:{p:'auto f = [k]() { return ++k; }; ¿Compila?',o:['Sí, y suma uno a k','No: la copia no se puede cambiar','Sí, pero no hace nada'],ok:1,w:'Sin mutable, lo capturado por copia es constante.'}},
{k:[[0,{code:C3,hi:[]}],['this',{hi:[7],a:1,na:'this',da:'dirección'}],['datos',{A:1,pa:'A'}]]},
{k:[[0,{code:C5,hi:[]}],['devuelve',{hi:[3],b:1,nb:'f',K:1,pb:'K'}],['muere',{hi:[4],cK:'boom'}],['ventana',{hi:[7],bad:'b'}],['copia',{cK:'',bad:0,hi:[3]}]]},
{k:[[0,{code:C6,hi:[]}],['datos',{hi:[2],a:1,F:1,pa:'F'}],['operador',{hi:[4]}],['auto',{hi:[]}]]},
{k:[[0,{code:C7,hi:[],A:1,K:1,xK:['1']}],['cuenta',{hi:[2]}],['prueba',{hi:[4,5,6]}],['plantilla',{hi:[1]}],['igual',{hi:[9],c:1,dc:'0'}]],
 q:{p:'a es {1, 2, 3} y k vale 1. ¿Cuánto cuenta?',o:['3','1','2'],ok:2,w:'La lambda pregunta si cada número es mayor que 1.'}},
{k:[[0,{code:C7,hi:[5],A:1,K:1,xK:['1'],c:1,dc:'2',kA:['','x','x']}],['Resumen',{code:C1,hi:[3],c:0,A:0,xK:['5']}],['foto',{code:C2,hi:[2],a:1,F:1,pa:'F'}],['ventana',{hi:[3],b:1,pb:'K'}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,a:1,b:1,F:1,K:1,pa:'F',pb:'K'}]],q:'huecos'}
];
