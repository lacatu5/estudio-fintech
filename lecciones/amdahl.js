const C1=['T = 100 s','{a:F} = 80 / 100 = 0,8   {c:(sí se reparte)}',"{a:S'} = 4               {c:(cuánto mejora)}",'{b:1 - F} = 0,2          {c:(no mejora)}'];
const C2=["S = 1 / ( (1 - F) + F / S' )",'S = 1 / ( {b:0,2} + {a:0,8 / 4} )','S = 1 / ( {b:0,2} + {a:0,2} )','S = 1 / 0,4 = 2,5','T nuevo = 100 / 2,5 = 40 s'];
const C3=["S' infinito, así que {a:F / S' = 0}",'S máx = 1 / ({b:1 - F})','S máx = 1 / {b:0,2} = 5','T mínimo = 100 / 5 = 20 s'];
const C4=['{b:α} = 0,2     {c:(NO se reparte)}','p = 4','S = p + α (1 - p)','S = 4 + 0,2 × (-3) = 3,4','{c:comprobación: 340 / 100 = 3,4}'];
const CODES=[C1,C2,C3,C4];
const L={lugar:'Rendimiento: Amdahl y Gustafson',zonas:['Datos','Tiempo'],
 objs:{a:[30,'a','mejora'],b:[58.5,'b','no mejora'],x:[87,'x','acelera']},
 blks:{A:[30,'antes: 100 s','x',5,3,true],D:[58.5,'con 4 procesadores','x',5,3,true],I:[87,'con infinitos','x',5,3,true],
  G:[30,'4 procesadores: 100 s','x',2,3,true],U:[58.5,'uno solo: 340 s','x',5,3,true]},
 def:{code:C1,na:'F',nb:'1-F',nx:'S',xA:['20 s','20 s','20 s','20 s','20 s'],kA:['a','a','a','a','b'],kD:['a','a','a','a','b'],kI:['a','a','a','a','b'],kG:['b','a'],kU:['b','a','a','a','a']},
 portada:{a:1,b:1,A:1,da:'0,8',db:'0,2',pa:'A',pb:'A'},
 huecos:["F = 0,75   S' = 3   T = 60 s","S = 1 / ( (1 - F) + ⟦F/S'¦F/S’¦F/S´¦F/S′¦F/S`¦(F/S')¦0,75/3¦0.75/3|fórmula⟧ )",'S = 1 / (0,25 + ⟦0,25¦0.25¦,25¦.25¦1/4|un número⟧) = ⟦2¦2,0¦2.0|aceleración⟧','T nuevo = 60 / S = ⟦30¦30s¦30,0¦30.0|segundos⟧ s','S máx = 1 / (1 - F) = ⟦4¦4,0¦4.0|el techo⟧','','Gustafson: p = 3   α = 0,25','S = p + α (1 - p) = ⟦2,5¦2.5¦2,50¦2.50|aceleración⟧'],
 pista:"En la fórmula, lo que mejora se divide entre S'. Para el techo, esa parte vale cero. En Gustafson, (1 - p) es negativo."};
const DOS={a:1,b:1,A:1,da:'0,8',db:'0,2',pa:'A',pb:'A'};
const DES={...DOS,D:1,pa:'D',pb:'D'};
const S=[
{k:[[0,{A:1,hi:[]}],['repartir',{a:1,da:'pintar',pa:'A'}],['seque',{b:1,db:'secar',pb:'A'}]]},
{k:[[0,{a:1,b:1,A:1,da:'?',db:'?',hi:[1]}],['Las',{pa:'A'}],['coma',{hi:[2],da:'0,8'}],['naranja',{pb:'A'}],['coma/2',{hi:[4],db:'0,2'}]]},
{k:[[0,{...DOS,hi:[]}],['cuatro/3',{hi:[3]}],['mirar',{D:1,xD:['?','?','?','?','?']}]],
 q:{p:'Con 4 procesadores, ¿cuánto tarda?',o:['25 s','40 s','20 s'],ok:1,w:'Los 80 s repartidos entre 4 son 20 s, y los otros 20 s no cambian.'}},
{k:[[0,{...DES,code:C2,xD:['?','?','?','?','?'],hi:[]}],['cinco',{xD:['5 s','5 s','5 s','5 s','?']}],['naranja',{xD:['5 s','5 s','5 s','5 s','20 s']}],['cuarenta',{hi:[5]}],['coma',{x:1,dx:'2,5'}]]},
{k:[[0,{...DES,code:C2,xD:['5 s','5 s','5 s','5 s','20 s'],hi:[1]}],['mejora',{hi:[2]}],['también',{hi:[3]}],['uno',{hi:[4]}],['cinco',{x:1,dx:'2,5'}]],
 q:{p:"F = 0,5 y S' = 2. ¿Cuánto es S?",o:['2','1,33','1,5'],ok:1,w:'1 / (0,5 + 0,25) = 1 / 0,75 = 1,33.'}},
{k:[[0,{...DOS,code:C3,I:1,pa:'I',pb:'I',xI:['5 s','5 s','5 s','5 s','20 s'],hi:[]}],['cero',{hi:[1],xI:['0 s','0 s','0 s','0 s','20 s']}],['cien',{hi:[4]}],['cinco',{x:1,dx:'5'}],['techo',{hi:[2,3]}]],
 q:{p:'Si F = 0,9, ¿cuál es el techo?',o:['9','10','90'],ok:1,w:'1 / (1 - 0,9) = 1 / 0,1 = 10.'}},
{k:[[0,{code:C4,na:'p',nb:'α',da:'4',db:'0,2',hi:[]}],['fijo',{G:1,xG:['20 s','80 s']}],['Veinte',{b:1,pb:'G',hi:[1]}],['cuatro',{a:1,pa:'G',hi:[2]}]]},
{k:[[0,{code:C4,na:'p',nb:'α',da:'4',db:'0,2',a:1,b:1,pa:'G',pb:'G',G:1,xG:['20 s','80 s'],hi:[]}],['veinte',{U:1,xU:['20 s','?','?','?','?']}],['ochenta',{xU:['20 s','80 s','80 s','80 s','80 s']}],['Entre',{hi:[5]}],['tres',{x:1,dx:'3,4',hi:[3,4]}],['alfa',{hi:[1]}]],
 q:{p:'«El 80 % es paralelizable». ¿Cuánto es α?',o:['0,8','0,2','4'],ok:1,w:'En Gustafson α es la parte que NO se reparte. En Amdahl, F es la que sí.'}},
{k:[[0,{code:C4,na:'p',nb:'α',da:'4',db:'0,2',a:1,b:1,pa:'G',pb:'G',G:1,xG:['20 s','80 s'],U:1,xU:['20 s','80 s','80 s','80 s','80 s'],x:1,dx:'3,4',hi:[]}],['trabajo',{code:C2,G:0,U:0,...DES,na:'F',nb:'1-F',da:'0,8',db:'0,2',dx:'2,5',xD:['5 s','5 s','5 s','5 s','20 s'],hi:[1]}],['tiempo',{code:C4,A:0,D:0,G:1,U:1,na:'p',nb:'α',da:'4',pa:'G',pb:'G',dx:'3,4',hi:[3]}],['próxima',{hi:[]}]]},
{k:[[0,{code:null}]],q:'huecos'}
];
