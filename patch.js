/* v33 touch: a quick swipe over item slots scrolls the page; press-and-hold still drags items */
(function(){var st=null;
window.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;st=e.target.closest&&e.target.closest('[data-drag]')?{x:e.clientX,y:e.clientY}:null},true);
window.addEventListener('pointermove',function(e){if(e.pointerType!=='touch'||!st)return;if(document.querySelector('.dragghost'))return;if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>8){st=null;e.stopImmediatePropagation();document.dispatchEvent(new Event('pointercancel'))}},true);
window.addEventListener('pointerup',function(){st=null},true);
document.addEventListener('touchmove',function(e){if(document.querySelector('.dragghost'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('[data-drag]'))e.preventDefault()});
})();
