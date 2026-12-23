// Escombros: o que sobra da rua depois do ataque. Primeiro as ferramentas para partir parede, laje,
// asfalto e carro; no fim, as peças soltas que a luta quebra e joga longe (veja combate/destrocos.mjs).
import {T,clarear,misturar,sorte} from './obra.mjs';
const TAU=Math.PI*2,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
export const CONCRETO=[.60,.575,.62],CORTE=[.76,.72,.74],FERRO=[.50,.30,.24],FULIGEM=[.15,.13,.17],PRETO=[.10,.09,.13];
const mancha=(x,y,z)=>.5+.27*Math.sin(x*2.3+y*1.7+1)+.23*Math.sin(z*3.1-x*1.3+y*2.9);

// Carro queimado: o mesmo desenho do carro da rua, com a lataria tostada, vidro preto e luzes mortas.
export function queimado(o,tinta,fogo=.6){
  const troca=q=>{
    if(!q||typeof q!=='object'||Array.isArray(q))return q;const n={...q};
    if(q.parte===9)n.porPonto=p=>misturar(tinta,FULIGEM,lim(mancha(...p)*1.5-.75+fogo,0,.92));
    else if(q.tipo===T.neon||q.tipo===T.noturna){n.tipo=T.fosco;n.cor=[.19,.17,.21];n.b=0}
    else if(q.tipo===T.vidro||q.tipo===T.janela||q.tipo===T.tela){n.tipo=T.brilho;n.cor=[.085,.080,.115];n.b=0}
    n.parte=0;return n};
  const s={...o};for(const k of ['caixa','macia','torno','cilindro','bola','tubo','prisma','placa','chao','fatias','facetas','lisa'])s[k]=(...a)=>{a[a.length-1]=troca(a[a.length-1]);return o[k](...a)};
  return s;
}
// Linha com dentes entre alguns pontos: o alto de uma parede partida, a beira de uma laje.
export function quebrada(P,R,dente=.30,passo=.42){
  const L=[];for(let i=1;i<P.length;i++){const [a,ha]=P[i-1],[b,hb]=P[i],n=Math.max(1,Math.round(Math.hypot(b-a,(hb-ha)*.5)/passo));
    for(let k=0;k<n;k++){const u=(k+(k?(R()-.5)*.7:0))/n;L.push([a+(b-a)*u,Math.max(0,ha+(hb-ha)*u+(k?(R()-.5)*2*dente:0))])}}
  L.push(P[P.length-1]);return L;
}
// Parede de pé: o alto é a linha L=[[x,altura]...]. Mostra a frente e, em cima, o corte claro do concreto.
export function muro(o,L,z,{y=0,grosso=.34,cor=CONCRETO,corte=CORTE,tipo=T.ruina,s=0,pe=.75,linha=1}={}){
  const F=[],C=[],k0=clarear(cor,.62);
  for(let i=1;i<L.length;i++){const [a,ha]=L[i-1],[b,hb]=L[i];if(b-a<1e-3||ha<.01&&hb<.01)continue;
    const m=Math.min(pe,ha,hb);if(m>.05)F.push({p:[[a,y,z],[b,y,z],[b,y+m,z],[a,y+m,z]],uv:[[a,0],[b,0],[b,m],[a,m]]});
    F.push({p:[[a,y+m,z],[b,y+m,z],[b,y+hb,z],[a,y+ha,z]],uv:[[a,m],[b,m],[b,hb],[a,ha]]});
    C.push({p:[[a,y+ha,z],[b,y+hb,z],[b,y+hb,z-grosso],[a,y+ha,z-grosso]],uv:[[a,0],[b,0],[b,grosso],[a,grosso]]})}
  if(F.length)o.facetas(F,{tipo,s,linha,porPonto:p=>misturar(k0,cor,lim((p[1]-y)/1.6,0,1))});
  if(C.length)o.facetas(C,{cor:corte,tipo,s,linha});
}
// Pedaço de concreto torto. As quinas saem do lugar, então nunca há dois iguais.
export function pedra(o,x,y,z,w,h,d,R,op={}){
  const X=w/2,Z=d/2,j=k=>1+(R()-.5)*k,c=[[-X,-.06,Z],[X,-.06,Z],[X,-.06,-Z],[-X,-.06,-Z],[-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z]].map(p=>[p[0]*j(.5),p[1]*j(.45),p[2]*j(.5)]),q=(a,b,e,f)=>({p:[c[a],c[b],c[e],c[f]]});
  o.em([x,y,z],[op.g??R()*TAU,(op.gx??0)+(R()-.5)*.4,(op.gz??0)+(R()-.5)*.4],()=>o.facetas([q(0,1,5,4),q(1,2,6,5),q(2,3,7,6),q(3,0,4,7),q(4,5,6,7)],{cor:op.cor??CONCRETO,tipo:op.tipo??T.ruina,s:Math.floor(R()*250),parte:op.parte??0}));
}
// Laje caída: placa grossa, cortada torta, com ferros saindo da ponta.
export function laje(o,x,y,z,w,d,giro,R,{cor=CONCRETO,h=.24,ferros=5,topo}={}){
  o.em([x,y,z],giro,()=>{const X=w/2,Z=d/2,p=[];for(const [a,b] of quebrada([[-X,0],[X,0]],R,.16,.5))p.push([a,Z+b*1.0-(R()*.2)]);for(const [a,b] of quebrada([[X,0],[-X,0]].map(v=>[-v[0],v[1]]),R,.10,.6).reverse())p.push([a,-Z-b]);
    o.prisma(p,0,h,{cor:clarear(cor,.92),tipo:T.ruina,s:Math.floor(R()*200),topo:{cor:topo??cor,tipo:T.ruina}});
    for(let i=0;i<ferros;i++){const u=-X+.15+(w-.3)*(i+.5)/ferros;vergalhao(o,[u,h*.5,Z-.15],[(R()-.5)*.2,.02+(R()-.3)*.25,.35+R()*.45],R)}});
}
export function vergalhao(o,[x,y,z],[dx,dy,dz],R,g=.017){
  const t=(R()-.5)*.3;o.tubo([[x,y,z],[x+dx*.45,y+dy*.35,z+dz*.45],[x+dx*.8+t*.3,y+dy*.9,z+dz*.8],[x+dx+t,y+dy*1.5-.03,z+dz]],g,{cor:FERRO,tipo:T.metal,lados:5,linha:.6});
}
// Monte de entulho: um morro baixo e cheio de pedaços por cima, maiores no meio.
export function entulho(o,x,z,rx,rz,h,n,R,{cor=CONCRETO,cores=[CONCRETO,[.52,.49,.55],[.66,.60,.60],[.56,.42,.40]],y=0,ferros=3,morro=true}={}){
  if(morro){const f=R()*9;o.torno(x,y-.02,z,[[0,1],[.30*h,.80],[.66*h,.48],[.90*h,.20],[h,.03]],{lados:13,sx:rx,sz:rz,liso:false,fecha:false,tipo:T.ruina,porPonto:p=>clarear(misturar(cor,[.42,.38,.42],mancha(...p)),.66+.30*lim((p[1]-y)/h,0,1)),fn:(P,g,i)=>{const k=1+.16*Math.sin(g*3+f+i)+.11*Math.sin(g*5+f*2-i);return [x+(P[0]-x)*k,y+(P[1]-y)*(1+.20*Math.sin(g*2+f)),z+(P[2]-z)*k]}})}
  for(let i=0;i<n;i++){const u=Math.sqrt((i+.5)/n),g=i*2.399+R(),px=x+Math.sin(g)*rx*u*.98,pz=z+Math.cos(g)*rz*u*.98,t=(.17+.36*R())*(1.25-.55*u);pedra(o,px,y+Math.max(0,h*(1-u)*.86-.05),pz,t*(1+.6*R()),t*(.5+.5*R()),t*(.8+.5*R()),R,{cor:clarear(cores[Math.floor(R()*cores.length)],.84+.24*R())})}
  for(let i=0;i<ferros;i++){const g=R()*TAU,u=R()*.6;vergalhao(o,[x+Math.sin(g)*rx*u,y+h*(1-u)*.8,z+Math.cos(g)*rz*u],[(R()-.5)*.9,.45+R()*.4,.1+R()*.35],R)}
}
// Fenda no asfalto: escura, com a parede de dentro aparecendo do lado de lá e a beira lascada mais clara.
export function fenda(o,P,larg,R,{y=.012,fundo=[.055,.045,.075],dentro=[.24,.20,.25],beira=[.50,.47,.52]}={}){
  const n=P.length,E=[],D=[],M=[],B=[];
  P.forEach(([x,z],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,u=i/(n-1),w=larg*(typeof larg==='number'?1:1)*Math.sin(Math.PI*Math.min(1,.10+u*.92))**.7*(.65+.7*R());
    let e=[x+nx*w/2,z+nz*w/2],d=[x-nx*w/2,z-nz*w/2];if(e[1]>d[1])[e,d]=[d,e];E.push(e);D.push(d);M.push([e[0]*.62+d[0]*.38,e[1]*.62+d[1]*.38]);B.push([e[0],e[1]-.035-.05*R()])});
  const faixa=(A,C,cor,dy)=>{const F=[];for(let i=1;i<n;i++){const p=[[C[i-1][0],y+dy,C[i-1][1]],[C[i][0],y+dy,C[i][1]],[A[i][0],y+dy,A[i][1]],[A[i-1][0],y+dy,A[i-1][1]]];
      const area=(p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0]);F.push({p:area<0?p:p.reverse()})}o.facetas(F,{cor,linha:0})};
  faixa(B,E,beira,0);faixa(E,D,fundo,.001);faixa(E,M,dentro,.002);
}
// Caminho torto de uma rachadura: sai de um ponto, vai para um lado e se divide.
export function raizes(o,x,z,g,comp,larg,R,vezes=2){
  const P=[[x,z]];let a=g;const n=Math.max(3,Math.round(comp/.42));for(let i=0;i<n;i++){a+=(R()-.5)*1.15;a+=(g-a)*.35;const l=comp/n*(.7+.6*R()),[px,pz]=P[P.length-1];P.push([px+Math.sin(a)*l,pz+Math.cos(a)*l])}
  fenda(o,P,larg,R);if(vezes>0)for(let k=0;k<2;k++){const i=1+Math.floor(R()*(n-1)),[px,pz]=P[i];raizes(o,px,pz,g+(k?1:-1)*(.6+R()*.6),comp*(.35+.25*R()),larg*.55,R,vezes-1)}
}
// Mancha no chão com a beira rasgada (queimado, óleo).
export function borrao(o,x,z,rx,rz,cor,R,{y=.008,tipo=T.fosco,pontas=26,falha=.28}={}){
  const p=[];const f=R()*9;for(let i=0;i<pontas;i++){const g=i*TAU/pontas,k=1+falha*Math.sin(g*3+f)*.5+falha*(R()-.5)*1.6;p.push([x+Math.sin(g)*rx*k,z+Math.cos(g)*rz*k])}
  o.facetas(p.map((a,i)=>{const b=p[(i+1)%pontas];return {p:[[x,y,z],[a[0],y,a[1]],[b[0],y,b[1]]],uv:[[0,0],[a[0]-x,a[1]-z],[b[0]-x,b[1]-z]]}}),{cor,tipo,linha:0});
}

