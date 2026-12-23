// Costura fina: o cabelo em mechas, os óculos e a roupa sob medida de quem aparece de perto (a família
// do Makoto, os heróis, os Corrompidos). Cada pessoa escolhe as peças no arquivo dela.
import {bodyField,headField,shape} from '../laboratorio/modules/body.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {curva,peleAVista,semente} from '../corpo/atelie.mjs';
import {amostra,raioDe} from '../corpo/medidas.mjs';
import {silhueta} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {ferramentas} from './npcs.mjs';
export const mix3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
export const TAU=Math.PI*2;
const onda=(x,k)=>Math.sin(x)*k;
export const vezes=(c,k)=>c.map(v=>v*k);
export const entre=(L,u)=>{const x=clamp(u,0,1)*(L.length-1),i=Math.min(L.length-2,Math.floor(x));return mix(L[i],L[i+1],x-i)};

// ================================================================ cabelo
const PERFIL=[.50,.92,1.08,1.00,.74,.40,.02];
export const naCabeca={o:'head',p:[0,1.37,-.005],r:.205};
export const noTronco=[{o:'chest',p:[0,1.02,-.005],o2:'spine',p2:[0,.86,0],r:.160},{o:'pelvis',p:[0,.70,-.01],r:.178}];
export const curta=(nome,pontos,dobra=.09)=>({nome,pai:'head',pontos,firmeza:8.8,solta:6.2,freio:1,peso:.6,inercia:.19,dobra,bate:[{...naCabeca,r:.200}]});
export const longa=(nome,pontos,op={})=>({nome,pai:'head',pontos,firmeza:6.2,solta:3.6,freio:.94,peso:1.9,inercia:.14,dobra:.08,raio:.035,bate:[naCabeca,...noTronco],...op});
export function cabeleira(a,cadeias,{osso,tom,sorte}){
  const r=semente(sorte),H=M.cabelo,C={r,lado:()=>r()>.5?1:-1,de:n=>cadeias.find(c=>c.nome===n)};
  C.mola=(n,ate=.92,de=0)=>{const c=C.de(n);return (v,q)=>a.naMola(c,clamp(mix(de,ate,q[1]),0,1))};
  C.em=(g,y,f)=>{const [,rx,rz,cz]=amostra(osso,clamp(y,1.19,1.62));return [Math.sin(g)*(rx+f),y,cz+Math.cos(g)*(rz+f)]};
  // casca que fecha a cabeça por baixo das mechas
  C.touca=(frente,tras,{f=.017,alto=.030,k=.03}={})=>a.aneis(Array.from({length:9},(_,i)=>[i/8,1]),{lados:34,mat:H,cor:tom(k),peso:'head',fn:(q,g,i)=>{
    const c=Math.cos(g),y=mix(mix(frente,tras,smooth(.60,-.30,c)),1.622,i/8),[,rx,rz,z]=amostra(osso,y),e=i?f:.004,p=i===8?.02:1;return [Math.sin(g)*(rx+e)*p,y+alto*(i/8)**2,z+c*(rz+e)*p]}});
  // mecha reta e pontuda: sai da raiz, acompanha a cabeça e a ponta escapa para fora e para um lado
  C.mecha=(g,y0,y1,larg,{k=[.05,.7],f=.026,solta=.018,vira=.12,peso='head',gordo=.5,nuca=.70}={})=>{
    const n=6,L=[],br=.80+.45*r(),alto=y0>1.60;
    for(let i=0;i<=n;i++){
      const u=i/n,y=mix(y0,y1,u**1.15),[,rx,rz,cz]=amostra(osso,clamp(y,1.19,1.62)),em=alto?mix(.20,1,smooth(0,.60,u)):1,dentro=y<1.25?(1.25-y)*nuca*Math.max(0,-Math.cos(g)):0;
      const ff=f*Math.sin(Math.min(1,u*2)*Math.PI/2)+solta*u*u-dentro,ang=g+vira*u*u,w=larg*PERFIL[i];
      L.push([Math.sin(ang)*(rx*em+ff),y+(alto?.034*Math.sin(Math.PI*Math.min(1,u*1.5+.10))*(1-u*.6):0),cz+Math.cos(ang)*(rz*em+ff),Math.max(.001,w),Math.max(.001,w*gordo)]);
    }
    a.tubo(curva(L,2),{lados:6,guia:[Math.cos(g),0,-Math.sin(g)],mat:H,cor:(v,q)=>tom(mix(k[0],k[1],smooth(.12,.90,q[1]))*br),peso});
  };
  // tufo da franja: nasce no alto, em x0, e termina em (fim,y) sem encostar nos olhos
  const z=(X,Y,f)=>{const [,rx,rz,c]=amostra(osso,clamp(Y,1.19,1.62));return c+Math.sqrt(Math.max(.02,1-(X/(rx+f))**2))*(rz+f-.009)};
  C.franja=(x0,fim,y,w,{k=.6,f=.024,arco=0,peso='head',raiz=.15,sobe=0}={})=>{
    const L=[],br=.80+.45*r(),n=7;
    for(let i=0;i<=n;i++){
      const u=i/n,X0=x0*raiz,yy=u<.30?mix(1.656-4.6*X0*X0+sobe,1.560+sobe*.6,(u/.30)**1.4):mix(1.560+sobe*.6,y,(u-.30)/.70),X=mix(X0,fim,u**.80)+arco*Math.sin(Math.PI*u),zz=u<.12?z(X,1.60,f)-.085:z(X,Math.min(1.60,yy),f)+(u<.30?-.030*(1-(u-.12)/.18):.010+.006*u);
      const q=w*[.55,.90,1.05,1.08,.96,.72,.38,.02][i];L.push([X,yy,zz,Math.max(.001,q),Math.max(.001,q*.46)]);
    }
    a.tubo(curva(L,2),{lados:7,mat:H,cor:(v,q)=>tom(mix(.0,k,smooth(.15,.85,q[1]))*br),peso});
  };
  // Alto da cabeça redondo: o crânio feminino é uma esfera até a altura da testa. "raio" dá a largura
  // do cabelo em cada altura e "cupula" um ponto a partir do ângulo contado do cocuruto.
  const RC=.215,YC=1.42,raio=(y,f)=>{if(y>=YC){const q=Math.sqrt(Math.max(0,(RC+f)**2-(y-YC)**2));return [q,q+.004,-.012]}const [,rx,rz,z]=amostra(osso,clamp(y,1.19,1.62));return [rx+f,rz+f,z]};
  C.cupula=(g,t,f)=>{const y=t<Math.PI/2?YC+(RC+f)*Math.cos(t):YC-(t-Math.PI/2)*RC,[rx,rz,z]=raio(y,f);return [Math.sin(g)*rx,y,z+Math.cos(g)*rz]};
  // franja que acompanha a cúpula: sai de perto do cocuruto e desce até (fim,y)
  C.testa=(x0,fim,y,w,{k=.6,f=.024,arco=0,peso='head',de=.42}={})=>{
    const L=[],br=.80+.45*r(),n=8,ate=Math.PI/2+(YC-y)/RC;
    for(let i=0;i<=n;i++){const u=i/n,t=mix(de,ate,u),yy=t<Math.PI/2?YC+(RC+f)*Math.cos(t):YC-(t-Math.PI/2)*RC,X=mix(x0*.10,fim,Math.sin(Math.min(1,u*1.25)*Math.PI/2)**1.15)+arco*Math.sin(Math.PI*u),[rx,rz,z]=raio(yy,f);
      const q=w*[.45,.80,1,1.08,1.06,.94,.70,.36,.02][i];L.push([X,yy,z+Math.sqrt(Math.max(.02,1-(X/Math.max(.05,rx))**2))*rz+.008*u*u,Math.max(.001,q),Math.max(.001,q*.44)])}
    a.tubo(curva(L,2),{lados:7,mat:H,cor:(v,q)=>tom(mix(.0,k,smooth(.15,.85,q[1]))*br),peso});
  };
  // mecha comprida que segue uma linha qualquer (rabo de cavalo, juba, mechas da frente)
  C.fio=(L,larg,{k=[.1,.7],chata=.55,peso='head',forma=[.55,1,1.08,1.02,.92,.70,.02],passos=4,lados=7,guia=[1,0,0]}={})=>{
    const br=.82+.40*r(),P=curva(L,passos),n=P.length-1;
    a.tubo(P.map((p,i)=>{const w=Math.max(.001,larg*entre(forma,i/n));return [...p.slice(0,3),w,Math.max(.001,w*chata)]}),{lados,guia,mat:H,cor:(v,q)=>tom(mix(k[0],k[1],smooth(.05,.85,q[1]))*br),peso});
  };
  return C;
}
// Rosto de gente grande: queixo mais fino e comprido e olhos menos abertos. É uma cópia dos pontos; o modelo não muda.
export const maduro=(m,{fino=.10,desce=.012}={})=>{const p=m.positions.slice();for(let i=0;i<p.length;i+=3){const k=smooth(1.305,1.185,p[i+1]);p[i]*=1-fino*k;p[i+1]-=desce*smooth(1.26,1.17,p[i+1])}return {...m,positions:p}};
export const estreito=(m,base,k)=>{const p=m.positions.slice(),cy=base.eye[1];for(let i=1;i<p.length;i+=3)p[i]=cy+(p[i]-cy)*k;return {...m,positions:p}};
export const noRosto=(base,x,y,f)=>{const F=headField(y,base);let p=0,q=.30;for(let i=0;i<14;i++){const m=(p+q)/2;if(F(x,m)<0)p=m;else q=m}return q+f};
// Óculos de lente retangular. "cima" e "baixo" são a grossura do aro em cada metade: zero deixa sem aro.
export function oculos(a,base,{w=.072,h=.040,quad=5,cima=.0056,baixo=.0032,desce=.012,cor=[.10,.10,.115],mat=M.couro,f=.026}={}){
  const [cx,cy]=base.eye,o={mat,cor,peso:'head'},y0=cy-desce,sg=(v,e)=>Math.sign(v)*Math.abs(v)**(2/e);
  for(const s of [-1,1]){
    const zi=noRosto(base,s*(cx-w),y0,f+.004),ze=noRosto(base,s*(cx+w),y0,f-.006),arco=(de,ate,g)=>{const n=Math.round(Math.abs(ate-de)*6),L=[];for(let i=0;i<=n;i++){const t=mix(de,ate,i/n),dx=sg(Math.cos(t),quad)*w,dy=sg(Math.sin(t),quad)*h;L.push([s*(cx+dx),y0+dy,mix(zi,ze,(dx/w+1)/2),g])}a.tubo(L,{...o,lados:5})};
    if(cima)arco(-.18,Math.PI+.18,cima);if(baixo)arco(Math.PI,TAU,baixo);
    a.tubo(curva([[s*(cx+w),y0+h*.55,ze-.002,.0054],[s*.178,y0+h*.62,ze-.032,.0052],[s*.206,y0+h*.55,.045,.0050],[s*.212,y0+h*.30,-.030,.0044]],2),{...o,lados:4});
  }
  const zp=noRosto(base,0,y0+.016,f+.002);
  a.tubo(curva([[-(cx-w),y0+h*.35,noRosto(base,cx-w,y0,f+.004),.0046],[0,y0+h*.55,zp+.006,.0044],[cx-w,y0+h*.35,noRosto(base,cx-w,y0,f+.004),.0046]],3),{...o,lados:5});
}

