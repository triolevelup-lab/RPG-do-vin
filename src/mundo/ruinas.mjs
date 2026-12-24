// A rua destruída de Nexus Prime, onde acontece o tutorial de combate. É larga e rasa, como um palco:
// atrás, prédios partidos, um ônibus batido, a cratera e o monte onde os chefes esperam; na frente,
// só coisa baixa. Quem anima fogo, fumaça e o que quebra é combate/destrocos.mjs.
import {novaCena} from './cena.mjs';
import {T,clarear,misturar,sorte} from '../pecas/obra.mjs';
import {carros,medidasCarro} from '../pecas/carros.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {CONCRETO,CORTE,FERRO,FULIGEM,PRETO,queimado,quebrada,muro,pedra,laje,vergalhao,entulho,fenda,raizes,borrao} from '../pecas/escombros.mjs';

const TAU=Math.PI*2,ASFALTO=[.445,.425,.465],PEDRA=[.66,.63,.69],GUIA=[.74,.71,.76],FUNDO=-7.4,CALCADA=-5.1,SUL=6.1;
const CRATERA={x:-4.5,z:-4.35,r:1.75},CORRUPTO=[.62,.22,1];
export const PALCO={x0:.35,x1:4.55,z0:-6.5,z1:-4.9,y:.62};// a laje de onde os chefes assistem

// Janela sem vidro: vão escuro, moldura, cacos presos na beira e a fuligem que subiu pela parede.
function vao(o,x,y,z,w,h,R,{fogo=false,suja=R()<.45,cor}={}){
  const M={cor:cor??[.30,.28,.35],tipo:T.metal,sem:'nb'};
  if(suja||fogo){const p=[[x-w*.55,y+h*.55]],n=7;for(let i=1;i<n;i++){const u=i/n;p.push([x-w*.55+w*1.1*u,y+h+(.35+.75*Math.sin(u*Math.PI))*(.55+.75*R())*(h*.7)])}p.push([x+w*.55,y+h*.55]);const F=[];for(let i=1;i<p.length;i++)F.push({p:[[p[i-1][0],y+h*.55,z+.006],[p[i][0],y+h*.55,z+.006],[p[i][0],p[i][1],z+.006],[p[i-1][0],p[i-1][1],z+.006]]});o.facetas(F,{cor:[.215,.19,.235],linha:0})}
  o.placa([x-w/2,y,z+.012],[x+w/2,y,z+.012],h,{cor:fogo?[1,.46,.14]:[.070,.060,.095],tipo:fogo?T.noturna:T.fosco,b:.7});
  if(!fogo)o.placa([x-w/2,y,z+.016],[x+w/2,y,z+.016],h*.16,{cor:[.17,.145,.20]});
  for(const s of [-1,1])o.caixa(x+s*(w/2+.03),y-.04,z+.035,.07,h+.08,.09,M);o.caixa(x,y+h,z+.035,w+.12,.07,.09,M);o.caixa(x,y-.10,z+.06,w+.26,.09,.18,{cor:cor?clarear(cor,1.4):[.62,.59,.65],tipo:T.fosco,sem:'nb'});
  const C=[];for(let i=0;i<4;i++){const e=i%4,s=.10+.16*R(),u=(R()-.5)*(w-.3);
    C.push({p:e===0?[[x+u-.10,y,z+.03],[x+u+.12,y,z+.03],[x+u+.02,y+s*1.6,z+.03]]:e===1?[[x-w/2,y+h*(.2+.5*R()),z+.03],[x-w/2+s,y+h*.5,z+.03],[x-w/2,y+h*(.75+.2*R()),z+.03]]:e===2?[[x+w/2,y+h*(.1+.2*R()),z+.03],[x+w/2,y+h*(.55+.3*R()),z+.03],[x+w/2-s*1.3,y+h*.42,z+.03]]:[[x+u-.14,y+h,z+.03],[x+u+.02,y+h-s*1.7,z+.03],[x+u+.13,y+h,z+.03]]})}
  o.facetas(C,{cor:fogo?[1,.80,.50]:[.52,.62,.78],tipo:fogo?T.noturna:T.brilho,linha:.35});
}
// Um cômodo cortado ao meio: laje com a beira quebrada, parede do fundo, porta e o que restou dentro.
function comodo(o,x0,x1,y,z,fundo,h,R,{parede,piso,tipo=T.madeira,movel}){
  const w=x1-x0,zf=z-fundo,p=[];for(const [a,b] of quebrada([[x0,0],[x1,0]],R,.34,.5))p.push([a,z-.30+b*.9-.2]);p.push([x1,zf],[x0,zf]);
  o.placa([x0,y,zf],[x1,y,zf],h,{cor:parede,tipo:T.parede,uv:[[0,0],[w,0],[w,h],[0,h]],x:9});o.caixa((x0+x1)/2,y,zf+.03,w,.14,.05,{cor:clarear(parede,.62),linha:.5,sem:'nb'});
  o.prisma(p,y-.30,.30,{cor:CORTE,tipo:T.ruina,topo:{cor:piso,tipo,linha:.6}});
  for(let i=0;i<Math.round(w*1.5);i++)vergalhao(o,[x0+.2+(w-.4)*R(),y-.15,z-.62],[(R()-.5)*.3,-.05-R()*.35,.40+R()*.35],R);
  movel?.(o,x0,x1,y,zf,z);
}
const porta=(o,x,y,z,cor)=>{o.caixa(x,y,z+.02,1.02,2.12,.06,{cor:clarear(cor,.7),sem:'nb'});o.caixa(x,y,z+.05,.86,2.0,.05,{cor,tipo:T.madeira,sem:'nb'});o.bola(x+.32,y+1.0,z+.10,.035,.035,.03,{cor:[.80,.66,.40],tipo:T.metal,lados:7,voltas:5})};

