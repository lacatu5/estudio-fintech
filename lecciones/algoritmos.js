const C1=['std::vector<double> {a:v}{5, 2, 8, 2};','','std::sort({a:v}.begin(), {a:v}.end());','std::sort({a:v}.begin(), {a:v}.begin() + 2);'];
const C2=['auto grande = [](double x) { return x > 4; };','','std::all_of({a:v}.begin(), {a:v}.end(), grande);','std::any_of({a:v}.begin(), {a:v}.end(), grande);','std::count_if({a:v}.begin(), {a:v}.end(), grande);'];
const C3=['auto {b:it} = std::find_if({a:v}.begin(), {a:v}.end(),','    [](double x) { return x > 100; });','if ({b:it} != {a:v}.end()) {','    std::cout << *{b:it};','}'];
const C4=['auto doble = [](double x) { return x * 2; };','std::transform({a:v}.begin(), {a:v}.end(),','               {a:v}.begin(), doble);','std::vector<double> {x:w};','std::transform({a:v}.begin(), {a:v}.end(),','               std::back_inserter({x:w}), doble);'];
const C5=['std::copy_if({a:v}.begin(), {a:v}.end(),','             std::back_inserter({x:w}), grande);','','std::accumulate({a:v}.begin(), {a:v}.end(), 0);','{c:// mal: suma en un entero}','std::accumulate({a:v}.begin(), {a:v}.end(), 0.0);','{c:// bien}'];
const C6=['auto {b:it} = std::remove({a:v}.begin(), {a:v}.end(), 2);','{a:v}.erase({b:it}, {a:v}.end());'];
const C7=['std::sort({a:v}.begin(), {a:v}.end());','auto {b:it} = std::unique({a:v}.begin(), {a:v}.end());','{a:v}.erase({b:it}, {a:v}.end());'];
const C8=['std::sort({a:v}.begin(), {a:v}.end(),','    [](double x, double y) { return x > y; });'];
const CODES=[C1,C2,C3,C4,C5,C6,C7,C8];
const L={lugar:'Algoritmos',zonas:['Iteradores','Contenedores'],objs:{i:[30,'b','iterador'],f:[58.5,'x','iterador'],r:[87,'x','resultado']},blks:{V:[30,'v','a',4],E:[58.5,'end(): aquí no hay nada','x',1],W:[87,'w','x',4]},
 def:{code:C1,ni:'it',nf:'end()',nr:'sale',xV:['5','2','8','2'],xE:['?'],xW:['·','·','·','·']},portada:{i:1,V:1,pi:'V'},
 huecos:['auto it = std::⟦find_if|busca con lambda⟧(v.begin(), v.end(),','    [](double x) { return x > 4; });','if (it != ⟦v.end()¦std::end(v)|¿lo encontró?⟧) { std::cout << *it; }','','auto fin = std::remove(v.begin(), v.end(), 2);','v.⟦erase|borrar de verdad⟧(fin, v.end());','std::accumulate(v.begin(), v.end(), ⟦0.0¦0.¦.0|cero decimal⟧);','std::sort(v.begin(), v.end(),','  [](auto a, auto b) { return a ⟦>|de más a menos⟧ b; });'],
 pista:'Si no encuentra nada devuelve end. remove prepara y erase borra. Para sumar decimales se empieza en 0.0.'};
const VV={V:1,xV:['5','2','8','2']};
const S=[
{k:[[0,{hi:[],...VV}],['iteradores',{i:1,pi:'V',ni:'it'}],['lambda',{code:C2,hi:[1]}]]},
{k:[[0,{hi:[3],...VV}],['principio',{i:1,ni:'begin()',pi:'V',kV:['b','','','']}],['final',{f:1,E:1,pf:'E'}],['semiabierta',{kV:['b','b','b','b']}],['parte',{hi:[4],kV:['b','b','','']}]]},
{k:[[0,{code:C2,hi:[1],...VV}],['all_of',{hi:[3],r:1,dr:'false',kV:['a','x','a','x']}],['any_of',{hi:[4],dr:'true'}],['count_if',{hi:[5],dr:'2',kV:['a','','a','']}],['predicado',{hi:[1]}]]},
{k:[[0,{code:C3,hi:[1],...VV}],['casilla',{kV:['b','','','']}],['para',{hi:[2]}],['dedo',{i:1}],['cien',{kV:[]}]],
 q:{p:'Ningún número pasa de 100. ¿Qué devuelve?',o:['Un cero','v.end()','Lanza una excepción'],ok:1,w:'end() significa «no está». Por eso hay que comparar antes de leer.'}},
{k:[[0,{code:C3,hi:[1,2],...VV,i:1,pi:'E',E:1}],['compara',{hi:[3]}],['Olvidarlo',{hi:[4],bad:'i'}]]},
{k:[[0,{code:C4,hi:[1],...VV}],['aplica',{hi:[2,3]}],['mismo',{xV:['10','4','16','4'],kV:['a','a','a','a']}],['otro',{hi:[4],W:1,kV:[]}],['back_inserter',{hi:[5,6],xW:['20','8','32','8']}]]},
{k:[[0,{code:C5,hi:[1,2],V:1,xV:['5.5','2.5','8','2'],W:1}],['algunos',{xW:['5.5','8','·','·']}],['sumar',{hi:[4],W:0,r:1,dr:'?'}],['entero',{hi:[4,5],mal:'r'}],['decimales/2',{hi:[6,7],mal:0,dr:'18.0'}]],
 q:{p:'v es {0.5, 0.5} y sumas desde 0. ¿Qué sale?',o:['1','0','No compila'],ok:1,w:'El total es un entero: 0 + 0.5 se guarda como 0, y otra vez igual.'}},
{k:[[0,{code:C6,hi:[],...VV}],['doses',{kV:['','x','','x']}],['remove',{hi:[1]}]],
 q:{p:'Tras remove(..., 2), ¿cuánto vale v.size()?',o:['2','4: no ha cambiado','0'],ok:1,w:'remove solo recoloca. Para encoger el vector hay que llamar a erase.'}},
{k:[[0,{code:C6,hi:[1],...VV}],['delante',{xV:['5','8','?','?'],kV:['a','a','','']}],['dedo',{i:1,pi:'V',kV:['a','a','b','']}],['erase',{hi:[2]}],['borra',{xV:['5','8','·','·'],kV:['a','a','','']}]]},
{k:[[0,{code:C7,hi:[2],...VV}],['seguidos',{kV:['','x','','x']}],['ordenar',{hi:[1],xV:['2','2','5','8'],kV:['x','x','','']}],['unique/2',{hi:[2],xV:['2','5','8','?'],kV:[]}],['erase/2',{hi:[3],xV:['2','5','8','·']}]]},
{k:[[0,{code:C1,hi:[3],...VV}],['menor',{xV:['2','2','5','8']}],['lambda',{code:C8,hi:[2]}],['más',{xV:['8','5','2','2']}]]},
{k:[[0,{code:C2,hi:[1],...VV}],['end',{code:C3,hi:[3]}],['borrar',{code:C6,hi:[1,2]}],['cero',{code:C5,hi:[6]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...VV}]],q:'huecos'}
];
