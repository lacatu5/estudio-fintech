const C1=['vecnum {a:a}{3};      {c:// 1 2 3}','vecnum {b:b}{std::move({a:a})};'];
const C2=['vecnum(vecnum && {a:v}) noexcept','    : {b:tamanyo_}{{a:v.tamanyo_}},','      {b:buffer_}{{a:v.buffer_}}','{','    {a:v.tamanyo_} = 0;','    {a:v.buffer_} = nullptr;','}'];
const C3=['vecnum {a:a}{3};      {c:// 1 2 3}','vecnum {b:b}{2};      {c:// 7 8}','','{b:b} = std::move({a:a});'];
const C4=['vecnum & operator=(vecnum && {a:v}) noexcept {','    if (this == &{a:v}) { return *this; }','    delete[] {b:buffer_};','    {b:tamanyo_} = {a:v.tamanyo_};','    {b:buffer_} = {a:v.buffer_};','    {a:v.tamanyo_} = 0;','    {a:v.buffer_} = nullptr;','    return *this;','}'];
const CODES=[C1,C2,C3,C4];
const L={objs:{a:[30,'a'],b:[58.5,'b']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',2],T:[87,'tamanyo_ de cada uno','x',2,3,true]},
 def:{code:C1,xA:['1','2','3'],xB:['7','8'],xT:['a: 3','b: ?'],kT:['a','b'],da:'0x5f20',db:'?'},portada:{a:1,A:1,pa:'A',T:1},
 huecos:['vecnum(vecnum ⟦&&|qué referencia permite robar⟧ v) ⟦noexcept|qué promete⟧','    : tamanyo_{v.tamanyo_},','      buffer_{⟦v.buffer_|qué puntero se queda⟧}','{','    v.tamanyo_ = ⟦0|tamaño del vaciado⟧;','    v.buffer_ = ⟦nullptr¦NULL¦0|puntero del vaciado⟧;','}'],
 pista:'Azul es v, el que se vacía. Naranja es este objeto, el que se queda con el bloque.'};
const UNO={a:1,A:1,pa:'A',T:1};
const CON={...UNO,code:C2,na:'v',nb:'este'};
const DOS={a:1,b:1,A:1,B:1,T:1,pa:'A',pb:'B',db:'0x7c80',xT:['a: 3','b: 2']};
const ASI={...DOS,code:C4,na:'v',nb:'este'};
const S=[
{k:[[0,{hi:[1],...UNO}],['Queremos',{b:1}],['escribimos',{hi:[2]}]],
 q:{p:'¿Qué hace std::move(a) por sí solo?',o:['Pasa los números a b','Nada en memoria: solo da permiso','Borra a'],ok:1,w:'std::move no toca la memoria. Solo dice que de a se puede robar. El trabajo lo hace el constructor de movimiento.'}},
{k:[[0,{...CON,hi:[1]}],['robo',{b:1}],['ampersand',{hi:[1]}],['tamaño',{hi:[2],xT:['a: 3','b: 3']}],['dirección',{hi:[3],db:'0x5f20'}],['memoria',{pb:'A'}],['punteros',{hi:[]}]],
 q:{p:'Si lo dejamos así, ¿qué pasa al morir?',o:['Nada, cada uno borra lo suyo','Se pierde el bloque','El mismo bloque se libera dos veces'],ok:2,w:'a y b guardan la misma dirección. Los dos destructores harían delete[] sobre el mismo bloque.'}},
{k:[[0,{...CON,b:1,pb:'A',db:'0x5f20',xT:['a: 3','b: 3'],hi:[]}],['cero',{hi:[5],xT:['a: 0','b: 3']}],['nulo',{hi:[6],da:'nullptr',pa:0}],['morir',{hi:[]}],['noexcept',{hi:[1]}]]},
{k:[[0,{...CON,b:1,pa:'A',pb:'A',da:'0x5f20',db:'0x5f20',xT:['a: 3','b: 3'],hi:[6]}],['cambia',{da:'nullptr',pa:0,xT:['a: 0','b: 3']}],['distinta',{by:'A'}],['corchetes',{by:0,hi:[]}]]},
{k:[[0,{...DOS,code:C3,hi:[1,2]}],['siete',{by:'B'}],['Escribimos',{hi:[4],by:0}]],
 q:{p:'¿Qué hacemos con el bloque viejo de b?',o:['Soltarlo con delete[]','Nada: se libera solo','Soltar también el bloque de a'],ok:0,w:'b va a apuntar a otro sitio: si no sueltas lo viejo, es una fuga. El bloque de a no se toca, es el que b se queda.'}},
{k:[[0,{...ASI,hi:[1]}],['mismo',{hi:[2]}],['soltamos',{hi:[3],cB:'free',pb:0}],['tamaño',{hi:[4],xT:['a: 3','b: 3']}],['puntero',{hi:[5],db:'0x5f20',pb:'A'}],['vaciamos',{hi:[6,7],xT:['a: 0','b: 3'],da:'nullptr',pa:0}],['Devolvemos',{hi:[8]}]]},
{k:[[0,{a:1,A:1,pa:'A',da:'0x5f20',code:C4,na:'a',xT:['a: 3','b: -'],hi:[2]}],['borras',{hi:[3],cA:'free'}],['muerta',{hi:[5],bad:'a'}],['vacías',{hi:[6,7],bad:0,pa:0,da:'nullptr',xT:['a: 0','b: -']}],['pierden',{hi:[2]}]]},
{k:[[0,{...ASI,code:null,cB:'free',pa:0,da:'nullptr',pb:'A',db:'0x5f20',xT:['a: 0','b: 3']}]],q:'huecos'}
];
