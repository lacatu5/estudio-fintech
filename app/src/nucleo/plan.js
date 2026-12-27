// Asignaturas, tareas y reparto por días. Bloques de 50 minutos.
const S={
mer:{n:'Mercados',e:'2027-01-11',h:'19:30',ev:'Tipo test, con IIC y Sostenibilidad. Mínimo un 4'},
big:{n:'Big Data',e:'2027-01-13',h:'17:00',ev:'En papel: V/F y código de Mongo, Pig, Hive y quizá Cassandra'},
tec:{n:'Tecnologías',e:'2027-01-15',h:'hora por confirmar',ev:'Como las autoevaluaciones. Hay que aprobarlo'},
cpp:{n:'C++',e:'2027-01-18',h:'17:00',ev:'En papel: teoría y código, entenderlo o programarlo'},
sis:{n:'Sistemas',e:'2027-01-20',h:'17:00',ev:'Como las prácticas. Mínimo un 5; los fallos restan'}};
// id, asignatura, bloques, título, qué hacer, sabes..., opciones {fin: repaso final, by: fecha límite, on: día fijo}
const T=[
['m1','mer',2,'Sostenibilidad: qué es la ISR y qué son los criterios ASG','Capítulos 1 y 2 de «Sostenibilidad _master fintech.pdf».','explicar qué significan la A, la S y la G, y en qué se diferencia ASG de ISR',{by:'2027-01-08'}],
['m2','mer',2,'Sostenibilidad: estrategias y vídeos','Capítulo 3 y los 4 vídeos de «Guia para estudio Sostenibilidad.pdf».','distinguir exclusión, best-in-class, impacto y activismo accionarial con un ejemplo de cada uno',{by:'2027-01-08'}],
['m3','mer',1,'Sostenibilidad: riesgos climáticos','Di en voz alta 3 ejemplos de riesgo físico y 3 de transición.','decir si una inundación o un impuesto al CO₂ es riesgo físico o de transición',{by:'2027-01-08'}],
['m8','mer',2,'Repaso de los temas 1 y 3','Lee la guía y haz 5 ejercicios de cada hoja de clase, T1 y T3.','calcular un tipo forward, una TIR y una duración sin ayuda'],
['m9','mer',1,'Repaso de los temas 2 y 4','Lee la guía y calcula sin mirar la volatilidad de una cartera de tres activos.','distinguir orden límite y de mercado, y calcular la volatilidad de una cartera'],
['m7','mer',2,'IIC: fondos de inversión','«Lectura IIC.pdf» (36 páginas). Después practica el tema aquí.','explicar qué es una IIC, qué hacen la gestora y la depositaria, y calcular un valor liquidativo'],
['mt','mer',1,'Haz el test online de Sostenibilidad','Abierto solo el 9 y el 10 de enero. Dura 6 minutos: acierto +1, fallo −1, en blanco 0. Repasa antes la guía.','tener el test entregado',{on:'2027-01-09'}],
['mf','mer',4,'Repaso final de Mercados','Haz una tanda de preguntas mezcladas, corrige y repasa las guías de IIC y Sostenibilidad.','resolver un problema de cada tema sin mirar el formulario',{fin:1}],

['b1','big',1,'Teoría para V/F: temas 1 y 2.1','«tema 1.pdf» y «tema 2.1.pdf». Mientras lees, escribe 10 frases de verdadero o falso.','diferenciar OLTP (la caja del súper) de OLAP (el informe del jefe) y decir cuándo algo es Big Data'],
['b3','big',1,'Teoría para V/F: NoSQL y MapReduce','«tema 2.2.pdf». Escribe otras 10 frases de verdadero o falso.','nombrar los tipos de NoSQL y contar MapReduce con el ejemplo de contar palabras'],
['b4','big',1,'Tema 3 en modo test, con OpenRefine','«Tema3_Fundamentacion…pdf». OpenRefine puede caer en el test: aprende para qué sirve, no los menús.','decir qué hace OpenRefine y explicar el teorema CAP'],
['b5','big',1,'SPARQL, por si cae','Algunos años lo han puesto. «sparql ejercicios.pdf», y después las soluciones.','leer una consulta SELECT … WHERE y decir qué devuelve'],
['b6','big',1,'MongoDB 1: documentos','«tema 4.pdf»: JSON, colecciones e inserción.','escribir a mano un documento JSON con una lista dentro'],
['b7','big',2,'MongoDB 2: find y actualizar','«tema 4.2.pdf» y las primeras consultas de la práctica MQL.','escribir un find con condición y proyección, en papel'],
['b8','big',1,'MongoDB 3: agregaciones','La parte de pipeline de «tema 4.2.pdf».','encadenar $match, $group y $sort, y decir qué hace cada paso'],
['b9','big',1,'MongoDB 4: índices, réplicas y fragmentación','«tema 4.3.pdf», más replica_ex y sharding_ex.','diferenciar replicar (copias) de fragmentar (repartir)'],
['b11','big',2,'Pig: leer y completar código','Parte de Pig de «tema 6.pdf» (diapositivas 34 a 45). Después reescribe en papel los ejercicios 1 y 2 de la práctica de Hadoop.','seguir LOAD, FILTER, GROUP, FOREACH y STORE, y decir qué línea falta'],
['b13','big',2,'Hive: SQL sobre Hadoop','Parte de Hive de «tema 6.pdf» (diapositivas 46 a 60). Después reescribe en papel los ejercicios 3 y 4 de la práctica.','crear una tabla, cargar un CSV y escribir un SELECT con JOIN, GROUP BY y HAVING'],
['b10','big',2,'Cassandra, como en la práctica','Puede caer, pero no como diseño desde cero. «tema 5.pdf» y el código de tu práctica.','leer una tabla CQL, señalar la clave de partición y ver por qué falla una consulta'],
['b12','big',1,'Mongo: arreglar código malo','Coge 5 consultas de la práctica MQL, quítales o cámbiales algo, espera un rato y encuentra el fallo.','ver qué falta en una consulta de Mongo rota y corregirla'],
['bf','big',5,'Repaso final de Big Data','Como el examen: 1 bloque de V/F, 1 para explicar qué hace un código, 2 para arreglar código de Mongo, Pig, Hive y Cassandra, y un simulacro de 1 h.','explicar y corregir código de los cuatro sin ordenador',{fin:1}],

['t1','tec',1,'L1: latencia','Sesión presencial 1 y su test.','explicar jitter, percentil 99 y por qué la media engaña'],
['t2','tec',2,'L2: mensajería de baja latencia','Sesión presencial 2 y su test.','decir qué partes añaden latencia y cuándo usar TCP, UDP o multicast'],
['t3','tec',1,'L3: topologías y topics','Sesión presencial 3 y su test.','dibujar las topologías punto a punto, con concentrador y broadcast'],
['t4','tec',1,'L4: última milla','Sesión presencial 4 y su test.','elegir entre long polling, WebSocket y SSE, y explicar conflation'],
['t5','tec',1,'L5: seguridad','Sesión presencial 5 y su test.','separar autenticación de autorización y contar cómo funciona TLS'],
['t6','tec',1,'L6: datos en memoria (IMDG)','Sesión presencial 6 y su test.','explicar el quorum y cómo se evita perder datos si cae un nodo'],
['t7','tec',1,'L7: IMDG avanzado','Sesión presencial 7 y su test.','explicar la caché de segundo nivel y llevar el código a donde está el dato'],
['t8','tec',1,'L8: protocolos de mensajería','Sesión presencial 8 y su test.','decir para qué sirven XSD, Swagger y Protocol Buffers'],
['t9','tec',1,'L9: serialización','Sesión presencial 9 y su test.','comparar texto y binario, y explicar el patrón disruptor'],
['t10','tec',2,'L10: FIX, FpML y blockchain','Sesión presencial 10 y su test.','leer un mensaje FIX tag=valor y separar mensajes de sesión y de aplicación'],
['t11','tec',1,'L11: IA generativa','Sesión presencial 11 y su test.','dar 3 usos en banca, 3 riesgos y las claves de un buen prompt'],
['t12','tec',1,'L12: cloud','Sesión presencial 12 y su test.','diferenciar los tipos de servicio y de nube con un ejemplo'],
['t13','tec',1,'L13: Bitcoin y Ethereum','Sesión presencial 13 y su test.','explicar UTXO, minado, Proof of Stake y smart contract'],
['t14','tec',1,'L14: conectores a mercado','«S14-teoria.pdf».','contar un día en la vida del conector y sus tres flujos de datos'],
['tf','tec',5,'Repaso final de Tecnologías','El examen será como las autoevaluaciones. Repite los 13 tests sin mirar y vuelve solo a las lecciones donde falles. La 14 no tiene test: repasa su teoría.','superar el 80 % en cada test y razonar los fallos',{fin:1}],

['c1','cpp',2,'C++ desde cero 1: variables, if y bucles','Compila «hola.cpp» de intro-cpp.zip. Después traduce de pseudocódigo a C++: mayor de dos números, suma de 1 a 10.','escribir un for y un if en papel sin mirar'],
['c2','cpp',2,'C++ desde cero 2: funciones, string y vector','Escribe una función que sume un vector y otra que busque el máximo.','leer una función ajena y decir qué devuelve'],
['c3','cpp',2,'C++ desde cero 3: memoria, referencias y punteros','Dibuja cajas y flechas. Usa Python Tutor para ver pila y heap.','explicar &, * y new/delete con el dibujo de una casa y su dirección'],
['c4','cpp',1,'C++ desde cero 4: clases','Crea una clase Cuenta con saldo, ingresar y retirar.','distinguir clase y objeto, public y private'],
['c5','cpp',2,'Rendimiento: Amdahl y Gustafson','«02-fundcap.pdf». Entran las dos leyes. Haz 3 cálculos de cada una con números inventados.','calcular el speedup con Amdahl y con Gustafson, y decir en qué se diferencian'],
['c6','cpp',2,'Constructores, destructores y copia','«01-constr-destr.pdf» y «02-copia.pdf».','decir cuándo se llama cada uno y por qué copiar solo el puntero es peligroso'],
['c7','cpp',1,'Movimiento','«04-move.pdf».','explicar copiar (fotocopia) frente a mover (entregar el original)'],
['c8','cpp',1,'Excepciones y noexcept','«03-noexcept.pdf».','seguir el camino de un throw hasta su catch y nombrar las garantías'],
['c9','cpp',2,'Punteros inteligentes','«05-memmgmt.pdf» y tu matrix_smart del lab.','elegir entre unique_ptr, shared_ptr y weak_ptr'],
['c10','cpp',1,'Herencia y polimorfismo','«06-dynpol.pdf».','predecir qué función virtual se ejecuta'],
['c11','cpp',1,'Plantillas y lambdas','«07-generic.pdf» y tu lab 3.','convertir una función de int en una plantilla y leer una lambda'],
['c12','cpp',2,'Contenedores e iteradores de la std','«08-stl.pdf». No memorices funciones: entiende para qué sirve cada contenedor.','elegir contenedor y recorrerlo con un iterador'],
['c13','cpp',2,'Hilos y sincronización','«02-hilos.pdf» y «11-sincr.pdf».','detectar una condición de carrera y arreglarla con un mutex'],
['c14','cpp',1,'Paralelismo con oneTBB','«02-patrones.pdf» y el lab 4. Paralelismo y concurrencia entran.','elegir entre un parallel_for y una reducción'],
['cf1','cpp',5,'Repaso 1: tus 4 laboratorios','Abre cada lab y explica cada función línea a línea. Reescribe en papel las más cortas.','explicar cualquier línea de tus labs',{fin:1}],
['cf2','cpp',5,'Repaso 2: simulacro en papel','Mezcla teoría, explicar un código y programar uno corto. Usa examples_1 a examples_8 y repite un cálculo de Amdahl y otro de Gustafson.','leer un código nuevo, decir qué hace y programar uno corto',{fin:1}],

['s1','sis',1,'Tema I: quién es quién en un banco','«Sistemas_TemaI…pdf» y la práctica.','diferenciar sell side y buy side, broker y dealer, front, middle y back office'],
['s2','sis',2,'Tema II: acciones, bonos y FX','«Sistemas_Tema_II…pdf» y la práctica.','contar la vida de una orden desde que se lanza hasta que se liquida'],
['s3','sis',1,'Tema II: derivados listados','«…Derivados…pdf» y la práctica.','explicar qué hace la cámara y para qué son las garantías'],
['s4','sis',1,'Tema IV: derivados OTC','«…Derivados_OTC…pdf».','explicar un swap y qué cambia si va o no a cámara'],
['s5','sis',1,'Tema V: valoración','«…Valoracion…pdf».','calcular el resultado: (valor actual + cobrado) − (coste + pagado)'],
['s6','sis',2,'Tema VI: riesgos','«…Riesgo…pdf».','diferenciar riesgo de mercado, de contrapartida y operacional, con sus cálculos'],
['s7','sis',3,'Práctica de los temas IV, V y VI','«Enunciado - Sistemas_Practica_Temas_IV_V_VI». Se entrega antes del 11 de enero a las 23:45, el día del examen de Mercados. Si ya la entregaste, márcala.','tener la práctica entregada',{by:'2027-01-08'}],
['s8','sis',2,'Tema III: mercados electrónicos','Empieza por el enunciado de la práctica del tema III y busca las respuestas en «…Mercados_Electronicos…pdf» (139 páginas). Entra también lo marcado «ESTUDIO AUTÓNOMO».','ejecutar órdenes a mano en un libro con prioridad precio-tiempo'],
['s9','sis',1,'Tema VII: medios de pago','«Tema_VII.-Medios_de_Pago.pptx».','explicar SEPA, SWIFT y cuentas nostro y vostro'],
['s10','sis',1,'Tema VIII: el mapa completo','«TOPO_TemaVIII…pdf».','situar cada sistema y seguir una acción y un swap por el mapa'],
['sf','sis',6,'Repaso final de Sistemas','El examen será como las prácticas. Repítelas todas sin mirar y decide cuándo dejar en blanco, porque los fallos restan.','resolver las prácticas de los temas I a VI sin ayuda',{fin:1}],
].map(([id,s,b,t,q,k,o])=>({id,s,b,t,q,k,...o}));
const START='2026-12-25',END='2027-01-20',LIGHT=['2026-12-25','2026-12-31','2027-01-01','2027-01-06'];
const D=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const K=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(k,n)=>{const d=D(k);d.setDate(d.getDate()+n);return K(d)};
const exam=k=>Object.keys(S).find(s=>S[s].e===k);
function capOf(k,st){if(exam(k))return 0;const m=st.caps[k]||(LIGHT.includes(k)?'half':'full');return m==='off'?0:m==='half'?Math.ceil(st.n/2):st.n}
function plan(st,today){
 const from=today>START?today:START,days=[];for(let k=from;k<=END;k=add(k,1))days.push(k);
 const free={},out={},late=[];days.forEach(k=>{free[k]=capOf(k,st);out[k]=[]});
 const put=(k,t,n)=>{const x=out[k].find(y=>y.t===t);x?x.n+=n:out[k][t.fin?'unshift':'push']({t,n});free[k]-=n};
 const todo=T.filter(t=>!st.done[t.id]);
 todo.filter(t=>t.on).forEach(t=>{let k=t.on<from?from:t.on;if(k<=add(t.on,1)&&free[k]!==undefined){put(k,t,1);if(free[k]<0)free[k]=0}else late.push([t,t.b])});
 for(const s in S)todo.filter(t=>t.fin&&t.s===s).reverse().forEach(t=>{let r=t.b;for(let k=add(S[s].e,-1);r&&k>=from;k=add(k,-1)){const n=Math.min(r,Math.max(0,free[k]||0));if(n){put(k,t,n);r-=n}}if(r)late.push([t,r])});
 const q=todo.filter(t=>!t.fin&&!t.on).map(t=>({t,r:t.b,by:t.by||add(S[t.s].e,-1)}));
 // Un tema previo hereda la fecha límite más temprana de lo que viene detrás
 q.forEach((x,i)=>q.slice(i+1).forEach(y=>{if(y.t.s===x.t.s&&y.by<x.by)x.by=y.by}));
 for(const k of days){const used={};
  while(free[k]>0){
   const live=q.filter(x=>x.r&&x.by>=k);if(!live.length)break;
   const room=by=>days.reduce((a,d)=>a+(d>=k&&d<=by?free[d]:0),0);
   const heads={};live.forEach(x=>heads[x.t.s]||(heads[x.t.s]=x));
   let c=Object.values(heads),must=null;
   for(const by of[...new Set(live.map(x=>x.by))].sort())if(live.reduce((a,x)=>a+(x.by<=by?x.r:0),0)>=room(by)){must=by;break}
   if(must)c=c.filter(x=>x.by<=must);
   else if(Object.keys(used).length>=3){const u=c.filter(x=>used[x.t.s]);if(u.length)c=u}
   const load=x=>live.reduce((a,y)=>a+(y.t.s===x.t.s?y.r:0),0)/Math.max(1,room(x.by))-(used[x.t.s]||0)*.2;
   let p=!must&&!used.cpp&&free[k]>=3&&heads.cpp;
   if(!p)p=c.sort((a,b)=>load(b)-load(a))[0];
   const n=Math.min(p.r,free[k],2);put(k,p.t,n);p.r-=n;used[p.t.s]=(used[p.t.s]||0)+n;
  }}
 q.forEach(x=>x.r&&late.push([x.t,x.r]));
 return{days,out,free,late};
}
export{S,T,START,END,plan,K,D,add,exam};
