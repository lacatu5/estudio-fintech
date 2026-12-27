const C1=['double posicion(int i) const {','    if (i < 0 || i >= {a:tamanyo_}) {','        throw std::out_of_range{"fuera"};','    }','    return {a:buffer_}[i];','}'];
const C2=['try {','    double x = {a:a}.posicion(5);','    std::cout << x;','} catch (const std::out_of_range & e) {','    std::cout << e.what();','}'];
const C3=['vecnum & operator=(const vecnum & {a:v}) {','    delete[] {b:buffer_};','    {b:tamanyo_} = {a:v.tamanyo_};','    {b:buffer_} = new double[{b:tamanyo_}];','    std::copy_n({a:v.buffer_}, {b:tamanyo_}, {b:buffer_});','    return *this;','}'];
const C4=['vecnum & operator=(const vecnum & {a:v}) {','    double * {x:aux} = new double[{a:v.tamanyo_}];','    std::copy_n({a:v.buffer_}, {a:v.tamanyo_}, {x:aux});','    delete[] {b:buffer_};','    {b:buffer_} = {x:aux};','    {b:tamanyo_} = {a:v.tamanyo_};','    return *this;','}'];
const C5=['~vecnum();   {c:// ya es noexcept sin ponerlo}','vecnum(vecnum && v) noexcept;','vecnum & operator=(vecnum && v) noexcept;','','void f() noexcept {','    throw 42;        {c:// se escapa de f}','}'];
const CODES=[C1,C2,C3,C4,C5];
const L={lugar:'Excepciones',zonas:['Objetos','Memoria y programa'],
 objs:{a:[30,'a'],b:[58.5,'b'],e:[87,'x','mensaje']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',2],N:[87,'0x9a40','b',3],F:[87,'quién está en marcha','x',3,3,true]},
 def:{code:C1,xA:['1','2','3'],xB:['7','8'],xF:['try','función','catch'],ne:'error',da:'0x5f20',db:'0x7c80',de:'fuera'},portada:{a:1,A:1,pa:'A',F:1},
 huecos:['if (i >= tamanyo_) {','    ⟦throw|lanzar el error⟧ std::out_of_range{"fuera"}; }','⟦try|abre la zona vigilada⟧ { a.posicion(5); }','⟦catch|quién recoge el error⟧ (const std::out_of_range & e) {}','{c:// operator=, con garantía fuerte}','double * aux = ⟦new|pide memoria⟧ double[v.tamanyo_];','std::copy_n(v.buffer_, v.tamanyo_, aux);','⟦delete[]|suelta lo viejo⟧ buffer_;','buffer_ = ⟦aux|a dónde apunta ahora⟧;'],
 pista:'Lanzar, vigilar y recoger. Y en la asignación: pedir, copiar, soltar, apuntar.'};
const UNO={a:1,A:1,pa:'A',F:1};
const DOS={a:1,b:1,A:1,B:1,pa:'A',pb:'B',na:'v',nb:'b'};
const BIEN={...DOS,code:C4,e:0,cB:'',N:0,xN:['?','?','?'],bad:0,mal:0};
const S=[
{k:[[0,{...UNO,hi:[1],kF:['','x','']}],['cinco',{hi:[2]}],['lanza',{hi:[3],e:1}]],
 q:{p:'¿Qué pasa con la línea del return?',o:['Se ejecuta y devuelve basura','No se ejecuta: la función se corta','Devuelve un cero'],ok:1,w:'throw corta la función en el acto. Nada de lo que viene detrás se ejecuta.'}},
{k:[[0,{...UNO,code:C2,hi:[2],e:1,kF:['','x','']}],['vigilada',{hi:[1],kF:['x','','']}],['salta',{hi:[3]}],['va',{hi:[4],kF:['','','x']}],['imprime',{hi:[5]}],['sigue',{hi:[],e:0,kF:['','','']}]]},
{k:[[0,{...UNO,code:C1,hi:[3],kF:['','x','']}],['dato',{hi:[5]}],['excepción',{hi:[3],e:1}],['recoge',{code:C2,hi:[4],kF:['','','x']}]]},
{k:[[0,{...DOS,code:C3,hi:[1]}],['borra',{hi:[2],cB:'free',bad:'b'}],['pide',{hi:[4]}],['lanza',{e:1,de:'bad_alloc',mal:'b'}]],
 q:{p:'new ha fallado. ¿Cómo queda b?',o:['Como estaba antes','Vacío y sin problema','Apuntando a memoria liberada'],ok:2,w:'El bloque viejo ya se borró y buffer_ sigue guardando su dirección. Además, tamanyo_ ya había cambiado.'}},
{k:[[0,{...DOS,code:C3,hi:[4],cB:'free',bad:'b',mal:'b',e:1,de:'bad_alloc'}],['destructor',{cB:'boom',hi:[]}],['Buen',{...BIEN,hi:[1]}],['pedir',{hi:[2],N:1}],['copiar',{hi:[3],xN:['1','2','3']}],['soltar',{hi:[4],cB:'free',pb:0}],['apuntar',{hi:[5,6],pb:'N',db:'0x9a40'}],['falla',{hi:[2],N:0,cB:'',pb:'B',db:'0x7c80',e:1,de:'bad_alloc'}]]},
{k:[[0,{...UNO,code:C5,hi:[],xF:['main','f','fin'],kF:['x','','']}],['noexcept',{hi:[2,3]}],['destructores',{hi:[1]}],['escapar',{hi:[6],e:1,de:'42',kF:['','x','']}]],
 q:{p:'La excepción quiere salir de f. ¿Qué pasa?',o:['El programa termina de golpe','No compila','Se ignora y se sigue'],ok:0,w:'Se llama a std::terminate y el programa muere. El compilador, como mucho, avisa.'}},
{k:[[0,{...BIEN,code:null,N:1,xN:['1','2','3'],pb:'N',db:'0x9a40',cB:'free'}]],q:'huecos'}
];
