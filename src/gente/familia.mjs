// A família do Makoto: pai, mãe e as duas irmãs, cada um pela sua folha de referência. São pessoas
// únicas, com cabelo, roupa e corpo só delas: ficam fora do povo que anda pela cidade.
import {bodyField,headField,shape} from '../laboratorio/modules/body.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {atelie,curva,peleAVista,semente} from '../corpo/atelie.mjs';
import {amostra,raioDe,cranio,cranioF} from '../corpo/medidas.mjs';
import {silhueta,FORMAS} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {ferramentas} from './npcs.mjs';
import {jeitoMakoto,fichaMakoto} from './makoto.mjs';
import {jeitoRachel,FICHA as fichaRachel} from './personagem.mjs';
const mix3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const TAU=Math.PI*2,onda=(x,k)=>Math.sin(x)*k,vezes=(c,k)=>c.map(v=>v*k),entre=(L,u)=>{const x=clamp(u,0,1)*(L.length-1),i=Math.min(L.length-2,Math.floor(x));return mix(L[i],L[i+1],x-i)};

// ================================================================ cabelo
const PERFIL=[.50,.92,1.08,1.00,.74,.40,.02];
const naCabeca={o:'head',p:[0,1.37,-.005],r:.205},noTronco=[{o:'chest',p:[0,1.02,-.005],o2:'spine',p2:[0,.86,0],r:.160},{o:'pelvis',p:[0,.70,-.01],r:.178}];
const curta=(nome,pontos,dobra=.09)=>({nome,pai:'head',pontos,firmeza:8.8,solta:6.2,freio:1,peso:.6,inercia:.19,dobra,bate:[{...naCabeca,r:.200}]});
const longa=(nome,pontos,op={})=>({nome,pai:'head',pontos,firmeza:6.2,solta:3.6,freio:.94,peso:1.9,inercia:.14,dobra:.08,raio:.035,bate:[naCabeca,...noTronco],...op});
function cabeleira(a,cadeias,{osso,tom,sorte}){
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
const maduro=(m,{fino=.10,desce=.012}={})=>{const p=m.positions.slice();for(let i=0;i<p.length;i+=3){const k=smooth(1.305,1.185,p[i+1]);p[i]*=1-fino*k;p[i+1]-=desce*smooth(1.26,1.17,p[i+1])}return {...m,positions:p}};
const estreito=(m,base,k)=>{const p=m.positions.slice(),cy=base.eye[1];for(let i=1;i<p.length;i+=3)p[i]=cy+(p[i]-cy)*k;return {...m,positions:p}};
const noRosto=(base,x,y,f)=>{const F=headField(y,base);let p=0,q=.30;for(let i=0;i<14;i++){const m=(p+q)/2;if(F(x,m)<0)p=m;else q=m}return q+f};
// Óculos de lente retangular. "cima" e "baixo" são a grossura do aro em cada metade: zero deixa sem aro.
function oculos(a,base,{w=.072,h=.040,quad=5,cima=.0056,baixo=.0032,desce=.012,cor=[.10,.10,.115],mat=M.couro,f=.026}={}){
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
const ao=(x,y)=>(Math.abs(x)-.205)*.40+(1.026-y)*.916,deFora=(x,y)=>(Math.abs(x)-.205)*.916+(y-1.026)*.40;
function costura(rig,{modelo,forma,cadeias}){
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
  C.naPerna=(s,g,y,f)=>{const cx=s*.102,ra=Math.min(.15,raioDe(base,g*s,y,cx,-.005));return [cx+Math.sin(g*s)*(ra+f),y,-.005+Math.cos(g*s)*(ra+f)]};
  C.pesoPerna=v=>umaPerna(v,peso([clamp(v[0],-.18,.18),v[1],v[2]*.7]));
  C.bolso=(s,g0,g1,y0,y1,f0,f1,cor,mat=M.preto)=>a.folha(8,6,(u,v,c)=>C.naPerna(s,mix(g0,g1,u),mix(y1,y0,v),c?f0:f1*(1-.32*(2*u-1)**6-.32*(2*v-1)**6)),{mat,cor,peso:C.pesoPerna});
  C.costuraPerna=(s,L,r,cor,mat=M.preto)=>a.tubo(curva(L.map(([g,y,f])=>[...C.naPerna(s,g,y,f),r]),3),{lados:5,mat,cor,peso:C.pesoPerna});
  C.frente=(x,y,f=.013)=>{const g=Math.atan2(x,.10),ra=raioDe(base,g,y);return [Math.sin(g)*(ra+f),y,Math.cos(g)*(ra+f)]};
  C.linha=(L,r,cor,mat=M.pano)=>a.tubo(curva(L.map(([x,y,f])=>[...C.frente(x,y,f),r]),3),{lados:5,mat,cor,peso:v=>peso(v)});
  // linha que desce pelo lado de fora da manga: s é a distância do ombro
  C.naBraco=(l,s,f,z=0)=>{const x0=.205+.40*s,y0=1.026-.916*s,F=bodyField;let p=0,q=.12;for(let i=0;i<12;i++){const m=(p+q)/2;if(F(y0+.40*m,base)(x0+.916*m,z)<0)p=m;else q=m}return [l*(x0+.916*(q+f)),y0+.40*(q+f),z]};
  C.fitaBraco=(l,L,r,cor,mat=M.pano)=>a.tubo(curva(L.map(([s,f,z=0])=>[...C.naBraco(l,s,f,z),r,r*.5]),3),{lados:5,guia:[0,0,1],mat,cor,peso:v=>{const y=v[1],s=ao(v[0],y),k=smooth(.165,.205,s),n=l<0?'R':'L';return [['arm'+n,1-k],['forearm'+n,k]]}});
  C.cinto=(y,h,cor,{mat=M.couro,f=.028,fivela}={})=>{
    a.aneis([[y,f-.012],[y+.003,f],[y+h-.003,f],[y+h,f-.012]],{lados:38,fecha:false,aberta:true,mat,cor,peso:v=>peso(v),fn:(q,g,i)=>{const yy=[y,y+.003,y+h-.003,y+h][i],ff=[f-.012,f,f,f-.012][i],ra=raioDe(base,g,y+h/2);return [Math.sin(g)*(ra+ff),yy,Math.cos(g)*(ra+ff)]}});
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
  // junta a roupa com a pele que continua à vista
  C.pronta=(partes,pele,visivel)=>{
    C.afinar();const m=partes.corpo,corpo={...m,positions:m.positions.slice(),normals:m.normals.slice()};afina(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
    return compactar(a.pronta(),[peca.corpo({...corpo,indices:peleAVista(m,visivel).indices},pele)]);
  };
  return C;
}

// ================================================================ pai
// Preto da cabeça aos pés menos o jeans: camiseta lisa, óculos quadrados e o cabelo que nunca
// assenta. O cabelo é o do Makoto alguns centímetros mais curto e aberto na testa.
const PELE_PAI=[.990,.822,.715],CASTANHO=[.545,.330,.175];
const preto=k=>[mix(.056,.228,k),mix(.057,.238,k),mix(.070,.262,k)];
const cadeiasPai=()=>[curta('topo',[[0,1.60,-.02],[.01,1.665,-.03],[.01,1.705,-.06]]),curta('frenteE',[[.05,1.55,.15],[.085,1.47,.215],[.100,1.40,.232]]),curta('frenteD',[[-.05,1.55,.15],[-.085,1.47,.215],[-.100,1.40,.232]]),curta('tras',[[0,1.46,-.19],[0,1.34,-.235],[0,1.20,-.215]],.10)];
function cabecaPai(rig,partes){
  const cad=cadeiasPai(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranio,tom:preto,sorte:41}),{r,lado}=C,topo=C.mola('topo'),tras=C.mola('tras'),E=C.mola('frenteE'),D=C.mola('frenteD');
  C.touca(1.500,1.215);
  // nuca aparada em degraus
  for(let i=0;i<11;i++)C.mecha(mix(2.05,TAU-2.05,i/10)+.10*(r()-.5),1.33+.02*r(),1.140+.030*r(),.040,{k:[0,.35],f:.012,solta:.008+.016*r(),vira:.14*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.90,TAU-1.90,i/12)+.10*(r()-.5),1.43+.02*r(),1.215+.040*r(),.052,{k:[0,.55],f:.022,solta:.016+.022*r(),vira:.20*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.72,TAU-1.72,i/12)+.12*(r()-.5),1.54+.02*r(),1.320+.050*r(),.060,{k:[.02,.75],f:.034,solta:.026+.026*r(),vira:.26*lado(),peso:tras});
  // lados: costeleta curta e tufos por cima da orelha
  for(const s of [-1,1])for(const [g,y0,y1,w,f,so,v] of [[1.08,1.50,1.290,.026,.020,.004,.03],[1.20,1.51,1.315,.034,.028,.014,.10],[1.36,1.52,1.355,.042,.034,.028,.16],[1.54,1.52,1.345,.042,.036,.036,.22],[1.74,1.51,1.300,.042,.032,.036,.18],[1.92,1.47,1.240,.040,.024,.030,.14]])C.mecha(s*g+.03*(r()-.5),y0,y1+.02*(r()-.5),w,{k:[.02,.80],f,solta:so,vira:s*v,peso:tras});
  // alto: volume jogado para os lados a partir da risca
  for(let i=0;i<21;i++){const g=i*TAU/21+.16*r();if(Math.cos(g)<.70)C.mecha(g,1.640,1.430+.070*r(),.042,{k:[0,.70],f:.044,solta:.018+.018*r(),vira:.22*lado(),peso:topo})}
  for(let i=0;i<16;i++){const g=i*TAU/16+.24*r();if(Math.cos(g)<.80)C.mecha(g,1.648,1.500+.060*r(),.034,{k:[.08,1],f:.056,solta:.030+.020*r(),vira:.36*lado(),peso:topo})}
  // frente: os tufos se abrem no meio da testa, com pontas entre as sobrancelhas
  for(const [x,fim,y,w,t] of [[-.62,-.188,1.330,.034,-.016],[-.52,-.160,1.372,.048,-.020],[-.40,-.118,1.404,.050,-.024],[-.22,-.066,1.430,.038,-.026],[.20,.062,1.436,.038,.026],[.36,.112,1.408,.050,.026],[.52,.160,1.376,.048,.020],[.64,.190,1.326,.034,.016]])C.franja(x,fim,y,w,{k:.55,f:.028,arco:t,sobe:.016,peso:x<.05?D:E});
  for(const [x,fim,y,w,t] of [[-.58,-.198,1.352,.024,-.014],[-.44,-.142,1.372,.030,-.030],[-.26,-.036,1.366,.030,-.034],[.02,.004,1.452,.022,.004],[.24,.044,1.378,.030,.030],[.42,.136,1.380,.030,.028],[.60,.200,1.350,.024,.014]])C.franja(x,fim,y,w,{k:1,f:.046,arco:t,sobe:.026,peso:x<.05?D:E});
  // dois fios que sempre escapam no redemoinho
  for(const [x,z,dx,dz,h,w] of [[-.010,-.030,.080,.030,.046,.018],[.012,-.052,-.070,-.020,.034,.015]])a.tubo(curva([[x,1.645,z,w*.9,w*.6],[x+dx*.18,1.668+h*.70,z+dz*.2,w,w*.55],[x+dx*.62,1.670+h,z+dz*.7,w*.72,w*.40],[x+dx*1.05,1.658+h*.55,z+dz*1.1,.001,.001]],4),{lados:6,guia:[0,0,1],mat:M.cabelo,cor:(p,q)=>preto(mix(.05,.75,q[1])),peso:topo});
  oculos(a,shape('base-02'),{w:.070,h:.041,quad:6,cima:.0062,baixo:.0036});
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca),PELE_PAI),peca.olhos(estreito(partes.olhos,shape('base-02'),.84),CASTANHO)]);
}
const FORMA_PAI={tronco:[[.52,.92,.94],[.64,.89,.92],[.74,.87,.90],[.82,.86,.90],[.92,.88,.92],[1.00,.91,.95],[1.08,.91,.94],[1.15,.86,.90],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.90,.83,.82],shin:[.82,.82,.90],arm:[.82,.75,.75],forearm:[.76,.77,.92]},pe:.92};
function trajePai(rig,partes){
  const C=costura(rig,{modelo:'base-02',forma:FORMA_PAI,cadeias:cadeiasPai()}),CAMISA=[.150,.150,.166],JEANS=[.170,.245,.430],BRANCO=[.93,.93,.94],PRETO=[.125,.125,.140];
  C.calca({cor:v=>v[1]<.105?vezes(JEANS,1.35):JEANS,mat:M.pano,folga:.012,boca:.012,barra:.072,junta:.0085,joelho:.0065});
  for(const s of [-1,1]){
    C.costuraPerna(s,[[.46,.700,.018],[.80,.678,.019],[1.18,.632,.019]],.0036,vezes(JEANS,1.55),M.pano);// boca do bolso
    C.costuraPerna(s,[[1.55,.62,.016],[1.55,.45,.015],[1.55,.28,.019],[1.55,.12,.027]],.0030,vezes(JEANS,.72),M.pano);
    C.bolso(s,2.30,3.02,.560,.668,.012,.020,vezes(JEANS,1.18),M.pano);
  }
  C.a.tubo([[...C.frente(0,.690,.018),.0036],[...C.frente(.006,.640,.018),.0036],[...C.frente(0,.606,.016),.0030]],{lados:5,mat:M.pano,cor:vezes(JEANS,.70),peso:'pelvis'});
  C.blusa({cor:CAMISA,barra:v=>.640+.010*Math.cos(v[0]*9),punho:.176,tronco:(x,y)=>.027+.012*Math.exp(-(((y-.68)/.05)**2))+.008*smooth(1.0,.84,y),braco:s=>.018+.026*smooth(.02,.20,s),dobra:1.15});
  C.afinar();
  C.gola([[1.106,.142],[1.122,.136],[1.138,.126],[1.136,.114]],vezes(CAMISA,1.35));
  C.tenis({alto:.142,f:.008,s:.006,cortes:[[v=>.030-v[1],BRANCO],[[v=>v[1]-.030,v=>Math.min(v[2]-.150,.062-v[1])],vezes(PRETO,1.5)],[[v=>v[1]-.030,v=>-Math.min(v[2]-.150,.062-v[1])],PRETO]]});C.cadarco([.30,.30,.33],{n:5});
  return C.pronta(partes,PELE_PAI,(x,y,z)=>C.naManga(x,y)&&ao(x,y)>.158||y>1.06||z>.02&&Math.abs(x)<.10&&y>1.03);
}

