const C1=['double posicion(int i) const {','    if (i < 0 || i >= {a:tamanyo_}) {','        throw std::out_of_range{"fuera"};','    }','    return {a:buffer_}[i];','}'];
const C2=['try {','    double x = {a:a}.posicion(5);','    std::cout << x;','} catch (const std::out_of_range & e) {','    std::cout << e.what();','}'];
const C3=['vecnum & operator=(const vecnum & {a:v}) {','    delete[] {b:buffer_};','    {b:tamanyo_} = {a:v.tamanyo_};','    {b:buffer_} = new double[{b:tamanyo_}];','    std::copy_n({a:v.buffer_}, {b:tamanyo_}, {b:buffer_});','    return *this;','}'];
const C4=['vecnum & operator=(const vecnum & {a:v}) {','    double * {x:aux} = new double[{a:v.tamanyo_}];','    std::copy_n({a:v.buffer_}, {a:v.tamanyo_}, {x:aux});','    delete[] {b:buffer_};','    {b:buffer_} = {x:aux};','    {b:tamanyo_} = {a:v.tamanyo_};','    return *this;','}'];
const C5=['~vecnum();   {c:// ya es noexcept sin ponerlo}','vecnum(vecnum && v) noexcept;','vecnum & operator=(vecnum && v) noexcept;','','void f() noexcept {','    throw 42;        {c:// se escapa de f}','}'];
const C6=['void f() {',"    chivato {a:a}{'a'};","    chivato {b:b}{'b'};",'    throw std::runtime_error{" fallo"};',"    chivato {x:c}{'c'};",'}','try { f(); } catch (const std::exception & e) {','    std::cout << e.what();','}'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'Excepciones',zonas:['Objetos','Memoria y programa'],
 objs:{a:[30,'a'],b:[58.5,'b'],e:[87,'x','mensaje']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',2],N:[87,'0x9a40','b',3],F:[87,'quién está en marcha','x',3,3,true],V:[30,'objetos vivos','x',3,3,true]},
 def:{code:C1,xA:['1','2','3'],xB:['7','8'],xF:['try','función','catch'],xV:['?','?','?'],kV:['a','b','x'],ne:'error',da:'0x5f20',db:'0x7c80',de:'fuera'},portada:{a:1,A:1,pa:'A',F:1},
 huecos:['if (i >= tamanyo_) {','    ⟦throw|lanzar el error⟧ std::out_of_range{"fuera"}; }','⟦try|abre la zona vigilada⟧ { a.posicion(5); }','⟦catch|quién recoge el error⟧ (const std::out_of_range & e) {}','{c:// operator=, con garantía fuerte}','double * aux = ⟦new|pide memoria⟧ double[v.tamanyo_];','std::copy_n(v.buffer_, v.tamanyo_, aux);','⟦delete[]|suelta lo viejo⟧ buffer_;','buffer_ = ⟦aux|a dónde apunta ahora⟧;'],
 pista:'Lanzar, vigilar y recoger. Y en la asignación: pedir, copiar, soltar, apuntar.'};
const UNO={a:1,A:1,pa:'A',F:1};
const DOS={a:1,b:1,A:1,B:1,pa:'A',pb:'B',na:'v',nb:'b'};
const BIEN={...DOS,code:C4,e:0,cB:'',N:0,xN:['?','?','?'],bad:0,mal:0};
const S=[
{k:[[0,{...UNO,hi:[]}],['Pedimos',{hi:[1]}],['lanza',{hi:[3],kF:['','x','']}],['alarma',{e:1}]]},
{k:[[0,{...UNO,hi:[3],e:1,kF:['','x','']}],['detrás',{hi:[5]}],['sale',{hi:[]}],['Primero',{kF:['x','','']}]]},
{k:[[0,{...UNO,code:C2,e:0,hi:[]}],['try',{hi:[1],kF:['x','','']}],['catch',{hi:[4]}],['alarma',{hi:[2],e:1,kF:['','x','']}],['resto',{hi:[3]}],['seguimos',{hi:[4],kF:['','','x']}],['Escribe',{hi:[5]}],['vivo',{e:0,kF:['','',''],hi:[]}]],
 q:{p:'a.posicion(5) lanza. ¿Se escribe x?',o:['Sí, con un cero','No: se salta esa línea','Sí, después del catch'],ok:1,w:'Desde que salta la excepción, el resto del try no se ejecuta.'}},
{k:[[0,{...UNO,code:C2,hi:[4],e:1,kF:['','','x']}],['perder',{mal:'e'}],['examen',{mal:0}]]},
{k:[[0,{...UNO,code:C2,hi:[],e:1,kF:['','x','']}],['destruye',{hi:[2]}],['trastero',{cA:'free',pa:0,a:0}],['suelto',{a:1,na:'p',da:'suelto',pa:0,cA:'leak'}]]},
{k:[[0,{code:C6,hi:[1],V:1,F:1,kF:['','x','']}],['Nace',{hi:[2],xV:['a','?','?']}],['nace',{hi:[3],xV:['a','b','?']}],['alarma',{hi:[4]}],['siquiera',{hi:[5]}],['destruyen',{hi:[4],xV:['a','?','?']}],['revés',{xV:['?','?','?'],kF:['','','x'],hi:[7,8,9]}]],
 q:{p:'¿Qué sale por pantalla?',o:['+a+b fallo','+a+b fallo-b-a','+a+b-b-a fallo'],ok:2,w:'Primero mueren b y a, en ese orden, y solo después entra el catch y escribe el mensaje. c nunca nació.'}},
{k:[[0,{...UNO,code:C5,hi:[],xF:['main','f','fin'],e:1,de:'42',kF:['','x','']}],['arriba',{kF:['x','','']}],['golpe',{kF:['','','x'],mal:'e'}],['destructor',{hi:[1]}]]},
{k:[[0,{...DOS,code:C3,hi:[1]}],['soltamos',{hi:[2],cB:'free',bad:'b'}],['pedimos',{hi:[4]}],['lanza',{e:1,de:'bad_alloc',mal:'b'}]],
 q:{p:'new ha fallado. ¿Cómo queda b?',o:['Como estaba antes','Vacío y sin problema','Apuntando a memoria liberada'],ok:2,w:'El bloque viejo ya se borró y buffer_ sigue guardando su dirección. Además, tamanyo_ ya había cambiado.'}},
{k:[[0,{...DOS,code:C3,hi:[2],cB:'free',bad:'b',mal:'b',e:1,de:'bad_alloc'}],['muera',{cB:'boom'}],['básica',{hi:[]}]]},
{k:[[0,{...BIEN,hi:[]}],['pedir',{hi:[2],N:1}],['copiar',{hi:[3],xN:['1','2','3']}],['soltar',{hi:[4],cB:'free',pb:0}],['apuntar',{hi:[5,6],pb:'N',db:'0x9a40'}],['falla',{hi:[2],N:0,cB:'',pb:'B',db:'0x7c80',e:1,de:'bad_alloc'}],['fuerte',{hi:[]}]]},
{k:[[0,{...UNO,code:C5,hi:[]}],['noexcept',{hi:[2,3]}],['destructores',{hi:[1]}],['movimientos',{hi:[2,3]}],['menos',{hi:[],F:1,xF:['básica','fuerte','nothrow'],kF:['x','','']}],['fuerte',{kF:['x','x','']}],['no/2',{kF:['x','x','x']}]]},
{k:[[0,{...UNO,code:C5,hi:[5],xF:['main','f','fin'],kF:['','x','']}],['lanzando',{hi:[6],e:1,de:'42'}],['golpe',{kF:['','','x'],mal:'e'}]],
 q:{p:'f es noexcept y lanza. En main hay un catch.',o:['El catch la recoge','El programa termina de golpe','No compila'],ok:1,w:'Se llama a std::terminate antes de llegar al catch. El compilador, como mucho, avisa.'}},
{k:[[0,{...UNO,hi:[3]}],['catch',{code:C2,hi:[4]}],['básica',{code:C3,hi:[],F:1,xF:['básica','fuerte','nothrow'],kF:['x','','']}],['Fuerte',{code:C4,kF:['x','x','']}],['no',{code:C5,kF:['x','x','x'],hi:[2,3]}],['próxima',{hi:[]}]]},
{k:[[0,{...BIEN,code:null,N:1,xN:['1','2','3'],pb:'N',db:'0x9a40',cB:'free'}]],q:'huecos'}
];
