// O mapa desenhado: usa o mesmo plano que constrói a cidade, então está sempre certo.
import {LARGO,FUNDO,LOTE,RUA0,RUA1,MEIA} from '../mundo/cidade.mjs';
const css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v*255)).join(',')},${a})`;
const guardado=new Map();
// Roda o desenho da zona com uma prancheta no lugar do construtor e anota as formas.
function formas(z){
  if(guardado.has(z.id))return guardado.get(z.id);
  const F=[],nada=()=>{},qualquer=new Proxy(()=>qualquer,{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='por'?()=>({}):k==='push'?nada:qualquer,apply:()=>qualquer}),Z=new Proxy({X:x=>x,W:x=>x,ox:0,oz:0,c:qualquer,o:qualquer,def:z,
    predio:(x,w,p)=>F.push(['p',x,(p.zf??LOTE)-(p.d??11),w,p.d??11,p]),grama:(a,b,c,d)=>F.push(['g',a,b,c-a,d-b]),piso:(a,b,c,d,k)=>F.push(['c',a,b,c-a,d-b,k]),agua:p=>F.push(['a',p]),caminho:(p,l)=>F.push(['t',p,l]),
    por:(t,x,y)=>{if(t.startsWith('arvore')||t==='palmeira')F.push(['v',x,y,t]);return {}}},{get:(o,k)=>o[k]??nada});
  try{z.monta(Z)}catch(e){console.warn('mapa',z.id,e)}guardado.set(z.id,F);return F;
}
const verde={arvoreRosa:'#f3a6cd',arvoreRoxa:'#b79af0',arvoreOuro:'#f2cf7c',palmeira:'#63c99a',arvoreAlta:'#58b08c'};
export function desenharMapa(tela,mapa,{aqui,x,z,moto,nomes=true}={}){
  const g=tela.getContext('2d'),W=tela.width,H=tela.height,cols=Math.max(...mapa.zonas.map(q=>q.col))+1,lins=Math.max(...mapa.zonas.map(q=>q.lin))+1,m=W*.03,e=Math.min((W-2*m)/(cols*LARGO),(H-2*m)/(lins*FUNDO)),ox=(W-cols*LARGO*e)/2,oz=(H-lins*FUNDO*e)/2,mar=mapa.cidade===2;
  const f=g.createLinearGradient(0,0,0,H);f.addColorStop(0,mar?'#1c2a63':'#1d1450');f.addColorStop(1,mar?'#0f5c7a':'#120c38');g.fillStyle=f;g.fillRect(0,0,W,H);
  for(const q of mapa.zonas){
    g.save();g.translate(ox+q.col*LARGO*e,oz+q.lin*FUNDO*e);g.scale(e,e);g.beginPath();g.rect(0,0,LARGO,FUNDO);g.clip();
    g.fillStyle=mar?'#c9bccb':'#8f88b8';g.fillRect(0,0,LARGO,FUNDO);
    if(q.areia){g.fillStyle='#f3dfb6';g.fillRect(0,q.areia,LARGO,6);g.fillStyle='#4cc7dc';g.fillRect(0,q.areia+5.4,LARGO,20)}if(q.id==='c1z3'){g.fillStyle='#5f9be8';g.fillRect(0,39,LARGO,6)}
    g.fillStyle='#3a3460';g.fillRect(0,RUA0,LARGO,RUA1-RUA0);if(q.via)g.fillRect(q.via.x-MEIA,q.via.norte?0:RUA0,MEIA*2,q.via.norte&&q.via.sul?FUNDO:q.via.norte?RUA1:FUNDO);
    g.fillStyle='#ffd98a';for(let i=0;i<LARGO;i+=4)g.fillRect(i,(RUA0+RUA1)/2-.15,2.2,.3);
    for(const s of formas(q)){
      if(s[0]==='g'){g.fillStyle=mar?'#6cc48a':'#62b27c';g.fillRect(s[1],s[2],s[3],s[4])}else if(s[0]==='c'){g.fillStyle=css(s[5]);g.fillRect(s[1],s[2],s[3],s[4])}
      else if(s[0]==='a'){g.fillStyle='#6db8f2';g.beginPath();s[1].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}else if(s[0]==='t'){g.strokeStyle='#d8cfe4';g.lineWidth=s[2];g.lineJoin='round';g.beginPath();s[1].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
    }
    for(const s of formas(q)){
      if(s[0]==='p'){const p=s[5];g.fillStyle='rgba(20,12,50,.35)';g.fillRect(s[1]+.8,s[2]+.8,s[3],s[4]);g.fillStyle=css(p.cor??[.5,.46,.66]);g.fillRect(s[1],s[2],s[3],s[4]);g.fillStyle=css(p.neon??[.7,.5,1],p.para?1:.55);g.fillRect(s[1],s[2]+s[4]-1,s[3],1)}
      else if(s[0]==='v'){g.fillStyle=verde[s[3]]??'#4fa374';g.beginPath();g.arc(s[1],s[2],1.35,0,7);g.fill()}}
    g.restore();
    g.strokeStyle=q.id===aqui?'#ffe39a':'rgba(255,255,255,.22)';g.lineWidth=q.id===aqui?Math.max(2,e*.7):1;g.strokeRect(ox+q.col*LARGO*e+.5,oz+q.lin*FUNDO*e+.5,LARGO*e-1,FUNDO*e-1);
    if(nomes){const t=Math.max(10,e*4.2);g.font=`700 ${t}px Inter,Roboto,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';const X=ox+(q.col+.5)*LARGO*e,Y=oz+(q.lin+.485)*FUNDO*e,w=g.measureText(q.nome).width+t;g.fillStyle='rgba(12,8,40,.80)';g.fillRect(X-w/2,Y-t*.8,w,t*1.6);g.fillStyle='#f3edff';g.fillText(q.nome,X,Y+t*.05);
      let par=0;for(const s of formas(q))if(s[0]==='p'&&s[5].para&&s[5].nome){const t2=Math.max(8,e*2.5);g.font=`650 ${t2}px Inter,Roboto,Arial,sans-serif`;const X2=ox+(q.col*LARGO+s[1]+s[3]/2)*e,Y2=oz+(q.lin*FUNDO+s[2]+s[4]*(par++%2?.68:.30))*e;g.lineWidth=3;g.strokeStyle='rgba(12,8,40,.9)';g.strokeText(s[5].nome,X2,Y2);g.fillStyle='#fff';g.fillText(s[5].nome,X2,Y2)}
      if(q.parada!==undefined){const X2=ox+(q.col*LARGO+q.parada)*e,Y2=oz+(q.lin*FUNDO+27)*e,r=Math.max(7,e*2.4);g.fillStyle='#3d74f2';g.beginPath();g.arc(X2,Y2,r,0,7);g.fill();g.fillStyle='#fff';g.fillRect(X2-r*.5,Y2-r*.42,r,r*.7);g.fillRect(X2-r*.36,Y2+r*.28,r*.22,r*.2);g.fillRect(X2+r*.14,Y2+r*.28,r*.22,r*.2)}
      if(q.metro){const X2=ox+(q.col*LARGO+q.metro[0]+2.9)*e,Y2=oz+(q.lin*FUNDO+q.metro[1]+1.4)*e,r=Math.max(7,e*2.4);g.fillStyle=mar?'#17a6a8':'#8a45f0';g.beginPath();g.arc(X2,Y2,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=Math.max(1.6,r*.22);g.lineJoin='round';g.beginPath();g.moveTo(X2-r*.48,Y2+r*.42);g.lineTo(X2-r*.48,Y2-r*.40);g.lineTo(X2,Y2+r*.14);g.lineTo(X2+r*.48,Y2-r*.40);g.lineTo(X2+r*.48,Y2+r*.42);g.stroke()}}
  }
  if(moto){const X=ox+moto.x*e,Y=oz+moto.z*e,r=Math.max(8,e*2.2);g.fillStyle='#7a3df0';g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,r*.16);g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.stroke();g.beginPath();for(const s of [-1,1]){g.moveTo(X+s*r*.42+r*.22,Y+r*.2);g.arc(X+s*r*.42,Y+r*.2,r*.22,0,7)}g.moveTo(X-r*.42,Y+r*.2);g.lineTo(X-r*.1,Y-r*.16);g.lineTo(X+r*.26,Y-r*.16);g.lineTo(X+r*.42,Y+r*.2);g.moveTo(X+r*.26,Y-r*.16);g.lineTo(X+r*.2,Y-r*.42);g.lineTo(X+r*.4,Y-r*.42);g.stroke()}
  if(x!==undefined){const X=ox+x*e,Y=oz+z*e,r=Math.max(5,e*1.7);g.fillStyle='rgba(255,120,210,.35)';g.beginPath();g.arc(X,Y,r*2,0,7);g.fill();g.fillStyle='#ff6fc6';g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,r*.35);g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.stroke()}
}
