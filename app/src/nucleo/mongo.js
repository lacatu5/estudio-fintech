// Consola de práctica: lee y ejecuta un subconjunto de MongoDB sobre la colección «clientes», sin eval.
const CLIENTES=[
{_id:1,nombre:"Ana",pais:"Spain",edad:30,contacto:{email:"ana7@correo.com"},intereses:["cine","café"],pedidos:[{prod:"Sidamo",cant:2,precio:10},{prod:"Blue",cant:1,precio:30}]},
{_id:2,nombre:"Luis",pais:"Spain",edad:45,intereses:["deporte"],pedidos:[{prod:"Sidamo",cant:5,precio:10}]},
{_id:3,nombre:"Emma",pais:"France",edad:28,intereses:["cine","deporte"],pedidos:[]},
{_id:4,nombre:"Hugo",pais:"France",edad:52,pedidos:[{prod:"Blue",cant:3,precio:30}]}];
const Mongo=(()=>{
const J=JSON.stringify,fallo=m=>{throw Error(m)};
function leer(src){
 let i=0;const s=src.replace(/\/\/[^\n"]*$/gm,'');
 const ws=()=>{while(/\s/.test(s[i]||''))i++},ve=c=>{ws();return s[i]===c};
 const come=(c,m)=>{ws();if(s[i]!==c)fallo(m||`Esperaba «${c}» ${s[i]?`y hay «${s[i]}»`:'y se acaba la consulta'}.`);i++};
 const nombre=()=>{ws();const m=/^[A-Za-z_$][\w$]*/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return m[0]};
 function cadena(){const q=s[i++];let r='';while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;r+=s[i++]}if(s[i]!==q)fallo('Falta cerrar unas comillas.');i++;return r}
 function valor(){ws();const c=s[i];
  if(c==='{'){i++;const o={};while(!ve('}')){let k;ws();if(s[i]==='"'||s[i]==="'")k=cadena();else k=nombre()??/^\d+/.exec(s.slice(i))?.[0]??fallo(s[i]?`Aquí va un nombre de campo y hay «${s[i]}».`:'Falta cerrar una llave «}».');
    ws();if(s[i]==='.')fallo(`«${k}.…» lleva un punto: pon la clave entre comillas.`);if(/[<>=]/.test(s[i]||''))fallo(`«${k} ${s[i]}» no vale en un documento. Escribe ${k}: {$gt: …}.`);
    come(':',`Después de «${k}» van dos puntos.`);o[k]=valor();ws();if(s[i]===',')i++;else if(s[i]!=='}')fallo(s[i]?`Falta una coma o una llave antes de «${s.slice(i,i+12)}».`:'Falta cerrar una llave «}».')}i++;return o}
  if(c==='['){i++;const a=[];while(!ve(']')){a.push(valor());ws();if(s[i]===',')i++;else if(s[i]!==']')fallo(s[i]?`Falta una coma o un corchete antes de «${s.slice(i,i+12)}».`:'Falta cerrar un corchete «]».')}i++;return a}
  if(c==='"'||c==="'")return cadena();
  if(c==='/'){const m=/^\/((?:\\.|[^\/\\])+)\/([imsu]*)/.exec(s.slice(i));if(!m)fallo('Falta cerrar la expresión regular.');i+=m[0].length;return new RegExp(m[1],m[2])}
  const n=/^-?\d+(\.\d+)?/.exec(s.slice(i));if(n){i+=n[0].length;return+n[0]}
  const w=nombre();if(w==='true')return true;if(w==='false')return false;if(w==='null')return null;
  fallo(w?`«${w}» suelto no es un valor. Si es texto, va entre comillas.`:s[i]?`No entiendo «${s[i]}».`:'La consulta está sin terminar.')}
 if(nombre()!=='db')fallo('La consulta empieza por db.clientes');
 come('.');if(nombre()!=='clientes')fallo('La única colección de esta consola es «clientes».');
 const ops=[];while(ve('.')){i++;const f=nombre()||fallo('Falta el nombre de la operación después del punto.');come('(',`Después de ${f} va un paréntesis.`);const a=[];while(!ve(')')){a.push(valor());ws();if(s[i]===',')i++;else if(s[i]!==')')fallo(s[i]?`Sobra o falta algo antes de «${s.slice(i,i+12)}».`:'Falta cerrar un paréntesis «)».')}i++;ops.push([f,a])}
 ws();if(s[i]===';'){i++;ws()}if(i<s.length)fallo(`Sobra «${s.slice(i,i+12)}» al final.`);if(!ops.length)fallo('Falta la operación: .find(…) o .aggregate([…]).');return ops}
function vals(o,p){let c=[o];for(const k of p.split('.')){const n=[];for(const x of c){if(Array.isArray(x)){if(/^\d+$/.test(k)){if(+k<x.length)n.push(x[+k])}else x.forEach(e=>{if(e&&e[k]!==undefined)n.push(e[k])})}else if(x&&typeof x==='object'&&x[k]!==undefined)n.push(x[k])}c=n}return c}
const mismo=(a,b)=>typeof a===typeof b,C={$gt:(a,b)=>mismo(a,b)&&a>b,$gte:(a,b)=>mismo(a,b)&&a>=b,$lt:(a,b)=>mismo(a,b)&&a<b,$lte:(a,b)=>mismo(a,b)&&a<=b,$eq:(a,b)=>J(a)===J(b),$in:(a,b)=>b.some(z=>J(z)===J(a))};
const esOp=c=>c&&typeof c==='object'&&!Array.isArray(c)&&!(c instanceof RegExp)&&Object.keys(c)[0]?.startsWith('$');
function cumple(d,q){if(!q||typeof q!=='object'||Array.isArray(q))fallo('El filtro tiene que ser un documento { }.');
 return Object.entries(q).every(([k,c])=>{
 if(k==='$or'||k==='$and'||k==='$nor'){if(!Array.isArray(c))fallo(`${k} necesita una lista de condiciones: ${k}: [ {…}, {…} ].`);return k==='$or'?c.some(x=>cumple(d,x)):k==='$and'?c.every(x=>cumple(d,x)):!c.some(x=>cumple(d,x))}
 if(k[0]==='$')fallo(`${k} no va suelto en el filtro: va dentro de un campo.`);
 return prueba(vals(d,k),c)})}
function prueba(v,c){const e=v.flatMap(x=>Array.isArray(x)?[x,...x]:[x]);
 if(c instanceof RegExp)return e.some(x=>typeof x==='string'&&c.test(x));
 if(c===null)return!v.length||e.includes(null);
 if(!esOp(c))return e.some(x=>C.$eq(x,c));
 return Object.entries(c).every(([o,b])=>{switch(o){
  case'$exists':return(v.length>0)===!!b;case'$size':return v.some(x=>Array.isArray(x)&&x.length===b);case'$all':return b.every(z=>prueba(v,z));
  case'$ne':return!prueba(v,b);case'$nin':return!e.some(x=>C.$in(x,b));case'$not':return!prueba(v,b);case'$regex':return prueba(v,b instanceof RegExp?b:new RegExp(b));
  case'$elemMatch':return v.some(x=>Array.isArray(x)&&x.some(y=>esOp(b)?prueba([y],b):cumple(y,b)));
  case'$in':if(!Array.isArray(b))fallo('$in necesita una lista entre corchetes.');return e.some(x=>C.$in(x,b));
  default:if(!C[o])fallo(`No conozco el operador ${o}.`);return e.some(x=>C[o](x,b))}})}
function camino(d,p){let c=d;for(const k of p.split('.'))c=Array.isArray(c)?c.map(e=>e?.[k]).filter(x=>x!==undefined):c?.[k];return c}
function ex(d,x){if(typeof x==='string'&&x[0]==='$')return camino(d,x.slice(1));if(Array.isArray(x))return x.map(y=>ex(d,y));
 if(x&&typeof x==='object'){const[o,a]=Object.entries(x)[0]||[];if(o?.[0]==='$'){const v=ex(d,a);
  switch(o){case'$multiply':return v.reduce((p,q)=>p*q,1);case'$add':return v.reduce((p,q)=>p+q,0);case'$subtract':return v[0]-v[1];case'$divide':return v[0]/v[1];case'$concat':return v.join('');case'$sum':return Array.isArray(v)?v.filter(Number.isFinite).reduce((p,q)=>p+q,0):v;
  case'$size':if(!Array.isArray(v))fallo('$size necesita una lista, y ese campo no lo es en algún documento.');return v.length;case'$ifNull':return v[0]??v[1];default:fallo(`${o} no se puede usar ahí en esta consola.`)}}
  return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,ex(d,v)]))}return x}
