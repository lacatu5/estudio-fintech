const C1=['vecnum {a:a}{3};      {c:// tres casillas: 1 2 3}','{','    vecnum {b:b}{{a:a}};','    {b:b}[0] = 9;','}   {c:// aquí muere }{b:b}','{c:// y al final muere }{a:a}'];
const C2=['vecnum(const vecnum & {a:o})','    : {b:tamanyo_}{{a:o.tamanyo_}},','      {b:buffer_}{new double[{a:o.tamanyo_}]}','{','    std::copy_n({a:o.buffer_}, {b:tamanyo_},','                {b:buffer_});','}'];
const CODES=[C1,C2];
// objs: fila en %, color. blks: fila en %, dirección, color, casillas.
const L={objs:{a:[36,'a'],b:[78,'b']},blks:{A:[36,'0x5f20','a',3],B:[78,'0x7c80','b',3]},
 def:{code:C1,xA:['1','2','3'],db:'?'},portada:{a:1,A:1,pa:'A',da:'0x5f20'},
 huecos:['vecnum(const vecnum & {a:o})','    : {b:tamanyo_}{{a:o.tamanyo_}},','      {b:buffer_}{new double[⟦o.tamanyo_¦tamanyo_|cuántos elementos⟧]}','{','    std::copy_n(⟦o.buffer_|desde dónde⟧, {b:tamanyo_},','                ⟦buffer_|hasta dónde⟧);','}'],
 pista:'Azul es o, el original. Naranja es este objeto, el nuevo.'};
const NEW={code:C2,na:'o',nb:'este',a:1,b:1,A:1,pa:'A',da:'0x5f20',xA:['9','2','3'],cA:'',bad:0};
// k: [segundo o palabra ('uno/2' = segunda vez que se dice), cambios]
const S=[
{k:[[0,{hi:[],a:1,A:1,da:'0x5f20'}],['papel',{pa:'A'}],['Aquí',{hi:[1]}],['creamos',{hi:[3],b:1}]],
 q:{p:'¿Qué se copia en b?',o:['Los tres números, a un bloque nuevo','La dirección que guarda el puntero','Nada: b queda vacío'],ok:1,w:'Sin constructor de copia se copia dato a dato, y uno de los datos es el puntero.'}},
{k:[[0,{hi:[3],a:1,b:1,pa:'A',A:1,da:'0x5f20'}],['fotocopia',{db:'0x5f20'}],['miran',{pb:'A'}],['cambio',{hi:[4]}]],
 q:{p:'Después de b[0] = 9, ¿cuánto vale a[0]?',o:['1','9','El programa no compila'],ok:1,w:'Solo hay un bloque. Escribir por b es escribir en los datos de a.'}},
{k:[[0,{hi:[4],a:1,b:1,pa:'A',pb:'A',A:1,da:'0x5f20',db:'0x5f20'}],['nueve',{xA:['9','2','3'],by:'A'}],['cierra',{hi:[5],by:0}],['devuelve',{cA:'free'}],['Después',{b:0,pb:0}],['muere/2',{hi:[6]}]],
 q:{p:'Muere a y su destructor hace delete[]. ¿Qué pasa?',o:['Nada, ya estaba libre','Una fuga de memoria','Libera dos veces el mismo bloque'],ok:2,w:'a no sabe que b ya lo liberó: su puntero sigue apuntando ahí.'}},
{k:[[0,{hi:[6],a:1,pa:'A',bad:'a',A:1,da:'0x5f20',xA:['9','2','3'],cA:'free'}],['otra',{cA:'boom'}],['fallo',{hi:[3]}]]},
{k:[[0,{...NEW,hi:[1]}],['alquilar',{hi:[3],B:1}],['tamaño',{hi:[2,3]}],['original/2',{by:'A'}],['nuevo',{by:0,pb:'B',db:'0x7c80'}]]},
{k:[[0,{...NEW,hi:[5,6],B:1,pb:'B',db:'0x7c80'}],['números',{xB:['9','?','?']}],['uno',{xB:['9','2','?']}],['uno/2',{xB:['9','2','3']}],['Ahora',{hi:[]}],['cambias',{xB:['7','2','3'],by:'B'}],['morir',{by:0}],['devuelve',{cB:'free',pb:0,b:0}],['resuelto',{cA:'free',pa:0,a:0}]]},
{k:[[0,{...NEW,B:1,pb:'B',db:'0x7c80',xB:['9','2','3'],hi:[1]}],['llamar',{hi:[1,2,3]}],['const',{hi:[1]}],['miramos',{by:'A'}]]},
{k:[[0,{...NEW,B:1,pb:'B',db:'0x7c80',xB:['9','2','3'],hi:[]}],['alquilar',{hi:[3]}],['números',{hi:[5,6]}],['existía',{hi:[]}]]},
{k:[[0,{...NEW,code:null,B:1,pb:'B',db:'0x7c80',xB:['9','2','3']}]],q:'huecos'}
];
