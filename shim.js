// Vanilla Supabase REST + polling stand-in for window.claude.use (no external library)
const CFG=window.DND_CFG,U=CFG.url,K=CFG.key,W=window.DND_WORLD;
const H={apikey:K,Authorization:'Bearer '+K};
const rid=()=>{const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';for(let i=0;i<20;i++)s+=c[Math.floor(Math.random()*c.length)];return s};
let uid=localStorage.getItem('dnd-uid');if(!uid){uid='u_'+rid();localStorage.setItem('dnd-uid',uid)}
const isDM=localStorage.getItem('dnd-dm-'+W)==='1';
const C=new Map(),colL=new Map(),docL=new Map();let ready=false;const waiters=[];
const split=p=>{const i=p.lastIndexOf('/');return[p.slice(0,i),p.slice(i+1)]};
const col=c=>{if(!C.has(c))C.set(c,new Map());return C.get(c)};
const snapC=c=>({docs:[...col(c).entries()].map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:!ready}});
const snapD=p=>{const[c,id]=split(p),d=col(c).get(id);return{exists:d!==undefined,id,data:()=>d,metadata:{fromCache:!ready}}};
const fireCol=c=>(colL.get(c)||[]).forEach(f=>{try{f(snapC(c))}catch(e){console.error(e)}});
const fireDoc=(c,id)=>(docL.get(c+'/'+id)||[]).forEach(f=>{try{f(snapD(c+'/'+id))}catch(e){console.error(e)}});
const fire=(c,id)=>{fireCol(c);fireDoc(c,id)};
const jget=async url=>{const r=await fetch(url,{headers:H,cache:'no-store'});if(!r.ok)throw new Error('GET '+r.status);return r.json()};
async function page(url){let out=[],off=0;for(;;){const rows=await jget(url+'&limit=1000&offset='+off);out=out.concat(rows);if(!rows||rows.length<1000)break;off+=1000}return out}
// snap of world docs for change detection: key `coll/id` -> JSON
let snap={};
const gProt=new Set();
// keys being written, or written after a poll started: that poll's rows are older, so skip them
const wBusy={},wDone={};const stale=(k,t0)=>wBusy[k]>0||(wDone[k]||0)>=t0;
const wr=async(k,f)=>{wBusy[k]=(wBusy[k]||0)+1;try{return await f()}finally{wBusy[k]--;wDone[k]=Date.now()}};
window.DND_FRESH=async(c,id)=>{const r=await jget(U+'/rest/v1/docs?world=eq.'+encodeURIComponent(W)+'&coll=eq.'+encodeURIComponent(c)+'&id=eq.'+encodeURIComponent(id)+'&select=data');return r[0]?r[0].data:null};
function applyRows(rows,isPoll,t0){const seen=new Set(),changed=new Set();
 rows.forEach(r=>{const k=r.coll+'/'+r.id;seen.add(k);if(isPoll&&stale(k,t0))return;const js=JSON.stringify(r.data);if(snap[k]!==js){snap[k]=js;col(r.coll).set(r.id,r.data);changed.add(r.coll);if(isPoll)fireDoc(r.coll,r.id)}});
 if(isPoll)for(const k in snap){if(!seen.has(k)){const[c,id]=split(k);if(gProt.has(k)||stale(k,t0))continue;delete snap[k];col(c).delete(id);changed.add(c);fireDoc(c,id)}}
 if(isPoll)changed.forEach(fireCol);return changed}
async function load(){
 // shared Thai translations (one global bank)
 try{const tr=await page(U+'/rest/v1/docs?world=eq._GLOBAL&coll=eq.tr&select=id,data');tr.forEach(r=>col('tr').set(r.id,r.data))}catch(e){console.error('tr',e)}
 const rows=await page(U+'/rest/v1/docs?world=eq.'+encodeURIComponent(W)+'&select=coll,id,data');
 applyRows(rows,false);
 for(const gc of ['monsters','items','npcs']){try{const g=await page(U+'/rest/v1/docs?world=eq._GLOBAL&coll=eq.'+gc+'&select=id,data');g.forEach(r=>{if(!col(gc).has(r.id)){col(gc).set(r.id,r.data);gProt.add(gc+'/'+r.id);snap[gc+'/'+r.id]=JSON.stringify(r.data)}})}catch(e){console.error('g'+gc,e)}}
 ready=true;[...colL.keys()].forEach(fireCol);[...docL.keys()].forEach(p=>{const[c,id]=split(p);fireDoc(c,id)});waiters.splice(0).forEach(f=>f());
 poll()}
let pollT=null;
async function poll(){clearTimeout(pollT);const t0=Date.now();try{const rows=await page(U+'/rest/v1/docs?world=eq.'+encodeURIComponent(W)+'&select=coll,id,data');applyRows(rows,true,t0)}catch(e){}pollT=setTimeout(poll,2500)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
const loadP=load().catch(e=>{console.error('load',e);ready=true;waiters.splice(0).forEach(f=>f())});
const db={
 collection:c=>({doc:()=>({id:rid()}),onSnapshot:(cb,err)=>{const a=colL.get(c)||[];a.push(cb);colL.set(c,a);if(ready)setTimeout(()=>cb(snapC(c)),0);return()=>colL.set(c,(colL.get(c)||[]).filter(f=>f!==cb))}}),
 doc:p=>({onSnapshot:(cb,err)=>{const a=docL.get(p)||[];a.push(cb);docL.set(p,a);if(ready)setTimeout(()=>cb(snapD(p)),0);return()=>docL.set(p,(docL.get(p)||[]).filter(f=>f!==cb))},
  set:async body=>{const[c,id]=split(p);col(c).set(id,body);snap[c+'/'+id]=JSON.stringify(body);fire(c,id);
   const r=await wr(c+'/'+id,()=>fetch(U+'/rest/v1/docs?on_conflict=world,coll,id',{method:'POST',headers:{...H,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify([{world:W,coll:c,id,data:body,updated_at:new Date().toISOString()}])}));
   if(!r.ok){const t=await r.text().catch(()=>'');console.error('set',r.status,t);throw{code:'unavailable',message:t||('HTTP '+r.status)}}},
  delete:async()=>{const[c,id]=split(p);col(c).delete(id);delete snap[c+'/'+id];fire(c,id);
   const r=await wr(c+'/'+id,()=>fetch(U+'/rest/v1/docs?world=eq.'+encodeURIComponent(W)+'&coll=eq.'+encodeURIComponent(c)+'&id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:H}));
   if(!r.ok)throw{code:'unavailable',message:'HTTP '+r.status}}})};
const user={id:async()=>uid,isOwner:async()=>isDM};
const assets={upload:async blob=>{const id=rid(),ext=(blob.type||'image/jpeg').split('/')[1]||'jpg',path=encodeURIComponent(W)+'/'+id+'.'+ext;
 const r=await fetch(U+'/storage/v1/object/assets/'+path,{method:'POST',headers:{...H,'Content-Type':blob.type||'image/jpeg','x-upsert':'false'},body:blob});
 if(!r.ok){const t=await r.text().catch(()=>'');throw new Error('upload '+r.status+' '+t)}
 return{id,url:U+'/storage/v1/object/public/assets/'+path}}};
const useReal=async n=>{await loadP;return n==='db'?db:n==='user'?user:n==='assets'?assets:null};
(window.__cq||[]).splice(0).forEach(([n,r])=>useReal(n).then(r));window.claude={use:useReal};