// ================================================================ mãe
// Cabelo liso até o quadril, olhos verdes que ficam dourados embaixo e a roupa de quem não para:
// gola alta preta, jaqueta curta aberta com branco e amarelo, calça cargo e tênis grosso.
const PELE_MAE=[1,.850,.765],VERDE=[.250,.600,.205],AMARELO=[1,.790,.130],BRANCO=[.935,.935,.955];
const irisVerde=(u,v)=>mix3(AMARELO,VERDE,smooth(.24,.50,v));
const chocolate=k=>[mix(.072,.262,k),mix(.050,.178,k),mix(.056,.176,k)];
const ANG=[-104,-76,-50,-25,0,25,50,76,104].map(g=>g*Math.PI/180);
const LISO=[[1.45,.206,.205,0],[1.28,.256,.246,-.010],[1.08,.272,.262,-.022],[.90,.276,.266,-.030],[.73,.268,.256,-.034],[.57,.244,.230,-.032]];
const naJuba=(g,i,k=1)=>{const [y,x,b,z]=LISO[i],lado=Math.abs(Math.sin(g));return [Math.sin(g)*x*k,y+.05*lado*smooth(1.2,.6,y),z-Math.cos(g)*b*k-.045*lado*smooth(1.35,1.05,y)]};
const bracos=[-1,1].map(s=>{const l=s<0?'R':'L';return {o:'arm'+l,p:[s*.215,1.0,0],o2:'forearm'+l,p2:[s*.30,.79,0],r:.065,tras:true}});
const cadeiasMae=()=>[
  ...ANG.map((g,i)=>longa('juba'+i,LISO.map((_,k)=>naJuba(g,k)),{leve:true,raio:.045,peso:2.1,bate:[naCabeca,...noTronco,...bracos]})),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.216,1.26,.118],[s*.212,1.10,.136],[s*.198,.96,.142],[s*.186,.84,.136]],{raio:.026})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.34,.235]])];