// ================================================================ costura
// Distância do ombro até um ponto da manga, seguindo o braço: o cotovelo fica em .185 e o punho em .37.
export const ao=(x,y)=>(Math.abs(x)-.205)*.40+(1.026-y)*.916;
export const deFora=(x,y)=>(Math.abs(x)-.205)*.916+(y-1.026)*.40;
// Um ponto da aba de casaco: q={g ângulo no quadril, larg meia largura em cima, abre meia largura embaixo,
// y0, y1, ponta:[altura extra da barra em cada lado], r raio em cima, sai quanto se afasta}. Vem no molde.
export const naAba=(q,u,v)=>{const e=2*u-1,w=mix(q.larg,q.abre,v),g=q.g+e*w,sobe=q.ponta?mix(q.ponta[0],q.ponta[1],u)*Math.abs(e)**(q.bico??1):0,y=mix(q.y0,q.y1+sobe,v),R=q.r+q.sai*v**.9+.010*Math.sin(e*4.2+1)*v;return [Math.sin(g)*R,y,Math.cos(g)*R*(q.fundo??.92)]};
const PERNAS=['L','R'].flatMap(l=>{const s=l==='L'?1:-1;return [{o:'thigh'+l,p:[s*.098,.64,0],o2:'shin'+l,p2:[s*.104,.38,.004],r:.098},{o:'shin'+l,p:[s*.104,.38,.004],o2:'foot'+l,p2:[s*.106,.10,-.006],r:.082}]});
// A corrente da aba: presa na bacia, pesada, abre com o vento e com o giro e nunca entra na perna.
export const aba=(nome,forma,op={})=>({nome,pai:'pelvis',pano:true,forma,pontos:Array.from({length:7},(_,i)=>naAba({...forma,ponta:null},.5,i/6)),firmeza:2.5,solta:1.5,freio:.86,peso:3.2,inercia:.42,dobra:.20,raio:.012,leve:true,bate:PERNAS,...op});
export function costura(rig,{modelo,forma,cadeias}){
  const cadeias0=cadeias;
  const base=shape(modelo),homem=modelo==='base-02',T=ferramentas(rig,base,{cadeias,fino:.52}),{a,peso,semAsa,umaPerna}=T,afina=silhueta(rig,forma),EIXO=homem?.222:.217,nome=o=>rig.bones[o].id;
  const C={T,a,peso,base,homem,umaPerna,afinar:()=>a.afinar(afina)};
  C.naManga=(x,y)=>y<1.02&&Math.abs(x)>EIXO-(y-.8)*.18;
  // Blusa, camiseta ou jaqueta. tronco(x,y,z) e braco(ao,y,z): folga do tecido em cada parte; punho: onde
  // a manga acaba; abre(y): meia abertura da frente; cortes: [[condições],cor] na mesma superfície.
  C.blusa=({tronco=()=>.022,braco=()=>.022,barra=.70,punho=.355,gola=homem?1.112:1.118,h=.0145,mat=M.pano,cor,cortes,abre,dobra=1,cai=.026})=>{
    const campo=y=>{
      const f=bodyField(y,base),divisa=EIXO-(y-.8)*.18,vao=y<.965?.0165*smooth(.968,.940,y):-1;
      return (x,z)=>{const u=Math.abs(x),q=smooth(-.012,.012,u-divisa)*Number(y<1.05),d=f(x,z)-mix(tronco(x,y,z),braco(ao(u,y),y,z),q),e=vao-Math.abs(u-divisa),m=Math.max(.016-Math.abs(d-e),0);return Math.max(d,e)+m*m/.064};
    };
    const fim=v=>{const x=Math.abs(v[0]),y=v[1],m=C.naManga(x,y),l=abre&&v[2]>0&&!m?x-abre(y):1;return Math.min(m?punho-ao(x,y):y-(typeof barra==='function'?barra(v):barra),gola-cai*smooth(.03,.12,v[2])+(homem?.030*smooth(.02,.11,x):0)-y,l)};
    const pregas=v=>{const x=Math.abs(v[0]),y=v[1],b=smooth(EIXO-(y-.8)*.18-.004,EIXO-(y-.8)*.18+.022,x),s=ao(x,y),g=Math.atan2(v[2],x-.27);
      return dobra*(b*(onda(s*78+g*2.0,.0040)*(.35+.65*Math.exp(-(((s-.19)/.05)**2)))+onda(s*41-g*3,.0024))+(1-b)*(onda(y*40+x*26+v[2]*22,.0040)*smooth(1.0,.84,y)+onda(y*76-x*34,.0024)*smooth(.80,.70,y)))};
    a.roupa(campo,[-.47,.60,-.24],[.47,homem?1.21:1.17,.27],h,{modelo,mat,peso:semAsa,desloca:pregas,cortes:(cortes??[[[],cor]]).map(([L,c])=>[[fim,...[L].flat()],c])});
  };
  // Blusa justa sem manga, para usar por baixo da jaqueta
  C.regata=({cor,folga=.0095,barra=.752,gola=1.128,mat=M.preto,h=.0128,lado=.136})=>{const re=/^(pelvis|spine|chest|neck|clavicle[LR])$/;
    a.roupa(y=>{const f=bodyField(y,base);return (x,z)=>f(x,z)-folga},[-.25,.70,-.19],[.25,homem?1.21:1.16,.21],h,{modelo,mat,cor,peso:(v,l)=>{const q=l.filter(([o])=>re.test(nome(o)));return q.reduce((s,w)=>s+w[1],0)>.02?q:[['chest',1]]},corta:v=>Math.min(v[1]-barra,gola-v[1],lado-Math.abs(v[0]),v[2]+.03+.30*smooth(1.03,1.09,v[1])),desloca:v=>.0014*Math.sin(v[1]*165)})};
  // Calça: folga no quadril, boca na barra e as dobras do joelho e do tornozelo
  C.calca=({cor,folga=.012,boca=.012,barra=.075,topo=homem?.708:.775,mat=M.preto,joelho=.005,junta=.0075,h=.0148})=>a.roupa(y=>{const f=bodyField(Math.max(y,.10),base),e=folga+(typeof boca==='function'?boca(y):boca*smooth(.36,.12,y))+.003*smooth(.60,.74,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.016-Math.abs(x)):f(x,z)-e},[-.31,.02,-.25],[.31,.83,.25],h,{modelo,mat,peso:umaPerna,cor,
    corta:v=>Math.min(v[1]-barra,topo-v[1],mix(.30,.232,smooth(.40,.50,v[1]))-Math.abs(v[0])),
    desloca:v=>{const x=Math.abs(v[0])-.105,y=v[1],g=Math.atan2(x,v[2]);return smooth(.30,.12,y)*onda(y*105+g*1.5+Math.sin(g*2),junta)+Math.exp(-(((y-.375)/.055)**2))*onda(y*98+g*1.3,joelho)+smooth(.56,.68,y)*onda(y*40+Math.abs(x)*60,.0022)}});
  // A primeira saída da perna: do lado de dentro, o raio nunca atravessa para a outra perna.
  const raiosPerna=new Map(),raioPerna=(g,y)=>{const k=Math.round(g*400)*4096+Math.round(y*2000),v=raiosPerna.get(k);if(v!==undefined)return v;const S=Math.sin(g),K=Math.cos(g),d=r=>bodyField(y,base)(.102+S*r,-.005+K*r);let a=.02,b=.02;while(b<.15&&d(b)<0){a=b;b+=.010}if(S<-.02)b=Math.min(b,.100/-S);a=Math.min(a,b);for(let i=0;i<9;i++){const m=(a+b)/2;if(d(m)<0)a=m;else b=m}raiosPerna.set(k,b);return b};
  C.naPerna=(s,g,y,f)=>{const cx=s*.102,dentro=Math.sin(g)<-.35,ra=dentro?raioPerna(g,y):Math.min(.15,raioDe(base,g*s,y,cx,-.005));if(dentro&&(ra+f)*-Math.sin(g)>.100)f=Math.max(-.012,.100/-Math.sin(g)-ra);return [cx+Math.sin(g*s)*(ra+f),y,-.005+Math.cos(g*s)*(ra+f)]};
  C.pesoPerna=v=>umaPerna(v,peso([clamp(v[0],-.18,.18),v[1],v[2]*.7]));
  C.bolso=(s,g0,g1,y0,y1,f0,f1,cor,mat=M.preto)=>a.folha(8,6,(u,v,c)=>C.naPerna(s,mix(g0,g1,u),mix(y1,y0,v),c?f0:f1*(1-.32*(2*u-1)**6-.32*(2*v-1)**6)),{mat,cor,peso:C.pesoPerna});
  // Placa dura (joelheira, módulo, caneleira): quina viva e a borda chanfrada. "perfil" afina embaixo.
  C.placa=(s,g0,g1,y0,y1,f0,f1,cor,{mat=M.couro,perfil=0,ponta=0}={})=>a.folha(8,6,(u,v,c)=>{const e=2*u-1,k=1-perfil*v,d=2*v-1;return C.naPerna(s,mix((g0+g1)/2,e>0?g1:g0,Math.abs(e)*k),mix(y1,y0,v)-ponta*v*(1-Math.abs(e)),c?f0:mix(f1,f0,.55*Math.abs(e)**8+.55*Math.abs(d)**8*(1-.5*Math.abs(e)**8)))},{mat,cor,peso:C.pesoPerna});
  // Cinta em volta de uma perna, com fivela no ângulo "fivela.g" (0 = frente, positivo = lado de fora)
  C.cintaPerna=(s,y,h,f,cor,{mat=M.couro,fivela,cai=0}={})=>{const Y=[-h/2,-h/2+.003,h/2-.003,h/2],Fo=[f-.010,f,f,f-.010];
    a.aneis([[0,1],[1,1],[2,1],[3,1]],{lados:22,fecha:false,aberta:true,mat,cor,peso:C.pesoPerna,fn:(q,g,i)=>C.naPerna(s,g,y+Y[i]+cai*Math.sin(g),Fo[i])});
    if(fivela){const {g=0,cor:cf=[.74,.75,.80],w=.13,al=h*.74}=fivela,q=(d,e)=>[...C.naPerna(s,g+d,y+cai*Math.sin(g)+e,f+.005),.0042];a.tubo([q(-w,-al),q(w,-al),q(w,al),q(-w,al),q(-w,-al)],{lados:5,mat:M.metal,cor:cf,peso:C.pesoPerna});a.tubo([q(-w,0),q(w*.4,0)],{lados:4,mat:M.metal,cor:cf,peso:C.pesoPerna})}};
  C.costuraPerna=(s,L,r,cor,mat=M.preto)=>a.tubo(curva(L.map(([g,y,f])=>[...C.naPerna(s,g,y,f),r]),3),{lados:5,mat,cor,peso:C.pesoPerna});
  C.frente=(x,y,f=.013)=>{const g=Math.atan2(x,.10),ra=raioDe(base,g,y);return [Math.sin(g)*(ra+f),y,Math.cos(g)*(ra+f)]};
  C.linha=(L,r,cor,mat=M.pano)=>a.tubo(curva(L.map(([x,y,f])=>[...C.frente(x,y,f),r]),3),{lados:5,mat,cor,peso:v=>peso(v)});
  // linha que desce pelo lado de fora da manga: s é a distância do ombro
  C.naBraco=(l,s,f,z=0)=>{const x0=.205+.40*s,y0=1.026-.916*s,F=bodyField;let p=0,q=.12;for(let i=0;i<12;i++){const m=(p+q)/2;if(F(y0+.40*m,base)(x0+.916*m,z)<0)p=m;else q=m}return [l*(x0+.916*(q+f)),y0+.40*(q+f),z]};
  C.fitaBraco=(l,L,r,cor,mat=M.pano)=>a.tubo(curva(L.map(([s,f,z=0])=>[...C.naBraco(l,s,f,z),r,r*.5]),3),{lados:5,guia:[0,0,1],mat,cor,peso:v=>{const y=v[1],s=ao(v[0],y),k=smooth(.165,.205,s),n=l<0?'R':'L';return [['arm'+n,1-k],['forearm'+n,k]]}});
  // Um ponto em volta do braço: s é a distância do ombro e t o ângulo (0 = lado de fora, π/2 = frente).
  const PESO_BRACO=l=>v=>{const s=ao(v[0],v[1]),k=smooth(.165,.205,s),n=l<0?'R':'L';return [['arm'+n,1-k],['forearm'+n,k]]};
  C.voltaBraco=(l,s,t,f)=>{const cx=.205+.40*s,cy=1.026-.916*s,c=Math.cos(t),d=Math.sin(t),q=r=>[cx+.916*c*r,cy+.40*c*r,-.004+d*r];let p=0,e=.11;for(let i=0;i<12;i++){const m=(p+e)/2,w=q(m);if(bodyField(w[1],base)(w[0],w[2])<0)p=m;else e=m}const w=q(e+f);return [l*w[0],w[1],w[2]]};
  C.anelBraco=(l,s,h,f,cor,{mat=M.couro,fivela,lados=18}={})=>{const S=[-h/2,-h/2+.003,h/2-.003,h/2],Fo=[f-.009,f,f,f-.009];
    a.aneis([[0,1],[1,1],[2,1],[3,1]],{lados,fecha:false,aberta:true,mat,cor,peso:PESO_BRACO(l),fn:(q,g,i)=>C.voltaBraco(l,s+S[i],g,Fo[i])});
    if(fivela){const {t=.5,cor:cf=[.74,.75,.80],w=.22,al=h*.70}=fivela,q=(d,e)=>[...C.voltaBraco(l,s+e,t+d,f+.004),.0038];a.tubo([q(-w,-al),q(w,-al),q(w,al),q(-w,al),q(-w,-al)],{lados:4,mat:M.metal,cor:cf,peso:PESO_BRACO(l)})}};
  C.placaBraco=(l,s0,s1,t0,t1,f0,f1,cor,{mat=M.couro}={})=>a.folha(7,5,(u,v,c)=>{const e=2*u-1,d=2*v-1;return C.voltaBraco(l,mix(s0,s1,v),mix(t0,t1,u),c?f0:mix(f1,f0,.5*Math.abs(e)**8+.5*Math.abs(d)**8))},{mat,cor,peso:PESO_BRACO(l)});
  C.riscoBraco=(l,L,r,cor,mat=M.pano)=>a.tubo(curva(L.map(([s,t,f])=>[...C.voltaBraco(l,s,t,f),r]),2),{lados:5,mat,cor,peso:PESO_BRACO(l)});
  // Em volta do tronco: g é o ângulo (0 = frente, π = costas)
  C.emVolta=(g,y,f)=>{const ra=raioDe(base,g,y);return [Math.sin(g)*(ra+f),y,Math.cos(g)*(ra+f)]};
  C.costas=(x,y,f=.013)=>C.emVolta(Math.PI-Math.atan2(x,.10),y,f);
  C.tira=(L,r,cor,{mat=M.pano,costas=false,chata=.45,passos=3}={})=>{const P=curva(L.map(([x,y,f])=>[...(costas?C.costas:C.frente)(x,y,f),r,r*chata]),passos),d=P.at(-1).map((v,i)=>v-P[0][i]),n=[0,0,costas?-1:1];a.tubo(P,{lados:6,guia:[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]],mat,cor,peso:v=>peso(v)})};
  // Bolsa presa no cinto: uma caixa de quinas macias no ângulo g do quadril
  C.estojo=(g,y,larg,alt,fundo,cor,{mat=M.couro,f=.020,tampa,peso:p='pelvis'}={})=>{const c=C.emVolta(g,y,f),n=[Math.sin(g),0,Math.cos(g)],t=[Math.cos(g),0,-Math.sin(g)],k=(v,e)=>Math.sign(v)*Math.abs(v)**e;
    const caixa=(y0,y1,w,d,cr)=>a.aneis([[y0,.72],[y0+.006,1],[y1-.006,1],[y1,.72]],{lados:16,mat,cor:cr,peso:p,fn:(q,h,i)=>{const e=[.72,1,1,.72][i],yy=[y0,y0+.006,y1-.006,y1][i],u=k(Math.sin(h),.45)*w/2*e,z=(k(Math.cos(h),.45)*.5+.5)*d*e;return [c[0]+t[0]*u+n[0]*z,yy,c[2]+t[2]*u+n[2]*z]}});
    caixa(y-alt/2,y+alt/2,larg,fundo,cor);if(tampa)caixa(y+alt*.12,y+alt/2+.006,larg*1.08,fundo*1.10,tampa)};
  C.cinto=(y,h,cor,{mat=M.couro,f=.028,fivela,cai=0}={})=>{
    a.aneis([[y,f-.012],[y+.003,f],[y+h-.003,f],[y+h,f-.012]],{lados:38,fecha:false,aberta:true,mat,cor,peso:v=>peso(v),fn:(q,g,i)=>{const yy=[y,y+.003,y+h-.003,y+h][i],ff=[f-.012,f,f,f-.012][i],ra=raioDe(base,g,y+h/2);return [Math.sin(g)*(ra+ff),yy+cai*Math.sin(g),Math.cos(g)*(ra+ff)]}});
    if(!fivela)return;const z=raioDe(base,0,y+h/2)+f+.004,q=(x,e)=>[x,y+h/2+e,z-.9*x*x,.0052],P=peso([0,y+h/2,.12]),[w,al]=fivela.tam??[.032,.022];
    a.tubo([q(-w,-al),q(w,-al),q(w,al),q(-w,al),q(-w,-al)],{lados:5,mat:M.metal,cor:fivela.cor,peso:P});a.tubo([[-w,y+h/2,z+.003,.0036],[w*.6,y+h/2,z+.003,.0036]],{lados:5,mat:M.metal,cor:fivela.pino??fivela.cor,peso:P});
  };
  // Tênis: cabedal, sola e cano; cortes reparte as cores
  C.tenis=({alto=.13,f=.007,s=.006,cortes,cano=.017,h=.0116})=>{const G=homem?[.088,.094,.150,.094]:[.084,.090,.146,.090];
    const pe=(x,y,z)=>{const u=Math.abs(x)-.106-.09*z,o=(b,c,A,B,D)=>(Math.sqrt((u/A)**2+((y-b)/B)**2+((z-c)/D)**2)-1)*Math.min(A,B,D),m=(p,q,k)=>{const h=Math.max(k-Math.abs(p-q),0);return Math.min(p,q)-h*h/(4*k)};
      const b=Math.max(m(o(0,-.004,G[0]+s,.060,G[3]+s),o(0,.112,G[1]+s,.056,G[2]+s),.03),y-.030,-y-.004);
      return m(Math.max(-y,m(m(o(.061,-.004,.080,.081,.082),o(.047,.070,.086,.065,.123),.03),o(.039,.162,.076,.051,.100),.03)-f),b,.004)};
    a.roupa(y=>{const l=bodyField(Math.max(.06,y),base);return (x,z)=>Math.max(Math.min(pe(x,y,z),y>.09?l(x,z)-cano:9),.010-Math.abs(x))},[-.242,-.03,-.14],[.242,alto+.03,.32],h,{modelo,mat:M.couro,cortes:cortes.map(([L,c])=>[[v=>alto-v[1],...[L].flat()],c]),
      peso:v=>{const l=v[0]<0?'R':'L',k=smooth(.095,.15,v[2]),c=smooth(.10,.16,v[1]);return [['foot'+l,(1-k)*(1-c)],['toes'+l,k*(1-c)],['shin'+l,c]]}});
  };
  C.cadarco=(cor,{n=5,y0=0,laco=true}={})=>{for(const s of [-1,1]){
    const P=s<0?'footR':'footL',X=.107*s,alto=z=>Math.max(.048+.066*Math.sqrt(Math.max(0,1-((z-.070)/.132)**2)),.040+.052*Math.sqrt(Math.max(0,1-((z-.162)/.110)**2)),z<.075?.150-(z-.030)*.62:0)+.0100+y0;
    for(let i=0;i<n;i++){const z0=.072+i*.0185,y=alto(z0),w=.029-i*.0012;a.tubo([[X-w,y-.010,z0-.003,.0038],[X-w*.5,y-.001,z0+.001,.0044],[X+w*.5,y-.001,z0+.001,.0044],[X+w,y-.010,z0-.003,.0038]],{lados:5,mat:M.couro,cor,peso:P})}
    if(laco)for(const d of [-1,1]){const y=alto(.080)+.003;a.tubo(curva([[X,y,.082,.0038],[X+d*.022,y+.008,.090,.0044],[X+d*.038,y-.008,.096,.0044],[X+d*.022,y-.010,.090,.0038],[X,y-.002,.084,.0034]],3),{lados:5,mat:M.couro,cor,peso:P})}
  }};
  // Capuz solto nas costas: nasce na gola, vira para fora e cai. "abre" deixa a frente livre.
  C.capuz=({cor,dentro=cor,borda,abre=.62,sobe=0,larg=1})=>{
    const F=[[.106,1.080],[.120,1.122],[.146,1.136],[.170,1.108],[.172,1.062],[.150,1.030]],B=[[.106,1.090],[.140,1.150],[.206,1.158],[.262,1.100],[.256,.996],[.176,.935]];
    const ponto=(u,v,c)=>{const g=mix(abre,TAU-abre,u),t=smooth(.45,-.80,Math.cos(g)),P=curva(F.map((p,j)=>[mix(p[0],B[j][0],t),mix(p[1],B[j][1],t),0]),3),q=clamp(v,0,1)*(P.length-1),i=Math.min(P.length-2,Math.floor(q)),e=q-i,R=mix(P[i][0],P[i+1][0],e)*larg-(c?.008:0),Y=mix(P[i][1],P[i+1][1],e)+sobe+(homem?.03:0);return [Math.sin(g)*R*1.03,Y,Math.cos(g)*R*mix(.94,.90,t)+.004]};
    a.folha(34,12,ponto,{mat:M.pano,cor:(v,q)=>q[1]<.30?dentro:cor,peso:[['chest',.85],['neck',.15]]});
    if(borda){const L=[];for(let i=0;i<=34;i++)L.push([...ponto(i/34,.30,0),.0046]);a.tubo(L,{lados:5,mat:M.pano,cor:borda,peso:[['chest',.85],['neck',.15]]})}
  };
  C.gola=(L,cor,{mat=M.pano,peso:p=[['neck',.35],['chest',.65]],frente=.024,lados=30}={})=>a.aneis(L.map(([y,r])=>[y,r]),{lados,fecha:false,aberta:true,mat,cor,peso:p,fn:(q,g)=>[q[0]*1.05,q[1]-frente*Math.max(0,Math.cos(g))**1.2,q[2]+.005+.008*Math.max(0,Math.cos(g))]});
  // Gola em pé, aberta na frente, com forro e debrum: r0/r1 e y0/y1 são o raio e a altura embaixo e em cima
  C.golaAlta=({cor,dentro=cor,borda,abre=.66,r0=.128,r1=.172,y0=1.066,y1=1.182,cai=.35,mat=M.pano,grosso=.007,fio=.0050})=>{const P=[['chest',.75],['neck',.25]],up=homem?.030:0;
    const ponto=(u,v,c)=>{const g=mix(abre,TAU-abre,u),k=cai*smooth(.55,1,Math.cos(g)),R=mix(r0,r1,v)-(c?grosso:0),y=up+mix(y0,mix(y1,y0+.034,k),v);return [Math.sin(g)*R*1.04,y,Math.cos(g)*R*.96+.002]};
    a.folha(30,4,ponto,{mat,cor:(v,q)=>Math.hypot(v[0],v[2])<mix(r0,r1,q[1])*.985?dentro:cor,peso:P});
    if(borda){const L=[];for(let i=0;i<=30;i++)L.push([...ponto(i/30,1,0),fio]);for(const e of [0,1])for(let j=1;j<=4;j++)e?L.push([...ponto(1,1-j/4,0),fio]):L.unshift([...ponto(0,1-j/4,0),fio]);a.tubo(L,{lados:5,mat,cor:borda,peso:P})}
  };
  // Aba de casaco presa na cintura: pano solto que balança numa corrente própria (cadeia "nome", veja "aba").
  // "ponta" é a altura da barra ao longo da largura, de 0 a 1.
  C.aba=(nome,{cor,dentro=cor,borda,mat=M.pano,cols=8,lins=12,fio=.0042})=>{const c=cadeias0.find(c=>c.nome===nome),q=c.forma,pt=(u,v,k)=>{const p=naAba(q,u,v);if(!k)return p;const n=Math.hypot(p[0],p[2])||1;return [p[0]-p[0]/n*.007,p[1],p[2]-p[2]/n*.007]};
    a.folha(cols,lins,pt,{mat,peso:(v,w)=>a.naMola(c,w[1]),cor:(v,w,i)=>{const p=pt(w[0],w[1],1);return Math.abs(v[0]-p[0])+Math.abs(v[2]-p[2])<1e-6?dentro:cor}});
    if(borda){const L=[];for(let j=0;j<=lins;j++)L.push([...pt(0,j/lins,0),fio]);for(let i=1;i<=cols;i++)L.push([...pt(i/cols,1,0),fio]);for(let j=lins-1;j>=0;j--)L.push([...pt(1,j/lins,0),fio]);const n=L.length;a.tubo(L,{lados:4,mat,cor:borda,peso:(v,w)=>{const i=Math.round(w[1]*(n-1)),vv=i<=lins?i/lins:i>=lins+cols?1-(i-lins-cols)/lins:1;return a.naMola(c,vv)}})}
  };
  // Marca da A.E.G.I.S.: triângulo aberto com a lâmina dentro. "em" leva (x,y) para a roupa.
  C.aegis=(em,k,r,cor,op={})=>{for(const L of [[[-.98,-.62],[0,1.06]],[[0,1.06],[.98,-.62]],[[-.50,-.60],[-.02,.30]],[[-.02,.30],[.34,-.28],[-.10,-.28]],[[-1.12,-.62],[-.40,-.62]],[[.40,-.62],[1.12,-.62]]])em(L.map(([x,y])=>[x*k,y*k]),r,cor,op)};
  // junta a roupa com a pele que continua à vista; "luva" pinta a mão (sem dedos: vai só até "luva.ate")
  C.pronta=(partes,pele,visivel,{luva}={})=>{
    C.afinar();const m=partes.corpo,corpo={...m,positions:m.positions.slice(),normals:m.normals.slice()};afina(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
    if(!luva)return compactar(a.pronta(),[peca.corpo({...corpo,indices:peleAVista(m,visivel).indices},pele)]);
    const naLuva=(x,y)=>Math.abs(x)>.26&&y<(luva.sobe??.70)&&y>(luva.ate??0),p=m.positions,I=peleAVista(m,visivel).indices,L=[],S=[];
    for(let i=0;i<I.length;i+=3){let n=0;for(let e=0;e<3;e++){const j=I[i+e]*3;if(naLuva(p[j],p[j+1]))n++}(n>=2?L:S).push(I[i],I[i+1],I[i+2])}
    return compactar(a.pronta(),[peca.corpo({...corpo,indices:new Uint32Array(S)},pele),{malha:{...corpo,indices:new Uint32Array(L)},mat:luva.mat??M.couro,cor:luva.cor,fatia:0}]);
  };
  return C;
}

