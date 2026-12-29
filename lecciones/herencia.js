const C1=['class {a:figura} {               {c:// padre}','public:','    explicit figura(punto p) : posicion_{p} {}','protected:','    punto {a:posicion_};','};'];
const C2=['class {b:circulo} : public {a:figura} {  {c:// hijo}','public:','    circulo(punto centro, double r)','        : {a:figura}{centro}, {b:radio_}{r} {}','private:','    double {b:radio_};','};'];
const C3=['circulo {b:c}{punto{1, 2}, 3.0};','figura {a:f} = {b:c};         {c:// copia: se recorta}','figura & {a:r} = {b:c};       {c:// el círculo entero}','figura * {a:p} = &{b:c};      {c:// el círculo entero}','circulo * q = {a:p};      {c:// no compila}'];
const C4=['class {a:figura} { public:','    string nombre() const { return "figura"; }','};','class {b:circulo} : public figura { public:','    string nombre() const { return "círculo"; }','};','void muestra(const figura & {a:f}) {','    std::cout << {a:f}.nombre();','}      {c:// muestra(c), con c un círculo}'];
const C5=['class {a:figura} { public:','    virtual string nombre() const;','};','class {b:circulo} : public figura { public:','    string nombre() const override;','};','void muestra(const figura & {a:f}) {','    std::cout << {a:f}.nombre();','}      {c:// muestra(c), con c un círculo}'];
const C6=['void por_ref(const figura & {a:f}) {','    std::cout << {a:f}.nombre();   {c:// círculo}','}','void por_valor(figura {a:f}) {','    std::cout << {a:f}.nombre();   {c:// figura}','}'];
const CODES=[C1,C2,C3,C4,C5,C6];
const L={lugar:'Herencia',zonas:['Clases','Objetos'],objs:{a:[30,'a','padre'],b:[58.5,'b','hijo'],p:[87,'x','mira con gafas de']},blks:{M:[30,'el círculo','x',2,2,true],F:[58.5,'una figura','a',1,2,true],V:[58.5,'public, protected, private','x',3,3,true],R:[87,'en pantalla','x',1,2,true]},
 def:{code:C1,na:'figura',nb:'circulo',da:'posición',db:'radio',np:'f',dp:'figura',xM:['posicion_','radio_'],kM:['a','b'],xF:['posicion_'],xV:['todos','familia','yo'],xR:['?']},portada:{a:1,b:1,M:1},
 huecos:['class figura {','public:','    ⟦virtual|decide el objeto⟧ string nombre() const;','⟦protected|para la familia⟧: punto posicion_;','};','class circulo : ⟦public|es una figura⟧ figura {','public: string nombre() const ⟦override|comprueba⟧;','};','void muestra(const figura ⟦&|sin recortar⟧ f);'],
 pista:'virtual va delante, en el padre. override va al final, en el hijo. Y la función recibe una referencia para no recortar.'};
const DOS={a:1,b:1,M:1};
const FU={...DOS,code:C4,p:1,pp:'M'};
const S=[
{k:[[0,{hi:[]}],['posición',{a:1}],['círculo',{b:1}],['común',{hi:[5]}],['heredan',{M:1}]]},
{k:[[0,{code:C2,hi:[1],a:1,b:1}],['padre',{hi:[1]}],['posición',{M:1,xM:['posicion_','?']}],['radio',{hi:[6],xM:['posicion_','radio_']}]]},
{k:[[0,{code:C2,hi:[3],a:1,b:1,M:1,xM:['?','?']}],['padre',{hi:[4],xM:['posicion_','?']}],['hijo',{xM:['posicion_','radio_']}],['revés',{hi:[]}],['hijo/2',{xM:['posicion_','?']}],['padre/2',{xM:['?','?']}]]},
{k:[[0,{hi:[],a:1,b:1,V:1,xV:['?','?','?']}],['public',{hi:[2,3],xV:['todos','?','?']}],['private',{code:C2,hi:[5,6],xV:['todos','?','yo']}],['protected',{code:C1,hi:[4,5],xV:['todos','familia','yo']}]],
 q:{p:'Si posicion_ fuera private, ¿la vería circulo?',o:['Sí, porque la hereda','No, solo figura','Solo en el constructor'],ok:1,w:'El círculo la tiene dentro, pero no puede tocarla por su nombre. Para eso está protected.'}},
{k:[[0,{...DOS,code:C3,hi:[1]}],['copias',{hi:[2],F:1}],['pierde',{mal:'b'}],['tijeras',{}]]},
{k:[[0,{...DOS,code:C3,hi:[3]}],['puntero',{hi:[4]}],['señalan',{p:1,np:'r',pp:'M'}],['revés',{hi:[5],p:0,pp:0}]]},
{k:[[0,{...FU,p:0,pp:0,hi:[]}],['padre',{hi:[2]}],['hijo',{hi:[5]}],['pasamos',{hi:[7],p:1,pp:'M'}],['llamamos',{hi:[8]}]],
 q:{p:'muestra(c), con c un círculo. ¿Qué sale?',o:['círculo','figura','No compila'],ok:1,w:'Sin virtual manda el tipo de la referencia, que es figura.'}},
{k:[[0,{...FU,hi:[8]}],['figura',{R:1,xR:['figura']}],['referencia',{hi:[7]}],['mira',{hi:[]}]]},
{k:[[0,{...FU,code:C5,hi:[]}],['Delante',{hi:[2]}],['decisión',{hi:[8]}],['círculo/2',{R:1,xR:['círculo']}]]},
{k:[[0,{...FU,code:C5,hi:[5],R:1,xR:['círculo']}],['sustituyendo',{hi:[2]}],['equivocas',{hi:[5],mal:'b'}],['Sin',{xR:['figura']}]],
 q:{p:'Escribes nombre() override, sin el const.',o:['Compila y sale círculo','Compila y sale figura','No compila'],ok:2,w:'Sin const es otra función distinta. override lo descubre y el compilador se queja.'}},
{k:[[0,{...DOS,code:C6,hi:[1,2],p:1,pp:'M'}],['valor',{hi:[4],p:0,pp:0}],['copia',{F:1}],['Sale',{hi:[5],R:1,xR:['figura']}]]},
{k:[[0,{...DOS,code:C2,hi:[1]}],['valor',{code:C3,hi:[2],F:1}],['referencia',{hi:[3],F:0}],['Sin',{code:C4,hi:[8],R:1,xR:['figura']}],['objeto',{code:C5,hi:[2],xR:['círculo']}],['próxima',{hi:[]}]]},
{k:[[0,{code:null,...DOS}]],q:'huecos'}
];