function cabecaMae(rig,partes){
  const cad=cadeiasMae(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:chocolate,sorte:23}),{r,lado}=C;
  const juba=(g,s)=>{let i=0;while(i<7&&g>ANG[i+1])i++;const f=clamp((g-ANG[i])/(ANG[i+1]-ANG[i]),0,1);return [...a.naMola(cad[i],s).map(([o,w])=>[o,w*(1-f)]),...a.naMola(cad[i+1],s).map(([o,w])=>[o,w*f])]};
  C.touca(1.472,1.200,{k:.08});
  // por dentro, mechas largas e escuras que nascem atrás; por fora, fios que saem da risca, passam
  // pela cabeça e só acabam no quadril, com pontas em alturas diferentes
  const desce=(g,k,larg,fim,k0,k1,sol,risca)=>{
    const d=.05*(r()-.5),n=LISO.length,s=Math.sin(g),c=-Math.cos(g),L=[];
    if(risca)for(const t of [.05,.36,.72,1.08,1.44])L.push(C.cupula(Math.atan2(s,c),t,risca));
    const topo=L.length;LISO.forEach((_,i)=>{if(risca&&!i)return;const u=i/(n-1),p=naJuba(clamp(g+d*u,-1.9,1.9),i,mix(risca?1.02:1,k,smooth(0,.4,u)));L.push([p[0]*(1+sol*u*u),p[1]+fim*smooth(.35,1,u),p[2]-sol*.5*u*u*Math.cos(g)])});
    const u0=(topo-1)/(L.length-1);C.fio(L,larg,{k:[k0,k1],chata:.50,guia:[Math.cos(g),0,Math.sin(g)],forma:risca?[.40,.80,.98,1.04,1.08,1.08,1.04,.96,.80,.50,.02]:[.45,.92,1.06,1.08,1.02,.92,.72,.40,.02],passos:3,peso:(v,q)=>{const t=clamp((q[1]-u0)/(1-u0),-1,1);return t<0?'head':juba(g,clamp(t*1.02,0,1))}})};
  for(let i=0;i<15;i++)desce(mix(-1.72,1.72,i/14),.86,.066,-.02+.05*r(),0,.30,0);
  for(let i=0;i<17;i++)desce(mix(-1.80,1.80,i/16)+.04*(r()-.5),.99+.04*r(),.046+.010*r(),-.05+.13*r(),.04,.60,.05*r(),.026);
  for(let i=0;i<24;i++)desce(mix(-2.06,2.06,i/23)+.05*(r()-.5),1.05+.05*r(),.030+.010*r(),-.02+.18*r(),.14,1,.10*r(),.040);
  for(let i=0;i<10;i++){const g=mix(-2.30,2.30,i/9)+Math.PI;const f=.034+.010*r(),y=Math.PI/2+mix(.2,.75,r());C.fio([.04,.40,.80,1.20,y].map(t=>C.cupula(g+.06*t*lado(),t,f)),.036,{k:[.05,.60],guia:[Math.cos(g),0,-Math.sin(g)],passos:3})}
  // franja repicada que cai entre os olhos
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.255,.034,-.006],[-.80,-.168,1.335,.040,-.010],[-.52,-.110,1.368,.044,-.012],[-.20,-.052,1.350,.040,-.010],[.12,.018,1.325,.034,.012],[.42,.082,1.372,.044,.014],[.72,.140,1.356,.042,.012],[1.05,.206,1.255,.034,.006]])C.testa(x,fim,y,w,{k:.55,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.228,1.285,.022,-.010],[-.66,-.142,1.318,.026,.012],[-.34,-.082,1.330,.026,-.016],[-.02,-.014,1.300,.026,-.018],[.24,.048,1.336,.024,.014],[.58,.116,1.336,.028,-.010],[.90,.182,1.312,.026,.014],[1.12,.230,1.275,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.042,arco:t,peso:F});
  // mechas da frente, dos dois lados do rosto até o peito
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2,k=1-.10*r();C.fio([[s*(.176+.004*d),1.50,.082+.018*d],[s*(.206+.006*d),1.36,.086+.022*d],[s*(.214+.008*d),1.22,.118+.014*d],[s*(.208+.010*d),1.06,.136+.008*d],[s*(.196+.012*d),.93,.138],[s*(.184+.016*d),.84-.05*k+.05*Math.sin(i*4),.132]],i%2?.026:.020,{k:[.10,i%2?.85:.5],chata:.6,peso:m,passos:4})}
    // pontas soltas que abrem para fora na altura do queixo
    for(const [y,l] of [[1.33,.05],[1.24,.065]])C.fio([[s*.205,y+.10,.04],[s*.232,y+.03,.045],[s*(.240+l*.6),y-.03,.05],[s*(.238+l*1.4),y-.075,.045]],.013,{k:[.2,.9],peso:'head',passos:3,lados:5})}
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.07,desce:.008}),PELE_MAE),peca.olhos(estreito(partes.olhos,shape('base-01'),.86),irisVerde)]);
}
const FORMA_MAE={...FORMAS.cheia,tronco:FORMAS.cheia.tronco.map(([y,x,z])=>[y,x+.05*smooth(.80,.70,y),z+.02*smooth(.80,.70,y)]),membro:{...FORMAS.cheia.membro,thigh:[.98,.87,.80]},busto:.030};
function trajeMae(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMA_MAE,cadeias:cadeiasMae()}),{a,peso}=C,PRETO=[.128,.124,.145],CALCA=[.140,.134,.150],cinza=[.42,.42,.48],BR=BRANCO,AM=[1,.800,.110];
  C.regata({cor:PRETO,barra:.752,folga:.010});
  a.aneis([[1.092,.096],[1.102,.102],[1.130,.101],[1.156,.100],[1.162,.092]],{lados:26,fecha:false,aberta:true,mat:M.preto,cor:vezes(PRETO,1.15),peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  C.calca({cor:CALCA,folga:.013,boca:.013,joelho:.007,junta:.0095});
  for(const s of [-1,1]){
    C.bolso(s,.95,2.10,.430,.560,.010,.046,vezes(CALCA,1.20));C.bolso(s,.90,2.15,.535,.578,.012,.055,vezes(CALCA,1.45));
    C.bolso(s,1.02,1.28,.515,.566,.050,.061,AM,M.pano);
    C.costuraPerna(s,[[.50,.748,.020],[.80,.706,.021],[1.10,.655,.021]],.0038,vezes(CALCA,1.7));
  }
  // jaqueta curta e aberta: preta, com o painel branco da frente e a faixa branca que desce pela manga
  const abre=y=>.066+.030*smooth(1.0,1.10,y),lado=v=>Math.abs(v[0]),faixa=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.030-Math.abs(v[2]+.004),.235-ao(v[0],v[1]),ao(v[0],v[1])-.020,1):-1;
  const painel=v=>C.naManga(v[0],v[1])?-1:Math.min(v[2]-.02,.128-lado(v)-.35*Math.max(0,v[1]-.94),1.010-v[1]);
  const ziper=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0080-(lado(v)-abre(v[1])):-1;
  const baixo=v=>{const s=ao(v[0],v[1]);return C.naManga(v[0],v[1])?Math.min(s-.262,.322-s,v[2]+.010+(s-.262)*.6):-1};
  C.afinar();
  C.blusa({barra:v=>.800-.012*Math.cos(v[0]*8),punho:.352,abre,gola:1.105,tronco:(x,y)=>.030+.010*Math.exp(-(((y-.82)/.03)**2)),braco:s=>.024+.012*Math.exp(-(((s-.13)/.07)**2))+.016*Math.exp(-(((s-.30)/.035)**2)),dobra:1.2,
    cortes:[[[faixa],BR],[[v=>-faixa(v),ziper],cinza],[[v=>-faixa(v),v=>-ziper(v),painel],BR],[[v=>-faixa(v),v=>-ziper(v),v=>-painel(v),baixo],BR],[[v=>-faixa(v),v=>-ziper(v),v=>-painel(v),v=>-baixo(v)],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';
    a.tubo([[s*.338,.690,.010,.046,.043],[s*.334,.697,.010,.052,.049],[s*.329,.716,.007,.053,.050],[s*.326,.724,.006,.046,.044]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(PRETO,1.25),peso:'forearm'+l});
    // amarelo: contorno do painel, etiqueta no braço e risco no antebraço
    C.linha([[s*.140,1.012,.036],[s*.112,1.010,.040],[s*.086,1.018,.040]],.0052,AM);
    C.fitaBraco(s,[[.085,.0305],[.110,.0325],[.140,.0345]],.0165,AM);C.fitaBraco(s,[[.018,.026,.032],[.10,.031,.032],[.235,.030,.032]],.0040,AM);C.fitaBraco(s,[[.262,.034,.010],[.285,.038,.016],[.322,.034,.022]],.0046,AM);
  }
  // gola em pé, aberta, com forro branco e debrum amarelo
  const golao=(u,v,c)=>{const g=mix(.66,TAU-.66,u),k=1-.35*smooth(.55,1,Math.cos(g)),R=mix(.128,.172,v)-(c?.007:0),y=mix(1.066,1.182*k+1.10*(1-k),v);return [Math.sin(g)*R*1.04,y,Math.cos(g)*R*.96+.002]};
  a.folha(30,4,golao,{mat:M.pano,cor:(v,q)=>Math.hypot(v[0],v[2])<mix(.128,.172,q[1])*.985?BR:PRETO,peso:[['chest',.75],['neck',.25]]});
  {const L=[];for(let i=0;i<=30;i++)L.push([...golao(i/30,1,0),.0050]);a.tubo(L,{lados:5,mat:M.pano,cor:AM,peso:[['chest',.75],['neck',.25]]})}
  C.cinto(.742,.034,[.115,.110,.130],{fivela:{cor:[.72,.73,.78],pino:AM,tam:[.034,.024]}});
  C.tenis({alto:.150,f:.012,s:.012,cortes:[[v=>.034-v[1],BR],[[v=>v[1]-.034,v=>Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06)],BR],[[v=>v[1]-.034,v=>-Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06),v=>-.055-v[2]],AM],[[v=>v[1]-.034,v=>-Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06),v=>v[2]+.055],PRETO]]});C.cadarco(AM,{n:4});
  return C.pronta(partes,PELE_MAE,(x,y)=>y>1.10||Math.abs(x)>.27&&y<.712);
}

