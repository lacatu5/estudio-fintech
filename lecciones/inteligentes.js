const C1=['class vecnum {','    int tamanyo_;','    std::unique_ptr<double[]> {a:buffer_};','public:','    explicit vecnum(int n)','      : tamanyo_{n},','      buffer_{std::make_unique<double[]>(n)} {}','};           {c:// sin destructor}'];
const C2=['vecnum {a:a}{3};','vecnum {b:b}{{a:a}};             {c:// no compila}','vecnum {b:b}{std::move({a:a})};  {c:// sí compila}'];
const C3=['vecnum(vecnum && {a:o}) noexcept','    : {b:tamanyo_}{{a:o.tamanyo_}},','      {b:buffer_}{std::move({a:o.buffer_})}','{','    {a:o.tamanyo_} = 0;','}'];
const C4=['auto {a:p} = std::make_shared<vecnum>(3);','{','    auto {b:q} = {a:p};        {c:// otro dueño}','}                      {c:// aquí muere q}','{c:// al final muere p}'];
const CODES=[C1,C2,C3,C4];
const L={lugar:'Punteros inteligentes',objs:{a:[30,'a','dirección'],b:[58.5,'b','dirección'],t:[87,'x','tamanyo_']},blks:{A:[30,'0x5f20','a',3],C:[58.5,'contador de dueños','x',1]},
 def:{code:C1,xA:['1','2','3'],nt:'a'},portada:{a:1,A:1,pa:'A',da:'0x5f20'},
 huecos:['std::⟦unique_ptr|un solo dueño⟧<double[]> buffer_;','vecnum(vecnum && {a:o}) noexcept','    : tamanyo_{{a:o.tamanyo_}},','      buffer_{std::⟦move|traspasar⟧({a:o.buffer_})}','{ {a:o.tamanyo_} = ⟦0|qué queda en o⟧; }','','auto p = std::⟦make_shared|crear y contar⟧<vecnum>(3);','auto q = p;      {c:// dueños:} ⟦2|cuántos⟧'],
 pista:'unique es de uno solo, shared cuenta dueños. Mover traspasa la dirección.'};
const UNO={a:1,A:1,pa:'A',da:'0x5f20'};
const SH={code:C4,na:'p',nb:'q',a:1,A:1,pa:'A',da:'0x5f20',xA:['0','0','0'],C:1,xC:['1']};
const S=[
{k:[[0,{hi:[3],...UNO}],['dueño',{hi:[7]}],['destructor',{hi:[8]}],['números',{hi:[]}]],
 q:{p:'a muere y no hay destructor. ¿Qué pasa?',o:['Fuga: nadie hace delete[]','El bloque se libera solo','El programa no compila'],ok:1,w:'unique_ptr tiene su propio destructor, y ese hace el delete[] por ti.'}},
{k:[[0,{hi:[8],...UNO}],['libera',{cA:'free',pa:0,a:0}],['atrás',{code:C2,hi:[1],a:1,pa:'A',da:'0x5f20',cA:''}],['copiando',{hi:[2],b:1,db:'?'}]],
 q:{p:'vecnum b{a}; ¿Qué hace el compilador?',o:['Copia los tres números','Copia solo la dirección','Se niega: no compila'],ok:2,w:'unique_ptr no se puede copiar, así que vecnum tampoco.'}},
{k:[[0,{code:C2,hi:[2],...UNO,b:1,db:'?'}],['compila',{mal:'b'}],['mover',{mal:0,hi:[3]}],['dirección',{db:'0x5f20',pb:'A',da:'?',pa:0}]],
 q:{p:'Después de mover, ¿qué guarda a.buffer_?',o:['Nada: es nullptr','La misma dirección que b','Una copia de los números'],ok:0,w:'Mover traspasa la propiedad. Si a siguiera apuntando, habría dos dueños.'}},
{k:[[0,{code:C2,hi:[3],a:1,b:1,A:1,pb:'A',db:'0x5f20',da:'?'}],['nulo',{da:'nullptr'}],['tamaño',{code:C3,na:'o',nb:'este',hi:[2],t:1,dt:'3',nt:'o'}],['cero',{hi:[5],dt:'0'}],['Otro',{...SH,hi:[1],b:0,db:'',pb:0,t:0,C:0}],['contador',{C:1}],['copia',{hi:[3],b:1,pb:'A',db:'0x5f20',xC:['2']}]],
 q:{p:'q muere al cerrar la llave. ¿Se libera?',o:['Sí, porque q era dueño','No: p todavía lo usa','Se libera dos veces'],ok:1,w:'Solo se libera cuando el contador llega a cero.'}},
{k:[[0,{...SH,hi:[3],b:1,pb:'A',db:'0x5f20',xC:['2']}],['baja',{hi:[4],b:0,pb:0,xC:['1']}],['muere',{hi:[5],a:0,pa:0}],['cero',{xC:['0']}],['libera/2',{cA:'free'}]]},
{k:[[0,{...SH,hi:[1],b:1,pb:'A',db:'0x5f20',xC:['2']}],['solo',{C:0,b:0,pb:0}],['varios',{C:1,b:1,pb:'A'}],['cuenta',{hi:[3]}]]},
{k:[[0,{code:null,a:1,b:1,A:1,pa:'A',pb:'A',da:'0x5f20',db:'0x5f20'}]],q:'huecos'}
];