function proy(s,p,agg){const e=Object.entries(p).filter(([k])=>k!=='_id'),inc=e.some(([,v])=>v===1||v===true||typeof v==='object'||typeof v==='string'),exc=e.some(([,v])=>v===0||v===false);
 if(inc&&exc)fallo('No puedes mezclar campos a 1 y campos a 0. La única excepción es _id: 0.');
 return s.map(d=>{let r={};if(inc||(p._id&&!exc)){if(p._id!==0&&p._id!==false)r._id=typeof p._id==='string'?ex(d,p._id):d._id;for(const[k,v]of e){if(v===1||v===true){const[a,...z]=k.split('.');if(!z.length){if(d[a]!==undefined)r[a]=d[a]}else{const h=o=>Array.isArray(o)?o.map(h):o?.[z[0]]===undefined?{}:{[z[0]]:o[z[0]]};if(d[a]!==undefined)r[a]=h(d[a])}}else{const w=ex(d,v);if(w!==undefined)r[k]=w}}}else{r={...d};for(const k of Object.keys(p))if(!p[k])delete r[k]}return r})}
function orden(s,o){const ks=Object.entries(o);return[...s].sort((x,y)=>{for(const[k,v]of ks){const a=vals(x,k)[0]??-Infinity,b=vals(y,k)[0]??-Infinity;if(a<b)return-v;if(a>b)return v}return 0})}
function agrega(p,s){if(!Array.isArray(p))fallo('aggregate necesita una lista de fases: aggregate([ {…}, {…} ]).');
 for(const f of p){const ks=Object.keys(f);if(ks.length!==1)fallo('Cada fase es un documento con una sola operación.');const o=ks[0],a=f[o];
 if(o==='$match')s=s.filter(d=>cumple(d,a));else if(o==='$sort')s=orden(s,a);else if(o==='$limit')s=s.slice(0,a);else if(o==='$skip')s=s.slice(a);else if(o==='$project')s=proy(s,a);
 else if(o==='$addFields'||o==='$set')s=s.map(d=>({...d,...ex(d,a)}));else if(o==='$count')s=s.length?[{[a]:s.length}]:[];
 else if(o==='$unwind'){const t=typeof a==='string'?a:a.path,g=a.preserveNullAndEmptyArrays;if(t?.[0]!=='$')fallo('$unwind necesita el campo con dólar: "$pedidos".');const k=t.slice(1);s=s.flatMap(d=>Array.isArray(d[k])?d[k].length?d[k].map(e=>({...d,[k]:e})):g?[{...d,[k]:undefined}]:[]:d[k]===undefined?g?[d]:[]:[d])}
 else if(o==='$group'){if(!('_id'in a))fallo('$group necesita un _id: es el criterio para agrupar.');const g=new Map;for(const d of s){const k=J(ex(d,a._id)??null);g.has(k)||g.set(k,[]);g.get(k).push(d)}
  s=[...g].map(([k,ds])=>{const r={_id:JSON.parse(k)};for(const[n,ac]of Object.entries(a)){if(n==='_id')continue;if(!esOp(ac))fallo(`«${n}» necesita un acumulador, como $sum o $avg.`);const[q,e]=Object.entries(ac)[0],v=ds.map(d=>ex(d,e)),N=v.filter(x=>typeof x==='number'),S=N.reduce((x,y)=>x+y,0),u=v.filter(x=>x!==undefined);
   const R={$sum:()=>S,$avg:()=>N.length?S/N.length:null,$min:()=>u.reduce((x,y)=>x<y?x:y),$max:()=>u.reduce((x,y)=>x>y?x:y),$first:()=>v[0],$last:()=>v.at(-1),$push:()=>u,$addToSet:()=>[...new Map(u.map(x=>[J(x),x])).values()],$count:()=>ds.length};if(!R[q])fallo(`No conozco el acumulador ${q}.`);r[n]=R[q]()}return r})}
 else fallo(o[0]==='$'?`La fase ${o} no está en esta consola.`:`«${o}» no es una fase: empiezan por dólar, como $match.`)}return s}