// ================================================================ as duas irmãs
// Corpo comum de adolescente (FORMAS.menina) e roupa de ficar em casa bem fechada. O que faz cada uma
// ser ela mesma é o cabelo, as cores, os acessórios e o jeito.
const PELE_IRMA=[1,.858,.778],DOURADO=[.930,.640,.160];

// ---- mais velha: rabo de cavalo alto e bagunçado, presilha em X, fone no pescoço, jaqueta branca
// com faixa preta na manga, blusa verde, saia de pregas por cima da calça boca de sino.
const noite=k=>[mix(.054,.205,k),mix(.052,.200,k),mix(.070,.240,k)];
const cadeiasVelha=()=>[
  longa('rabo',[[0,1.610,-.190],[0,1.650,-.285],[0,1.520,-.372],[0,1.330,-.392],[0,1.150,-.372],[0,1.000,-.345]],{firmeza:6.6,solta:3.4,raio:.05,peso:1.7}),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.214,1.27,.118],[s*.210,1.13,.132],[s*.198,1.01,.136]],{raio:.022})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.34,.235]])];
// Cabelo preso: mechas que correm da testa, dos lados e da nuca até o elástico
function presa(C,a,tom,no,{f=.026,n=30,larg=.034,k=[.10,.75]}={}){
  for(let i=0;i<n;i++){
    const g=i*TAU/n+.06*(C.r()-.5),c=Math.cos(g),y0=mix(1.470,1.205,smooth(.55,-.30,c)),e=f*(.8+.5*C.r()),P=[];
    const O=[0,1.42,-.012],un=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},d0=un(C.em(g,y0,0).map((v,m)=>v-O[m])),d1=un(no.map((v,m)=>v-O[m])),w=Math.acos(clamp(d0[0]*d1[0]+d0[1]*d1[1]+d0[2]*d1[2],-1,1));
    for(let j=0;j<=6;j++){const u=j/6,d=w<.05?d1:d0.map((v,m)=>(Math.sin((1-u)*w)*v+Math.sin(u*w)*d1[m])/Math.sin(w)),y=O[1]+d[1]*(.215+e);P.push(j===6?no:y>=1.42?O.map((v,m)=>v+d[m]*(.215+e*Math.min(1,.4+u*3))):C.em(Math.atan2(d[0],d[2]),y,e*Math.min(1,.3+u*3)))}
    C.fio(P,larg*(.85+.35*C.r()),{k,chata:.42,guia:[Math.cos(g),0,-Math.sin(g)],forma:[.60,.95,1.08,1.05,.92,.70,.45],passos:3,lados:6});
  }
}
function cabecaVelha(rig,partes){
  const cad=cadeiasVelha(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:noite,sorte:61}),{r,lado}=C,rabo=C.mola('rabo',1),NO=[0,1.606,-.200];
  C.touca(1.474,1.205,{k:.05});presa(C,a,noite,NO);
  // rabo de cavalo: sobe do elástico, cai pelas costas e termina em pontas desencontradas
  for(let i=0;i<22;i++){
    const g=i*TAU/22+.2*r(),q=.35+.65*(i%3)/2,x=Math.sin(g)*q,z=Math.cos(g)*q,fim=.12*r(),ab=.8+.5*r();
    C.fio([[x*.022,1.608+z*.014,-.196],[x*.052,1.668+z*.034,-.268-.02*q],[x*.082*ab,1.585+z*.030,-.352+z*.030],[x*.094*ab,1.420,-.390+z*.056],[x*.092*ab+.02*lado()*r(),1.250,-.388+z*.054],[x*.078*ab+.03*lado()*r(),1.110+fim*.5,-.366+z*.046],[x*.070*ab+.045*lado()*r(),.985+fim,-.340+z*.040]],.036-.010*(i%2),{k:[i%2?.10:.02,i%2?1:.55],chata:.55,peso:rabo,passos:3,lados:6});
  }
  for(let i=0;i<7;i++){const g=mix(-1.2,1.2,i/6);C.fio([[Math.sin(g)*.03,1.620,-.205],[Math.sin(g)*.085,1.700+.02*r(),-.235],[Math.sin(g)*.150,1.690-.03*Math.abs(g),-.290],[Math.sin(g)*.190,1.620-.05*Math.abs(g),-.330]],.014,{k:[.2,.9],peso:rabo,passos:3,lados:5})}
  a.aneis([[-.016,.040],[-.008,.050],[.008,.050],[.016,.040]],{lados:12,mat:M.pano,cor:[.90,.90,.94],peso:'head',fn:q=>[q[0],1.606+q[2]*.86+q[1]*.45,-.206-q[1]*.90+q[2]*.45]});
  // franja repicada, mechas compridas na frente da orelha e fios soltos na nuca
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.262,.032,-.006],[-.80,-.166,1.340,.040,-.010],[-.52,-.112,1.374,.044,-.012],[-.22,-.054,1.360,.042,-.010],[.10,.010,1.340,.036,.010],[.40,.074,1.374,.044,.014],[.70,.134,1.366,.042,.012],[1.05,.206,1.262,.032,.006]])C.testa(x,fim,y,w,{k:.55,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.226,1.300,.022,-.010],[-.66,-.146,1.336,.026,.012],[-.36,-.092,1.330,.026,-.016],[-.06,-.022,1.312,.026,-.018],[.24,.044,1.346,.024,.014],[.56,.108,1.336,.028,-.010],[.88,.176,1.322,.026,.014],[1.12,.230,1.292,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.043,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2;C.fio([[s*(.176+.004*d),1.50,.078+.018*d],[s*(.206+.006*d),1.37,.088+.022*d],[s*(.212+.008*d),1.25,.114+.014*d],[s*(.206+.010*d),1.12,.130+.008*d],[s*(.196+.014*d),1.03+.05*Math.sin(i*4),.132]],i%2?.024:.019,{k:[.10,i%2?.9:.5],chata:.6,peso:m})}}
  for(let i=0;i<9;i++)C.mecha(Math.PI+mix(-.95,.95,i/8),1.27,1.075+.05*r(),.022,{k:[.05,.6],f:.012,solta:.022,vira:.18*lado(),nuca:.35});
  // presilha dourada em X
  {const [x,y,z]=C.em(.80,1.500,.066);for(const [dx,dy] of [[.052,.038],[-.044,.046]])a.tubo([[x-dx*.72,y-dy,z+dx*.70,.0068],[x+dx*.72,y+dy,z-dx*.70,.0068]],{lados:6,mat:M.metal,cor:[1,.760,.300],peso:'head'})}
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE_IRMA),peca.olhos(estreito(partes.olhos,shape('base-01'),.94),irisVerde)]);
}
function trajeVelha(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMAS.menina,cadeias:cadeiasVelha()}),{a,peso,T}=C,VERDEB=[.245,.440,.200],BR=[.930,.925,.960],PRETO=[.125,.122,.142],SAIA=[.135,.132,.152],LUZ=[.36,1,.42];
  C.regata({cor:VERDEB,mat:M.pano,barra:.745,folga:.014,gola:1.112});C.gola([[1.082,.112],[1.098,.116],[1.120,.110],[1.124,.098]],vezes(VERDEB,.80),{frente:.014});
  C.calca({cor:[.140,.138,.156],folga:.010,barra:.062,boca:y=>.044*smooth(.42,.10,y),joelho:.004,junta:.0032});
  C.afinar();
  // saia curta por cima da calça
  T.pano({de:.775,ate:.560,abre:.075,pregas:18,cor:(v,q)=>vezes(SAIA,1+.22*Math.cos(q[0]*TAU*18)),mat:M.pano,folga:.022,lados:72,anel:5});
  const abre=y=>.074+.030*smooth(1.0,1.10,y),lado=v=>Math.abs(v[0]),faixa=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.021-Math.abs(v[2]+.004)):Math.min(.021-Math.abs(v[2]+.004),lado(v)-.12,v[1]-1.0);
  const bloco=v=>C.naManga(v[0],v[1])?-1:Math.min(v[2]-.0,.150-lado(v),.770-v[1],v[1]-.712),ziper=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0085-(lado(v)-abre(v[1])):-1;
  C.blusa({barra:v=>.690+.006*Math.cos(v[0]*9),punho:.352,abre,gola:1.098,tronco:(x,y)=>.036+.012*Math.exp(-(((y-.715)/.03)**2)),braco:s=>.027+.014*Math.exp(-(((s-.14)/.08)**2))+.018*Math.exp(-(((s-.30)/.036)**2)),dobra:1.3,
    cortes:[[[faixa],PRETO],[[v=>-faixa(v),bloco],PRETO],[[v=>-faixa(v),v=>-bloco(v),ziper],[.60,.60,.68]],[[v=>-faixa(v),v=>-bloco(v),v=>-ziper(v)],BR]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';a.tubo([[s*.339,.688,.010,.048,.045],[s*.334,.696,.010,.055,.052],[s*.329,.716,.007,.056,.053],[s*.326,.724,.006,.048,.046]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(BR,.90),peso:'forearm'+l});}
  C.capuz({cor:BR,dentro:vezes(BR,.86),abre:.80});
  // fones no pescoço: arco por trás e uma concha de cada lado, com o anel de luz verde
  {const L=[];for(let i=0;i<=16;i++){const g=mix(.86,TAU-.86,i/16),t=Math.cos(g);L.push([Math.sin(g)*.150,1.142+.020*(1-Math.abs(t)),t*.150+.010,.014,.010])}a.tubo(L,{lados:6,guia:[0,1,0],mat:M.couro,cor:[.13,.13,.15],peso:[['chest',.8],['neck',.2]]})}
  for(const s of [-1,1]){
    const o=[s*.112,1.098,.150],ex=[s*.80,.05,.60],l=Math.hypot(...ex),e=ex.map(v=>v/l),u=[-e[2]*s,0,e[0]*s],h=Math.hypot(...u),U=u.map(v=>v/h),V=[e[1]*U[2]-e[2]*U[1],e[2]*U[0]-e[0]*U[2],e[0]*U[1]-e[1]*U[0]];
    const disco=(L,cor,mat)=>a.aneis(L,{lados:18,mat,cor,peso:[['chest',.8],['neck',.2]],fn:q=>[0,1,2].map(i=>o[i]+e[i]*q[1]+U[i]*q[0]+V[i]*q[2])});
    disco([[-.034,.030],[-.030,.050],[-.010,.054],[-.004,.048]],[.10,.10,.115],M.couro);disco([[-.006,.046],[.004,.050],[.014,.046],[.018,.036]],[.60,.62,.68],M.metal);disco([[.014,.040],[.022,.034],[.024,.004]],[.105,.105,.12],M.couro);
    const anel=[];for(let i=0;i<=18;i++){const g=i/18*TAU;anel.push([...[0,1,2].map(j=>o[j]+e[j]*.023+U[j]*Math.sin(g)*.027+V[j]*Math.cos(g)*.027),.0036])}a.tubo(anel,{lados:4,mat:M.neon,cor:LUZ,peso:[['chest',.8],['neck',.2]]});
  }
  C.tenis({alto:.140,f:.012,s:.012,cortes:[[v=>.034-v[1],BR],[[v=>v[1]-.034,v=>Math.min(.066-v[1],v[2]-.12)],BR],[[v=>v[1]-.034,v=>-Math.min(.066-v[1],v[2]-.12),v=>-.040-v[2]],VERDEB],[[v=>v[1]-.034,v=>-Math.min(.066-v[1],v[2]-.12),v=>v[2]+.040],PRETO]]});C.cadarco(BR,{n:4});
  return C.pronta(partes,PELE_IRMA,(x,y)=>y>1.09||Math.abs(x)>.27&&y<.712);
}

// ---- mais nova: rabo de cavalo curto com argola dourada, óculos de meio aro, olhos cor de âmbar,
// blusa de gola alta, jaqueta com capuz de forro branco, saia no joelho e meia-calça escura.
const castanho=k=>[mix(.088,.310,k),mix(.060,.208,k),mix(.062,.190,k)],AMBAR=[.900,.480,.090];
const NOVA_NO=[.078,1.584,-.186];
const cadeiasNova=()=>[
  longa('rabo',[NOVA_NO,[.128,1.640,-.262],[.166,1.540,-.332],[.178,1.400,-.342],[.172,1.270,-.322]],{firmeza:7.4,solta:4.4,raio:.045,peso:1.3,inercia:.17}),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.212,1.29,.116],[s*.206,1.17,.126]],{raio:.020,firmeza:7.4})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.35,.235]])];