// Cabelo preso: mechas que correm da testa, dos lados e da nuca até o elástico
export function presa(C,a,tom,no,{f=.026,n=30,larg=.034,k=[.10,.75]}={}){
  for(let i=0;i<n;i++){
    const g=i*TAU/n+.06*(C.r()-.5),c=Math.cos(g),y0=mix(1.470,1.205,smooth(.55,-.30,c)),e=f*(.8+.5*C.r()),P=[];
    const O=[0,1.42,-.012],un=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},d0=un(C.em(g,y0,0).map((v,m)=>v-O[m])),d1=un(no.map((v,m)=>v-O[m])),w=Math.acos(clamp(d0[0]*d1[0]+d0[1]*d1[1]+d0[2]*d1[2],-1,1));
    for(let j=0;j<=6;j++){const u=j/6,d=w<.05?d1:d0.map((v,m)=>(Math.sin((1-u)*w)*v+Math.sin(u*w)*d1[m])/Math.sin(w)),y=O[1]+d[1]*(.215+e);P.push(j===6?no:y>=1.42?O.map((v,m)=>v+d[m]*(.215+e*Math.min(1,.4+u*3))):C.em(Math.atan2(d[0],d[2]),y,e*Math.min(1,.3+u*3)))}
    C.fio(P,larg*(.85+.35*C.r()),{k,chata:.42,guia:[Math.cos(g),0,-Math.sin(g)],forma:[.60,.95,1.08,1.05,.92,.70,.45],passos:3,lados:6});
  }
}
