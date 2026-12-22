// Entrada: analógico que nasce onde o dedo toca, botão grande de ação, teclado e pinça de zoom.
export function controles(area,{acao,pulo,menu,zoom}){
  const e={x:0,z:0,forca:0,correr:false,ligado:true,toque:false},teclas=new Set();
  const manche=document.getElementById('manche'),pino=manche.firstElementChild,R=58;let dedo=null,cx=0,cy=0;const dedos=new Map();let abre=0;
  const soltar=()=>{dedo=null;manche.classList.remove('vivo');pino.style.transform='';e.x=e.z=e.forca=0;e.correr=false};
  area.addEventListener('pointerdown',p=>{
    if(p.pointerType==='touch')e.toque=true;dedos.set(p.pointerId,[p.clientX,p.clientY]);
    if(dedos.size===2){const [a,b]=[...dedos.values()];abre=Math.hypot(a[0]-b[0],a[1]-b[1]);if(p.clientX>innerWidth*.55&&dedo!==null)return}
    if(!e.ligado||dedo!==null||p.clientX>innerWidth*.62&&p.pointerType==='touch')return;
    dedo=p.pointerId;cx=p.clientX;cy=p.clientY;manche.style.left=cx+'px';manche.style.top=cy+'px';manche.classList.add('vivo');area.setPointerCapture?.(p.pointerId);
  });
  area.addEventListener('pointermove',p=>{
    if(!dedos.has(p.pointerId))return;dedos.set(p.pointerId,[p.clientX,p.clientY]);
    if(dedos.size===2&&dedo===null){const [a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(Math.abs(d-abre)>46){zoom(d>abre?-1:1);abre=d}}
    if(p.pointerId!==dedo)return;
    let dx=p.clientX-cx,dy=p.clientY-cy,l=Math.hypot(dx,dy);if(l>R*1.5){const k=(l-R*1.5)/l;cx+=dx*k;cy+=dy*k;manche.style.left=cx+'px';manche.style.top=cy+'px';dx=p.clientX-cx;dy=p.clientY-cy;l=Math.hypot(dx,dy)}
    const f=Math.min(1,l/R);pino.style.transform=`translate(${dx/l*Math.min(l,R)||0}px,${dy/l*Math.min(l,R)||0}px)`;
    if(f<.12){e.x=e.z=e.forca=0}else{e.x=dx/l;e.z=dy/l;e.forca=f}
    e.correr=e.correr?f>.82:f>.95;
  });
  for(const n of ['pointerup','pointercancel'])addEventListener(n,p=>{dedos.delete(p.pointerId);if(p.pointerId===dedo)soltar()});
  area.addEventListener('wheel',p=>{p.preventDefault();zoom(p.deltaY>0?1:-1)},{passive:false});
  const mapa={KeyW:'c',ArrowUp:'c',KeyS:'b',ArrowDown:'b',KeyA:'e',ArrowLeft:'e',KeyD:'d',ArrowRight:'d'};
  addEventListener('keydown',p=>{
    if(p.target.closest?.('input'))return;
    if(mapa[p.code]){teclas.add(mapa[p.code]);p.preventDefault()}
    if(p.code==='ShiftLeft'||p.code==='ShiftRight')teclas.add('corre');
    if(!p.repeat){if(['KeyE','Enter','Space'].includes(p.code)){if(p.target.closest?.('button')&&p.code!=='KeyE')return;p.preventDefault();if(p.code==='Space'&&e.ligado)pulo();else acao()}if(p.code==='Escape'||p.code==='KeyM')menu();if(p.code==='KeyZ')zoom(0)}
  });
  addEventListener('keyup',p=>{if(mapa[p.code])teclas.delete(mapa[p.code]);if(p.code.startsWith('Shift'))teclas.delete('corre')});
  addEventListener('blur',()=>{teclas.clear();soltar();dedos.clear()});
  e.ler=()=>{
    if(!e.ligado)return {x:0,z:0,forca:0,correr:false};
    const x=(teclas.has('d')?1:0)-(teclas.has('e')?1:0),z=(teclas.has('b')?1:0)-(teclas.has('c')?1:0);
    if(x||z){const l=Math.hypot(x,z);return {x:x/l,z:z/l,forca:.8,correr:teclas.has('corre')}}
    return e;
  };
  e.travar=v=>{e.ligado=!v;if(v)soltar()};
  return e;
}
