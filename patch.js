/* v33 touch: a quick swipe over item slots scrolls the page; press-and-hold still drags items */
(function(){var st=null;
window.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;st=e.target.closest&&e.target.closest('[data-drag]')?{x:e.clientX,y:e.clientY}:null},true);
window.addEventListener('pointermove',function(e){if(e.pointerType!=='touch'||!st)return;if(document.querySelector('.dragghost'))return;if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>8){st=null;e.stopImmediatePropagation();document.dispatchEvent(new Event('pointercancel'))}},true);
window.addEventListener('pointerup',function(){st=null},true);
document.addEventListener('touchmove',function(e){if(document.querySelector('.dragghost'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('[data-drag]'))e.preventDefault()});
})();

/* invite popup: link + QR code to scan into the room */
(function(){
 function joinUrl(){return location.origin+'/?w='+(window.DND_WORLD||'');}
 var qrLoading=false;
 function loadQR(cb){
  if(window.qrcode){cb(true);return;}
  if(qrLoading){var t=setInterval(function(){if(window.qrcode){clearInterval(t);cb(true)}},150);setTimeout(function(){clearInterval(t);cb(!!window.qrcode)},6000);return;}
  qrLoading=true;var s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  s.onload=function(){cb(true)};s.onerror=function(){cb(false)};
  document.head.appendChild(s);
 }
 function open(){
  var url=joinUrl();
  var ov=document.createElement('div');
  ov.id='invqr-ov';
  ov.setAttribute('style','position:fixed;inset:0;z-index:9999;background:rgba(20,20,20,.5);display:grid;place-items:center;padding:16px');
  ov.innerHTML='<div style="background:#FBF9F4;border:2px solid #141414;border-radius:18px;max-width:340px;width:100%;padding:20px;text-align:center;font-family:\'Space Grotesk\',\'Bai Jamjuree\',system-ui,sans-serif;color:#141414;box-shadow:0 10px 40px rgba(0,0,0,.25)">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:17px">ชวนเพื่อนเข้าห้อง</b><button id="invqr-x" style="border:1.5px solid #141414;background:#fff;border-radius:999px;width:30px;height:30px;font-size:16px;cursor:pointer">×</button></div>'
   +'<div style="font-size:13px;color:#5C5A55;margin-bottom:10px">ให้เพื่อนสแกน QR หรือเปิดลิงก์เพื่อเข้าห้อง '+(window.DND_WORLD||'')+'</div>'
   +'<div id="invqr-box" style="background:#fff;border:2px solid #141414;border-radius:14px;width:220px;height:220px;margin:0 auto 12px;display:grid;place-items:center;overflow:hidden"><span style="font-size:13px;color:#5C5A55">กำลังสร้าง QR…</span></div>'
   +'<div style="background:#EFECE4;border-radius:10px;padding:8px 10px;font-size:12px;word-break:break-all;margin-bottom:12px">'+url+'</div>'
   +'<button id="invqr-copy" style="background:#141414;color:#fff;border:0;border-radius:999px;padding:11px 18px;font-size:15px;font-weight:600;cursor:pointer;width:100%">✦ คัดลอกลิงก์ ✦</button>'
   +'</div>';
  document.body.appendChild(ov);
  function close(){ov.remove()}
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  ov.querySelector('#invqr-x').onclick=close;
  var cp=ov.querySelector('#invqr-copy');
  cp.onclick=function(){navigator.clipboard.writeText(url).then(function(){cp.textContent='คัดลอกแล้ว ✓';setTimeout(function(){cp.textContent='✦ คัดลอกลิงก์ ✦'},1600)})};
  var box=ov.querySelector('#invqr-box');
  loadQR(function(ok){
   if(!document.body.contains(ov))return;
   if(ok&&window.qrcode){try{var q=window.qrcode(0,'M');q.addData(url);q.make();box.innerHTML=q.createSvgTag({cellSize:6,margin:1,scalable:true});var svg=box.querySelector('svg');if(svg){svg.setAttribute('width','200');svg.setAttribute('height','200');svg.style.width='200px';svg.style.height='200px'}}catch(e){box.innerHTML='<span style="font-size:12px;color:#5C5A55;padding:10px">แสดง QR ไม่ได้ ใช้ลิงก์ด้านล่างแทน</span>'}}
   else box.innerHTML='<span style="font-size:12px;color:#5C5A55;padding:10px">แสดง QR ไม่ได้ ใช้ลิงก์ด้านล่างแทน</span>';
  });
 }
 function hook(){var b=document.getElementById('invbtn');if(b&&!b.__qr){b.__qr=1;b.onclick=open;}}
 window.twcInvite=open;
 hook();
 var iv=setInterval(hook,1000);setTimeout(function(){clearInterval(iv)},15000);
})();

