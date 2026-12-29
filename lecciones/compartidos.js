const C1=['auto {a:p} = std::make_shared<vecnum>(3);','{','    auto {b:q} = {a:p};        {c:// otro dueño}','}                      {c:// aquí muere q}','{c:// al final muere p}'];
const C2=['auto {a:p} = std::make_shared<vecnum>(3); {c:// 1}','auto {b:q} = {a:p};                       {c:// 2}','auto {x:r} = std::move({a:p});            {c:// 2, p nulo}','std::cout << {b:q}.use_count();','{b:q} = nullptr;                      {c:// 1}'];
const C3=['double * d = new double{4.2};','std::shared_ptr<double> {a:p}{d};','std::shared_ptr<double> {b:q}{d};   {c:// mal}','std::shared_ptr<double> {b:q}{{a:p}};   {c:// bien}'];
const C4=['struct nodo {','    std::shared_ptr<nodo> otro;','};','{   auto {a:a} = std::make_shared<nodo>();','    auto {b:b} = std::make_shared<nodo>();','    {a:a}->otro = {b:b};','    {b:b}->otro = {a:a};','}   {c:// mueren a y b}'];
const C5=['struct nodo {','    std::weak_ptr<nodo> otro;','};','','if (auto {x:s} = {a:a}->otro.lock()) {','    {c:// sigue vivo: úsalo con s}','} else {','    {c:// ya murió}','}'];
const C6=['struct nodo {','    double valor_;','    std::shared_ptr<nodo> {a:sig_};','    std::weak_ptr<nodo> {b:ant_};','};'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'shared_ptr y weak_ptr',objs:{a:[30,'a','dirección'],b:[58.5,'b','dirección'],r:[87,'x','dirección']},blks:{A:[30,'0x5f20','a',3],B:[30,'nodo a, nodo b','x',2,3,true],C:[58.5,'contador de dueños','x',1],D:[58.5,'dueños de a y de b','x',2],E:[87,'nodo 1, nodo 2, nodo 3','x',3,3,true]},
 def:{code:C1,na:'p',nb:'q',nr:'r',xA:['0','0','0'],xB:['a','b'],xC:['1'],xD:['2','2'],xE:['1.0','2.0','3.0']},portada:{a:1,b:1,A:1,pa:'A',pb:'A',C:1,xC:['2']},
 huecos:['auto p = std::⟦make_shared|crear y contar⟧<vecnum>(3);','auto q = p;      {c:// dueños:} ⟦2|cuántos⟧','struct nodo {','    std::⟦shared_ptr|dueño⟧<nodo> sig_;','    std::⟦weak_ptr|solo mira⟧<nodo> ant_;','};','auto s = n->ant_.⟦lock|¿sigue vivo?⟧();'],
 pista:'shared cuenta dueños, weak solo mira. Para usar un weak_ptr hay que pedirle un shared_ptr con lock.'};
const SH={a:1,A:1,pa:'A',da:'0x5f20',C:1};
const CI={code:C4,na:'a',nb:'b',a:1,b:1,B:1,D:1,pa:'B',pb:'B',da:'nodo a',db:'nodo b'};
const S=[
{k:[[0,{hi:[],A:1,a:1,pa:'A',da:'0x5f20'}],['varios',{b:1,pb:'A',db:'0x5f20'}],['último/2',{b:0,pb:0}],['shared_ptr',{hi:[1]}]]},
{k:[[0,{...SH,C:0,hi:[]}],['contador',{C:1,xC:['?']}],['Creamos',{hi:[1]}],['uno',{xC:['1']}]]},
{k:[[0,{...SH,hi:[1]}],['copia/2',{hi:[1]}],['Creamos',{hi:[3],b:1}],['dirección',{pb:'A',db:'0x5f20'}],['dos/2',{xC:['2']}]]},
{k:[[0,{...SH,hi:[3],b:1,pb:'A',db:'0x5f20',xC:['2']}],['muere',{hi:[4],b:0,pb:0}],['baja',{xC:['1']}],['final',{hi:[5],a:0,pa:0}],['cero/2',{xC:['0']}],['devuelve/2',{cA:'free'}]]},
{k:[[0,{...SH,code:C2,hi:[4],b:1,pb:'A',db:'0x5f20',xC:['2']}],['mueves',{hi:[3]}],['pasa',{r:1,pr:'A',dr:'0x5f20',pa:0,da:'nullptr'}],['copia',{hi:[2]}],['mover',{hi:[3]}],['morir',{hi:[5],b:0,pb:0,xC:['1']}]],
 q:{p:'p con 1 dueño. auto q = p; auto r = q; ¿Cuántos?',o:['1','2','3'],ok:2,w:'Cada copia suma uno: p, q y r son tres dueños del mismo bloque.'}},
{k:[[0,{code:C3,hi:[1],A:1,xA:['4.2','·','·']}],['dos',{hi:[2],a:1,pa:'A',da:'0x5f20'}],['mismo',{hi:[3],b:1,pb:'A',db:'0x5f20'}],['contador',{D:1,xD:['1','1']}],['cero',{xD:['0','0']}],['liberación',{cA:'boom'}],['copia',{hi:[4],cA:'',D:0,C:1,xC:['2']}]]},
{k:[[0,{...CI,hi:[1,2,3],D:0}],['guarda',{hi:[6],kB:['a','']}],['guarda/2',{hi:[7],kB:['a','b']}],['dos/2',{D:1}]],
 q:{p:'Mueren tus variables a y b. ¿Se liberan los nodos?',o:['Sí, los dos','No: cada uno sujeta al otro','Solo el primero'],ok:1,w:'Cada nodo sigue teniendo un dueño, que es el otro nodo. El contador se queda en 1.'}},
{k:[[0,{...CI,hi:[8]}],['bajan',{a:0,b:0,pa:0,pb:0,xD:['1','1']}],['espera',{kB:['a','']}],['espera/2',{kB:['','b']}],['fuga',{cB:'leak',kB:[]}]]},
{k:[[0,{...CI,code:C5,hi:[2],xD:['1','1']}],['suma',{hi:[2]}],['rompe',{a:0,b:0,pa:0,pb:0,xD:['0','0'],cB:'free'}]]},
{k:[[0,{code:C5,hi:[2],na:'a',a:1,B:1,pa:'B',da:'nodo a',nr:'s'}],['lock',{hi:[5]}],['vivo',{hi:[6],r:1,dr:'nodo b',pr:'B'}],['murió',{hi:[7,8],dr:'nullptr',pr:0}]],
 q:{p:'El objeto ya murió. ¿Qué devuelve lock()?',o:['Un shared_ptr nulo','Lanza una excepción','La dirección vieja'],ok:0,w:'Por eso se pregunta con un if antes de usarlo. No hay excepción.'}},
{k:[[0,{code:C6,hi:[],E:1}],['número',{hi:[2]}],['siguiente',{hi:[3],a:1,na:'sig_',da:'dueño',pa:'E'}],['anterior',{hi:[4],b:1,nb:'ant_',db:'mira',pb:'E'}],['nunca',{cE:'leak'}]]},
{k:[[0,{code:C1,hi:[],A:1}],['unique',{a:1,na:'unique',da:'1 dueño',pa:'A'}],['shared',{na:'shared',da:'varios',b:1,nb:'shared',db:'varios',pb:'A',C:1,xC:['2']}],['weak',{r:1,nr:'weak',dr:'mira',pr:'A'}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...SH,b:1,pb:'A',db:'0x5f20',xC:['2']}]],q:'huecos'}
];
