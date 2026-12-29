const C1=['vecnum {a:a}{3};      {c:// tres casillas: 1 2 3}','vecnum {b:b}{2};      {c:// dos casillas: 7 8}','','{b:b} = {a:a};'];
const C2=['vecnum & operator=(const vecnum & {a:v}) {','    if (this == &{a:v}) { return *this; }','    double * {x:aux} = new double[{a:v.tamanyo_}];','    std::copy_n({a:v.buffer_}, {a:v.tamanyo_}, {x:aux});','    delete[] {b:buffer_};','    {b:buffer_} = {x:aux};','    {b:tamanyo_} = {a:v.tamanyo_};','    return {b:*this};','}'];
const CODES=[C1,C2];
const L={objs:{a:[30,'a'],b:[58.5,'b'],x:[87,'x','puntero']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',2],N:[87,'0x9a40','b',3]},
 def:{code:C1,xA:['1','2','3'],xB:['7','8'],nx:'aux',da:'0x5f20',db:'0x7c80'},portada:{a:1,b:1,A:1,B:1,pa:'A',pb:'B'},
 huecos:['vecnum & operator=(const vecnum & {a:v}) {','    if (this == ⟦&v|con qué se compara this⟧) { return *this; }','    double * {x:aux} = new double[⟦v.tamanyo_|cuántos elementos⟧];','    std::copy_n({a:v.buffer_}, {a:v.tamanyo_}, {x:aux});','    delete[] ⟦buffer_|qué se suelta⟧;','    {b:buffer_} = ⟦aux|a dónde apunta ahora⟧;','    {b:tamanyo_} = {a:v.tamanyo_};','    return ⟦*this|qué se devuelve⟧;','}'],
 pista:'Azul es v, el de la derecha del igual. Naranja es este objeto, el que cambia.'};
const DOS={a:1,b:1,A:1,B:1,pa:'A',pb:'B'};
const FIN={...DOS,code:C2,na:'v',nb:'este',cB:'free',N:1,xN:['1','2','3'],pb:'N',db:'0x9a40'};
const S=[
{k:[[0,{hi:[1,2],...DOS}],['Escribimos',{hi:[4]}]],
 q:{p:'¿Qué pasa con el bloque viejo de b, el del 7 y el 8?',o:['Se libera solo','Se pierde: nadie puede liberarlo','Pasa a ser de a'],ok:1,w:'Al copiar encima el puntero de a, nadie guarda ya la dirección 0x7c80. No se puede hacer delete[] de lo que no sabes dónde está.'}},
{k:[[0,{hi:[4],...DOS}],['pierde',{db:'0x5f20',pb:'A'}],['Nadie',{cB:'leak'}],['miran',{by:'A'}],['escribimos',{...DOS,code:C2,hi:[1],na:'v',nb:'este',db:'0x7c80',cB:'',by:0}]]},
{k:[[0,{...DOS,code:C2,na:'v',nb:'este',hi:[]}],['pedir',{hi:[3]}],['copiar',{hi:[4]}],['soltar',{hi:[5]}],['apuntar',{hi:[6,7]}],['Pides',{hi:[3]}],['copias',{hi:[4]}],['sueltas',{hi:[5]}],['apuntas',{hi:[6,7]}],['soltar/2',{hi:[]}]],
 q:{p:'¿Por qué no soltar primero el viejo?',o:['Porque es más lento','Porque pedir el nuevo puede fallar','Da igual el orden'],ok:1,w:'Si new falla, lanza una excepción. Si ya habías soltado lo viejo, el objeto se queda apuntando a memoria liberada. Pidiendo primero, sigue intacto.'}},
{k:[[0,{...DOS,code:C2,na:'v',nb:'este',hi:[3]}],['pedimos',{N:1}],['provisional',{x:1,dx:'0x9a40',px:'N'}],['copiamos',{hi:[4]}],['números',{xN:['1','?','?']}],['uno',{xN:['1','2','?']}],['uno/2',{xN:['1','2','3']}]]},
{k:[[0,{...DOS,code:C2,na:'v',nb:'este',N:1,xN:['1','2','3'],x:1,dx:'0x9a40',px:'N',hi:[]}],['soltamos',{hi:[5],cB:'free',pb:0}],['apuntamos',{hi:[6],db:'0x9a40'}],['papel',{pb:'N',hi:[6,7]}]],
 q:{p:'¿Hay que hacer delete[] aux al final?',o:['Sí, cada new lleva su delete','No: ese bloque ahora es de este objeto','Solo si el tamaño cambia'],ok:1,w:'aux y buffer_ guardan la misma dirección. Borrar por aux sería borrar los datos de b. Ese delete[] lo hará el destructor.'}},
{k:[[0,{...FIN,x:1,dx:'0x9a40',px:'N',hi:[7]}],['desaparece',{x:0,px:0}],['queda',{B:0,by:'N'}],['devolvieras',{by:0,hi:[]}]]},
{k:[[0,{...FIN,B:0,hi:[]}],['primera',{hi:[2]}]],
 q:{p:'Dos vectores distintos guardan 1, 2 y 3. ¿this == &v?',o:['Sí: guardan lo mismo','No: son dos objetos','No compila'],ok:1,w:'Se comparan las direcciones, no los números. Son dos objetos en dos sitios.'}},
{k:[[0,{...FIN,B:0,hi:[8]}],['referencia',{hi:[1]}],['copia',{hi:[1,8]}]]},
{k:[[0,{...FIN,B:0,hi:[]}],['pedir',{hi:[3]}],['copiar',{hi:[4]}],['soltar',{hi:[5]}],['apuntar',{hi:[6,7]}],['seguro',{hi:[]}]]},
{k:[[0,{...FIN,code:null,B:0}]],q:'huecos'}
];
