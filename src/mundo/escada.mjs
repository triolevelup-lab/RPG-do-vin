// A entrada do metrô na rua: um vão de verdade no chão da praça, com escada que desce,
// parede de azulejo, corrimão de luz, grade de vidro e a cobertura em onda por cima.
// Desce do oeste para o leste: assim a câmera vê os degraus sumindo embaixo da calçada.
import {T,clarear,misturar} from '../pecas/obra.mjs';
import {temaDoMetro} from './metro.mjs';
const CALCADA=.12,N=15,PISA=.30,SOBE=.17,DESCE=N*PISA;
export const VAO={l:DESCE+1.30,d:2.70};// comprimento e largura do buraco
const PEROLA=[.74,.76,.88],GRAF=[.20,.19,.30],PRETO=[.095,.088,.14],METAL=[.66,.67,.80],AMARELO=[1,.80,.34];
export const vaoDa=def=>def.metro&&{x0:def.metro[0],z0:def.metro[1],x1:def.metro[0]+VAO.l,z1:def.metro[1]+VAO.d};
export function escadaDoMetro(Z){
  const {c,o,X,W,def}=Z,t=temaDoMetro[def.cidade??1],B=vaoDa(def),{x0,z0,x1,z1}=B,zm=(z0+z1)/2,xm=(x0+x1)/2,Y=CALCADA,fundo=Y-N*SOBE,base=fundo-.35,neon=t.neon,azulejo=clarear(t.parede,.78);
  // altura do chão: a escada é uma rampa para quem anda
  const plano=c.chaoEm;c.chaoEm=(x,z)=>{const a=x-Z.ox,b=z-Z.oz;return a>x0&&a<x1&&b>z0-.05&&b<z1+.05?Y-Math.min(N,(a-x0)/PISA)*SOBE:plano(x,z)};
  // ---- o que fica abaixo do chão
  o.parte({semSombra:true},()=>{
    o.caixa(X(xm),base,W(z0)-.10,x1-x0+.4,Y-base,.20,{cor:azulejo,tipo:T.piso,x:9,linha:0});
    for(const y of [-.28,-.98])o.caixa(X(xm),y,W(z0)+.006,x1-x0,.05,.012,{cor:clarear(azulejo,.72),tipo:T.fosco,linha:0});
    for(let i=0;i<N;i++){const a=x0+i*PISA,y=Y-(i+1)*SOBE,k=1.10-.028*i;o.caixa(X(a+PISA/2),base,W(zm),PISA,y-base,z1-z0,{cor:clarear(t.piso,k*.8),tipo:T.fosco,topo:{cor:clarear(t.piso,k*1.16),tipo:T.fosco},linha:.5});
      o.chao(X(a+PISA-.055),W(z0+.10),X(a+PISA-.015),W(z1-.10),y+.004,{cor:neon,tipo:T.neon,b:.75});for(const q of [z0+.62,z1-.62])o.chao(X(a+.06),W(q-.16),X(a+PISA-.09),W(q+.16),y+.004,{cor:clarear(t.piso,k*.92),tipo:T.fosco})}
    o.chao(X(x0+DESCE),W(z0),X(x1),W(z1),fundo,{cor:clarear(t.piso,.9),tipo:T.piso,x:14});
    // corrimão e fio de luz que acompanham a descida
    const L=(dy,dz)=>[[X(x0-.30),Y+dy,W(z0)+dz],[X(x0+.02),Y+dy,W(z0)+dz],[X(x0+DESCE),fundo+dy,W(z0)+dz],[X(x1-.05),fundo+dy,W(z0)+dz]];
    o.tubo(L(.86,.13),.030,{cor:METAL,tipo:T.metal,lados:7});o.tubo(L(.80,.13),.014,{cor:neon,tipo:T.neon,b:1,lados:5});o.tubo(L(.09,.03).slice(1),.020,{cor:t.outro,tipo:T.neon,b:.9,lados:5});
    // painel de luz na parede, com o desenho da linha
    o.caixa(X(x0+3.55),-1.02,W(z0)+.03,1.76,.82,.05,{cor:PRETO,tipo:T.brilho,ch:.02});o.placa([X(x0+2.73),-.97,W(z0)+.06],[X(x0+4.37),-.97,W(z0)+.06],.72,{tipo:T.tela,x:2,s:def.cidade*3,cor:neon});
  });
  // ---- mureta, grade de vidro e pontos de luz em volta do vão
  const vidros=[],w=x1-x0,mureta=(a,b,q,r)=>o.caixa(X((a+b)/2),Y,W((q+r)/2),b-a,.13,r-q,{cor:PEROLA,tipo:T.brilho,ch:.02});
  o.parte({},()=>{
    mureta(x0-.02,x1+.22,z0-.20,z0);mureta(x0-.02,x1+.22,z1,z1+.20);mureta(x1,x1+.20,z0-.02,z1+.02);
    for(const [z,dz] of [[z0-.10,.105],[z1+.10,.105]]){const n=3;for(let i=0;i<=n;i++)o.caixa(X(x0+.04+i*(w+.06)/n),Y+.13,W(z),.07,.86,.09,{cor:PEROLA,tipo:T.brilho,ch:.012});o.caixa(X(xm+.06),Y+.97,W(z),w+.22,.05,.10,{cor:PEROLA,tipo:T.brilho,ch:.014});o.caixa(X(xm+.06),Y+.95,W(z)+.05,w+.12,.026,.016,{cor:neon,tipo:T.neon,b:.9});
      o.caixa(X(xm+.06),Y+.035,W(z)+dz,w+.12,.03,.012,{cor:t.outro,tipo:T.neon,b:.8});for(let i=0;i<n;i++)vidros.push([c.por('vidroLuz',{x:X(x0+.04+(i+.5)*(w+.06)/n),y:Y+.14,z:W(z),g:0,sx:(w+.06)/n-.09,sy:.80,sz:1,cor:[1,1,1],a:1}),z<zm?.9:.5])}
    o.caixa(X(x1+.10),Y+.97,W(zm),.10,.05,z1-z0+.3,{cor:PEROLA,tipo:T.brilho,ch:.014});
  });
  // chegada: piso tátil, tapete de luz e setas apontando para baixo
  o.parte({semSombra:true,semLinha:true},()=>{
    const h=Y+.0125;o.chao(X(x0-3.0),W(z0-.1),X(x0),W(z1+.1),h-.002,{cor:clarear(t.piso,1.06),tipo:T.piso,x:10,b:.3});for(let i=0;i<9;i++)o.chao(X(x0-.62),W(z0+.05+i*.292),X(x0-.24),W(z0+.29+i*.292),h,{cor:AMARELO,tipo:T.fosco});
    for(const z of [z0-.06,z1+.02])o.chao(X(x0-3.0),W(z),X(x0),W(z+.04),h+.001,{cor:neon,tipo:T.neon,b:.6});
    for(let i=0;i<3;i++){const x=X(x0-2.35+i*.52),q=W(zm),k=h+.002;o.facetas([{p:[[x-.10,k,q-.34],[x+.16,k,q],[x+.30,k,q],[x+.04,k,q-.34]].reverse()},{p:[[x-.10,k,q+.34],[x+.04,k,q+.34],[x+.30,k,q],[x+.16,k,q]].reverse()}],{cor:t.outro,tipo:T.neon,b:.45+.2*i,linha:0})}
  });
  // ---- cobertura em onda, letreiro e totem: ficam transparentes para quem passa atrás
  const onda=c.por('coberturaMetro',{x:X(xm),y:Y,z:W(zm),g:0,cor:neon,a:1,some:0}),vidro=c.por('coberturaVidro',{x:X(xm),y:Y,z:W(zm),g:0,cor:[1,1,1],a:.8});onda.cobre=[3.75,.2,3.95];c.arvores.push(onda);
  // vidro transparente soma luz: de dia ele fica mais discreto, para não virar um branco só
  c.atualizar.push((dt,J)=>{const h=J.estado.hora,k=h>6.6&&h<18.2?.42:1;vidro.a=.8*k*(1-(onda.some??0));for(const [q,a] of vidros)q.a=a*k});
  const totem=c.por('totemMetro',{x:X(x0-3.3),y:Y,z:W(z0-.35),g:0,cor:neon,a:1,some:0});totem.cobre=[.5,0,3.7];c.arvores.push(totem);c.redondo(totem.x,totem.z,.34);
  c.luz(X(x0+1.4),W(zm),3.4,misturar(neon,[1,1,1],.35),.9,{sx:1.25});c.luz(X(x1-.9),W(zm),2.4,t.outro,.75);c.luz(X(x0-1.7),W(zm),2.6,neon,.55);c.luz(totem.x,totem.z+.5,2.1,neon,.7);
  // ---- colisão, porta e caminho de quem desce
  Z.bloco(xm+.1,z0-.10,w+.24,.24,{escuro:.3});Z.bloco(xm+.1,z1+.10,w+.24,.24,{escuro:.3});Z.bloco(x1+.12,zm,.24,z1-z0+.4,{escuro:.3});Z.bloco(x0+.1,zm,.2,z1-z0,{escuro:0,soMoto:true});
  const porta={id:'metro',x:X(x0-.9),z:W(zm),para:[`m${def.cidade}hall`,'rua'],nome:'Metrô · '+t.nome,chega:[X(x0+4.0),W(zm),-Math.PI/2],anda:[X(x0-1.3),W(zm)],escada:[[X(x0-.7),W(zm)],[X(x1-.42),W(zm)]]};
  (c.portas??=[]).push(porta);c.saida(X(x0+3.75),W(z0-.1),X(x1+.2),W(z1+.1),porta.para,{porta});
  const n=Z.no(x0-1.6,zm,{porta:'metro'});c.nos[n].abre=porta;
}
