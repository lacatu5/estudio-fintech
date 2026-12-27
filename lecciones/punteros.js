const C1=['int {a:x} = 42;','int {b:y} = {a:x};    {c:// caja nueva, copia}','{b:y} = 9;','','int & {a:r} = {a:x};  {c:// otro nombre de x}','{a:r} = 8;'];
const C2=['int * {x:p} = &{a:x};     {c:// guarda dónde está x}','std::cout << *{x:p};  {c:// lee}','*{x:p} = 7;           {c:// escribe}','{x:p} = &{b:y};           {c:// ahora mira a y}','*{x:p} = 5;'];
const CODES=[C1,C2];
// objs: otros nombres y punteros. blks: las cajas con su dirección.
const L={lugar:'Referencias y punteros',zonas:['Nombres','Memoria'],
 objs:{r:[36,'a','int &'],p:[78,'x','int *']},blks:{X:[36,'0x10: caja x','a',1],Y:[78,'0x14: caja y','b',1]},
 def:{code:C1,xX:['42'],xY:['42'],dr:'apodo',dp:'0x10'},portada:{p:1,X:1,pp:'X'},
 huecos:['int {a:x} = 42;','int {b:y} = 9;','int & {a:r} = ⟦x|de quién es apodo⟧;  {c:// apodo de x}','int * {x:p} = ⟦&x¦&r|dirección de x⟧;  {c:// mira a x}','⟦*p¦*(p)|sigue la flecha⟧ = 7;  {c:// escribe usando p}','{x:p} = ⟦&y|que mire a y⟧;  {c:// ahora mira a y}','std::cout << ⟦*p¦*(p)|lee donde mira⟧;  {c:// usando p}'],
 pista:'& delante de un nombre da su dirección. * delante de p sigue la flecha.'};
const REF={code:C2,X:1,Y:1,xX:['8'],xY:['9'],r:1,pr:'X'};
const S=[
{k:[[0,{hi:[1]}],['Aquí',{X:1}],['crea',{Y:1,hi:[2]}],['Cambiar',{xY:['9'],hi:[3]}]],
 q:{p:'Después de y = 9, ¿cuánto vale x?',o:['9','42','No se sabe'],ok:1,w:'x e y son dos cajas distintas. Se copió el valor, nada más.'}},
{k:[[0,{X:1,Y:1,xY:['9'],hi:[5]}],['nombre',{r:1,pr:'X'}],['escribo',{hi:[6]}],['aparece',{xX:['8']}]]},
{k:[[0,{X:1,Y:1,xX:['8'],xY:['9'],r:1,pr:'X',code:C1,hi:[5]}],['copiar',{hi:[]}],['copian',{by:'Y'}],['original',{by:'X',hi:[5]}],['cambie',{hi:[6]}]]},
{k:[[0,{...REF,hi:[1],dp:'?'}],['guarda',{p:1}],['Así',{dp:'0x10',pp:'X'}]],
 q:{p:'¿Qué guarda la caja de p?',o:['El número 8','Una copia de x','La dirección de x'],ok:2,w:'&x es la dirección de x. p guarda dónde está x, no lo que vale.'}},
{k:[[0,{...REF,p:1,pp:'X',hi:[2]}],['sigue',{by:'X'}],['escribo',{hi:[3]}],['cambia',{xX:['7']}]],
 q:{p:'Ahora p = &y; y luego *p = 5; ¿Qué cambia?',o:['Solo la caja y','Solo la caja x','Las dos cajas'],ok:0,w:'p pasa a mirar a y. Al escribir siguiendo la flecha se escribe en y.'}},
{k:[[0,{...REF,p:1,pp:'X',xX:['7'],hi:[4]}],['salta',{pp:'Y',dp:'0x14'}],['igual',{hi:[5]}],['cambia',{xY:['5']}],['referencia',{hi:[],pr:'X'}]]},
{k:[[0,{...REF,p:1,pp:'X',dp:'0x10',xX:['7'],xY:['9'],hi:[]}],['mueves',{pp:'Y',dp:'0x14',hi:[4]}],['sigues',{hi:[5],by:'Y'}],['cambias',{xY:['5']}],['distintas',{by:0,hi:[]}]]},
{k:[[0,{...REF,code:null,p:1,pp:'Y',dp:'0x14',xX:['7'],xY:['5']}]],q:'huecos'}
];