/* ---------- intro splash (fade) ---------- */
(function(){
 var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function go(){
  if(document.getElementById('twc-intro'))return;
  var ov=document.createElement('div');ov.id='twc-intro';
  ov.setAttribute('style','position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:32px;background:#14110d;color:#F4F1EA;font-family:inherit;opacity:0;transition:opacity .9s ease;cursor:pointer');
  ov.innerHTML=''
   +'<div style="font-size:13px;letter-spacing:.42em;opacity:.7;text-transform:uppercase">The World Call</div>'
   +'<div class="twc-l1" style="font-size:clamp(17px,5.2vw,26px);font-weight:700;white-space:nowrap;line-height:1.5;opacity:0;transform:translateY(8px);transition:opacity .8s ease .5s,transform .8s ease .5s">ในโลกนี้ คุณไม่จำเป็นต้องฆ่าทุกสิ่ง</div>'
   +'<div class="twc-l2" style="font-size:16px;opacity:0;transform:translateY(8px);transition:opacity .8s ease 1.3s,transform .8s ease 1.3s;color:#D8CDB6">บางครั้ง… การพูดคุยก็คือทางออก</div>'
   +'<div class="twc-l3" style="font-size:12px;letter-spacing:.1em;opacity:0;transition:opacity .8s ease 2.2s;margin-top:10px;color:#8a8577">แตะเพื่อไปต่อ</div>';
  document.body.appendChild(ov);
  var tm=null;
  /* red cards after the opening line: manners, then roleplay. Shown on every page load */
  var RED='line-height:1.3;font-weight:800;color:#FF4B3A;white-space:nowrap',CARDS=[
   ['ก่อนเริ่มเล่น','<span style="font-size:clamp(30px,10vw,76px)">เคารพผู้เล่นคนอื่น</span><br><span style="font-size:clamp(48px,16vw,110px)">ฟัง DM</span>','ให้เพื่อนพูดจบก่อน<br>ไม่เล่นแทนกัน<br>DM ตัดสินแล้ว เล่นต่อเลย','แตะเพื่อไปต่อ'],
   ['เกมนี้คือเกมโรลเพลย์','<span style="font-size:clamp(48px,16vw,110px)">สวมบทบาท</span>','คิด พูด และตัดสินใจ<br>แบบตัวละครของคุณ','แตะเพื่อเริ่ม']];
  var at=-1,busy=false;
  function next(){ if(busy||done)return; clearTimeout(tm); if(at>=CARDS.length-1)return close(); at++; busy=true; var c=CARDS[at];
   [].slice.call(ov.children).forEach(function(k){k.style.transition='opacity .6s ease';k.style.opacity='0'});
   setTimeout(function(){
    ov.innerHTML='<div class="twc-m" style="opacity:0;transform:translateY(10px);transition:opacity .8s ease,transform .8s ease;display:grid;gap:14px;justify-items:center">'
     +'<div style="font-size:15px;color:#D8CDB6;font-weight:600">'+c[0]+'</div><div style="'+RED+'">'+c[1]+'</div>'
     +'<div style="font-size:17px;line-height:1.8;color:#F4F1EA;max-width:22em">'+c[2]+'</div>'
     +'<div style="font-size:13px;color:#a39d8f;margin-top:8px">'+c[3]+'</div></div>';
    var m=ov.querySelector('.twc-m'); if(rm)m.style.transition='none'; void m.offsetWidth; m.style.opacity='1'; m.style.transform='none';
    busy=false; tm=setTimeout(next,at?5000:6500);
   },rm?0:620); }
  var done=false;
  function close(){ if(done)return; done=true; clearTimeout(tm); ov.style.opacity='0'; setTimeout(function(){ if(ov.parentNode)ov.parentNode.removeChild(ov); },950); }
  if(rm){ ov.style.transition='none'; ov.style.opacity='1'; ['twc-l1','twc-l2','twc-l3'].forEach(function(c){var el=ov.querySelector('.'+c);if(el){el.style.transition='none';el.style.opacity='1';el.style.transform='none';}}); tm=setTimeout(next,2600); }
  else { requestAnimationFrame(function(){ ov.style.opacity='1'; var l1=ov.querySelector('.twc-l1'),l2=ov.querySelector('.twc-l2'),l3=ov.querySelector('.twc-l3'); if(l1){l1.style.opacity='1';l1.style.transform='none';} if(l2){l2.style.opacity='1';l2.style.transform='none';} if(l3){l3.style.opacity='1';} }); tm=setTimeout(next,4600); }
  ov.addEventListener('click',function(){next()});
 }
 if(document.body)go(); else document.addEventListener('DOMContentLoaded',go);
})();
