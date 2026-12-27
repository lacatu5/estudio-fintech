import{add}from'./plan.js';
import Problemas from'./problemas.js';
import{Mongo}from'./mongo.js';
// Repaso espaciado y corrección. Sin DOM, para poder probarlo aparte.
const Estudio=(()=>{
const PLAZO=[1,3,6],META=3;
// r = {c: aciertos seguros en días distintos, d: próximo repaso, u: último día sumado, m: último día fallado, x: falló estando seguro, f: fallos}
function anota(r,res,seguro,hoy,examen){
 r={c:0,f:0,...r};const manana=add(hoy,1);let d;
 if(res==='bien'&&seguro){if(r.u!==hoy&&r.m!==hoy){r.c++;r.u=hoy}d=r.m===hoy?manana:add(hoy,PLAZO[Math.min(Math.max(r.c,1),3)-1]);if(r.m!==hoy)delete r.x}
 else if(res==='bien')d=manana;
 else{r.c=0;r.f++;r.m=hoy;d=manana;if(res==='mal'&&seguro)r.x=1;else delete r.x}
 const vispera=add(examen,-1);if(d>vispera)d=vispera>hoy?vispera:'';
 r.d=d;return r}
const dominada=r=>!!r&&r.c>=META;
function pendientes(R,items,hoy,ex){return items.filter(x=>{const r=R[x.id];return r&&r.d&&r.d<=hoy&&hoy<=ex(x)}).sort((a,b)=>(R[b.id].x||0)-(R[a.id].x||0)||(ex(a)<ex(b)?-1:ex(a)>ex(b)?1:0)||(R[a.id].d<R[b.id].d?-1:1))}
function baraja(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Evita dos seguidas del mismo tema cuando hay de varios
function intercala(a){const g={};a.forEach(x=>(g[x.s]=g[x.s]||[]).push(x));const o=[];let ult='';while(o.length<a.length){const k=Object.keys(g).filter(k=>g[k].length).sort((x,y)=>(x===ult)-(y===ult)||g[y].length-g[x].length)[0];o.push(g[k].shift());ult=k}return o}
// Un tema: primero lo pendiente y lo que no has visto; dentro, tipos mezclados
function tanda(items,R,hoy,n){const peso=x=>{const r=R[x.id];return!r?1:r.d&&r.d<=hoy?0:dominada(r)?4:r.u===hoy?3:2};return baraja(items).sort((a,b)=>peso(a)-peso(b)).slice(0,n)}
const limpia=t=>String(t).replace(/\r/g,'').split('\n').map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n');
function ordenes(it){const n=it.l.length,b=[...Array(n).keys()];return[b,...(it.v||[]).map(v=>[...v,...b.slice(v.length)])].map(o=>o.map(i=>it.l[i].trim()))}
// v = pregunta en curso: {it, val, num, ord}. Devuelve {vacio, bien, msg}
function corrige(v){const{it,val}=v;
 if(it.k==='multi')return!Array.isArray(val)||!val.length?{vacio:1}:{bien:val.length===it.a.length&&it.a.every(i=>val.includes(i))};
 if(it.k==='test'||it.k==='vf')return val==null?{vacio:1}:{bien:String(val)===String(it.a)};
 if(it.k==='salida')return!val?.trim()?{vacio:1}:{bien:limpia(val)===limpia(it.r)};
 if(it.k==='num')return!val?.trim()?{vacio:1}:(r=>r.vacio?{vacio:1,msg:'Escribe solo un número, por ejemplo 12,5.'}:{bien:r.bien,msg:r.pista})(Problemas.corrige(v.num,val));
 if(it.k==='orden'){if(!val?.length)return{vacio:1};if(val.length<it.l.length)return{vacio:1,msg:'Faltan líneas por colocar.'};const p=val.map(i=>it.l[i].trim());let mejor=0;for(const o of ordenes(it)){let i=0;while(i<o.length&&o[i]===p[i])i++;mejor=Math.max(mejor,i)}return mejor===p.length?{bien:true}:{bien:false,msg:mejor?`Las ${mejor===1?'primera línea está':mejor+' primeras líneas están'} bien. El error empieza en la ${mejor+1}.`.replace('Las primera','La primera'):'La primera línea ya no es la que toca.'}}
 if(it.k==='mongo'){if(!val?.trim()||limpia(val)===limpia(it.ini))return{vacio:1,msg:it.ini===val?'La consulta sigue como estaba.':''};try{return{bien:Mongo.igual(Mongo.ejecuta(val),Mongo.ejecuta(it.sol)),msg:''}}catch(e){return{vacio:1,msg:e.message}}}
 return{vacio:1}}
return{anota,dominada,pendientes,baraja,intercala,tanda,corrige,META}})();
export default Estudio;
