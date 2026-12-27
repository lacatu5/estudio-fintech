const C1=['class vecnum {                {c:// padre}','public:','    double resumen() const;   {c:// la suma}','protected:','    double * {a:buffer_};','};','class {b:vecmax} : public vecnum {   {c:// hijo}','public: double resumen() const; {c:// máximo}','};'];
const C2=['void muestra(const vecnum & {a:v}) {','    std::cout << {a:v}.resumen();','}','','vecmax m{1, 5, 2};','muestra(m);'];
const C3=['class vecnum {','public:','    virtual double resumen() const;','    {c://  ...}','};','class {b:vecmax} : public vecnum {','public:','    double resumen() const override;','};'];
const C4=['class vecnum {','public: ~vecnum() { delete[] {a:buffer_}; }','};','class {b:vecmax} : public vecnum {','public: ~vecmax() { delete[] {b:aux_}; }','};','','vecnum * p = new vecmax{1, 5, 2};','delete p;'];
const C5=['class vecnum {','public:','    virtual ~vecnum() { delete[] {a:buffer_}; }','    virtual double resumen() const = 0;','};','','vecnum v;              {c:// no compila}','vecmax m{1, 5, 2};     {c:// sí}'];
const CODES=[C1,C2,C3,C4,C5];
const L={lugar:'Herencia',zonas:['Clases','Memoria'],objs:{a:[30,'a','padre'],b:[58.5,'b','hijo'],p:[87,'x','puntero']},blks:{M:[30,'el objeto','x',2,2,true],N:[58.5,'buffer_ (del padre)','a',3],X:[87,'aux_ (del hijo)','b',3],R:[87,'en pantalla','x',1]},
 def:{code:C1,na:'vecnum',nb:'vecmax',da:'suma',db:'máximo',np:'p',xM:['vecnum','vecmax'],kM:['a','b'],xN:['1','5','2'],xX:['0','0','0']},portada:{a:1,b:1,M:1,N:1},
 huecos:['class vecnum {','public:','    ⟦virtual|decide el objeto⟧ double resumen() const ⟦= 0|sin hacer⟧;','    ⟦virtual|borrar bien⟧ ~vecnum() { delete[] {a:buffer_}; }','protected: double * {a:buffer_}{};','};','class {b:vecmax} : ⟦public|es un vecnum⟧ vecnum {','public: double resumen() const ⟦override|comprueba⟧;','};'],
 pista:'virtual va en el padre. override va en el hijo, al final de la línea.'};
const DOS={a:1,b:1,M:1,N:1};
const S=[
{k:[[0,{hi:[1,2,3],a:1}],['vecmax',{hi:[7],b:1}],['máximo',{hi:[8],M:1,N:1}],['función',{code:C2,hi:[1]}],['paso',{hi:[5,6]}]],
 q:{p:'muestra(m) con m = {1, 5, 2}. ¿Qué sale?',o:['5, el máximo','8, la suma','No compila'],ok:1,w:'Sin virtual manda el tipo de la referencia: vecnum.'}},
{k:[[0,{code:C2,hi:[5,6],...DOS}],['ocho',{R:1,xR:['8'],hi:[2]}],['referencia',{hi:[1]}],['solución',{code:C3,hi:[3],R:0}],['objeto',{kM:['b','b']}]],
 q:{p:'Con virtual en el padre, ¿qué sale ahora?',o:['5, el máximo','8, la suma','Las dos, una detrás de otra'],ok:0,w:'virtual hace que se mire el objeto real, que es un vecmax.'}},
{k:[[0,{code:C3,hi:[3],...DOS,kM:['b','b']}],['cinco',{R:1,xR:['5']}],['versión',{hi:[8]}],['comprueba',{hi:[8]}],['virtual',{hi:[3]}],['compila',{hi:[8]}]]},
{k:[[0,{code:C4,hi:[4,5],...DOS}],['memoria',{X:1}],['Creamos',{hi:[8]}],['puntero',{p:1,pp:'M',dp:'vecnum *'}],['delete',{hi:[9]}],['destructor',{hi:[2]}]],
 q:{p:'delete p sin destructor virtual. ¿Qué pasa?',o:['Limpia seguro lo del hijo y lo del padre','No compila','No definido: C++ no garantiza nada'],ok:2,w:'Es un error aunque compile. Lo normal es que solo corra el destructor del padre y lo del hijo se pierda.'}},
{k:[[0,{code:C4,hi:[9],...DOS,X:1,p:1,pp:'M',dp:'vecnum *'}],['padre',{cN:'free',cM:'free',pp:0,p:0,hi:[2]}],['pierda',{cX:'leak'}],['virtual',{code:C5,hi:[3],cN:'',cM:'',cX:''}],['hijo/2',{cX:'free'}],['padre/2',{cN:'free',cM:'free'}],['cero',{hi:[4],N:0,M:0,X:0}],['abstracta',{hi:[7]}]]},
{k:[[0,{...DOS,code:C5,hi:[3,4]}],['señal',{kM:['b','b']}],['regla',{hi:[3]}],['puntero',{p:1,pp:'M',dp:'vecnum *'}]]},
{k:[[0,{code:null,...DOS}]],q:'huecos'}
];
