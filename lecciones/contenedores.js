const C1=['std::vector<double> {a:v}{5, 2, 8};','auto {b:it} = {a:v}.begin();','auto {x:fin} = {a:v}.end();'];
const C2=['++{b:it};                 {c:// avanza al 2}','std::sort({a:v}.begin(), {a:v}.end());'];
const C3=['std::vector<double> {a:v}{2, 5, 8}; {c:// lleno}','auto {b:it} = {a:v}.begin();','{a:v}.push_back(9);       {c:// no cabe}','std::cout << *{b:it};','{b:it} = {a:v}.begin();'];
const C3b=[...C3.slice(0,3),C3[3]+'     {c:// mal}',C3[4]+'         {c:// bien}'];
const C4=['std::map<std::string, int> veces;','for (std::string p : {"sol","mar","sol"}) {','    ++veces[p];','}','for (const auto & [clave, n] : veces) {','    std::cout << clave << " " << n << "\\n";','}'];
const CODES=[C1,C2,C3,C3b,C4];
const L={lugar:'Contenedores',zonas:['Iteradores','Montón'],objs:{i:[36,'b','iterador'],f:[78,'x','iterador']},blks:{V:[36,'0x5f20','a',3],E:[78,'end(): aquí no hay nada','x',1],W:[78,'0x9a40','b',6,6],M:[36,'map veces, por clave','a',2,2,true]},
 def:{code:C1,ni:'it',nf:'fin',xV:['5','2','8'],xE:['?'],xW:['?','?','?','?','?','?'],xM:['?','?']},portada:{i:1,V:1,pi:'V'},
 huecos:['std::sort(v.begin(), ⟦v.end()¦std::end(v)|hasta dónde⟧);','auto {b:it} = ⟦v.begin()¦std::begin(v)|el primero⟧;','std::cout << ⟦*it¦it[0]|valor señalado⟧;','v.push_back(9);        {c:// it ya no vale}','{b:it} = ⟦v.begin()¦std::begin(v)|pedirlo otra vez⟧;','','std::map<std::string, int> veces;','⟦++veces[p]¦veces[p]++¦veces[p]+=1¦veces[p]=veces[p]+1|cuenta p⟧; {c:// p: palabra}'],
 pista:'Los algoritmos piden principio y final. El asterisco lee lo señalado.'};
const DOS={i:1,f:1,V:1,E:1,pi:'V',pf:'E',kV:['b','','']};
const LL={code:C3,i:1,V:1,pi:'V',xV:['2','5','8'],kV:['b','','']};
const S=[
{k:[[0,{hi:[1],V:1}],['iterador',{i:1}],['begin',{hi:[2],pi:'V',kV:['b','','']}],['otro',{hi:[3],f:1}]],
 q:{p:'¿Qué señala v.end()?',o:['El último número, el 8','Justo después del último','El primer número, el 5'],ok:1,w:'end() solo marca el límite. Leer ahí es comportamiento no definido: está prohibido.'}},
{k:[[0,{hi:[3],i:1,f:1,V:1,pi:'V',kV:['b','','']}],['después',{E:1,pf:'E'}],['avanza',{code:C2,hi:[1],kV:['','b','']}],['ordena',{hi:[2]}],['quedan',{xV:['2','5','8']}]]},
{k:[[0,{...LL,hi:[1]}],['dedo',{hi:[2]}],['nueve',{hi:[3]}],['pide',{W:1}],['copia',{xW:['2','5','8','9','?','?']}],['libera',{cV:'free'}]],
 q:{p:'it apuntaba al primero. ¿Y ahora?',o:['Sigue bien: señala el 2','Salta solo al bloque nuevo','Señala memoria ya liberada'],ok:2,w:'it guardaba una dirección del bloque viejo. Nadie la actualiza.'}},
{k:[[0,{...LL,code:C3b,hi:[4],cV:'free',W:1,xW:['2','5','8','9','?','?'],bad:'i'}],['dirección',{hi:[2]}],['muda',{hi:[3]}],['vieja',{hi:[4]}]]},
{k:[[0,{...LL,code:C3b,hi:[4],cV:'free',W:1,xW:['2','5','8','9','?','?']}],['liberada',{bad:'i'}],['otra',{hi:[5],bad:0,pi:'W',kV:[],kW:['b','','','','','']}],['map',{code:C4,hi:[1],i:0,pi:0,V:0,W:0,M:1}],['sol',{hi:[2,3,4]}]],
 q:{p:'Metemos sol, mar, sol. ¿En qué orden salen?',o:['mar 1 y luego sol 2','sol 2 y luego mar 1','sol, mar y sol, sin contar'],ok:0,w:'El map se recorre ordenado por clave, no por orden de llegada.'}},
{k:[[0,{code:C4,hi:[2,3,4],M:1}],['mar',{hi:[5,6,7],xM:['mar: 1','?']}],['sol',{xM:['mar: 1','sol: 2']}],['corchetes',{hi:[3]}]]},
{k:[[0,{code:null,V:1,xV:['2','5','8']}]],q:'huecos'}
];
