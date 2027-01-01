const root = document.querySelector<HTMLElement>('.library')!;
const one = <T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!;
const rail = one('.rail'), bench = one('.bench'), reading = one('.board-description');
const angle = one('button[data-angle]'), photo = one('button[data-photo]');
const steps = one('.steps'), strip = one('.swatches');
const slides = Array.from(rail.querySelectorAll<HTMLElement>('.slide'));
const picks = Array.from(strip.querySelectorAll<HTMLButtonElement>('button'));
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let visible:HTMLElement[] = [], current:HTMLElement|undefined;
const notes = slides.map(s=>s.querySelector<HTMLElement>('.notes')!);
reading.append(...notes);
function setView(mode:string) {
  bench.dataset.mode=mode;
  angle.setAttribute('aria-pressed',String(mode==='edge'));
  photo.setAttribute('aria-pressed',String(mode==='photo'));
  const band=current?.dataset.sample==='chi-pvc';
  const split=current?.dataset.sample==='plywood'||current?.querySelector('[data-sheet-layer]');
  angle.textContent=band?(mode==='edge'?'Tháo chỉ':'Dán cạnh'):mode==='edge'?'Góc ban đầu':split?'Tách lớp':'Xem mặt cắt';
  photo.textContent=mode==='photo'?'Mô hình 3D':'Ảnh mẫu';
}
angle.onclick=()=>setView(bench.dataset.mode==='edge'?'model':'edge');
photo.onclick=()=>setView(bench.dataset.mode==='photo'?'model':'photo');
function select(el:HTMLElement) {
  if (!el || el===current) return;
  current=el;
  const n=slides.indexOf(el), pick=picks[n];
  slides.forEach((s,i)=>{
    s.classList.toggle('chosen',s===el);
    notes[i].hidden=i!==n;
    picks[i].setAttribute('aria-pressed',String(i===n));
  });
  Array.from(steps.children).forEach((dot,i)=>dot.classList.toggle('on',visible[i]===el));
  one('.view-tools').hidden=!el.querySelector('[data-core]');
  setView('model');
  const delta=pick.getBoundingClientRect().left-strip.getBoundingClientRect().left;
  if(delta < -1||delta+pick.offsetWidth>strip.clientWidth+1)
    strip.scrollBy({left:delta,behavior:quiet.matches?'instant':'smooth'});
}
function go(el:HTMLElement){
  rail.scrollTo({left:visible.indexOf(el)*rail.clientWidth,behavior:quiet.matches?'instant':'smooth'});
}
picks.forEach((p,i)=>p.onclick=()=>go(slides[i]));
function refresh(){
  visible=slides.filter(s=>!s.hidden);
  bench.hidden=!visible.length;
  picks.forEach((p,i)=>p.hidden=slides[i].hidden);
  strip.hidden=visible.length<2;
  steps.replaceChildren(...visible.map(()=>document.createElement('i')));
  steps.hidden=visible.length<2;
  current=undefined;
  strip.scrollLeft=rail.scrollLeft=0;
  if (visible.length) select(visible[0]);
}
root.addEventListener('materials-filtered',refresh);
refresh();
rail.onscroll=()=>{if(rail.clientWidth)select(visible[Math.round(rail.scrollLeft/rail.clientWidth)])};
rail.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||!current)return;
  e.preventDefault();
  go(visible[visible.indexOf(current)+(e.key==='ArrowLeft'?-1:1)]||current);
};
let start=0;
rail.onpointerdown=e=>{
  if(e.pointerType!=='mouse')return;
  rail.setPointerCapture(e.pointerId);
  start=e.clientX;
};
rail.onpointermove=e=>{
  if(quiet.matches||e.pointerType!=='mouse') return;
  const rect=rail.getBoundingClientRect();
  const dx=(e.clientX-rect.left)/rect.width-.5;
  const dy=(e.clientY-rect.top)/rect.height-.5;
  rail.style.setProperty('--turn',Math.max(-14,Math.min(14,dx*20))+'deg');
  rail.style.setProperty('--tilt',Math.max(-14,Math.min(14,dy*22))+'deg');
};
rail.onpointerleave=()=>{
  rail.style.removeProperty('--turn');
  rail.style.removeProperty('--tilt');
};
rail.onpointerup=e=>{
  if(e.pointerType!=='mouse'||!current)return;
  if(Math.abs(start-e.clientX)>28)go(visible[visible.indexOf(current)+Math.sign(start-e.clientX)]||current);
  else if(!angle.parentElement!.hidden)angle.click();
};
export {};
