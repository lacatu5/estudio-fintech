const C1=['class {a:figura} {','public:','    virtual double area() const = 0;','    virtual ~figura() = default;','};','figura f;              {c:// no compila}','circulo {b:c}{punto{1, 1}, 2.0};   {c:// sí}','figura & r = {b:c};        {c:// sí}'];
const C2=['std::vector<std::unique_ptr<figura>> v;','v.push_back(std::make_unique<{b:circulo}>(p, 2.0));','v.push_back(std::make_unique<{x:rectangulo}>(p, q));','','for (const auto & f : v) {','    std::cout << f->area() << "\\n";','}'];
const C3=['class {a:figura} {','public: ~figura() { }','};','class {b:circulo} : public figura {','public: ~circulo() { delete[] {b:datos_}; }','};','','figura * p = new circulo{c, 2.0};','delete p;'];
const C4=['class {a:figura} {','public: virtual ~figura() { }','};','class {b:circulo} : public figura {','public: ~circulo() override { delete[] {b:datos_}; }','};','','figura * p = new circulo{c, 2.0};','delete p;'];
const C5=['class {b:circulo} final : public figura {','public:','    double area() const override;','    unique_ptr<figura> clona() const override {','        return std::make_unique<circulo>(*this);','    }','};'];
const C6=['class pila : private std::vector<double> {','public:','    void mete(double x) { push_back(x); }','};','{c:// una pila está hecha con un vector,}','{c:// pero no es un vector para los demás}'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'Clases abstractas',zonas:['Clases','Objetos'],objs:{a:[30,'a','padre'],b:[58.5,'b','hijo'],p:[87,'x','puntero']},blks:{V:[30,'v: punteros a figura','x',2,2,true],M:[58.5,'el círculo','x',2,2,true],R:[87,'área','x',2,2,true],D:[87,'datos_ (del círculo)','b',3]},
 def:{code:C1,na:'figura',nb:'circulo',da:'area() = 0',db:'area()',np:'p',dp:'figura *',xV:['círculo','rectángulo'],xM:['figura','circulo'],kM:['a','b'],xR:['?','?'],xD:['1','2','3']},portada:{a:1,b:1,V:1},
 huecos:['class figura {','public:','    virtual double area() const ⟦= 0|sin hacer⟧;','    ⟦virtual|borrar bien⟧ ~figura() = default;','};','class circulo ⟦final|sin más hijos⟧ : public figura {','public: double area() const ⟦override|comprueba⟧;','};','std::vector<std::⟦unique_ptr|sin recortar⟧<figura>> v;'],
 pista:'La función pura acaba en = 0. El destructor del padre es virtual. Y la lista guarda punteros, no figuras.'};
const DOS={a:1,b:1};
const BO={...DOS,da:'',db:'datos_',code:C3,M:1,D:1,p:1,pp:'M'};
const S=[
{k:[[0,{hi:[],a:1,da:'area()'}],['círculo',{b:1}],['general',{da:'¿area()?'}],['cero',{da:'0',mal:'a'}]]},
{k:[[0,{...DOS,hi:[3],da:'?'}],['cero',{da:'area() = 0'}],['hijo',{db:'area()'}],['olvida',{db:'?',mal:'b'}]]},
{k:[[0,{...DOS,hi:[1,2,3,4,5]}],['crear',{hi:[6],mal:'a'}],['referencias',{hi:[8],mal:0}],['círculo',{hi:[7],M:1,p:1,np:'r',dp:'figura &',pp:'M'}]],
 q:{p:'rectangulo hereda y no escribe area(). ¿Qué pasa?',o:['Usa la del padre','Sigue siendo abstracta','Devuelve cero'],ok:1,w:'Si queda alguna función pura sin escribir, el hijo también es abstracto y no se pueden crear objetos.'}},
{k:[[0,{...DOS,code:C2,hi:[]}],['lista',{hi:[1]}],['punteros',{V:1,xV:['?','?']}],['limpien',{hi:[2,3],xV:['círculo','rectángulo']}]]},
{k:[[0,{...DOS,code:C2,V:1,hi:[5]}],['pedimos',{hi:[6]}],['Cada',{R:1,kV:['b',''],xR:['12.57','?']}],['versión',{kV:['','x'],xR:['12.57','6']}],['triángulo',{hi:[5,6,7],kV:[]}]]},
{k:[[0,{...BO,p:0,pp:0,hi:[]}],['puntero',{hi:[8],p:1,pp:'M'}],['Borramos',{hi:[9]}],['destructor',{hi:[2]}]],
 q:{p:'delete p sin destructor virtual. ¿Qué pasa?',o:['Limpia seguro hijo y padre','No compila','No definido: C++ no garantiza nada'],ok:2,w:'Es un error aunque compile. Lo normal es que solo se ejecute el destructor del padre.'}},
{k:[[0,{...BO,hi:[9]}],['padre',{hi:[2],xM:['?','circulo']}],['hijo',{cD:'leak'}],['revienta',{mal:'p'}]]},
{k:[[0,{...BO,code:C4,hi:[2]}],['hijo',{hi:[5],cD:'free',xM:['figura','?']}],['padre/2',{hi:[2],xM:['?','?']}],['regla',{code:C1,hi:[3,4]}]]},
{k:[[0,{...DOS,hi:[3]}],['señal',{M:1,xM:['señal','radio_']}],['tabla',{V:1,xV:['area()','~circulo()']}]]},
{k:[[0,{...DOS,code:C5,hi:[]}],['función',{hi:[3]}],['clase',{hi:[1]}]]},
{k:[[0,{...DOS,code:C5,hi:[],M:1}],['clona',{hi:[4]}],['copia',{hi:[5]}],['lista',{V:1,hi:[4,5,6]}]]},
{k:[[0,{code:C6,hi:[1],a:1,b:1,na:'vector',nb:'pila',da:'por dentro',db:'mete()'}],['pasarlo',{mal:'b'}],['Privada',{mal:0,hi:[5,6]}]],
 q:{p:'Herencia private. ¿Vale un hijo donde piden un padre?',o:['Sí, siempre','No, desde fuera no','Solo por puntero'],ok:1,w:'Desde fuera no se ve la relación. Solo la herencia pública significa «es un».'}},
{k:[[0,{...DOS,hi:[3]}],['punteros',{code:C2,hi:[1],V:1}],['destructor',{code:C1,hi:[4],V:0}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...DOS}]],q:'huecos'}
];