// Cristais da corrupção: lascas pretas com um fio violeta por dentro.
function cristais(o,x,z,n,k,R,y=0){for(let i=0;i<n;i++){const g=i*2.4+R(),d=(i?.18+.34*R():0)*k,h=(.95-.5*i/n+.3*R())*k,r=(.13+.05*R())*k,gx=(i?.55:.12)*Math.cos(g)*.8,gz=-(i?.55:.12)*Math.sin(g)*.8;
  o.em([x+Math.sin(g)*d,y-.05,z+Math.cos(g)*d],[0,gx,gz],()=>{o.torno(0,0,0,[[0,r*.8],[h*.30,r],[h*.74,r*.62],[h,.012]],{lados:5,liso:false,fecha:false,cor:p=>misturar([.075,.05,.12],[.30,.17,.46],Math.min(1,p[1]/h)),tipo:T.brilho});
    o.facetas([{p:[[-r*.10,h*.10,r*.90],[r*.12,h*.14,r*.90],[r*.05,h*.78,r*.58],[0,h*.90,r*.36]]}],{cor:CORRUPTO,tipo:T.neon,b:.8,linha:0})})}}

export function ruinas(){
  const c=novaCena('ruinas','Nexus Prime',{x0:-18.6,x1:18.6,z0:-6.2,z1:7.2},{fora:true,semSalvar:true,parte:'Zona interditada',topo:4.7,porMetro:5,clima:'luta'}),o=c.obra,R=sorte(41);
  c.fundo=[.085,.050,.110];c.palco=PALCO;c.chaoEm=(x,z)=>x>PALCO.x0-.1&&x<PALCO.x1+.1&&z>PALCO.z0&&z<PALCO.z1?PALCO.y:0;c.nasce=[0,2.4,Math.PI];
  // noite de incêndio: refletores quentes por cima, sombra roxa e o céu avermelhado
  c.luzPropria=L=>{L.noite=1;L.acesa=1;const p=(a,x,y,z)=>{a[0]=x;a[1]=y;a[2]=z};p(L.solCor,.74,.65,.68);p(L.sombraCor,.38,.335,.47);p(L.ceuAlto,.10,.06,.17);p(L.ceuBaixo,.50,.25,.28);p(L.solDir,-.545,.660,.517)};
  const SOMBRA={semSombra:true,semLinha:true},luz=c.luz;

  // ---------------------------------------------------------------- chão
  o.parte(SOMBRA,()=>{
    const {x,z,r}=CRATERA,B=r+.45,op={cor:ASFALTO,tipo:T.asfalto},N=-9.6,S=9;
    for(const [a,b,e,f] of [[-26,N,-14,S],[-14,N,x-B,S],[x+B,N,6,S],[6,N,16,S],[16,N,26,S],[x-B,N,x+B,z-B],[x-B,z+B,x+B,S]])o.chao(a,b,e,f,0,op);
    const n=32,F=[],P=[],E=[];for(let i=0;i<n;i++){const g=i*TAU/n,s=Math.sin(g),k=Math.cos(g),q=B/Math.max(Math.abs(s),Math.abs(k)),d=r*(1+.13*Math.sin(g*5+1)+.10*(R()-.5));P.push([x+s*d,z+k*d]);E.push([x+s*q,z+k*q])}
    for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[[P[i][0],0,P[i][1]],[E[i][0],0,E[i][1]],[E[j][0],0,E[j][1]],[P[j][0],0,P[j][1]]],uv:[P[i],E[i],E[j],P[j]]})}o.facetas(F,{...op,linha:0});
    // o buraco: três degraus de terra e asfalto partido, mais escuro para baixo, com brasa violeta no fundo
    const anel=(k,y)=>P.map(([a,b],i)=>[x+(a-x)*k*(1+.06*Math.sin(i*2.7)),y+.05*Math.sin(i*1.9),z+(b-z)*k]),D=[anel(1,0),anel(.86,-.30),anel(.62,-.52),anel(.36,-.74),anel(.02,-.80)],C=[[.36,.31,.34],[.155,.120,.150],[.070,.045,.085],[.040,.016,.070]];
    for(let j=1;j<D.length;j++){const G=[];for(let i=0;i<n;i++){const e=(i+1)%n;G.push({p:[D[j][i],D[j-1][i],D[j-1][e],D[j][e]]})}o.facetas(G,{cor:C[j-1],tipo:T.ruina,s:j*9,linha:0});if(j<4)o.tubo([...D[j],D[j][0]].map(([a,b,e])=>[a,b+.012,e]),.022-.004*j,{cor:[.075,.05,.09],lados:4,linha:0,fecha:false})}
    for(let k=0;k<7;k++){const g=k*TAU/7+.3,F2=[];let a=g,px=x+Math.sin(g)*.12,pz=z+Math.cos(g)*.12,w=.055;for(let i=0;i<5;i++){a+=(R()-.5)*1.0;const u=(i+1)/5,nx=px+Math.sin(a)*.26,nz=pz+Math.cos(a)*.24,y=-.775+.26*u*u,c0=Math.cos(a)*w,s0=Math.sin(a)*w;F2.push({p:[[px-c0,y-.05*u,pz+s0],[px+c0,y-.05*u,pz-s0],[nx+c0*.7,y+.02,nz-s0*.7],[nx-c0*.7,y+.02,nz+s0*.7]]});px=nx;pz=nz;w*=.74}o.facetas(F2,{cor:CORRUPTO,tipo:T.neon,b:.9,linha:0})}
    o.chao(-26,-30,26,N,0,{cor:[.16,.13,.20],tipo:T.fosco});
  });
  // pintura da rua, gasta e interrompida
  o.parte(SOMBRA,()=>{
    const tinta=(x0,z0,x1,z1,cor=[.86,.83,.88])=>o.chao(x0,z0,x1,z1,.006,{cor,tipo:T.faixa});
    for(let x=-17.6;x<18;x+=3.2)if(!(x>3.4&&x<9.4))tinta(x,.62,x+1.7,.78,[.98,.78,.42]);
    for(let z=-3.5;z<5.6;z+=.95)if(R()<.86)tinta(5.2,z,7.9,z+.50);tinta(4.35,-4.4,4.65,.55);tinta(8.45,.85,8.75,5.8);
    for(const z of [-4.62,5.72])for(let x=-18;x<18;x+=4.1)if(Math.abs(x+4)>3)tinta(x,z,x+3.3,z+.10);
  });
  // rachaduras e queimados
  o.parte(SOMBRA,()=>{
    borrao(o,-12.6,1.7,2.3,1.25,[.300,.275,.320],R);borrao(o,-12.7,1.6,1.4,.70,[.205,.185,.230],R,{y:.009});borrao(o,10.9,2.6,2.0,1.0,[.300,.275,.320],R);borrao(o,11,2.6,1.1,.55,[.205,.185,.230],R,{y:.009});borrao(o,1.6,4.6,1.2,.6,[.300,.275,.320],R);{const n=36,A=[],B=[];for(let i=0;i<n;i++){const g=i*TAU/n,a=CRATERA.r*1.16,b=CRATERA.r*(1.52+.30*Math.sin(g*7)+.34*(R()-.5));A.push([CRATERA.x+Math.sin(g)*a,CRATERA.z+Math.cos(g)*a]);B.push([CRATERA.x+Math.sin(g)*b,CRATERA.z+Math.cos(g)*b])}o.facetas(A.map((a,i)=>{const j=(i+1)%n;return {p:[[a[0],.007,a[1]],[B[i][0],.007,B[i][1]],[B[j][0],.007,B[j][1]],[A[j][0],.007,A[j][1]]]}}),{cor:[.335,.305,.360],linha:0})}
    for(const [g,l,w] of [[.15,4.6,.22],[.95,4.0,.19],[-.75,4.6,.20],[1.45,2.6,.14],[-1.35,3.0,.15]])raizes(o,CRATERA.x+Math.sin(g)*1.7,CRATERA.z+Math.cos(g)*1.7,g,l,w,R);
    raizes(o,14.8,-4.2,-.55,5.2,.20,R);raizes(o,-16.6,5.4,2.5,4.6,.17,R);raizes(o,8.6,5.6,-2.7,3.2,.14,R,1);raizes(o,-9.8,-4.2,.4,3.0,.13,R,1);raizes(o,17.8,3.6,-1.6,3.0,.14,R,1);
  });
  // calçada do lado dos prédios, partida em volta da cratera
  o.parte({semSombra:true},()=>{
    const placaC=(p,y=.12)=>o.prisma(p,0,y,{cor:GUIA,tipo:T.fosco,topo:{cor:PEDRA,tipo:T.calcada,linha:.4}});
    placaC([[-26,FUNDO],[-26,CALCADA],[-9.2,CALCADA],[-7.9,CALCADA-.04],[-7.2,-5.7],[-7.5,-6.3],[-6.9,FUNDO]]);placaC([[-1.9,FUNDO],[-1.7,-6.4],[-2.2,-5.8],[-1.3,CALCADA],[12.4,CALCADA],[12.7,FUNDO]]);placaC([[13.1,FUNDO],[12.9,-6.2],[13.4,CALCADA],[26,CALCADA],[26,FUNDO]],.15);
    for(let x=-25;x<25;x+=1.25)if(!(x>-8.4&&x<-1.4)&&R()<.9)o.caixa(x+.6,0,CALCADA+.09+(R()-.5)*.05,1.16,.15+.03*R(),.20,{cor:clarear(GUIA,.92+.14*R()),tipo:T.ruina});
    placaC([[-26,9],[-26,SUL+.05],[26,SUL+.05],[26,9]],.10);for(let x=-25;x<25;x+=1.3)if(R()<.9)o.caixa(x+.6,0,SUL,1.2,.12,.18,{cor:clarear(GUIA,.92+.14*R()),tipo:T.ruina});
  });
  // bocas quebradas da cratera: lajes de asfalto levantadas para fora
  o.parte({},()=>{for(const [g,k,w] of [[2.35,1.10,1.3],[2.95,1.16,1.5],[3.6,1.14,1.2],[4.25,1.08,1.1],[1.72,1.05,1.0],[4.85,1.02,.9],[.95,1.0,.55],[-.95,1.0,.6]])laje(o,CRATERA.x+Math.sin(g)*CRATERA.r*k,.02,CRATERA.z+Math.cos(g)*CRATERA.r*k,w,.72,[g,-.42-.2*R(),(R()-.5)*.25],R,{h:.16,ferros:2,topo:[.40,.38,.43]});
    for(let i=0;i<13;i++){const g=1.6+3.1*i/12,d=CRATERA.r*(1.2+.45*R());pedra(o,CRATERA.x+Math.sin(g)*d,0,CRATERA.z+Math.cos(g)*d,.24+.25*R(),.16+.2*R(),.24+.2*R(),R,{cor:clarear([.50,.47,.52],.9+.25*R())})}
    cristais(o,CRATERA.x-.15,CRATERA.z-.30,7,1.35,R,-.72);cristais(o,CRATERA.x+1.55,CRATERA.z-1.35,4,.75,R);cristais(o,CRATERA.x-1.75,CRATERA.z-1.05,3,.62,R)});
  c.redondo(CRATERA.x,CRATERA.z,CRATERA.r+.05,{escuro:0});luz(CRATERA.x,CRATERA.z+.8,3.4,[.52,.24,1],.42);

  // ---------------------------------------------------------------- prédios partidos
  const TIJOLO=[.60,.47,.50],CREME=[.70,.64,.63],AZULADO=[.50,.52,.63],Z=FUNDO;
  const frisos=(x0,x1,ys,cor,alt)=>{for(const y of ys)for(let x=x0;x<x1-.1;x+=1.6){const m=Math.min(x1,x+1.6);if(alt((x+m)/2)>y+.3&&alt(x)>y+.2&&alt(m)>y+.2)o.caixa((x+m)/2,y,Z+.05,m-x+.01,.16,.14,{cor:clarear(cor,1.16),tipo:T.ruina,sem:'nblo'})}};
  const altura=L=>x=>{for(let i=1;i<L.length;i++)if(x<=L[i][0]){const [a,ha]=L[i-1],[b,hb]=L[i];return ha+(hb-ha)*(x-a)/Math.max(.01,b-a)}return 0};
  // 1. esquina esquerda
  o.parte({},()=>{const L=quebrada([[-25,9.6],[-21.8,8.8],[-20.6,6.3],[-18.4,6.7],[-17.2,4.3],[-15.6,3.7]],R),h=altura(L);muro(o,L,Z,{cor:CREME,s:3});frisos(-25,-15.6,[3.15,6.3],CREME,h);
    for(const x of [-23.6,-21.6,-19.5,-17.4])for(const y of [.95,4.1])if(h(x-.6)>y+1.9&&h(x+.6)>y+1.9)vao(o,x,y,Z,1.15,1.45,R);for(let i=0;i<7;i++){const x=-20.4+i*.75;vergalhao(o,[x,h(x)-.05,Z-.15],[(R()-.5)*.3,.4+.3*R(),.05],R)}});
  // 2. apartamentos abertos, atrás do ônibus
  o.parte({},()=>{
    const X0=-15.5,X1=-6.4,q=(l,op)=>{for(const x of l)o.caixa(x,op.y,Z-1.65,.20,op.h,2.6,{cor:clarear(TIJOLO,.95),tipo:T.ruina,sem:'nb'})};
    muro(o,quebrada([[X0,3.05],[X1,3.05]],R,.05,1.2),Z,{cor:TIJOLO,s:21});for(const x of [-14.2,-12.2,-10.2,-8.0])vao(o,x,.75,Z,1.45,1.75,R,{cor:[.34,.30,.36]});
    comodo(o,X0+.1,-11.2,3.35,Z,3.0,2.85,R,{parede:[.60,.44,.46],piso:[.50,.35,.28],movel:(o,x0,x1,y,zf,z)=>{porta(o,x0+.95,y,zf,[.46,.30,.26]);o.caixa(x1-1.25,y,zf+.52,1.9,.40,.85,{cor:[.36,.44,.60],tipo:T.tecido,ch:.06});o.caixa(x1-1.25,y+.40,zf+.22,1.9,.42,.24,{cor:[.40,.48,.66],tipo:T.tecido,ch:.06});o.em([x0+2.1,y+1.35,zf+.04],[0,0,.22],()=>{o.caixa(0,0,0,.70,.52,.04,{cor:[.78,.60,.34],sem:'n'});o.placa([-.29,.06,.03],[.29,.06,.03],.40,{cor:[.36,.60,.70]})})}});
    comodo(o,-11.0,X1-.1,3.35,Z,3.0,2.85,R,{parede:[.42,.56,.56],piso:[.66,.64,.70],tipo:T.piso,movel:(o,x0,x1,y,zf)=>{o.caixa(x0+1.3,y,zf+.36,2.1,.88,.62,{cor:[.80,.76,.74],tipo:T.brilho,ch:.03});o.caixa(x0+1.3,y+.88,zf+.36,2.2,.06,.68,{cor:[.30,.27,.33],tipo:T.marmore});o.caixa(x0+1.2,y+1.65,zf+.20,1.9,.62,.36,{cor:[.78,.74,.72],tipo:T.brilho,ch:.02});o.caixa(x1-.75,y,zf+.42,.80,1.85,.70,{cor:[.72,.78,.84],tipo:T.metal,ch:.05});
      o.tubo([[x0+2.9,y+2.85,zf+1.4],[x0+2.93,y+2.1,zf+1.45]],.012,{cor:PRETO,lados:4});o.torno(x0+2.93,y+1.85,zf+1.45,[[0,.20],[.24,.05]],{cor:[.90,.60,.34],lados:12});o.bola(x0+2.93,y+1.88,zf+1.45,.09,.07,.09,{cor:[1,.86,.56],tipo:T.neon,b:.9,lados:8,voltas:5})}});
    q([X0,-11.1,X1],{y:3.35,h:2.75});
    comodo(o,X0+.1,-9.6,6.5,Z-.35,2.65,2.4,R,{parede:[.50,.48,.64],piso:[.46,.34,.30]});const L=quebrada([[X0,9.6],[-13,9.2],[-11.4,8.2],[-9.6,7.0],[-7.6,6.3],[X1,6.3]],R);muro(o,L.map(([x,h])=>[x,Math.max(.2,h-6.3)]),Z-3.0,{y:6.3,cor:[.56,.50,.62]})});
  // 3. a parede atrás da cratera: caiu quase toda e a corrupção subiu por ela
  o.parte({},()=>{const L=quebrada([[-6.3,6.2],[-5.5,5.6],[-4.9,3.9],[-4.1,2.5],[-3.2,1.9],[-2.5,2.9],[-1.9,1.5],[-1.4,.7]],R,.22,.32),h=altura(L);muro(o,L,Z,{cor:AZULADO,s:40});vao(o,-5.45,.95,Z,1.05,1.45,R);vao(o,-5.6,4.0,Z,.95,1.15,R);for(let i=0;i<8;i++){const x=-4.9+i*.42;vergalhao(o,[x,h(x)-.05,Z-.15],[(R()-.5)*.4,.35+.45*R(),.08],R)}
    for(const [x,g] of [[-4.2,.1],[-3.4,-.35],[-4.7,.5]]){const p=[[x,.1]];let a=g;for(let i=0;i<6;i++){a+=(R()-.5)*.9;const [px,py]=p[p.length-1];p.push([px+Math.sin(a)*.32,py+.30])}o.facetas(p.slice(1).map((v,i)=>{const w=.045*(1-i/7);return {p:[[p[i][0]-w,p[i][1],Z+.014],[p[i][0]+w,p[i][1],Z+.014],[v[0]+w*.8,v[1],Z+.014],[v[0]-w*.8,v[1],Z+.014]]}}).filter(q=>q.p[2][1]<h(q.p[2][0])),{cor:CORRUPTO,tipo:T.neon,b:.8,linha:0})}
    entulho(o,-3.0,Z+.55,1.7,.62,.75,13,R,{ferros:2})});
  // 4. loja em chamas
  o.parte({},()=>{const X0=5.9,X1=14.1,L=quebrada([[X0,2.4],[6.6,4.1],[7.6,6.9],[9.4,7.5],[10.4,6.4],[11.2,6.8],[12.8,8.4],[X1,8.8]],R),h=altura(L);muro(o,L,Z,{cor:TIJOLO,s:61});frisos(X0+.6,X1,[3.25,6.25],TIJOLO,h);
    for(const [x,w] of [[7.6,2.1],[12.3,2.3]]){vao(o,x,.45,Z,w,2.1,R,{suja:x>10,cor:[.26,.24,.31]});for(let i=1;i<3;i++)o.caixa(x-w/2+w*i/3,.45,Z+.03,.05,2.1,.05,{cor:[.26,.24,.31],tipo:T.metal,sem:'nb'})}vao(o,9.95,.02,Z,1.25,2.45,R,{suja:false,cor:[.26,.24,.31]});
    vao(o,8.0,4.0,Z,1.2,1.45,R,{suja:true});vao(o,12.9,4.0,Z,1.2,1.45,R);
    // o rombo do segundo andar, com o fogo lá dentro
    const f=[];for(let i=0;i<14;i++){const g=i*TAU/14,k=1+.22*Math.sin(i*2.3)+.12*(R()-.5);f.push([10.45+Math.sin(g)*1.05*k,4.75+Math.cos(g)*.92*k])}const vol=(k,dz,cor,tipo,b)=>o.facetas(f.map((a,i)=>{const e=f[(i+1)%14],q=p=>[10.45+(p[0]-10.45)*k,4.75+(p[1]-4.75)*k,Z+dz];return {p:[[10.45,4.75,Z+dz],q(e),q(a)]}}),{cor,tipo,b,linha:0});vol(1.38,.008,[.26,.22,.27],T.fosco);vol(1.13,.014,CORTE,T.fosco);vol(1,.020,[.20,.055,.055],T.noturna,.3);
    // toldo rasgado e o letreiro pendurado por um lado só
    const td=(x0,x1,cai)=>o.facetas([{p:[[x0,2.42-cai,Z+.95],[x1,2.34,Z+1.0],[x1,2.78,Z+.03],[x0,2.78,Z+.03]]}],{cor:p=>Math.floor((p[0]+30)/.52)%2?[.86,.82,.84]:[.74,.28,.30],tipo:T.tecido});for(let i=0;i<4;i++)td(6.55+i*.52,7.07+i*.52,i===3?.7:.06*i);
    o.em([12.35,3.05,Z+.16],[0,0,-.20],()=>{o.caixa(0,-.30,0,2.9,.62,.14,{cor:PRETO,tipo:T.brilho,ch:.03,sem:''});escrever(o,'mercado',0,.01,.078,.42,{max:2.6})});o.tubo([[11.0,3.30,Z+.1],[11.02,3.6,Z+.02]],.015,{cor:FERRO,lados:4});
    entulho(o,13.4,Z+.75,1.1,.75,.62,11,R,{ferros:1,cor:TIJOLO})});
  // 5. torre tombada sobre a vizinha
  o.parte({},()=>{muro(o,quebrada([[14.2,7.6],[16,8.3],[18,6.9],[20.5,9.5],[25,9.8]],R),Z-1.4,{cor:[.44,.42,.52],s:80});for(const [x,y] of [[20.4,3.9],[22.6,3.9],[20.4,.9],[22.6,.9],[15.2,4.4]])vao(o,x,y,Z-1.4,1.15,1.45,R);
    o.em([17.6,-.35,Z+.1],[0,0,.17],()=>{const L=quebrada([[-1.9,6.4],[-.9,7.6],[.4,6.6],[1.9,8.0]],R);muro(o,L,0,{cor:AZULADO,s:95,grosso:.9});for(const y of [1.35,3.95])for(const x of [-.95,.95])vao(o,x,y,0,1.05,1.5,R);for(const y of [3.35,5.9])o.caixa(0,y,.06,3.86,.18,.16,{cor:clarear(AZULADO,1.18),tipo:T.ruina,sem:'nb'})});
    entulho(o,16.6,Z+.85,2.3,.95,.95,18,R,{ferros:3})});
  // o vão entre os prédios: o monte com a laje dos chefes, o letreiro da cidade caído e as ruínas de longe
  o.parte({},()=>{
    entulho(o,2.3,-7.1,3.9,1.55,1.75,30,R,{ferros:6});entulho(o,-.75,-6.2,.95,.7,.55,8,R,{ferros:1});entulho(o,5.35,-6.1,.9,.75,.62,9,R,{ferros:2});
    const B=quebrada([[PALCO.x0,.12],[PALCO.x1,.12]],R,.13,.45),F=[],C=[];for(let i=1;i<B.length;i++){const [a,ha]=B[i-1],[b,hb]=B[i],za=PALCO.z1+ha,zb=PALCO.z1+hb,y=PALCO.y;F.push({p:[[a,y,za],[b,y,zb],[b,y,PALCO.z0],[a,y,PALCO.z0]]});C.push({p:[[a,y-.30,za-.05],[b,y-.30,zb-.05],[b,y,zb],[a,y,za]]})}
    o.facetas(F,{cor:[.47,.44,.51],tipo:T.ruina,s:7});o.facetas(C,{cor:[.60,.57,.63],tipo:T.ruina,s:9});
    for(let i=0;i<7;i++)vergalhao(o,[PALCO.x0+.35+i*.58,PALCO.y-.15,PALCO.z1-.12],[(R()-.5)*.25,-.10-R()*.18,.32+R()*.3],R);for(const [x,s] of [[.6,.42],[1.5,.34],[2.6,.40],[3.5,.36],[4.3,.44]])pedra(o,x,0,PALCO.z1-.12,s*1.3,.34,s,R,{cor:clarear(CONCRETO,.8+.2*R())});
    laje(o,-.2,.55,-7.2,2.3,1.7,[.5,.30,.55],R,{h:.26});laje(o,5.0,.45,-7.0,2.2,1.6,[-.5,.35,-.60],R,{h:.26});
    o.em([2.5,1.55,-7.55],[-.06,-.20,.10],()=>{o.caixa(0,0,0,5.2,1.35,.22,{cor:PRETO,tipo:T.brilho,ch:.05,sem:''});escrever(o,'nexusprime',0,.68,.12,1.12,{max:4.7});for(const y of [.10,1.22])o.caixa(-.6,y,.115,3.6,.03,.02,{cor:[.60,.36,.88],tipo:T.neon,b:.6})});
    cristais(o,PALCO.x0-.5,-5.5,4,.95,R,.1);cristais(o,PALCO.x1+.55,-5.75,4,.85,R,.1);
  });
  o.parte({semSombra:true},()=>{// de longe: a cidade que ainda está de pé
    o.placa([-26,0,-21],[26,0,-21],13,{cor:[1,1,1],tipo:T.horizonte,x:7,uv:[[0,0],[4.4,0],[4.4,1.1],[0,1.1]]});
    for(const [x,w,h,z] of [[-2.2,3.2,5.2,-12.5],[1.4,2.6,3.4,-13.5],[4.6,3.0,6.4,-12]])muro(o,quebrada([[x-w/2,h],[x,h*.86],[x+w/2,h*.62]],R,.4),z,{cor:[.25,.21,.32],corte:[.34,.28,.40]});entulho(o,2,-10.2,5.4,1.6,1.5,12,R,{cor:[.42,.38,.46],ferros:0})});

  // ---------------------------------------------------------------- veículos
  const carro=(tipo,x,y,z,giro,tinta,fogo,rodas=[1,1,1,1])=>o.parte({},()=>o.em([x,y,z],giro,()=>{const q=queimado(o,tinta,fogo),m=medidasCarro[tipo];carros[tipo](q);[[1,m.f],[-1,m.f],[1,m.t],[-1,m.t]].forEach(([s,e],i)=>{if(rodas[i])o.em([s*(m.b+.03),m.r,e],0,()=>carros.roda(q))})}));
  carro('onibus',-11.5,.12,-5.95,[Math.PI/2+.045,-.055,-.075],[.86,.84,.88],.36,[0,0,0,0]);o.parte({},()=>{for(const x of [-14.2,-9.15])for(const z of [-4.85])o.em([x,.44,z],[0,Math.PI/2,0],()=>o.torno(0,-.12,0,[[0,.28],[.02,.46],[.22,.46],[.24,.30]],{cor:[.12,.11,.15],tipo:T.fosco,lados:18,topo:{cor:[.40,.36,.40],tipo:T.metal}}));entulho(o,-6.75,-5.6,.95,.8,.55,10,R,{ferros:1});entulho(o,-15.9,-5.4,1.0,.7,.45,9,R,{ferros:1})});
  c.bloco(-11.5,-6.1,9.7,2.7);c.fogos=[];c.fumacas=[];c.faiscas=[];
  carro('carroTaxi',9.3,1.50,-5.35,[1.15,.05,Math.PI-.10],[.98,.74,.22],.22);c.redondo(9.0,-5.3,1.35);c.redondo(9.9,-5.0,1.05,{escuro:0});
  carro('carroSuv',15.3,-.10,-5.35,[1.95,.02,.03],[.36,.42,.62],.40);o.parte({},()=>{laje(o,15.0,1.02,-5.75,2.9,1.9,[.25,.24,-.10],R,{h:.34,ferros:6});pedra(o,14.2,1.35,-5.5,.6,.4,.5,R);pedra(o,15.9,1.45,-5.6,.45,.32,.4,R)});c.redondo(15.0,-5.3,1.35);c.redondo(16.2,-5.0,1.0,{escuro:0});
  carro('carroMini',-15.9,-.03,6.95,[1.35,0,.02],[.60,.30,.34],.62);

  // postes: um dobrado sobre a calçada, outro partido no meio
  o.parte({},()=>{const M={cor:[.20,.18,.25],tipo:T.metal};
    o.torno(12.3,0,-4.75,[[0,.16],[.05,.17],[.30,.095],[.34,.07]],{...M,lados:10});o.tubo([[12.3,.3,-4.75],[12.28,1.5,-4.75],[12.05,2.35,-4.72],[11.3,2.75,-4.66],[10.75,2.35,-4.6]],u=>.066-.018*u,{...M,lados:8});o.em([10.62,2.20,-4.58],[Math.PI/2,.5,0],()=>{o.caixa(0,0,0,.20,.08,.62,{...M,ch:.02,sem:''});o.caixa(0,-.02,0,.14,.03,.52,{cor:[1,.80,.50],tipo:T.noturna,b:.8,sem:''})});
    o.torno(-1.05,0,-4.62,[[0,.16],[.05,.17],[.30,.095],[.34,.07]],{...M,lados:10});o.tubo([[-1.05,.3,-4.62],[-1.03,.9,-4.62],[-1.0,1.05,-4.60]],.064,{...M,lados:8});for(const [x,y] of [[.08,.22],[-.05,.30],[.14,.10]])o.tubo([[-1.0,1.02,-4.60],[-1.0+x*.6,1.05+y,-4.58],[-1.0+x*1.7,1.0+y*.9,-4.54]],.010,{cor:[[.90,.42,.24],[.32,.52,.90],[.94,.82,.36]][y>.25?0:y>.15?1:2],lados:4,linha:.4})});
  c.redondo(12.3,-4.75,.20);c.redondo(-1.05,-4.62,.20);c.faiscas.push({x:-.98,y:1.16,z:-4.55},{x:10.7,y:2.2,z:-4.5});luz(10.6,-4.0,2.4,[1,.80,.50],.7);

  // ---------------------------------------------------------------- as pontas da rua e o lado de cá
  // cerca de luz da equipe: postes com fios vermelhos
  for(const s of [-1,1]){const X=s*17.55;o.parte({},()=>{for(let i=0;i<3;i++){const z=-4.3+i*4.8;o.caixa(X,0,z,.24,.12,.24,{cor:[.24,.22,.29],tipo:T.metal,ch:.03});o.caixa(X,.1,z,.13,1.05,.13,{cor:[.30,.28,.36],tipo:T.metal,ch:.02});o.caixa(X,1.14,z,.16,.10,.16,{cor:[1,.36,.18],tipo:T.neon,b:1,ch:.02});if(i<2)for(const [y,d] of [[.40,-.10],[.74,0],[1.06,.10]])o.tubo([[X+d,y,z+.1],[X+d,y,z+4.7]],.022,{cor:[1,.22,.10],tipo:T.neon,b:1,lados:5,linha:0})}});
    c.bloco(X,.6,.4,14,{escuro:0});luz(X,.6,2.6,[1,.34,.18],.55,{sz:2.2});
    o.parte({},()=>{entulho(o,s*19.6,-3.6,1.5,1.3,.8,12,R);for(const z of [-1.2,1.1,3.4])o.em([s*18.9,0,z],[Math.PI/2+(R()-.5)*.3,0,0],()=>{const P=[[-.30,0],[-.30,.09],[-.16,.30],[-.10,.82],[.10,.82],[.16,.30],[.30,.09],[.30,0]];o.fatias([-.9,.9].map(x=>P.map(([z,y])=>[x,y,z])),{cor:[.70,.67,.70],tipo:T.ruina})})})}
  c.bloco(0,CALCADA+.35,40,.7,{escuro:0});c.bloco(0,SUL-.10,40,.6,{escuro:0});
  c.arena={x0:-17.14,x1:17.14,z0:CALCADA+.91,z1:SUL-.61};// até onde vai o meio do corpo de quem luta, encostado na cerca
  // refletores da equipe: tripé fino, painel de costas para nós
  for(const [x,g] of [[-9.6,Math.PI-.16],[8.4,Math.PI+.14]]){o.parte({},()=>o.em([x,.10,6.75],[g,0,0],()=>{for(let i=0;i<3;i++){const a=i*TAU/3+.5;o.tubo([[0,1.0,0],[Math.sin(a)*.42,0,Math.cos(a)*.42]],.022,{cor:[.24,.22,.29],tipo:T.metal,lados:6})}o.cilindro(0,.95,0,.028,.75,{cor:[.44,.42,.50],tipo:T.metal,lados:7});for(const s of [-1,1])o.em([s*.27,1.55,.05],[0,.42,0],()=>{o.caixa(0,0,0,.48,.36,.12,{cor:[.22,.20,.27],tipo:T.metal,ch:.03,sem:''});o.caixa(0,.02,.062,.42,.32,.02,{cor:[1,.95,.84],tipo:T.neon,b:1,sem:''});for(let i=0;i<3;i++)o.caixa(0,.06+i*.10,-.068,.36,.03,.03,{cor:[.34,.32,.40],tipo:T.metal,sem:''})})}));
    luz(x,3.0,5.6,[1,.93,.80],.62,{sx:1.5});c.por('facho',{x:x+Math.sin(g)*.4,z:6.3,y:0,g,sx:1.9,sz:1.25,cor:[1,.92,.78],a:.40})}
  o.parte({},()=>{for(const [x,z,rx,h,n] of [[-13.2,6.9,1.5,.42,11],[-4.4,6.9,1.3,.34,9],[3.1,7.0,1.7,.40,12],[13.6,6.9,1.6,.46,12]])entulho(o,x,z,rx,.55,h,n,R,{ferros:1})});
  luz(0,1.2,6.5,[.86,.84,1],.34,{sx:1.7});luz(-2,3,5,[1,.90,.80],.22,{sx:1.6});

  // ---------------------------------------------------------------- fogo, fumaça e o que ainda treme
  const fogo=(x,y,z,k,op={})=>{const forte=.20+.12*k,q=c.por('poca',{x:op.lx??x,y:.004,z:op.lz??z+.7,sx:2.0*k+.8,sz:1.5*k+.6,cor:[1,.42,.13],a:forte});c.fogos.push({x,y,z,k,luz:q,forte,...op});luz(op.lx??x,op.lz??z+.7,3.0+2.0*k,[1,.46,.16],.55+.45*k);if(k>.6)c.fumacas.push({x,y:y+.6*k,z:z-.1,k})};
  fogo(-7.75,1.55,-4.58,.90,{lz:-3.9});fogo(-13.3,2.95,-6.0,.70,{lz:-4});fogo(10.45,4.15,-7.25,1.15,{lz:-4.6});fogo(9.0,1.42,-4.95,.72,{lz:-3.9});fogo(5.5,.55,-5.6,.72,{lz:-4.3});fogo(16.35,.92,-4.55,.66,{lz:-3.8});fogo(-15.6,.62,6.6,.62,{lz:5.2});fogo(-2.6,.62,-6.7,.50,{lz:-5});fogo(13.4,.30,6.75,.42,{lz:5.4});
  c.fumacas.push({x:2.6,y:1.6,z:-9.6,k:1.5},{x:-12,y:4,z:-9,k:1.3});
  luz(12.4,-6.4,3.2,[.45,1,.72],.35);luz(2.4,-6.0,3.6,[.62,.40,1],.45);

  // ---------------------------------------------------------------- o que quebra e o que voa
  c.quebraveis=[];c.soltos=[];const voador=(tipo,q,chao=0)=>({tipo,q,vx:0,vy:0,vz:0,va:0,vf:0,vg:0,chao,assenta:0,k:1,caiu:false,para:true});
  const RAIO={caixote:[[0,.40]],barril:[[0,.27]],barrilX:[[0,.27]],barreira:[[-.62,.27],[0,.27],[.62,.27]],cavalete:[[-.55,.16],[0,.16],[.55,.16]],pedacao:[[0,.48]]};
  const quebra=(tipo,x,z,g=0,op={})=>{const q=c.por(tipo,{x,y:0,z,g,a:1,fase:0,...op}),n={tipo,q,x,z,g,cols:[]};for(const [d,r] of RAIO[tipo]){c.redondo(x+Math.cos(g)*d,z-Math.sin(g)*d,r*(op.sx??1),{escuro:tipo==='cavalete'?0:1});n.cols.push(c.redondos[c.redondos.length-1])}c.quebraveis.push(n);return n};
  quebra('caixote',-13.4,-3.7,.12);quebra('caixote',-12.45,-3.85,-.2);quebra('caixote',13.4,4.7,.3);quebra('caixote',14.35,4.95,-.1);quebra('caixote',.9,4.95,.2);
  quebra('barril',-10.5,4.75,0);quebra('barril',-9.85,5.05,1);quebra('barril',11.2,-3.75,2);quebra('barril',2.2,5.15,2);
  quebra('barrilX',-8.05,-3.75,0);quebra('barrilX',6.9,-3.75,1);quebra('barrilX',14.9,-2.9,2);quebra('barrilX',-15.7,3.4,2);
  quebra('barreira',-7.6,3.3,.16);quebra('barreira',4.7,3.9,-.14);quebra('barreira',10.6,.2,1.25);quebra('barreira',-13.9,.4,1.75);
  quebra('cavalete',-16.0,-1.7,1.2);quebra('cavalete',16.1,1.9,-1.1);quebra('cavalete',1.7,-3.55,.10);quebra('cavalete',-10.9,-3.6,-.12);
  quebra('pedacao',-2.6,4.7,.4);quebra('pedacao',8.3,5.1,1.9);quebra('pedacao',-6.9,-3.0,2.7,{sx:.8,sy:.8});quebra('pedacao',12.9,-3.6,.9,{sx:.9,sy:.9});
  // pedaços intactos da barreira que só aparecem depois da primeira pancada forte
  for(const n of c.quebraveis)if(n.tipo==='barreira')n.meio=c.por('barreira2',{...n.q,oculto:true});
  const solto=(tipo,x,z,op={})=>{const q=c.por(tipo,{x,y:op.y??0,z,g:R()*TAU,a:1,fase:0,...op});c.soltos.push(voador(tipo,q,op.y??0));return q};
  for(const [x,z] of [[-14.9,-3.1],[-5.6,4.9],[3.4,-3.2],[9.2,4.6],[15.7,4.1],[-.6,5.2]])solto('coneS',x,z);for(const [x,z] of [[-10.0,-4.0],[7.6,-3.4],[12.2,5.0]])solto('pneu',x,z,{y:.10,a:1+Math.PI/2});
  for(let i=0;i<34;i++){const x=-16.6+33.2*(i+R())/34,z=-3.9+9.3*R(),k=.45+.75*R();solto('pedrinha',x,z,{y:.055*k,sx:k,sy:k*(.8+.4*R())})}
  // reserva escondida: aparece quando alguma coisa se parte
  c.reserva={};for(const [t,n] of [['pedrinha',26],['lasca',18],['tabua',10],['chapa',8]]){c.reserva[t]=[];for(let i=0;i<n;i++){const q=c.por(t,{x:0,y:0,z:0,g:0,a:1,fase:0,sx:1,sy:1,oculto:true});c.reserva[t].push(voador(t,q))}}
  return c;
}
