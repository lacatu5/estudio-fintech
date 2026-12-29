const C1=['std::vector<double> {a:v}{5, 2, 8};','auto {b:it} = {a:v}.begin();','std::cout << *{b:it};    {c:// 5}','++{b:it};                {c:// ahora señala el 2}','auto {x:fin} = {a:v}.end();'];
const C2=['std::array<int, 3> a;   {c:// tamaño fijo}','std::vector<int> v;     {c:// crece por el final}','std::deque<int> d;      {c:// por los dos lados}','std::list<int> l;       {c:// enlazada}','std::set<int> s;        {c:// ordenado, sin repetir}','std::map<std::string, int> m;  {c:// clave y valor}','std::stack<int> p;      {c:// pila}','std::queue<int> q;      {c:// cola}'];
const C2b=['std::vector<double> {a:v};','{a:v}.reserve(4);        {c:// capacidad 4, tamaño 0}','{a:v}.push_back(5);      {c:// tamaño 1}','{a:v}.push_back(2);','{a:v}.push_back(8);      {c:// tamaño 3}','std::cout << {a:v}.size() << {a:v}.capacity();'];
const C1b=['for (auto {b:it} = {a:v}.begin(); {b:it} != {a:v}.end(); ++{b:it}) {','    std::cout << *{b:it};','}','{a:v}[7];      {c:// no vigila: prohibido}','{a:v}.at(7);   {c:// lanza una excepción}'];
const C3=['std::vector<double> {a:v}{2, 5, 8}; {c:// lleno}','auto {b:it} = {a:v}.begin();','{a:v}.push_back(9);       {c:// no cabe}','std::cout << *{b:it};','{b:it} = {a:v}.begin();'];
const C3b=[...C3.slice(0,3),C3[3]+'     {c:// mal}',C3[4]+'         {c:// bien}'];
const C5=['std::vector<double> {a:v}{2, 5, 8};','auto {b:it} = {a:v}.begin() + 1;   {c:// el 5}','{b:it} = {a:v}.erase({b:it});          {c:// ahora, el 8}'];
const C4=['std::map<std::string, int> veces;','for (std::string p : {"sol","mar","sol"}) {','    ++veces[p];','}','for (const auto & [clave, n] : veces) {','    std::cout << clave << " " << n << "\\n";','}','if (veces.find("luna") == veces.end()) { }'];
const CODES=[C1,C2,C2b,C1b,C3,C3b,C4,C5];
const L={lugar:'Contenedores',zonas:['Iteradores','Montón'],objs:{i:[36,'b','iterador'],f:[78,'x','iterador']},blks:{V:[36,'0x5f20','a',3],E:[78,'end(): aquí no hay nada','x',1],W:[78,'0x9a40','b',6,6],M:[36,'map veces, por clave','a',2,2,true],K:[36,'capacidad 4','a',4],F:[57,'familias','x',3,3,true]},
 def:{code:C1,ni:'it',nf:'fin',xV:['5','2','8'],xE:['?'],xW:['?','?','?','?','?','?'],xM:['?','?'],xK:['5','2','8','·'],xF:['secuencia','asociativos','adaptadores']},portada:{i:1,V:1,pi:'V'},
 huecos:['v.⟦reserve|evita mudanzas⟧(1000);','auto {b:it} = ⟦v.begin()¦std::begin(v)|el primero⟧;','std::cout << ⟦*it¦it[0]|valor señalado⟧;','v.push_back(9);        {c:// it puede no valer}','{b:it} = ⟦v.begin()¦std::begin(v)|pedirlo otra vez⟧;','','std::map<std::string, int> veces;','⟦++veces[p]¦veces[p]++¦veces[p]+=1¦veces[p]=veces[p]+1|cuenta p⟧; {c:// p: palabra}'],
 pista:'El asterisco lee lo señalado. Después de añadir, el iterador se pide otra vez.'};
