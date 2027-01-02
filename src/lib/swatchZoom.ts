import type { scenes } from './materialScenes';
export function bindSwatchZoom(modal: HTMLDialogElement) {
  const stage = modal.querySelector<HTMLElement>('.lens')!;
  const viewer = modal.querySelector<HTMLElement>('.viewer')!;
  const expand = modal.querySelector<HTMLButtonElement>('.expand')!;
  let expanded = false, aspect = 2;
  const surface = stage.querySelector<HTMLElement>('.zoom-surface')!;
  const img = surface.querySelector('img')!;
  const doors = surface.querySelector<HTMLElement>('.doors')!;
  const material = doors.querySelector('img')!;
  const minus = modal.querySelector<HTMLButtonElement>('.minus')!;
  const plus = modal.querySelector<HTMLButtonElement>('.plus')!;
  const ratio = modal.querySelector<HTMLButtonElement>('.ratio')!;
  let scale = 1, x = 0, y = 0, version = 0;
  const fingers = new Map<number,PointerEvent>();
  const clamp = (n:number,limit:number) => Math.max(-limit,Math.min(n,limit));
  function render() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const width = expanded ? Math.max(w, h*aspect) : w;
    const height = expanded ? Math.max(h, w/aspect) : h;
    surface.style.width = width+'px';
    surface.style.height = height+'px';
    x = clamp(x, (width*scale-w)/2);
    y = clamp(y, (height*scale-h)/2);
    surface.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
    stage.classList.toggle('enlarged',expanded || scale>1);
    ratio.textContent = Number(scale.toFixed(1))+'×';
    minus.disabled = scale<=1;
    plus.disabled = scale>=4;
  }
  function zoom(value:number, px=0, py=0) {
    const next = Math.min(4, Math.max(1,value));
    x = px - (px-x)*next/scale;
    y = py - (py-y)*next/scale;
    scale = next;
    render();
  }
  function setExpanded(on:boolean) {
    expanded = on;
    modal.classList.toggle('expanded',on);
    expand.title = on ? 'Thu về cửa sổ' : 'Toàn màn hình';
    expand.setAttribute('aria-label',expand.title);
    expand.querySelector('path')!.setAttribute('d',on
      ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5'
      : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
    modal.scrollTop = 0;
    zoom(1);
    if (!on && document.fullscreenElement===viewer) void document.exitFullscreen().catch(()=>{});
  }
  expand.onclick = () => {
    setExpanded(!expanded);
    if (expanded && document.fullscreenEnabled) {
      void viewer.requestFullscreen().catch(()=>{ /* Keep viewport mode on unsupported devices. */ });
    }
  };
  viewer.addEventListener('fullscreenchange',()=>{
    if (document.fullscreenElement!==viewer && expanded) setExpanded(false);
  });
  modal.addEventListener('cancel',event=>{
    if (expanded) {event.preventDefault(); setExpanded(false)}
  });
  modal.addEventListener('close',()=>setExpanded(false));
  minus.onclick = () => zoom(scale-0.5);
  plus.onclick = () => zoom(scale+0.5);
  ratio.onclick = () => { x = y = 0; zoom(1) };
  const center = () => {
    const [a,b] = fingers.values();
    const box = stage.getBoundingClientRect();
    return {
      x: (a.clientX+(b||a).clientX-box.left-box.right)/2,
      y: (a.clientY+(b||a).clientY-box.top-box.bottom)/2,
      distance: b ? Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY) : 0
    };
  };
  let tap = false;
  stage.onpointerdown = e => {
    if (e.button!==0) return;
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);
    tap = fingers.size===1;
  };
  stage.onpointermove = e => {
    if (!fingers.has(e.pointerId)) return;
    const old = center();
    fingers.set(e.pointerId,e);
    const point = center();
    const dx = point.x-old.x, dy = point.y-old.y;
    if (dx || dy) tap = false;
    x += dx;
    y += dy;
    zoom(old.distance ? scale*point.distance/old.distance : scale,point.x,point.y);
  };
  stage.onpointerup = e => {
    if (tap && fingers.has(e.pointerId)) {
      const point = center();
      zoom(scale>1?1:2,point.x,point.y);
    }
    fingers.delete(e.pointerId);
    tap = false;
  };
  stage.onlostpointercapture = e => fingers.delete(e.pointerId);
  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    const box = stage.getBoundingClientRect();
    zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
  },{passive:false});
  new ResizeObserver(render).observe(stage);
  img.addEventListener('load', () => {
    if (!modal.open || !img.naturalHeight) return;
    aspect = img.naturalWidth / img.naturalHeight;
    stage.style.setProperty('--aspect', String(aspect));
    stage.style.aspectRatio = String(aspect);
    render();
  });
  modal.addEventListener('close',()=>{version++; fingers.clear(); img.removeAttribute('src')});
  return (thumb:string, original?:string, room?:typeof scenes[number], tone?:string) => {
    const request = ++version;
    fingers.clear();
    zoom(1);
    doors.hidden = !room;
    img.alt = room ? 'Mô phỏng bề mặt nội thất' : 'Ảnh mẫu vật liệu';
    const target = room ? material : img;
    if (room) {
      doors.style.clipPath = room.mask;
      material.parentElement!.style.inset = room.inset;
      img.src = room.url+'-1600.webp';
      doors.style.setProperty('--shade',room.shading);
      doors.style.backgroundColor = tone || '';
      material.hidden = Boolean(tone);
      if (tone) return;
    }
    // Avoid showing the previous material while a new photo downloads.
    target.removeAttribute('src');
    target.src = thumb;
    if (!original || original === thumb) return;
    const full = new Image();
    full.referrerPolicy = 'no-referrer';
    full.onload = () => {
      if (version!==request || !modal.open) return;
      target.src = full.src;
    };
    full.src = original;
  };
}
