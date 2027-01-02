const root = document.querySelector<HTMLElement>('.library')!;
const one = <T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!;
const rail = one('.rail'), bench = one('.bench'), reading = one('.board-description');
const detail = one('button[data-detail]');
const strip=one('.sample-strip');
const slides = Array.from(rail.querySelectorAll<HTMLElement>('.slide'));

const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let visible:HTMLElement[] = [], current:HTMLElement|undefined;
const notes = slides.map(s=>s.querySelector<HTMLElement>('.notes')!);
reading.append(...notes);
const viewer=one<HTMLDialogElement>('.sample-viewer');
const pan=one('.sample-pan'), large=one<HTMLImageElement>('.sample-pan img');
const zoom=one('button[data-magnify]');
function setView(close:boolean){
  if(current?.querySelector('.room-example')){
    bench.dataset.mode=close?'room':'photo';
    detail.textContent=close?'Xem ảnh mẫu':'Xem ứng dụng';
    return;
  }
  bench.dataset.mode=close?'detail':'photo';
  detail.textContent=close?'Xem ảnh mẫu':'Xem cận cảnh';
}
let preferPhoto=false;
detail.onclick=()=>{
  if(current?.querySelector('.room-example'))return setView(bench.dataset.mode!=='room');
  preferPhoto=bench.dataset.mode==='detail';
  setView(!preferPhoto);
};
function magnify(on:boolean,x=.5,y=.5){
  zoom.setAttribute('aria-pressed',String(on));
  zoom.textContent=on?'1×':'2×';
  zoom.setAttribute('aria-label',on?'Thu nhỏ':'Phóng to gấp đôi');
  pan.classList.toggle('enlarged',on);
  pan.scrollTo((pan.scrollWidth-pan.clientWidth)*x,(pan.scrollHeight-pan.clientHeight)*y);
}
function expand(){
  const img=current?.querySelector<HTMLImageElement>(bench.dataset.mode==='room'?'.room-example':bench.dataset.mode==='detail' && current.querySelector('.macro')?'.macro':'.photograph');
  if(!img)return;
  large.src=img.src;
  large.alt=img.alt;
  one('#sample-title').textContent=img.alt;
  viewer.showModal();
  magnify(false);
}
one('button[data-expand]').onclick=expand;
one('button[data-close]').onclick=()=>viewer.close();
zoom.onclick=()=>magnify(!pan.classList.contains('enlarged'));
let drag:{x:number;y:number;left:number;top:number}|undefined;
let moved=false;
large.onpointerdown=e=>{
  moved=false;
  if(e.pointerType!=='mouse'||!pan.classList.contains('enlarged'))return;
  large.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,left:pan.scrollLeft,top:pan.scrollTop};
};
large.onpointermove=e=>{
  if(!drag)return;
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
  if(Math.hypot(dx,dy)>4)moved=true;
  if(moved)pan.scrollTo(drag.left+dx,drag.top+dy);
};
large.onlostpointercapture=()=>{drag=undefined;};
large.onclick=e=>{
  if(!moved)magnify(!pan.classList.contains('enlarged'),e.offsetX/large.width,e.offsetY/large.height);
};
function select(el:HTMLElement) {
  if (!el || el===current) return;
  current=el;
  Array.from(strip.children).forEach((button,i)=>button.setAttribute('aria-current',String(visible[i]===el)));
  const active=strip.children[visible.indexOf(el)];
  if(active && strip.scrollWidth>strip.clientWidth){
    const offset=active.getBoundingClientRect().left-strip.getBoundingClientRect().left;
    if(offset<0||offset+active.clientWidth>strip.clientWidth)
      strip.scrollBy({left:offset-(strip.clientWidth-active.clientWidth)/2,behavior:quiet.matches?'instant':'smooth'});
  }
  slides.forEach((s,i)=>{
    s.classList.toggle('chosen',s===el);
    notes[i].hidden=s!==el;
  });
  setView(!!el.querySelector('.macro') && !preferPhoto);
}
function go(el:HTMLElement){
  const box=el.getBoundingClientRect(), frame=rail.getBoundingClientRect();
  const left=rail.scrollLeft+box.left-frame.left+(box.width-frame.width)/2;
  rail.scrollTo({left,behavior:quiet.matches?'instant':'smooth'});
}
const play=one<HTMLButtonElement>('.sample-play');
const tray=one('.tray');
let paused=quiet.matches;
let inView=false;
let timer:number|undefined;
let transition:Animation|undefined;
function schedule(){
  clearTimeout(timer);
  play.hidden=visible.length<2;
  const running=!paused && !play.hidden && inView && !document.hidden && !viewer.open;
  reading.setAttribute('aria-live',running?'off':'polite');
  play.setAttribute('aria-label',paused?'Tiếp tục chuyển mẫu':'Tạm dừng chuyển mẫu');
  play.classList.remove('running');
  if(!running)return;
  void play.offsetWidth;
  play.classList.add('running');
  timer=window.setTimeout(advance,5000);
}
function advance(){
  if(!current || paused || !inView || document.hidden || viewer.open)return;
  const next=visible[(visible.indexOf(current)+1)%visible.length];
  const original=current.querySelector<HTMLImageElement>(bench.dataset.mode==='detail' && current.querySelector('.macro')?'.macro':'.photograph')!;
  const outgoing=original.cloneNode() as HTMLImageElement;
  outgoing.alt='';
  outgoing.className='outgoing';
  outgoing.loading='eager';
  outgoing.style.height=rail.clientHeight+'px';
  outgoing.style.objectPosition=getComputedStyle(original).objectPosition;
  tray.append(outgoing);
  const offset=next.getBoundingClientRect().left-rail.getBoundingClientRect().left;
  rail.scrollBy({left:offset,behavior:'instant'});
  select(next);
  if(!quiet.matches){
    transition=outgoing.animate([
      {opacity:1,transform:'scale(1)',clipPath:'inset(0 0 0 0 round 12px)'},
      {opacity:0,transform:'scale(1.045) translateX(-4%)',clipPath:'inset(0 90% 0 0 round 12px)'}
    ],{duration:850,easing:'cubic-bezier(.45,0,.16,1)'});
    transition.onfinish=transition.oncancel=()=>outgoing.remove();
    next.querySelector('.visual')!.animate([{transform:'translateX(6%) scale(1.06)'},{transform:'none'}],
      {duration:950,easing:'cubic-bezier(.2,.7,.2,1)'});
  }else outgoing.remove();
  schedule();
}
function pause(){
  paused=true;
  transition?.cancel();
  schedule();
}
play.onclick=()=>{paused=!paused;schedule()};
reading.addEventListener('focusin',pause);
reading.addEventListener('click',pause);
bench.addEventListener('pointerdown',e=>{if(!play.contains(e.target as Node))pause()});
bench.addEventListener('focusin',e=>{if(e.target!==play)pause()});
rail.addEventListener('wheel',e=>{if(e.deltaX)pause()},{passive:true});
quiet.addEventListener('change',()=>{if(quiet.matches)pause()});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([entry])=>{
  inView=entry.intersectionRatio>=.55;
  schedule();
},{threshold:[.55]}).observe(rail);
function refresh(){
  visible=slides.filter(s=>!s.hidden);
  bench.hidden=!visible.length;
  rail.classList.toggle('single',visible.length<2);
  strip.hidden=visible.length<2;
  strip.replaceChildren(...visible.map(el=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',el.querySelector('img')!.alt);
    button.title=el.querySelector('img')!.alt;
    const thumb=new Image();
    thumb.alt='';
    thumb.draggable=false;
    thumb.src=(el.querySelector<HTMLImageElement>('.macro')||el.querySelector('img')!).src;
    const caption=document.createElement('span');
    caption.textContent=el.dataset.label||button.title;
    button.append(thumb,caption);
    button.onclick=()=>go(el);
    return button;
  }));
  current=undefined;
  rail.scrollLeft=0;
  if(visible.length)select(visible[0]);
  schedule();
}
root.addEventListener('materials-filtered',refresh);
refresh();
function nearest(){
  const frame=rail.getBoundingClientRect();
  const middle=frame.left+frame.width/2;
  return visible.find(el=>{
    const box=el.getBoundingClientRect();
    return box.left<=middle && box.right>=middle;
  });
}
rail.onscroll=()=>{
  const target=nearest();
  if(target)select(target);
};
rail.onkeydown=e=>{
  if(!current)return;
  const i=visible.indexOf(current);
  const keys:Record<string,number>={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:visible.length-1};
  if(!Object.hasOwn(keys,e.key))return;
  e.preventDefault();
  go(visible[keys[e.key]]||current);
};

