const C1=['class vecnum {','    int {b:tamanyo_};','    double * {b:buffer_};','public:','    {c:// aquí van las piezas 2 a 8}','};   {c:// con punto y coma}'];
const C2=['    explicit vecnum(int {a:n})','        : {b:tamanyo_}{{a:n}},','          {b:buffer_}{new double[{a:n}]{}} {}','','    ~vecnum() {','        delete[] {b:buffer_};','    }'];
const C3=['    vecnum(const vecnum & {a:o})','        : {b:tamanyo_}{{a:o.tamanyo_}},','          {b:buffer_}{new double[{a:o.tamanyo_}]}','    {','        std::copy_n({a:o.buffer_}, {b:tamanyo_},','                    {b:buffer_});','    }'];
const C4=['    vecnum & operator=(const vecnum & {a:v}) {','        if (this == &{a:v}) { return *this; }','        double * {x:aux} = new double[{a:v.tamanyo_}];','        std::copy_n({a:v.buffer_}, {a:v.tamanyo_}, {x:aux});','        delete[] {b:buffer_};','        {b:buffer_} = {x:aux};','        {b:tamanyo_} = {a:v.tamanyo_};','        return {b:*this};','    }'];
const C5=['    vecnum(vecnum && {a:v}) noexcept','        : {b:tamanyo_}{{a:v.tamanyo_}},','          {b:buffer_}{{a:v.buffer_}}','    {','        {a:v.tamanyo_} = 0;','        {a:v.buffer_} = nullptr;','    }'];
const C6=['    vecnum & operator=(vecnum && {a:v}) noexcept {','        if (this == &{a:v}) { return *this; }','        delete[] {b:buffer_};','        {b:tamanyo_} = {a:v.tamanyo_};','        {b:buffer_} = {a:v.buffer_};','        {a:v.tamanyo_} = 0;','        {a:v.buffer_} = nullptr;','        return {b:*this};','    }'];
const C7=['    int tamanyo() const { return {b:tamanyo_}; }','','    double operator[](int {a:i}) const {','        return {b:buffer_}[{a:i}];','    }','    double & operator[](int {a:i}) {','        return {b:buffer_}[{a:i}];','    }','};   {c:// fin de la clase}'];
const C8=['vecnum operator+(const vecnum & {a:a},','                 const vecnum & {b:b}) {','    vecnum {x:r}{{a:a}.tamanyo()};','    for (int i = 0; i < {a:a}.tamanyo(); ++i) {','        {x:r}[i] = {a:a}[i] + {b:b}[i];','    }','    return {x:r};','}'];
const C9=['std::ostream & operator<<(std::ostream & {x:os},','                          const vecnum & {a:v}) {','    for (int i = 0; i < {a:v}.tamanyo(); ++i) {','        {x:os} << {a:v}[i] << " ";','    }','    return {x:os};','}'];
const C10=['int main() {','    vecnum {a:a}{3};','    {a:a}[1] = 7;','    vecnum {b:b}{{a:a}};','    vecnum {x:c}{std::move({a:a})};','    std::cout << {b:b} << {x:c};  {c:// 0 7 0 0 7 0}','}'];
const CODES=[C1,C2,C3,C4,C5,C6,C7,C8,C9,C10];
const L={lugar:'La clase entera',zonas:['Tu hoja','Piezas'],
 objs:{h:[58.5,'x','piezas escritas'],a:[30,'a'],b:[58.5,'b'],c:[87,'x']},
 blks:{P:[30,'nacer y morir','b',3,3,true],Q:[58.5,'copiar y mover','a',4,4,true],R:[87,'usarla','x',3,3,true],A:[30,'0x5f20','a',3],B:[58.5,'0x7c80','b',3]},
 def:{code:C1,nh:'vecnum',dh:'0 de 9',xP:['?','?','?'],xQ:['?','?','?','?'],xR:['?','?','?'],da:'0x5f20',db:'0x7c80',dc:'0x5f20',xA:['0','0','0'],xB:['0','7','0']},portada:{h:1,P:1,Q:1,R:1},
 huecos:['class vecnum { int tamanyo_; double * buffer_;','public:','  ~vecnum() { ⟦delete[]|devolver la fila⟧ buffer_; }','  vecnum(⟦const vecnum &|qué entra al copiar⟧ o);','  vecnum & operator=(const vecnum & v);','  vecnum(⟦vecnum &&|qué entra al mover⟧ v) ⟦noexcept|promesa⟧;','  int tamanyo() ⟦const|solo mira⟧ { return tamanyo_; }','  double ⟦&|deja escribir⟧ operator[](int i);','};'],
 pista:'Copiar mira al otro sin tocarlo: const y un &. Mover lo vacía: dos && y sin const.'};
