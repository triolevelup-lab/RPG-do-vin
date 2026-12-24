// Entrada: analógico que nasce onde o dedo toca, botões, teclado e pinça de zoom.
// No celular há vários dedos na tela ao mesmo tempo e o navegador às vezes esquece de avisar que um
// deles saiu. Por isso cada dedo é acompanhado sozinho, um dedo perdido é descartado no toque seguinte,
// e quem encostou enquanto o jogo estava ocupado passa a valer assim que o controle volta.
const OCUPA='button,input,a,#fala,#janela,#menu,#cartao,#carga,#mini,#quadro,#base';
// Botão que responde na hora a qualquer dedo, mesmo com outro dedo parado no analógico (o "click" do
// navegador não vem nesse caso). Mouse e teclado continuam pelo click.
const naHora=new WeakSet();
export function tocavel(b,fn,soltou){
  const outro=e=>{const q=e.target.closest?.('button,input');return q&&q!==b};naHora.add(b);
  b.addEventListener('touchstart',e=>{if(!outro(e)&&e.cancelable)e.preventDefault()},{passive:false});
  b.addEventListener('pointerdown',e=>{if(outro(e))return;if(e.pointerType==='mouse'&&!soltou)return;if(e.button>0)return;e.preventDefault();if(soltou)try{b.setPointerCapture(e.pointerId)}catch{}fn(e)});
  if(soltou){
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,soltou);
    // Dedo que saiu sem o navegador contar (um aviso do celular por cima, a tela que apagou): solta também.
    addEventListener('blur',soltou);addEventListener('visibilitychange',soltou);
    addEventListener('touchstart',e=>{if(e.touches.length===1&&!b.contains(e.target))soltou(e)},{passive:true});
    for(const n of ['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)soltou(e)});
  }
  b.addEventListener('click',e=>{if(outro(e)||e.pointerType==='touch'||soltou&&e.detail)return;fn(e);soltou?.(e)});
}
export function controles(area,{acao,pulo,menu,zoom}){
  const e={x:0,z:0,forca:0,correr:false,ligado:true,toque:false},teclas=new Set();
  const manche=document.getElementById('manche'),pino=manche.firstElementChild,R=58;let dedo=null,cx=0,cy=0,abre=0;const dedos=new Map();
  const soltar=()=>{dedo=null;manche.classList.remove('vivo');pino.style.transform='';e.x=e.z=e.forca=0;e.correr=false};
  const nascer=(id,d)=>{dedo=id;cx=d.x;cy=d.y;manche.style.left=cx+'px';manche.style.top=cy+'px';pino.style.transform='';manche.classList.add('vivo')};
  // o primeiro dedo do lado esquerdo que ainda está na tela vira o analógico
  const adotar=()=>{if(!e.ligado||dedo!==null)return;for(const [id,d] of dedos)if(d.anda){nascer(id,d);return}};
  function desce(id,x,y,toque,alvo){
    if(alvo?.closest?.(OCUPA))return;if(toque)e.toque=true;
    dedos.set(id,{x,y,anda:!toque||x<=innerWidth*.62,t:performance.now()});
    if(dedos.size===2){const [a,b]=[...dedos.values()];abre=Math.hypot(a.x-b.x,a.y-b.y)}
    if(e.ligado&&dedo===null&&dedos.get(id).anda)nascer(id,dedos.get(id));
  }
  function move(id,x,y){
    const q=dedos.get(id);if(!q)return;q.x=x;q.y=y;
    if(dedos.size===2&&dedo===null){const [a,b]=[...dedos.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(Math.abs(d-abre)>46){zoom(d>abre?-1:1);abre=d}}
    if(id!==dedo)return;
    let dx=x-cx,dy=y-cy,l=Math.hypot(dx,dy);if(l>R*1.5){const k=(l-R*1.5)/l;cx+=dx*k;cy+=dy*k;manche.style.left=cx+'px';manche.style.top=cy+'px';dx=x-cx;dy=y-cy;l=Math.hypot(dx,dy)}
    const f=Math.min(1,l/R);pino.style.transform=`translate(${dx/l*Math.min(l,R)||0}px,${dy/l*Math.min(l,R)||0}px)`;
    if(f<.12){e.x=e.z=e.forca=0}else{e.x=dx/l;e.z=dy/l;e.forca=f}
    e.correr=e.correr?f>.82:f>.95;
  }
  const sobe=id=>{dedos.delete(id);if(id===dedo){soltar();adotar()}};
  addEventListener('pointerdown',p=>desce(p.pointerId,p.clientX,p.clientY,p.pointerType==='touch',p.target));
  addEventListener('pointermove',p=>move(p.pointerId,p.clientX,p.clientY));
  for(const n of ['pointerup','pointercancel'])addEventListener(n,p=>sobe(p.pointerId));
  // Os eventos de toque dizem quantos dedos existem de verdade: serve para jogar fora dedo que sumiu
  // sem avisar e para andar mesmo se o aviso normal não vier. Segurar o toque aqui também impede o
  // aplicativo em volta de roubar o gesto no meio do caminho.
  const nossos=ev=>!ev.target.closest?.(OCUPA);
  addEventListener('touchstart',ev=>{
    if(nossos(ev)&&ev.cancelable)ev.preventDefault();
    if(ev.touches.length===1&&dedos.size>1){const id=[...dedos.keys()].at(-1);for(const k of [...dedos.keys()])if(k!==id)dedos.delete(k);if(dedo!==null&&dedo!==id){soltar();adotar()}}
    const agora=performance.now();for(const t of ev.changedTouches)if(![...dedos.values()].some(d=>agora-d.t<250&&Math.hypot(d.x-t.clientX,d.y-t.clientY)<14))desce('t'+t.identifier,t.clientX,t.clientY,true,ev.target);
  },{passive:false});
  addEventListener('touchmove',ev=>{if(nossos(ev)&&ev.cancelable)ev.preventDefault();for(const t of ev.changedTouches)move('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
  for(const n of ['touchend','touchcancel'])addEventListener(n,ev=>{for(const t of ev.changedTouches)sobe('t'+t.identifier);if(!ev.touches.length){for(const k of [...dedos.keys()])dedos.delete(k);if(dedo!==null)soltar()}});
  // Com um dedo parado na tela, o navegador não transforma em "click" o toque de outro dedo. Nos botões das
  // janelas e do menu quem faz isso é o jogo, quando o segundo dedo sai de cima do botão.
  const outros=new Map();
  addEventListener('pointerdown',p=>{const b=p.pointerType==='touch'&&!p.isPrimary&&p.target.closest?.('button');if(b&&!naHora.has(b))outros.set(p.pointerId,b)},true);
  for(const n of ['pointerup','pointercancel'])addEventListener(n,p=>{const b=outros.get(p.pointerId);if(!b)return;outros.delete(p.pointerId);if(n==='pointerup'&&b.contains(document.elementFromPoint(p.clientX,p.clientY)))b.click()},true);
  addEventListener('contextmenu',ev=>ev.preventDefault());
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
  e.travar=v=>{if(e.ligado===!v)return;e.ligado=!v;if(v)soltar();else adotar()};
  return e;
}