function ejecuta(src){const ops=leer(src);let s=structuredClone(CLIENTES),ordenado=false;const[f,a]=ops[0];
 if(f==='aggregate'){s=agrega(a[0],s);ordenado=a[0].some(x=>x.$sort)}
 else if(f==='find'){const m=Object.fromEntries(ops.slice(1).map(([n,x])=>[n,x[0]]));s=s.filter(d=>cumple(d,a[0]||{}));for(const n in m)if(!['sort','skip','limit','pretty','count','toArray'].includes(n))fallo(`Después de find no se puede usar .${n}() en esta consola.`);
  if(m.sort){s=orden(s,m.sort);ordenado=true}if(m.skip)s=s.slice(m.skip);if(m.limit)s=s.slice(0,m.limit);if(a[1])s=proy(s,a[1]);if('count'in m)s=[s.length]}
 else if(f==='findOne'){s=s.filter(d=>cumple(d,a[0]||{})).slice(0,1);if(a[1])s=proy(s,a[1])}
 else if(f==='countDocuments')s=[s.filter(d=>cumple(d,a[0]||{})).length];else if(f==='distinct')s=[...new Set(s.flatMap(d=>vals(d,a[0]).flat()))];
 else fallo(`Esta consola solo consulta: usa find o aggregate, no ${f}.`);return{r:s,ordenado}}
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):typeof x==='number'?+x.toFixed(6):x;
function igual(a,b){const f=o=>{const l=o.r.map(x=>J(canon(x)));return b.ordenado?l:l.sort()};return J(f(a))===J(f(b))}
return{ejecuta,igual}})();
export{CLIENTES,Mongo};
