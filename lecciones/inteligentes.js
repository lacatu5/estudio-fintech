const C1=['class vecnum {','    int tamanyo_;','    std::unique_ptr<double[]> {a:buffer_};','public:','    explicit vecnum(int n)','      : tamanyo_{n},','      buffer_{std::make_unique<double[]>(n)} {}','};           {c:// sin destructor}'];
const C2=['vecnum {a:a}{3};','vecnum {b:b}{{a:a}};             {c:// no compila}','vecnum {b:b}{std::move({a:a})};  {c:// sí compila}'];
const C3=['vecnum(vecnum && {a:o}) noexcept','    : {b:tamanyo_}{{a:o.tamanyo_}},','      {b:buffer_}{std::move({a:o.buffer_})}','{','    {a:o.tamanyo_} = 0;','}'];
const C5=['struct punto { double x, y; };','','auto {a:p} = std::make_unique<punto>(3.5, 4.2);','punto q = *{a:p};             {c:// abre la caja}','double x = {a:p}->x;          {c:// llega a lo de dentro}','punto * r = {a:p}.get();      {c:// solo la dirección}'];
const C6=['void guarda(std::unique_ptr<punto> {b:s}) {','    {c:// ahora es mío}','}   {c:// aquí se devuelve}','','auto {a:p} = std::make_unique<punto>(3.5, 4.2);','guarda({a:p});             {c:// no compila}','guarda(std::move({a:p}));  {c:// p queda nulo}'];
const C7=['vecnum(const vecnum & {a:o})','    : {b:tamanyo_}{{a:o.tamanyo_}},','      {b:buffer_}{','        std::make_unique<double[]>({a:o.tamanyo_})}','{','    std::copy_n({a:o.buffer_}.get(), {b:tamanyo_},','                {b:buffer_}.get());','}'];
const CODES=[C1,C2,C3,C5,C6,C7];
const L={lugar:'unique_ptr',objs:{a:[30,'a','dirección'],b:[58.5,'b','dirección'],t:[87,'x','tamanyo_']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',3]},
 def:{code:C1,xA:['1','2','3'],nt:'a'},portada:{a:1,A:1,pa:'A',da:'0x5f20'},
 huecos:['std::⟦unique_ptr|un solo dueño⟧<double[]> buffer_;','explicit vecnum(int n) : tamanyo_{n},','  buffer_{std::⟦make_unique|crear⟧<double[]>(n)} {}','','vecnum(vecnum && {a:o}) noexcept','    : tamanyo_{{a:o.tamanyo_}},','      buffer_{std::⟦move|traspasar⟧({a:o.buffer_})}','{ {a:o.tamanyo_} = ⟦0|qué queda en o⟧; }','double * d = buffer_.⟦get|solo la dirección⟧();'],
 pista:'Se crea con make_unique, no se copia, y mover traspasa la dirección. El tamaño del otro hay que ponerlo a cero a mano.'};
const UNO={a:1,A:1,pa:'A',da:'0x5f20'};
const PU={code:C5,na:'p',a:1,A:1,pa:'A',da:'0x5f20',xA:['3.5','4.2','·']};
const S=[
{k:[[0,{hi:[],a:1,A:1,da:'0x5f20',pa:'A'}],['fuga',{a:0,pa:0,cA:'leak'}],['revienta',{a:1,pa:'A',cA:'boom'}],['unique_ptr',{cA:'',hi:[3]}],['dueño',{by:'A'}]]},
{k:[[0,{hi:[],...UNO}],['ahora',{hi:[3]}],['destructor',{hi:[8]}],['números/2',{hi:[]}]],
 q:{p:'El vector muere y no hay destructor escrito.',o:['Fuga: nadie hace delete[]','El bloque se libera solo','El programa no compila'],ok:1,w:'unique_ptr tiene su propio destructor, y ese hace el delete[] por ti.'}},
{k:[[0,{hi:[8],...UNO}],['delete',{hi:[3],cA:'free',pa:0,a:0}],['regla',{hi:[]}]]},
{k:[[0,{hi:[7],...UNO,A:0,pa:0,da:'?'}],['casillas',{A:1,xA:['0','0','0']}],['dueño',{pa:'A',da:'0x5f20'}]]},
{k:[[0,{...PU,hi:[3]}],['datos',{hi:[1]}],['asterisco',{hi:[4]}],['flecha',{hi:[5],kA:['b']}],['get',{hi:[6],kA:[]}],['nunca',{b:1,nb:'r',db:'0x5f20',pb:'A',bad:'b'}]]},
{k:[[0,{code:C2,hi:[1],...UNO}],['copiando',{hi:[2],b:1,db:'?'}],['dos',{pb:'A',bad:'b'}]],
 q:{p:'vecnum b{a}; ¿Qué hace el compilador?',o:['Copia los tres números','Copia solo la dirección','Se niega: no compila'],ok:2,w:'unique_ptr no se puede copiar, así que vecnum tampoco.'}},
{k:[[0,{code:C2,hi:[2],...UNO,b:1,db:'?',mal:'b'}],['escribes',{code:C7,mal:0,hi:[1,2]}],['trastero',{hi:[3,4],B:1,pb:'B',db:'0x7c80',xB:['0','0','0']}],['copias',{hi:[6,7],xB:['1','2','3']}]]},
{k:[[0,{code:C2,hi:[3],...UNO,b:1,db:'?'}],['papel',{db:'0x5f20',pb:'A',da:'?',pa:0}],['nulo',{da:'nullptr'}]]},
{k:[[0,{code:C3,na:'o',nb:'este',hi:[2],a:1,b:1,A:1,pb:'A',db:'0x5f20',da:'nullptr',nt:'o'}],['tamaño',{t:1,dt:'3'}],['ninguna',{mal:'t'}],['puntero',{hi:[3]}],['cero',{hi:[5],mal:0,dt:'0'}]],
 q:{p:'¿Por qué hay que poner tamanyo_ a cero?',o:['Mover un int solo lo copia','unique_ptr lo exige','Para que no haya fuga'],ok:0,w:'El puntero se vacía solo al moverlo. El entero no: si no lo pones a cero, el objeto miente sobre su tamaño.'}},
{k:[[0,{...PU,code:C6,hi:[1]}],['mío',{hi:[2]}],['stdmove',{hi:[7],b:1,nb:'s',db:'0x5f20',pb:'A',pa:0,da:'nullptr'}],['devuelve',{hi:[3],cA:'free',b:0,pb:0}],['mirar',{hi:[]}]]},
{k:[[0,{...UNO,hi:[3]}],['Limpia',{hi:[8]}],['copia',{code:C2,hi:[2]}],['mueve',{hi:[3]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...UNO}]],q:'huecos'}
];