function cabecaNova(rig,partes){
  const cad=cadeiasNova(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:castanho,sorte:77}),{r,lado}=C,rabo=C.mola('rabo',1),N=NOVA_NO;
  C.touca(1.474,1.215,{k:.08});presa(C,a,castanho,N,{f:.024,n:28,larg:.036});
  for(let i=0;i<24;i++){
    const g=i*TAU/24+.2*r(),q=.35+.65*(i%3)/2,x=Math.sin(g)*q,z=Math.cos(g)*q,fim=.13*r(),ab=.9+.5*r();
    C.fio([[N[0]+x*.018,N[1]+.006+z*.012,N[2]-.006],[N[0]+.044+x*.050,N[1]+.062+z*.030,N[2]-.070],[N[0]+.080+x*.092*ab,N[1]-.020+z*.034,N[2]-.140+z*.044],[N[0]+.098+x*.112*ab,N[1]-.150,N[2]-.156+z*.070],[N[0]+.096+x*.120*ab,N[1]-.270+fim*.6,N[2]-.140+z*.076],[N[0]+.092+x*.140*ab,N[1]-.360+fim,N[2]-.120+z*.086]],.036-.010*(i%2),{k:[i%2?.12:.03,i%2?1:.6],chata:.55,peso:rabo,passos:3,lados:6});
  }
  a.aneis([[-.020,.036],[-.012,.048],[.012,.048],[.020,.036]],{lados:14,mat:M.metal,cor:DOURADO,peso:'head',fn:q=>[N[0]+.008+q[0]*.86+q[1]*.46,N[1]+.006+q[2]*.80+q[1]*.52,N[2]-.010-q[1]*.72+q[2]*.50-q[0]*.30]});
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.270,.032,-.006],[-.80,-.170,1.356,.040,-.010],[-.52,-.118,1.392,.044,-.012],[-.24,-.062,1.384,.042,-.010],[.06,.000,1.372,.036,.010],[.36,.064,1.390,.044,.014],[.66,.126,1.388,.042,.012],[1.05,.206,1.270,.032,.006]])C.testa(x,fim,y,w,{k:.6,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.226,1.310,.022,-.010],[-.66,-.150,1.362,.026,.012],[-.38,-.098,1.366,.026,-.014],[-.08,-.030,1.352,.025,-.016],[.20,.036,1.366,.024,.012],[.52,.100,1.366,.027,-.010],[.86,.176,1.344,.026,.014],[1.12,.230,1.300,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.043,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2;C.fio([[s*(.176+.004*d),1.50,.078+.018*d],[s*(.206+.006*d),1.38,.088+.020*d],[s*(.210+.008*d),1.27,.110+.012*d],[s*(.202+.012*d),1.165+.035*Math.sin(i*4),.120]],i%2?.024:.019,{k:[.12,i%2?.95:.55],chata:.6,peso:m})}}
  for(let i=0;i<10;i++)C.mecha(Math.PI+mix(-1.05,1.05,i/9),1.27,1.105+.045*r(),.022,{k:[.05,.7],f:.012,solta:.026,vira:.20*lado(),nuca:.35});
  oculos(a,shape('base-01'),{w:.074,h:.044,quad:3.2,cima:0,baixo:.0046,desce:.010,cor:[.12,.11,.13]});
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE_IRMA),peca.olhos(partes.olhos,AMBAR)]);
}
function trajeNova(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMAS.menina,cadeias:cadeiasNova()}),{a,T}=C,PRETO=[.140,.134,.152],SAIA=[.150,.142,.160],BR=[.930,.925,.950];
  C.regata({cor:PRETO,barra:.745,folga:.012});
  a.aneis([[1.092,.096],[1.102,.102],[1.130,.101],[1.158,.100],[1.164,.092]],{lados:26,fecha:false,aberta:true,mat:M.preto,cor:vezes(PRETO,1.15),peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  C.calca({cor:[.165,.155,.180],folga:.005,boca:.001,joelho:.0015,junta:.0010,barra:.085});
  C.afinar();
  // os dois triângulos do peito: um cinza, um dourado
  for(const [s,cor] of [[-1,[.55,.55,.60]],[1,DOURADO]]){const q=(x,y)=>[...C.frente(s*x,y,.020),.0044];a.tubo([q(.020,.992),q(.052,.992),q(.038,1.014),q(.020,.992)],{lados:4,mat:M.pano,cor,peso:v=>C.peso(v)})}
  T.pano({de:.775,ate:.405,abre:.092,pregas:16,cor:(v,q)=>q[1]>.80&&q[1]<.89?DOURADO:vezes(SAIA,1+.20*Math.cos(q[0]*TAU*16)),mat:M.pano,folga:.020,lados:80,anel:18});
  const abre=y=>.078+.030*smooth(1.0,1.10,y),risco=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.0105-Math.abs(v[2]+.004)):-1,borda=v=>v[2]>0&&!C.naManga(v[0],v[1])?Math.abs(v[0])-abre(v[1]):9;
  C.blusa({barra:v=>.730+.006*Math.cos(v[0]*9),punho:.350,abre,gola:1.098,tronco:(x,y)=>.034+.014*Math.exp(-(((y-.755)/.03)**2)),braco:s=>.028+.014*Math.exp(-(((s-.14)/.08)**2))+.022*Math.exp(-(((s-.29)/.040)**2)),dobra:1.35,cortes:[[[risco],DOURADO],[[v=>-risco(v),v=>.0135-borda(v)],BR],[[v=>-risco(v),v=>borda(v)-.0135,v=>.0255-borda(v)],DOURADO],[[v=>-risco(v),v=>borda(v)-.0255],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';a.tubo([[s*.342,.676,.011,.047,.044],[s*.335,.692,.010,.054,.051],[s*.329,.714,.007,.056,.053],[s*.326,.724,.006,.048,.046]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(PRETO,1.35),peso:'forearm'+l});}
  C.capuz({cor:PRETO,dentro:BR,borda:DOURADO,abre:.80});
  C.cinto(.748,.032,[.120,.114,.132],{f:.030,fivela:{cor:[.80,.80,.86],pino:DOURADO,tam:[.028,.021]}});
  // tênis de cano alto, grosso, com tira dourada
  C.tenis({alto:.205,f:.014,s:.014,cano:.022,cortes:[[v=>.036-v[1],BR],[[v=>v[1]-.036,v=>Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2])],BR],[[v=>v[1]-.036,v=>-Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2]),v=>.0095-Math.abs(v[1]-.172)],DOURADO],[[v=>v[1]-.036,v=>-Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2]),v=>Math.abs(v[1]-.172)-.0095],PRETO]]});C.cadarco(DOURADO,{n:4});
  return C.pronta(partes,PELE_IRMA,(x,y)=>y>1.10||Math.abs(x)>.27&&y<.706);
}

export const FAMILIA={
  pai:{nome:'Pai',modelo:'base-02',homem:1,k:1.005,cadeias:cadeiasPai,cabeca:cabecaPai,traje:trajePai,jeito:{...jeitoMakoto,largura:1.20,semente:4.4},ficha:{...fichaMakoto,corpo:76}},
  mae:{nome:'Mãe',modelo:'base-01',homem:0,k:.99,cadeias:cadeiasMae,cabeca:cabecaMae,traje:trajeMae,jeito:{...jeitoRachel,semente:3.3},ficha:fichaRachel},
  velha:{nome:'Irmã mais velha',modelo:'base-01',homem:0,k:.967,cadeias:cadeiasVelha,cabeca:cabecaVelha,traje:trajeVelha,jeito:{...jeitoRachel,rebola:.50,largura:.85,semente:5.1},ficha:fichaRachel},
  nova:{nome:'Irmã mais nova',modelo:'base-01',homem:0,k:.875,cadeias:cadeiasNova,cabeca:cabecaNova,traje:trajeNova,jeito:{...jeitoRachel,rebola:.50,largura:.80,semente:6.7},ficha:fichaRachel}
};
