// Supabase-backed stand-in for the Claude artifact runtime (window.claude.use)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const CFG=window.DND_CFG;const sb=createClient(CFG.url,CFG.key,{realtime:{params:{eventsPerSecond:20}}});
window.__sb=sb;
const W=window.DND_WORLD;
const rid=()=>{const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';for(let i=0;i<20;i++)s+=c[Math.floor(Math.random()*c.length)];return s};
let uid=localStorage.getItem('dnd-uid');if(!uid){uid='u_'+rid();localStorage.setItem('dnd-uid',uid)}
const isDM=localStorage.getItem('dnd-dm-'+W)==='1';
// cache: coll -> Map(id -> data)
const C=new Map(),colL=new Map(),docL=new Map();let ready=false;const waiters=[];
const split=p=>{const i=p.lastIndexOf('/');return [p.slice(0,i),p.slice(i+1)]};
const col=c=>{if(!C.has(c))C.set(c,new Map());return C.get(c)};
const snapC=c=>({docs:[...col(c).entries()].map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:!ready}});
const snapD=p=>{const [c,id]=split(p),d=col(c).get(id);return {exists:d!==undefined,id,data:()=>d,metadata:{fromCache:!ready}}};
const fire=(c,id)=>{(colL.get(c)||[]).forEach(f=>{try{f(snapC(c))}catch(e){console.error(e)}});(docL.get(c+'/'+id)||[]).forEach(f=>{try{f(snapD(c+'/'+id))}catch(e){console.error(e)}})};
async function load(){let from=0;const N=1000;for(;;){const {data,error}=await sb.from('docs').select('coll,id,data').eq('world',W).range(from,from+N-1);if(error)throw error;data.forEach(r=>col(r.coll).set(r.id,r.data));if(data.length<N)break;from+=N}
 ready=true;[...colL.keys()].forEach(c=>fire(c,''));[...docL.keys()].forEach(p=>{const [c,id]=split(p);fire(c,id)});waiters.splice(0).forEach(f=>f())}
sb.channel('w-'+W).on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'world=eq.'+W},pl=>{const r=pl.new&&pl.new.coll?pl.new:pl.old;if(!r||!r.coll)return;
 if(pl.eventType==='DELETE')col(r.coll).delete(r.id);else col(r.coll).set(r.id,pl.new.data);fire(r.coll,r.id)}).subscribe();
const loadP=load().catch(e=>{console.error('load',e);ready=true;waiters.splice(0).forEach(f=>f())});
const db={
 collection:c=>({doc:()=>({id:rid()}),onSnapshot:(cb,err)=>{const a=colL.get(c)||[];a.push(cb);colL.set(c,a);if(ready)setTimeout(()=>cb(snapC(c)),0);return()=>colL.set(c,(colL.get(c)||[]).filter(f=>f!==cb))}}),
 doc:p=>({onSnapshot:(cb,err)=>{const a=docL.get(p)||[];a.push(cb);docL.set(p,a);if(ready)setTimeout(()=>cb(snapD(p)),0);return()=>docL.set(p,(docL.get(p)||[]).filter(f=>f!==cb))},
  set:async body=>{const [c,id]=split(p);col(c).set(id,body);fire(c,id);const {error}=await sb.from('docs').upsert({world:W,coll:c,id,data:body,updated_at:new Date().toISOString()});if(error){console.error(error);throw {code:'unavailable',message:error.message}}},
  delete:async()=>{const [c,id]=split(p);col(c).delete(id);fire(c,id);const {error}=await sb.from('docs').delete().eq('world',W).eq('coll',c).eq('id',id);if(error)throw {code:'unavailable',message:error.message}}})};
const user={id:async()=>uid,isOwner:async()=>isDM};
const assets={upload:async blob=>{const id=rid(),ext=(blob.type||'image/jpeg').split('/')[1]||'jpg',path=W+'/'+id+'.'+ext;const {error}=await sb.storage.from('assets').upload(path,blob,{contentType:blob.type||'image/jpeg',upsert:false});if(error)throw error;const {data}=sb.storage.from('assets').getPublicUrl(path);return {id,url:data.publicUrl}}};
const useReal=async n=>{await loadP;return n==='db'?db:n==='user'?user:n==='assets'?assets:null};
// resolve calls queued by the stub before this module loaded
(window.__cq||[]).splice(0).forEach(([n,r])=>useReal(n).then(r));window.claude={use:useReal};