// Keep native touch inertia. Mouse dragging tracks the pointer until release.
let grab:{x:number;left:number;index:number}|undefined;
let dragged=false;
rail.onpointerdown=e=>{
  dragged=false;
  if(!current||e.pointerType!=='mouse'||e.button!==0||visible.length<2)return;
  grab={x:e.clientX,left:rail.scrollLeft,index:visible.indexOf(current)};
  rail.setPointerCapture(e.pointerId);
};
rail.onpointermove=e=>{
  if(!grab||e.pointerType!=='mouse')return;
  const dx=grab.x-e.clientX;
  if(!dragged && Math.abs(dx)<5)return;
  dragged=true;
  rail.classList.add('dragging');
  rail.scrollLeft=grab.left+dx;
};
rail.onpointerup=e=>{
  if(!grab)return;
  const dx=grab.x-e.clientX;
  const index=grab.index;
  grab=undefined;
  if(!dragged)return;
  const target=nearest()||current;
  const next=target===visible[index] && Math.abs(dx)>32?visible[index+Math.sign(dx)]:target;
  rail.classList.remove('dragging');
  go(next||visible[index]);
};
rail.onlostpointercapture=()=>{
  grab=undefined;
  rail.classList.remove('dragging');
};
rail.onclick=e=>{
  if(dragged)return;
  const target=visible.find(el=>{
    const box=el.getBoundingClientRect();
    return e.clientX>=box.left && e.clientX<=box.right;
  });
  if(target===current)expand();
  else if(target)go(target);
};
export {};