// ---------------------------------------------------------------- peças soltas
// A parte 10 deixa cada cópia rolar (a) e inclinar (fase) para qualquer lado quando leva um golpe.
const S={parte:10};
const jersey=(o,x0,x1,quebra)=>{// barreira de concreto: pé largo, topo fino, faixas de aviso
  const P=[[-.30,0],[-.30,.09],[-.16,.30],[-.10,.82],[.10,.82],[.16,.30],[.30,.09],[.30,0]],F=(x,k)=>P.map(([z,y])=>[x+(k?k(y):0),y,z]);
  o.fatias([F(x0,quebra&&(y=>-.10*Math.sin(y*9)+y*.16)),F(x1)],{...S,cor:[.70,.67,.70],tipo:T.ruina,volta:true});
  for(let x=Math.ceil((x0+.08)/.30)*.30;x<x1-.20;x+=.30)o.facetas([{p:[[x,.36,.1545],[x+.15,.36,.1545],[x+.23,.74,.1115],[x+.08,.74,.1115]]}],{...S,cor:[1,.52,.16],linha:0});
};
const pedaco=(o,k,s)=>{const R=sorte(s),j=(a,b=.35)=>a*(1+(R()-.5)*b),X=.5*k,Y=.36*k,Z=.42*k,c=[[-X,-Y,Z],[X,-Y,Z],[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]].map(p=>[j(p[0]),j(p[1]),j(p[2])]),q=(a,b,e,f)=>({p:[c[a],c[b],c[e],c[f]]});return [[q(0,1,5,4),q(1,2,6,5),q(2,3,7,6),q(3,0,4,7),q(4,5,6,7),q(3,2,1,0)]]};
const TABUA=[.40,.43,.40],AVISO=[1,.62,.18];
export const escombros={
  // caixa de suprimentos da equipe: chapa verde-cinza com cantos de metal e uma faixa laranja
  caixote(o){o.caixa(0,0,0,.76,.60,.62,{...S,cor:TABUA,tipo:T.fosco,ch:.03,sem:''});for(const x of [-.30,.30])o.caixa(x,-.004,0,.09,.612,.645,{...S,cor:[.24,.25,.28],tipo:T.metal,ch:.012,sem:''});o.caixa(0,.40,0,.52,.10,.636,{...S,cor:AVISO,linha:0,sem:'bt'});
    o.caixa(0,.60,0,.60,.035,.46,{...S,cor:[.30,.32,.32],tipo:T.metal,ch:.012});o.caixa(0,.24,.318,.16,.09,.03,{...S,cor:[.16,.16,.19],tipo:T.metal,ch:.008})},
  barril(o){o.torno(0,0,0,[[0,.25],[.03,.27],[.25,.262],[.27,.278],[.29,.262],[.53,.262],[.55,.278],[.57,.262],[.79,.27],[.82,.25]],{...S,cor:[.30,.38,.50],tipo:T.brilho,lados:15,topo:{...S,cor:[.42,.50,.62],tipo:T.metal}});o.torno(0,.34,0,[[0,.2655],[.13,.2655]],{...S,cor:[.86,.88,.94],lados:15,fecha:false,linha:0})},
  // o que não se deve acertar de perto: vermelho, com a chama amarela
  barrilX(o){o.torno(0,0,0,[[0,.25],[.03,.27],[.25,.262],[.27,.278],[.29,.262],[.53,.262],[.55,.278],[.57,.262],[.79,.27],[.82,.25]],{...S,cor:[.80,.20,.18],tipo:T.brilho,lados:15,topo:{...S,cor:[.92,.36,.28],tipo:T.metal}});o.torno(0,.32,0,[[0,.2655],[.19,.2655]],{...S,cor:[1,.82,.28],lados:15,fecha:false,linha:0});
    o.facetas([{p:[[0,.335,.272],[.055,.375,.268],[.030,.42,.270],[.040,.485,.268],[0,.45,.271]]},{p:[[0,.335,.272],[0,.45,.271],[-.022,.50,.269],[-.052,.42,.268],[-.055,.375,.268]]}],{...S,cor:[.20,.06,.08],linha:0})},
  barreira(o){jersey(o,-.90,.90)},
  barreira2(o){const R=sorte(9);jersey(o,-.90,-.12,1);jersey(o,.34,.90);for(let i=0;i<7;i++)o.facetas(pedaco(o,.22+.16*R(),i+3)[0].map(q=>({p:q.p.map(p=>[p[0]+.10+(i%4-1.5)*.17,p[1]+.06,p[2]+(R()-.5)*.02+(i%3-1)*.17])})),{...S,cor:clarear([.70,.67,.70],.86+.2*R()),tipo:T.ruina});for(const [y,z] of [[.60,.03],[.42,-.05],[.22,.06]])o.tubo([[-.20,y,z],[.02,y+.05,z+.02],[.16,y-.10,z]],.014,{...S,cor:FERRO,tipo:T.metal,lados:5,linha:.6})},
  cavalete(o){for(const x of [-.62,.62])for(const s of [-1,1])o.tubo([[x,.98,0],[x,.0,s*.26]],.024,{...S,cor:[.80,.80,.86],tipo:T.metal,lados:6});for(const y of [.36,.72]){o.caixa(0,y,.05+(1-y)*.12,1.56,.18,.035,{...S,cor:[.94,.93,.96],ch:.006,sem:''});for(let i=0;i<5;i++){const x=-.70+i*.31;o.facetas([{p:[[x,y+.004,.071+(1-y)*.12],[x+.14,y+.004,.071+(1-y)*.12],[x+.22,y+.176,.071+(1-y)*.12],[x+.08,y+.176,.071+(1-y)*.12]]}],{...S,cor:[1,.40,.16],linha:0})}}
    for(const x of [-.62,.62])o.bola(x,1.05,0,.058,.065,.058,{...S,cor:[1,.46,.16],tipo:T.neon,b:1,lados:9,voltas:6})},
  coneS(o){o.caixa(0,0,0,.36,.04,.36,{...S,cor:PRETO,ch:.01,sem:''});o.torno(0,.04,0,[[0,.13],[.18,.095],[.185,.0955],[.32,.066],[.325,.066],[.50,.03]],{...S,cor:p=>p[1]>.21&&p[1]<.37?[1,1,1]:[1,.46,.20],lados:12})},
  // pedaço grande, que ainda se parte, e os pequenos, que voam
  pedacao(o){o.facetas(pedaco(o,1,4)[0].map(q=>({p:q.p.map(p=>[p[0],p[1]+.30,p[2]])})),{...S,cor:[.64,.61,.65],tipo:T.ruina});for(const [x,z] of [[-.22,.10],[.12,-.08],[.30,.14]])o.tubo([[x,.55,z],[x+.05,.78,z+.05],[x+.16,.88,z+.03]],.014,{...S,cor:FERRO,tipo:T.metal,lados:5,linha:.6})},
  pedrinha(o){o.facetas(pedaco(o,.20,8)[0],{...S,cor:[.68,.65,.68],tipo:T.ruina,linha:.7})},
  lasca(o){o.facetas([{p:[[-.13,.012,.08],[.15,.012,.05],[.09,.012,-.09],[-.10,.012,-.06]]},{p:[[-.10,-.012,-.06],[.09,-.012,-.09],[.15,-.012,.05],[-.13,-.012,.08]]},{p:[[-.13,-.012,.08],[.15,-.012,.05],[.15,.012,.05],[-.13,.012,.08]]}],{...S,cor:TABUA,linha:.7})},
  tabua(o){o.caixa(0,-.015,0,.52,.03,.12,{...S,cor:[.94,.93,.96],sem:'',ch:.004});for(let i=0;i<2;i++){const x=-.20+i*.24;o.facetas([1,-1].map(s=>({p:[[x,s*.0162,.056],[x+.10,s*.0162,.056],[x+.15,s*.0162,-.056],[x+.05,s*.0162,-.056]][s>0?'slice':'reverse']()})),{...S,cor:[1,.40,.16],linha:0})}},
  chapa(o){const c={...S,cor:[.46,.30,.30],tipo:T.metal};o.facetas([{p:[[-.20,.03,.14],[.05,-.01,.17],[.02,-.02,-.15],[-.18,.05,-.12]]},{p:[[.05,-.01,.17],[.24,.07,.10],[.21,.06,-.13],[.02,-.02,-.15]]},{p:[[-.18,.05,-.12],[.02,-.02,-.15],[.05,-.01,.17],[-.20,.03,.14]]},{p:[[.02,-.02,-.15],[.21,.06,-.13],[.24,.07,.10],[.05,-.01,.17]]}],c)},
  pneu(o){o.em([0,0,0],[0,0,Math.PI/2],()=>o.torno(0,-.10,0,[[0,.20],[.0,.31],[.03,.335],[.17,.335],[.20,.31],[.20,.20],[0,.20]],{...S,cor:[.13,.12,.16],tipo:T.fosco,lados:18,fecha:false}))}
};
export const opcoesDosEscombros={pedrinha:{semSombra:true},lasca:{semSombra:true},tabua:{semSombra:true},chapa:{semSombra:true}};