const LL={code:C3,i:1,V:1,pi:'V',xV:['2','5','8'],kV:['b','','']};
const S=[
{k:[[0,{hi:[],V:1}],['familias',{code:C2,V:0,F:1}],['iterador',{code:C1,F:0,V:1,i:1,pi:'V',kV:['b','','']}]]},
{k:[[0,{code:C2,hi:[],F:1,kF:['x','','']}],['array',{hi:[1]}],['vector',{hi:[2]}],['deque',{hi:[3]}],['list',{hi:[4]}]]},
{k:[[0,{code:C2,hi:[],F:1,kF:['','x','']}],['set',{hi:[5]}],['map',{hi:[6]}],['adaptadores',{hi:[7,8],kF:['','','x']}],['pila',{hi:[7]}],['cola',{hi:[8]}]]},
{k:[[0,{code:C2b,hi:[1],K:1}],['tamaño',{hi:[6],kK:['a','a','a','']}],['capacidad',{hi:[2],kK:['a','a','a','x']}],['Añadir',{hi:[],xK:['5','2','8','9'],kK:['','','','a']}]],
 q:{p:'reserve(4) en un vector vacío. ¿Qué da size()?',o:['0','4','No compila'],ok:0,w:'reserve solo guarda sitio. Las casillas no existen hasta que las añades.'}},
{k:[[0,{code:C2b,hi:[],K:1,xK:['5','2','8','9']}],['pide',{W:1}],['mueve',{xW:['5','2','8','9','?','?']}],['devuelve',{cK:'free'}],['reserve',{hi:[2]}]]},
{k:[[0,{hi:[1],V:1}],['dedo',{i:1,hi:[2],pi:'V',kV:['b','','']}],['asterisco',{hi:[3]}],['avanzas',{hi:[4],kV:['','b','']}],['begin',{hi:[2],kV:['b','','']}],['end',{hi:[5],f:1}]],
 q:{p:'¿Qué señala v.end()?',o:['El último número, el 8','Justo después del último','El primer número, el 5'],ok:1,w:'end() solo marca el límite. Leer ahí es comportamiento no definido: está prohibido.'}},
{k:[[0,{code:C1b,hi:[],i:1,f:1,V:1,pi:'V',kV:['b','',''],E:1,pf:'E'}],['bucle',{hi:[1,2,3]}],['corchetes',{hi:[4]}],['at',{hi:[5]}]]},
{k:[[0,{...LL,hi:[1]}],['dedo',{hi:[2]}],['nueve',{hi:[3]}],['muda',{W:1}],['copia',{xW:['2','5','8','9','?','?']}],['libera',{cV:'free'}]],
 q:{p:'it apuntaba al primero. ¿Y ahora?',o:['Sigue bien: señala el 2','Salta solo al bloque nuevo','Señala memoria ya liberada'],ok:2,w:'it guardaba una dirección del bloque viejo. Nadie la actualiza.'}},
{k:[[0,{...LL,code:C3b,hi:[],cV:'free',W:1,xW:['2','5','8','9','?','?'],bad:'i'}],['dirección',{hi:[2]}],['mudanza',{hi:[3]}],['Leerlo',{hi:[4]}],['solución',{hi:[5],bad:0,pi:'W',kV:[],kW:['b','','','','','']}]]},
{k:[[0,{code:C5,hi:[],i:1,V:1,pi:'V',xV:['2','5','8'],kV:['','b','']}],['borras',{hi:[3],bad:'i'}],['mueven',{xV:['2','8','·'],bad:0}],['map',{hi:[]}]]},
{k:[[0,{code:C4,hi:[1],M:1}],['palabras',{hi:[2]}],['corchetes',{hi:[3]}],['cero',{xM:['sol: 0','?']}],['uno',{xM:['?','?']}],['recorrerlo',{hi:[5,6,7]}]],
 q:{p:'Metemos sol, mar, sol. ¿En qué orden salen?',o:['mar 1 y luego sol 2','sol 2 y luego mar 1','sol, mar y sol, sin contar'],ok:0,w:'El map se recorre ordenado por clave, no por orden de llegada.'}},
{k:[[0,{code:C4,hi:[5,6,7],M:1}],['mar',{xM:['mar: 1','?']}],['sol',{xM:['mar: 1','sol: 2']}],['corchetes',{hi:[3]}],['find',{hi:[8]}]]},
{k:[[0,{code:C2,hi:[2],F:1}],['map',{hi:[6]}],['Tamaño',{code:C2b,hi:[6],F:0,K:1}],['muda',{code:C3b,hi:[4],K:0,i:1,V:1,cV:'free',W:1,bad:'i',pi:'V',xW:['2','5','8','9','?','?']}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,V:1,xV:['2','5','8']}]],q:'huecos'}
];
