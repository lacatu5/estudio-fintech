const C1=['class vecnum {','public:','    ~vecnum();','    vecnum(const vecnum & o);','    vecnum & operator=(const vecnum & o);','    vecnum(vecnum && o) noexcept;','    vecnum & operator=(vecnum && o) noexcept;','};'];
const C2=['class muestra {','    int {b:id_};','    vecnum {a:datos_};','public:','    muestra(int id, vecnum d)','        : {b:id_}{id}, {a:datos_}{std::move(d)} {}','};','muestra m2{m1};             {c:// copia}','muestra m3{std::move(m1)};  {c:// mueve}'];
const C3=['muestra(muestra && {b:m})','    : id_{{b:m}.id_},','      datos_{{b:m}.datos_} {}             {c:// copia}','','muestra(muestra && {b:m})','    : id_{{b:m}.id_},','      datos_{std::move({b:m}.datos_)} {}  {c:// mueve}'];
const C4=['class cerrojo {','public:','    cerrojo() = default;','    cerrojo(const cerrojo &) = delete;','    cerrojo & operator=(const cerrojo &) = delete;','};'];
const C5=['vecnum(std::initializer_list<double> l)','    : tamanyo_{static_cast<int>(l.size())},','      buffer_{new double[tamanyo_]} {','    std::copy(l.begin(), l.end(), buffer_);','}','','vecnum {a:a}(3);         {c:// tres casillas a cero}','vecnum {b:b}{7, 8};      {c:// un 7 y un 8}'];
const C6=['{c:// Sin constructor de lista}','vecnum {a:a}{3};      {c:// tres casillas a cero}','','{c:// Con constructor de lista}','vecnum {a:a}(3);      {c:// tres casillas a cero}','vecnum {b:b}{3};      {c:// una casilla con un 3}'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'Las cinco funciones',objs:{a:[30,'a','buffer_'],b:[58.5,'b','buffer_'],x:[87,'x','las cinco']},blks:{A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',3]},
 def:{code:C1,xA:['1','2','3'],nx:'vecnum'},portada:{a:1,A:1,pa:'A',x:1,dx:'5 de 5'},
 huecos:['class muestra {','    int id_;  vecnum datos_;','public:','    muestra(muestra && m)','      : id_{m.id_},datos_{⟦std::move|traspasar⟧(m.datos_)} {}','    muestra() = ⟦default|que la escriba C++⟧;','    muestra(const muestra &) = ⟦delete|prohibir la copia⟧;','    ⟦~muestra|destructor⟧() = default;','};'],
 pista:'default pide la versión automática y delete la prohíbe. Dentro del constructor de movimiento, cada dato se mueve con std::move.'};
const S=[
{k:[[0,{hi:[]}],['destructor',{hi:[3],x:1,dx:'1 de 5'}],['copia',{hi:[4,5],dx:'3 de 5'}],['movimiento',{hi:[6,7],dx:'5 de 5'}],['Hoy',{hi:[]}]]},
{k:[[0,{hi:[],x:1,dx:'gratis'}],['dato',{code:C2,hi:[2,3]}],['copia',{hi:[8]}],['mueve',{hi:[9]}],['números',{hi:[2]}]]},
{k:[[0,{hi:[],a:1,A:1,pa:'A',da:'0x5f20'}],['fotocopiar',{b:1,pb:'A',db:'0x5f20'}],['acaba',{cA:'boom'}],['regla',{hi:[3,4,5,6,7],cA:'',b:0,pb:0,x:1,dx:'5 de 5'}]],
 q:{p:'Tu clase hace new en el constructor. ¿Qué escribes?',o:['Solo el destructor','Las cinco','Ninguna'],ok:1,w:'Si gestionas memoria a mano, copiar y mover por defecto solo copian la dirección. Hacen falta las cinco.'}},
{k:[[0,{code:C2,hi:[1],nx:'muestra'}],['número',{hi:[2]}],['vecnum',{hi:[3],a:1,na:'datos_',A:1,pa:'A',da:'0x5f20'}],['nada',{x:1,dx:'0 de 5'}],['automática',{hi:[8],b:1,nb:'copia',B:1,pb:'B',db:'0x7c80',xB:['1','2','3']}],['cero',{hi:[]}]]},
{k:[[0,{hi:[],x:1,dx:'?'}],['destructor',{hi:[3]}],['copias',{hi:[4,5],dx:'3 de 5'}],['copia',{hi:[],a:1,A:1,pa:'A',da:'0x5f20',b:1,B:1,pb:'B',db:'0x7c80',xB:['1','2','3']}]],
 q:{p:'Clase con destructor propio y sin movimientos. std::move(a)...',o:['No compila','Mueve igual','Copia sin avisar'],ok:2,w:'Al declarar el destructor, los movimientos ya no se generan. Se usa el constructor de copia, que también acepta ese objeto.'}},
{k:[[0,{hi:[6,7],x:1,dx:'?'}],['prohibidas',{hi:[4,5],mal:'x',dx:'prohibida'}],['adivinar',{hi:[]}]]},
{k:[[0,{code:C3,hi:[1],b:1,nb:'m',B:1,pb:'B',db:'0x7c80',xB:['1','2','3']}],['Arriba',{hi:[1,2,3]}],['copia',{hi:[3],a:1,na:'nuevo',A:1,pa:'A',da:'0x5f20'}],['abajo',{hi:[5,6,7],A:0,pa:'B',da:'0x7c80'}],['cada',{hi:[7],pb:0,db:'nullptr'}]]},
{k:[[0,{code:C4,hi:[]}],['default',{hi:[3]}],['delete',{hi:[4,5]}],['intenta',{x:1,nx:'copiar',dx:'no',mal:'x'}]]},
{k:[[0,{code:C4,hi:[3],x:1,nx:'vacío',dx:'gratis'}],['escribes',{dx:'ya no',mal:'x'}],['pides',{dx:'= default',mal:0}]]},
{k:[[0,{code:C5,hi:[1]}],['lista',{hi:[8]}],['Pide',{hi:[2,3]}],['copia',{hi:[4],b:1,B:1,pb:'B',db:'0x7c80',xB:['7','8','·']}],['static_cast',{hi:[2]}]]},
{k:[[0,{code:C6,hi:[]}],['tres',{hi:[1,2],a:1,A:1,pa:'A',da:'0x5f20',xA:['0','0','0']}],['lista',{hi:[4]}],['sola',{hi:[6],b:1,B:1,pb:'B',db:'0x7c80',xB:['3','·','·']}],['paréntesis',{hi:[5]}]],
 q:{p:'Con constructor de lista, vecnum c{5}; tiene...',o:['Cinco casillas a cero','Una casilla con un 5','No compila'],ok:1,w:'Con llaves, si hay constructor de lista, gana ese: una lista de un solo número.'}},
{k:[[0,{code:C2,hi:[],x:1,nx:'muestra',dx:'0 de 5'}],['cinco/2',{code:C1,nx:'vecnum',dx:'5 de 5',hi:[3,4,5,6,7]}],['decides',{code:C4,hi:[3,4,5]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,x:1,nx:'muestra',dx:'0 de 5'}]],q:'huecos'}
];