const H={h:1,P:1,Q:1,R:1};
const P1={...H,xP:['datos','?','?']};
const P3={...H,xP:['datos','crear','borrar']};
const Q1={...P3,xQ:['copia','?','?','?']};
const Q2={...P3,xQ:['copia','copia\u00a0=','?','?']};
const Q3={...P3,xQ:['copia','copia\u00a0=','mover','?']};
const Q4={...P3,xQ:['copia','copia\u00a0=','mover','mover\u00a0=']};
const R1={...Q4,xR:['[ ]','?','?']};
const R2={...Q4,xR:['[ ]','+','?']};
const R3={...Q4,xR:['[ ]','+','<<']};
const S=[
{k:[[0,{...H,hi:[]}],['nueve',{hi:[1,2,3,4,5,6]}]]},
{k:[[0,{...H,hi:[1]}],['tamaño',{hi:[2]}],['puntero',{hi:[3]}],['public',{hi:[4,5]}],['punto',{hi:[6],xP:['datos','?','?'],dh:'1 de 9'}]]},
{k:[[0,{...P1,dh:'1 de 9',code:C2,hi:[1]}],['tamaño',{hi:[2]}],['puntero',{hi:[3]}],['tres',{hi:[5],xP:['datos','crear','?'],dh:'2 de 9'}],['delete',{hi:[6]}],['corchetes',{xP:['datos','crear','borrar'],dh:'3 de 9'}]]},
{k:[[0,{...P3,dh:'3 de 9',code:C3,hi:[1]}],['Copias',{hi:[2]}],['alquilas',{hi:[3]}],['números',{hi:[5,6]}],['hasta',{xQ:['copia','?','?','?'],dh:'4 de 9'}]],
 q:{p:'¿Qué pasa si te olvidas del & en la copia?',o:['Va más lento, pero funciona','Se llamaría a sí misma sin fin','Copia solo la dirección'],ok:1,w:'Para meter o por valor habría que copiarlo, y copiar es justo esta función. Por eso el compilador ni lo deja pasar.'}},
{k:[[0,{...Q1,dh:'4 de 9',code:C4,hi:[1]}],['mismo',{hi:[2]}],['pedir',{hi:[3]}],['copiar',{hi:[4]}],['soltar',{hi:[5]}],['apuntar',{hi:[6]}],['tamaño',{hi:[7]}],['devolver',{hi:[8],xQ:['copia','copia\u00a0=','?','?'],dh:'5 de 9'}]]},
{k:[[0,{...Q2,dh:'5 de 9',code:C5,hi:[1]}],['quedas',{hi:[2,3]}],['blanco',{hi:[5,6]}],['nulo',{xQ:['copia','copia\u00a0=','mover','?'],dh:'6 de 9'}]]},
{k:[[0,{...Q3,dh:'6 de 9',code:C6,hi:[1]}],['Compruebas',{hi:[2]}],['sueltas',{hi:[3]}],['coges',{hi:[4,5]}],['blanco',{hi:[6,7]}],['Aquí',{hi:[],xQ:['copia','copia\u00a0=','mover','mover\u00a0='],dh:'7 de 9'}]],
 q:{p:'¿Por qué aquí no pides memoria con new?',o:['Porque se pide sola','Porque te quedas con la del otro','Porque la pide el destructor'],ok:1,w:'El trastero del otro ya está lleno. Coges su papel y a él se lo dejas en blanco.'}},
{k:[[0,{...Q4,dh:'7 de 9',code:C7,hi:[]}],['tamaño',{hi:[1]}],['copia',{hi:[3,4,5]}],['casilla',{hi:[6,7,8]}],['cierra',{hi:[9],xR:['[ ]','?','?'],dh:'8 de 9'}]]},
{k:[[0,{...R1,dh:'8 de 9',code:C8,hi:[1,2]}],['tercero',{hi:[3]}],['rellena',{hi:[4,5,6]}],['devuelve',{hi:[7]}],['botones',{hi:[3,4,5],xR:['[ ]','+','?']}]]},
{k:[[0,{...R2,dh:'8 de 9',code:C9,hi:[1,2]}],['escribe',{hi:[3,4,5]}],['devuelve',{hi:[6]}],['completo',{hi:[],xR:['[ ]','+','<<'],dh:'9 de 9'}]]},
{k:[[0,{code:C10,hi:[]}],['Nace',{hi:[2],a:1,A:1,pa:'A'}],['siete',{hi:[3],xA:['0','7','0']}],['nace',{hi:[4],b:1,B:1,pb:'B'}],['queda',{hi:[5],c:1,pc:'A'}],['vacía',{pa:0,da:'nullptr'}],['cerrar',{hi:[7]}]],
 q:{p:'¿En qué orden mueren?',o:['a, b, c','c, b, a','b, c, a'],ok:1,w:'El último que nace es el primero que muere: c, luego b y al final a. a tiene un puntero nulo, así que no devuelve nada.'}},
{k:[[0,{...R3,dh:'9 de 9',hi:[]}],['punto',{hi:[6]}],['corchetes',{code:C2,hi:[6]}],['copia',{code:C3,hi:[1]}],['Devolver',{code:C4,hi:[8]}],['vaciar',{code:C5,hi:[5,6]}],['próxima',{hi:[]}]]},
{k:[[0,{...R3,dh:'9 de 9',code:null}]],q:'huecos'}
];
