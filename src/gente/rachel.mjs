// Rachel Sinclair sobre o Modelo 1 (base feminina) do Character Engine.
// Cabelo castanho escuro, cacheado e volumoso até o quadril; olhos dourados; brincos
// e colar de prata. Quatro trajes: Horizonte (o dos sprites), Aurora, Moletom e pijama.
import {bodyField,feminine} from '../laboratorio/modules/body.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {curva,atelie,peleAVista,semente} from '../corpo/atelie.mjs';
import {amostra,raioDe,cranioF as cranio} from '../corpo/medidas.mjs';
import {silhueta} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';

const TAU=Math.PI*2,MODELO='base-01';
const PELE=[1,.835,.735],OURO=[.84,.53,.15],prata=[.62,.63,.70];
export const trajes=[
  {id:'horizonte',nome:'Horizonte',texto:'A jaqueta roxa de sempre, gola alta e coturno.'},
  {id:'aurora',nome:'Aurora',texto:'Jaqueta branca com linhas de luz e tênis novo.'},
  {id:'moletom',nome:'Moletom lilás',texto:'Moletom largo, jeans e nenhuma pressa.'},
  {id:'pijama',nome:'Pijama',texto:'Para dormir... ou para um dia de preguiça.'}
];

// ---- cabelo em correntes de molas
const angulos=[-104,-76,-50,-25,0,25,50,76,104].map(g=>g*Math.PI/180);
const desenho=[[1.44,.205,.205,.000],[1.27,.285,.262,-.012],[1.08,.332,.292,-.022],[.90,.350,.298,-.030],[.74,.338,.284,-.034],[.60,.300,.250,-.030]];
const ponto=(g,i,k=1)=>{const [y,a,b,z]=desenho[i],lado=Math.abs(Math.sin(g));return [Math.sin(g)*a*k,y+.05*lado*smooth(1.2,.6,y),z-Math.cos(g)*b*k-.05*lado*smooth(1.35,1.05,y)]};
const cabecaBate=[{o:'head',p:[0,1.37,-.005],r:.205}],troncoBate=[{o:'chest',p:[0,1.02,-.005],o2:'spine',p2:[0,.86,0],r:.158},{o:'pelvis',p:[0,.70,-.01],r:.175}];
const bracos=[-1,1].flatMap(s=>{const l=s<0?'R':'L';return [{o:'arm'+l,p:[s*.215,1.0,0],o2:'forearm'+l,p2:[s*.30,.79,0],r:.065,tras:true}]});
export const cadeiasRachel=()=>[
  ...angulos.map((g,i)=>({nome:'juba'+i,pai:'head',pontos:desenho.map((_,k)=>ponto(g,k)),firmeza:6.0,solta:3.3,freio:.92,peso:2.0,inercia:.14,leve:true,dobra:.085,raio:.045,bate:[...cabecaBate,...troncoBate,...bracos]})),
  ...[-1,1].map(s=>({nome:'frente'+s,pai:'head',pontos:[[s*.200,1.40,.100],[s*.218,1.22,.130],[s*.212,1.06,.148],[s*.196,.93,.146]],firmeza:6.5,solta:4.2,freio:.95,peso:1.8,inercia:.13,dobra:.06,raio:.025,bate:[...cabecaBate,...troncoBate]})),
  {nome:'franja',pai:'head',pontos:[[0,1.56,.17],[0,1.44,.225],[0,1.36,.235]],firmeza:10,solta:7,freio:1,peso:.4,inercia:.18,dobra:.08,bate:[]}
];

export function cabeloRachel(rig){
  const cad=cadeiasRachel(),a=atelie(rig,cad),de=n=>cad.find(c=>c.nome===n),r=semente(57);
  const juba=(g,s)=>{
    let i=0;while(i<7&&g>angulos[i+1])i++;const f=clamp((g-angulos[i])/(angulos[i+1]-angulos[i]),0,1);
    return [...a.naMola(cad[i],s).map(([o,w])=>[o,w*(1-f)]),...a.naMola(cad[i+1],s).map(([o,w])=>[o,w*f])];
  };
  const tom=k=>[mix(.105,.345,k),mix(.070,.222,k),mix(.080,.208,k)],H=M.cabelo;
  // touca: fecha a cabeça por baixo das mechas
  a.aneis(Array.from({length:9},(_,i)=>[i/8,1]),{lados:34,mat:H,cor:tom(.10),peso:'head',fn:(q,g,i)=>{
    const c=Math.cos(g),y0=mix(1.470,1.20,smooth(.58,-.32,c)),y=mix(y0,1.622,i/8),[,rx,rz,z]=amostra(cranio,y),e=i?.017:.004;
    return [Math.sin(g)*(rx+e)*(i===8?.02:1),y+(i===8?.030:.012*i/8),z+c*(rz+e)*(i===8?.02:1)];
  }});
  // Uma mecha cacheada: desce pela juba girando em volta da própria linha.
  const mecha=(g,k,larg,fim,A,voltas,t0,t1)=>{
    const n=22,l=[],fase=r()*TAU,s=r()>.5?1:-1,base=curva(desenho.map((_,i)=>{const p=ponto(clamp(g+.05*Math.sin(i*1.7+fase),-1.9,1.9),i,mix(1,k,smooth(0,.4,i/5)));return p}),6),m=base.length-1;
    for(let i=0;i<=n;i++){
      const u=i/n,x=u*m*.999,j=Math.floor(x),f=x-j,p=base[j].map((v,c)=>mix(v,base[Math.min(m,j+1)][c],f)),q=A*smooth(.02,.30,u)*(1+.35*u),w=u*voltas*TAU*s+fase,cs=Math.cos(g),sn=Math.sin(g);
      const e=Math.cos(w)*q,d=Math.sin(w)*q,larg2=larg*(.62+.55*smooth(0,.3,u))*(1-smooth(.80,1,u)*.96);
      l.push([p[0]+sn*d+cs*e,p[1]+(u>.7?fim*(u-.7)/.3:0)+.35*A*Math.sin(w*1.0+1),p[2]-cs*d+sn*e,Math.max(.001,larg2),Math.max(.001,larg2*.66)]);
    }
    a.tubo(l,{lados:6,guia:[Math.cos(g),0,Math.sin(g)],mat:H,cor:(v,q)=>tom(mix(t0,t1,.5+.5*Math.sin(q[1]*voltas*TAU*s+fase+.6))*(.55+.45*smooth(0,.3,q[1]))),peso:(v,q)=>juba(g,clamp(q[1]*1.02,0,1))});
  };
  for(let i=0;i<15;i++)mecha(mix(-1.70,1.70,i/14)+.04*(r()-.5),.84,.066,-.02+.05*r(),.012,2.2,.02,.34);
  for(let i=0;i<20;i++)mecha(mix(-1.80,1.80,i/19)+.05*(r()-.5),1.0+.05*r(),.043+.008*r(),-.05+.12*r(),.021,3.4+.8*r(),.12,.70);
  for(let i=0;i<19;i++)mecha(mix(-1.86,1.86,(i+.5)/19)+.05*(r()-.5),1.10+.08*r(),.026+.008*r(),-.03+.16*r(),.026,4.4+1.2*r(),.30,1);
  // Alto da cabeça: mechas saem da risca, ondulam e terminam em pontas soltas, em alturas diferentes.
  for(const [n,fora,larg,base] of [[24,.024,.042,.05],[30,.042,.030,.22]])for(let i=0;i<n;i++){
    const g=mix(-2.42,2.42,i/(n-1))+.08*(r()-.5)+Math.PI,s=Math.sin(g),c=Math.cos(g),fimY=mix(1.17,1.36,r()),A=.010+.012*r(),f0=r()*TAU,sen=r()>.5?1:-1,w=larg*(.85+.3*r()),l=[];
    l.push([.018+s*.012,1.652,-.012+c*.012,w*.5,.012],[.014+s*.070,1.670+.010*r(),-.014+c*.074,w*.85,.018]);
    for(let k=1;k<=9;k++){
      const u=k/9,y=mix(1.592,fimY,u),[,rx,rz,z]=amostra(cranio,y),q=A*smooth(0,.4,u)*(1+u),a2=g+sen*(q*3.2*Math.sin(u*8.5+f0)),ff=fora+.030*u*u+q*Math.cos(u*8.5+f0)+(u>.85?.020*(u-.85)/.15:0),k2=w*[1,1.05,1.08,1.05,1,.92,.78,.55,.24,.001][k];
      l.push([Math.sin(a2)*(rx+ff),y+(k===9?.014:0),z+Math.cos(a2)*(rz+ff),Math.max(.001,k2),Math.max(.001,k2*.55)]);
    }
    const t=.45+.5*r();a.tubo(curva(l,2),{lados:6,guia:[c,0,-s],mat:H,cor:(v,q)=>tom(mix(base,t+base,smooth(.10,.80,q[1]))),peso:(v,q)=>{const k=smooth(.55,1,q[1]),h=clamp(Math.atan2(s,-c),-1.8,1.8);return [['head',1-k*.8],...juba(h,.14).map(([b,w])=>[b,w*k*.8])]}});
  }
  // Franja bagunçada: pontas que cruzam a testa sem tapar os olhos.
  const z=(X,Y,f)=>{const [,rx,rz,c]=amostra(cranio,clamp(Y,1.19,1.62));return c+Math.sqrt(Math.max(.02,1-(X/(rx+f))**2))*(rz+f-.009)},fr=de('franja');
  const franja=(x,fim,y,w,k,f,t)=>a.tubo(curva([[x*.42,1.640,z(x*.42,1.60,f)-.080,w*.7,.016],[x*.74,1.585,z(x*.74,1.565,f)-.006,w,.020],[x*.98,1.510,z(x*.98,1.50,f)+.010,w*1.1,.022],[mix(x,fim,.45)-t*.020,mix(1.49,y,.42),z(mix(x,fim,.45),mix(1.49,y,.42),f)+.012,w*.95,.018],[mix(x,fim,.85)+t*.013,mix(1.49,y,.80),z(fim,mix(1.49,y,.80),f)+.008,w*.58,.012],[fim+t*.020,y+.008,z(fim,y,f)+.013,w*.20,.005],[fim+t*.036,y+.012,z(fim,y,f)+.022,.001,.001]],3),
    {lados:7,mat:H,cor:(v,q)=>tom(mix(.08,k,smooth(.18,.80,q[1]))),peso:(v,q)=>{const k=smooth(.25,1,q[1])*.8;return [['head',1-k],...a.naMola(fr,q[1]).map(([o,w])=>[o,w*k])]}});
  for(const [x,fim,y,w,t] of [[-.182,-.214,1.250,.034,-1],[-.128,-.166,1.360,.035,1],[-.070,-.086,1.385,.034,-1],[-.012,-.022,1.372,.030,1],[.044,.066,1.392,.034,-1],[.100,.134,1.372,.035,1],[.172,.208,1.250,.034,1]])franja(x,fim,y,w,.60,.029,t);
  for(const [x,fim,y,w,t] of [[-.200,-.236,1.275,.024,-1],[-.150,-.204,1.330,.026,-1],[-.096,-.128,1.395,.026,1],[-.040,-.096,1.365,.024,-1],[.014,.030,1.350,.022,1],[.070,.112,1.398,.026,-1],[.126,.180,1.345,.025,1],[.192,.230,1.272,.024,1]])franja(x,fim,y,w,1,.043,t);
  // Mechas longas na frente dos ombros.
  for(const s of [-1,1]){
    const c=de('frente'+s);
    for(let i=0;i<6;i++){
      const d=i-2.5,f=r()*TAU,l=[],B=curva([[s*(.190+.004*d),1.49,.080+.016*d],[s*(.214+.006*d),1.34,.092+.020*d],[s*(.220+.009*d),1.20,.126+.014*d],[s*(.214+.012*d),1.06,.148+.008*d],[s*(.200+.016*d),.93+.03*Math.sin(i*4),.148]],5),m=B.length-1;
      for(let j=0;j<=m;j++){const u=j/m,w=u*3.6*TAU*(i%2?1:-1)+f,q=.016*smooth(.05,.35,u),g=.027*(1-smooth(.78,1,u)*.96)*(i%2?1:.8);l.push([B[j][0]+Math.cos(w)*q*s,B[j][1],B[j][2]+Math.sin(w)*q,Math.max(.001,g),Math.max(.001,g*.7)])}
      a.tubo(l,{lados:6,mat:H,cor:(v,q)=>tom((i%2?.80:.45)*(.6+.4*Math.sin(q[1]*22+f))),peso:(v,q)=>a.naMola(c,q[1])});
    }
  }
  // Brincos
  for(const s of [-1,1]){a.bola([s*.236,1.262,.012],[.008,.008,.008],{mat:M.metal,cor:prata,peso:'head',lados:6,voltas:4});a.tubo([[s*.240,1.250,.012,.003],[s*.242,1.215,.012,.0035]],{lados:5,mat:M.metal,cor:prata,peso:'head'});a.gema([s*.242,1.203,.012],[.008,.014,.008],{cor:[.62,.38,.95],peso:'head'})}
  return a.pronta();
}

// ---------------------------------------------------------------- roupas
const campo=(folga,teto)=>y=>{const f=bodyField(y,feminine);return (x,z)=>f(x,z)-(typeof folga==='function'?folga(x,y,z):folga)};
const onda=(x,k)=>Math.sin(x)*k;
const noBraco=(x,y)=>Math.abs(x)>.217-(y-.8)*.18;

export function trajeRachel(rig,partes,id){
  const cad=cadeiasRachel(),a=atelie(rig,cad),corpoPeso=a.pesoDoCorpo(MODELO),fino=silhueta(rig),nome=o=>rig.bones[o].id;
  const so=(re,falta)=>(v,l)=>{const q=l.filter(([o])=>re.test(nome(o)));return q.reduce((s,w)=>s+w[1],0)>.02?q:[[typeof falta==='function'?falta(v):falta,1]]};
  const tronco=so(/^(pelvis|spine|chest|neck|clavicle[LR])$/,'chest');
  // Cada perna da calça obedece só à perna dela; senão o pano liga as duas.
  const umaPerna=(v,lista)=>{const k=smooth(.60,.555,v[1]),outro=v[0]<0?/^(thigh|shin|foot|toes)L$/:/^(thigh|shin|foot|toes)R$/,l=lista.map(([o,w])=>[o,outro.test(nome(o))?w*(1-k):w]).filter(([o])=>!/^(arm|forearm|hand|finger|clavicle)/.test(nome(o)));return l.reduce((s,q)=>s+q[1],0)>.02?l:[[v[0]<0?'thighR':'thighL',1]]};
  const semAsa=(v,lista)=>{const x=Math.abs(v[0]),y=v[1],k=smooth(.985,.930,y),nb=noBraco(x,y),braco=o=>/^(arm|forearm|hand|clavicle)/.test(nome(o)),l=lista.map(([o,w])=>[o,w*(braco(o)===nb?1:1-k)]);return l.reduce((s,q)=>s+q[1],0)>.02?l:[['chest',1]]};
  const naFrente=(x,y,f=.013)=>{const g=Math.atan2(x,.10),ra=raioDe(feminine,g,y);return [Math.sin(g)*(ra+f),y,Math.cos(g)*(ra+f)]};
  const naPerna=(s,g,y,f)=>{const cx=s*.102,ra=Math.min(.14,raioDe(feminine,g*s,y,cx,-.005));return [cx+Math.sin(g*s)*(ra+f),y,-.005+Math.cos(g*s)*(ra+f)]};
  const calca=(cor,{folga=.012,barra=.07,topo=.775,mat=M.preto,boca=.012,joelho=.004}={})=>a.roupa(y=>{const f=bodyField(Math.max(y,.10),feminine),e=folga+boca*smooth(.36,.12,y)+.003*smooth(.60,.74,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.016-Math.abs(x)):f(x,z)-e},[-.25,.02,-.19],[.25,.82,.19],.0145,{modelo:MODELO,mat,peso:umaPerna,cor,
    corta:v=>Math.min(v[1]-barra,topo-v[1],.214-Math.abs(v[0])),
    desloca:v=>{const x=Math.abs(v[0])-.105,y=v[1],g=Math.atan2(x,v[2]);return smooth(.30,.12,y)*onda(y*112+g*1.5+Math.sin(g*2),.0075)+Math.exp(-(((y-.375)/.055)**2))*onda(y*100+g*1.3,joelho)+smooth(.56,.68,y)*onda(y*40+Math.abs(x)*60,.0022)}});
  const cinto=(y,h,cor,mat=M.couro,f=.028)=>a.aneis([[y,f-.012],[y+.003,f],[y+h-.003,f],[y+h,f-.012]],{lados:38,fecha:false,aberta:true,mat,cor,peso:v=>corpoPeso(v),fn:(q,g,i)=>{const yy=[y,y+.003,y+h-.003,y+h][i],ff=[f-.012,f,f,f-.012][i],ra=raioDe(feminine,g,y+h/2);return [Math.sin(g)*(ra+ff),yy,Math.cos(g)*(ra+ff)]}});
  const pe=(x,y,z,f,sola)=>{const u=Math.abs(x)-.106-.09*z,o=(b,c,A,B,C)=>(Math.sqrt((u/A)**2+((y-b)/B)**2+((z-c)/C)**2)-1)*Math.min(A,B,C),m=(p,q,k)=>{const h=Math.max(k-Math.abs(p-q),0);return Math.min(p,q)-h*h/(4*k)};
    const s=Math.max(m(o(.0,-.004,.084+sola,.060,.094+sola),o(.0,.112,.090+sola,.056,.146+sola),.03),y-.026,-y-.004);
    return m(Math.max(-y,m(m(o(.060,-.004,.078,.080,.080),o(.046,.070,.085,.064,.122),.03),o(.038,.162,.074,.050,.098),.03)-f),s,.004)};
  const calcado=({alto=.13,cor,sola=[.93,.93,.96],f=.006,s=.004,corSola})=>{
    const cano=y=>{const l=bodyField(Math.max(.06,y),feminine);return (x,z)=>y>.09?l(x,z)-.017:9};
    a.roupa(y=>{const c=cano(y);return (x,z)=>Math.max(Math.min(pe(x,y,z,f,s),c(x,z)),.010-Math.abs(x))},[-.235,-.03,-.13],[.235,alto+.03,.31],.0118,{modelo:MODELO,mat:M.couro,cor:v=>v[1]<.022?(corSola??sola):typeof cor==='function'?cor(v):cor,corta:v=>alto-v[1],
      peso:v=>{const l=v[0]<0?'R':'L',k=smooth(.095,.15,v[2]),c=smooth(.10,.16,v[1]);return [['foot'+l,(1-k)*(1-c)],['toes'+l,k*(1-c)],['shin'+l,c]]}});
  };
  const cadarco=(cor,y0,n,passo,z0=.088)=>{for(const s of [-1,1])for(let i=0;i<n;i++){const y=y0-i*passo,z=z0+(i>2?(i-2)*.018:0)+(y<.12?(.12-y)*.55:0);a.tubo([[s*.107-.024,y,z-.010,.0032],[s*.108,y+.006,z+.004,.0038],[s*.109+.024,y,z-.010,.0032]],{lados:5,mat:M.couro,cor,peso:y>.13?(s<0?'shinR':'shinL'):(s<0?'footR':'footL')})}};
  const colar=()=>{const p=[];for(let i=0;i<=16;i++){const g=mix(-1.5,1.5,i/16),y=1.065-.052*Math.cos(g)**2;const q=raioDe(feminine,g,Math.min(y,1.06))+.008;p.push([Math.sin(g)*Math.min(q,.125),y,Math.cos(g)*Math.min(q,.125),i%2?.0042:.0026])}a.tubo(p,{lados:5,mat:M.metal,cor:prata,peso:v=>corpoPeso(v)})};
  const ziper=(x,y0,y1,f,cor,mat=M.metal,e=.0036)=>{const p=[];for(let i=0;i<=12;i++){const q=naFrente(x,mix(y0,y1,i/12),f);p.push([...q,e])}a.tubo(p,{lados:5,mat,cor,peso:v=>corpoPeso(v)})};
  let visivel;

  if(id==='horizonte'){
    const preto=[.135,.122,.155],roxo=[.285,.190,.400],roxoE=[.165,.108,.240];
    // gola alta sem manga
    a.roupa(campo(.0095),[-.25,.72,-.19],[.25,1.15,.21],.0125,{modelo:MODELO,mat:M.preto,cor:preto,peso:tronco,corta:v=>Math.min(v[1]-.752,1.128-v[1],.148+(1.06-v[1])*.16*Number(v[1]<1.0)-Math.abs(v[0])+.02*smooth(1.0,.93,v[1])),desloca:v=>.0014*Math.sin(v[1]*165)});
    a.aneis([[1.092,.096],[1.100,.101],[1.128,.100],[1.152,.099],[1.158,.092]],{lados:26,fecha:false,aberta:true,mat:M.preto,cor:preto.map(c=>c*1.15),peso:[['neck',.75],['chest',.25]],fn:(q,g,i)=>[q[0],q[1]-.012*Math.cos(g),q[2]*1.0+.004]});
    calca([.128,.118,.142],{folga:.016,boca:.020,joelho:.007});
    a.afinar(fino);
    cinto(.742,.034,[.15,.13,.17]);
    {const z=raioDe(feminine,0,.758)*.86+.030,q=(x,y)=>[x,.759+y,z-.9*x*x,.0056],P=corpoPeso([0,.752,.12]);a.tubo([q(-.036,-.024),q(.036,-.024),q(.036,.024),q(-.036,.024),q(-.036,-.024)],{lados:5,mat:M.metal,cor:prata,peso:P});a.tubo([[-.034,.759,z+.004,.004],[.034,.759,z+.004,.004]],{lados:5,mat:M.metal,cor:prata,peso:P})}
    for(const s of [-1,1]){
      const l=s<0?'R':'L',P=(v)=>umaPerna(v,corpoPeso([clamp(v[0],-.18,.18),v[1],v[2]*.7]));
      // bolso de carga: bolsa, tampa e botão
      const bolso=(g0,g1,y0,y1,f0,f1,k)=>a.folha(8,6,(u,v,c)=>{const g=mix(g0,g1,u),y=mix(y1,y0,v),e=c?f0:f1*(1-.35*(2*u-1)**6-.35*(2*v-1)**6);return naPerna(s,g,y,e)},{mat:M.preto,cor:preto.map(c=>c*k),peso:P});
      bolso(.95,2.15,.430,.560,.010,.044,1.22);bolso(.90,2.20,.535,.578,.012,.053,1.45);
      for(const g of [1.25,1.85]){const p=naPerna(s,g,.552,.056);a.bola(p,[.006,.006,.006],{mat:M.metal,cor:prata,lados:6,voltas:4,peso:P(p)})}
      // tira solta do cinto
      a.folha(2,8,(u,v,c)=>{const g=1.55+.10*(u-.5)*2+.12*v,y=mix(.735,.395,v);return naPerna(s,g,y,.058+.020*v+(c?0:.004))},{mat:M.couro,cor:(v,q)=>q[1]>.93?[.55,.55,.62]:roxo.map(c=>c*1.0),peso:(v)=>P(v)});
    }
    // jaqueta caída: mangas bufantes, costas soltas e gola enrolada nos cotovelos
    a.marcar();
    a.roupa(campo((x,y)=>.030+.016*Math.exp(-(((y-.74)/.045)**2))+.010*Math.exp(-(((y-.88)/.05)**2))),[-.47,.655,-.17],[.47,1.0,.19],.0150,{modelo:MODELO,mat:M.preto,cor:v=>v[1]<.712?roxoE.map(c=>c*1.3):roxo,peso:so(/^(arm|forearm|hand)[LR]$/,v=>v[0]<0?'forearmR':'forearmL'),
      corta:v=>Math.min(v[1]-.692,.955-.10*smooth(.02,.09,v[2])-v[1],Math.abs(v[0])-(.226-(v[1]-.8)*.10)),desloca:v=>{const g=Math.atan2(v[2],Math.abs(v[0])-.29);return onda(v[1]*88+g*2.2,.0085)+onda(v[1]*41-g*3,.005)}});
    for(const s of [-1,1]){const l=s<0?'R':'L';// punho de malha
      a.tubo([[s*.338,.684,.010,.050,.046],[s*.334,.692,.010,.056,.052],[s*.329,.714,.007,.058,.054],[s*.326,.722,.006,.050,.047]],{lados:14,guia:[1,0,0],mat:M.preto,cor:roxoE,peso:'forearm'+l});
      a.tubo([[s*.325,.905,.050,.0036],[s*.345,.85,.058,.0036],[s*.362,.79,.052,.0036]],{lados:5,mat:M.metal,cor:prata,peso:v=>v[1]>.86?'arm'+l:'forearm'+l});}
    const costa=(g,y)=>{const ra=raioDe(feminine,g,clamp(y,.70,.99)),at=Math.abs(Math.sin(g));return Math.min(ra,.168-.02*at)};
    a.folha(46,12,(u,v,c)=>{const g=mix(.92,TAU-.92,u),h=Math.abs(g-Math.PI)/Math.PI,topo=mix(1.000,.930,smooth(.2,.62,h)),y=mix(topo,.690+.02*Math.sin(g*3),v),f=.034+.032*smooth(0,.7,v)*(1-.4*smooth(.85,1,v))+.007*Math.sin(g*9+v*5)*smooth(.1,.6,v)-(c?.007:0),ra=costa(g,y)+f;return [Math.sin(g)*ra*1.02,y,Math.cos(g)*ra]},
      {mat:M.preto,cor:(v,q)=>q[1]>.90?roxoE.map(c=>c*1.3):roxo,peso:(v,q)=>{const y=v[1],k=smooth(.74,.90,y);return [['spine',(1-k)*.8],['chest',k],['pelvis',(1-k)*.2]]}});
    {const L=[];for(let i=0;i<=26;i++){const u=i/26,g=mix(.70,TAU-.70,u),h=Math.abs(g-Math.PI)/Math.PI,lado=smooth(.30,.62,h),fr=smooth(.62,.80,h);L.push([Math.sin(g)*mix(.175,.345,lado)*mix(1,.92,fr),mix(1.010,.945,lado)-.030*fr,Math.cos(g)*mix(.185,.105,lado)+.010,.034,.026])}
      a.tubo(curva(L,2),{lados:8,guia:[0,1,0],mat:M.preto,cor:(v,q)=>roxo.map(c=>c*(1.12+.12*Math.sin(q[1]*60))),peso:v=>{const k=smooth(.20,.30,Math.abs(v[0])),l=v[0]<0?'R':'L';return [['chest',1-k],['arm'+l,k*.8],['forearm'+l,k*.2]]}});}
    a.marcar();colar();
    calcado({alto:.275,cor:[.120,.105,.130],sola:[.085,.075,.095],f:.010,s:.008});cadarco([.42,.40,.46],.245,8,.021,.074);
    a.afinar(fino);
    visivel=(x,y,z)=>(Math.abs(x)>.150&&y>.93)||y>1.10||(Math.abs(x)>.25&&y<.70)||(Math.abs(x)>.22&&y>.84);
  }else if(id==='aurora'){
    const branco=[.930,.930,.985],escuro=[.125,.112,.165],luz=[.68,.42,1],azul=[.35,.80,1];
    a.roupa(campo((x,y)=>noBraco(x,y)?.021+.006*Math.exp(-(((y-.73)/.03)**2)):.022+.012*Math.exp(-(((y-.785)/.028)**2))),[-.44,.665,-.19],[.44,1.15,.22],.0135,{modelo:MODELO,mat:M.pano,cor:v=>{const x=Math.abs(v[0]);return x>.17&&v[1]>.985||(x<.20&&v[1]<.80&&v[1]>.70)?escuro:x>.24&&v[1]<.716?escuro:branco},peso:semAsa,
      corta:v=>{const x=Math.abs(v[0]);return Math.min(v[1]-(x>.222?.700:.752),1.118-v[1])},desloca:v=>{const x=Math.abs(v[0]),y=v[1],c=smooth(.225,.25,x);return c*(onda(y*92+v[2]*20,.0045)*Math.exp(-(((y-.865)/.06)**2))+onda(y*50,.0016))+(1-c)*onda(y*58+x*24,.0018)}});
    a.aneis([[1.080,.112],[1.098,.122],[1.140,.120],[1.168,.122],[1.172,.114]],{lados:28,fecha:false,aberta:true,mat:M.pano,cor:branco,peso:[['neck',.55],['chest',.45]],fn:(q,g,i)=>[q[0],q[1]-.018*Math.cos(g)*(i>1),q[2]+.006]});
    calca(escuro,{folga:.006,boca:.001,joelho:.002,barra:.085});
    a.afinar(fino);
    ziper(0,.765,1.085,.022,[.55,.56,.64]);
    for(const s of [-1,1]){
      const l=s<0?'R':'L';
      a.tubo(curva([[.050,1.075],[.066,1.02],[.092,.95],[.088,.88],[.070,.80]].map(([x,y])=>[...naFrente(s*x,y,.0255),.0044]),3),{lados:5,mat:M.neon,cor:luz,peso:v=>corpoPeso(v)});
      a.tubo(curva([[s*.232,1.035,.052,.0042],[s*.268,.97,.070,.0042],[s*.296,.88,.072,.0042],[s*.322,.80,.070,.0042],[s*.338,.725,.062,.0042]],3),{lados:5,mat:M.neon,cor:azul,peso:v=>semAsa([s*.29,v[1],0],corpoPeso([s*mix(.33,.22,smooth(.70,1.03,v[1])),v[1],0]))});
      a.tubo(curva([.74,.62,.50,.38,.26,.12].map(y=>[...naPerna(s,1.55,y,.010),.0046]),3),{lados:5,mat:M.neon,cor:luz,peso:v=>umaPerna(v,corpoPeso([s*.15,v[1],0]))});
    }
    a.afinar(fino);colar();
    calcado({alto:.128,cor:v=>v[2]>.17?escuro:branco,sola:branco,corSola:[.80,.62,1],f:.008,s:.007});cadarco([.70,.72,.85],.118,4,.012,.060);
    a.afinar(fino);
    visivel=(x,y,z)=>(Math.abs(x)>.26&&y<.712)||y>1.10||(y<.14&&y>.09);
  }else if(id==='moletom'){
    const lilas=[.780,.690,.930],escuro=[.640,.545,.800],jeans=[.300,.350,.500];
    a.roupa(campo((x,y)=>noBraco(x,y)?.030+.014*Math.exp(-(((y-.735)/.030)**2)):.036+.012*Math.exp(-(((y-.745)/.035)**2))),[-.46,.645,-.22],[.46,1.15,.25],.0148,{modelo:MODELO,mat:M.pano,cor:v=>{const x=Math.abs(v[0]);return x>.24&&v[1]<.722||x<.24&&v[1]<.708?escuro:lilas},peso:semAsa,
      corta:v=>{const x=Math.abs(v[0]);return Math.min(v[1]-(x>.232?.700:.672),1.116-v[1])},desloca:v=>{const x=Math.abs(v[0]),y=v[1],c=smooth(.225,.25,x);return c*onda(y*84+v[2]*24,.0065)*(.4+.6*Math.exp(-(((y-.86)/.07)**2)))+(1-c)*(onda(y*46+x*30+v[2]*22,.0040)*smooth(.98,.80,y))}});
    // capuz dobrado nas costas
    a.aneis([[1.075,.122],[1.095,.142],[1.125,.150],[1.150,.140],[1.158,.120],[1.140,.108]],{lados:30,fecha:false,aberta:true,mat:M.pano,cor:(v,q)=>q[1]>.7?escuro:lilas,peso:[['chest',.75],['neck',.25]],fn:(q,g,i)=>{const t=smooth(.2,-1,Math.cos(g));return [q[0]*(1+.10*t),q[1]-.030*Math.cos(g)*(i>1)+.012*t,q[2]*(1+.38*t)+.004]}});
    a.folha(12,8,(u,v,c)=>{const x=mix(-.098,.098,u)*mix(.72,1,v),y=mix(.845,.735,v);return naFrente(x,y,(c?.034:.050)-.010*(2*u-1)**6)},{mat:M.pano,cor:lilas.map(c=>c*.93),peso:v=>corpoPeso(v)});
    for(const s of [-1,1])a.tubo(curva([[s*.040,1.068],[s*.046,1.02],[s*.042,.965]].map(([x,y])=>[...naFrente(x,y,.040),.0042]),3),{lados:5,mat:M.pano,cor:[.97,.96,1],peso:v=>corpoPeso(v)});
    {// planeta do Horizon no peito
      const c=naFrente(0,.955,.040);a.bola(c,[.026,.026,.010],{mat:M.pano,cor:[.46,.32,.78],peso:corpoPeso(c),lados:14,voltas:6});const L=[];for(let i=0;i<=20;i++){const g=i/20*TAU;L.push([c[0]+Math.cos(g)*.044,c[1]+Math.sin(g)*.010+Math.cos(g)*.012,c[2]+.007+Math.sin(g)*-.010,.0030])}a.tubo(L,{lados:5,mat:M.pano,cor:[.98,.93,1],peso:corpoPeso(c)})}
    calca(v=>v[1]<.115?jeans.map(c=>c*1.45):jeans,{folga:.013,boca:.010,mat:M.pano,joelho:.005,barra:.085});
    a.afinar(fino);
    calcado({alto:.120,cor:v=>v[2]>.175?[.96,.96,1]:[.90,.86,.98],f:.007,s:.006});cadarco([.62,.50,.86],.114,4,.012,.058);
    a.afinar(fino);
    visivel=(x,y)=>(Math.abs(x)>.27&&y<.712)||y>1.09;
  }else{
    const preto=[.150,.135,.175],roxo=[.420,.265,.610],branco=[.95,.93,1];
    // regatinha preta com alças e short solto com cordão
    const decote=(x,z)=>z>0?1.012+.020*smooth(.03,.12,Math.abs(x)):1.000;
    a.roupa(campo(.0105),[-.25,.72,-.19],[.25,1.09,.21],.0125,{modelo:MODELO,mat:M.preto,cor:preto,peso:tronco,corta:v=>Math.min(v[1]-.748,decote(v[0],v[2])-v[1],.156+(1.0-v[1])*.24-Math.abs(v[0])),desloca:v=>onda(v[1]*52+v[0]*26,.0022)*smooth(.98,.84,v[1])});
    a.roupa(y=>{const f=bodyField(y,feminine),e=.016+.016*smooth(.62,.47,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.012-Math.abs(x)):f(x,z)-e},[-.26,.43,-.20],[.26,.82,.20],.0145,{modelo:MODELO,mat:M.pano,cor:v=>v[1]<.492||v[1]>.758?branco:roxo,peso:umaPerna,corta:v=>Math.min(v[1]-.478,.776-v[1],.225-Math.abs(v[0])),desloca:v=>onda(v[1]*44+Math.atan2(v[0],v[2])*6,.0032)*smooth(.75,.55,v[1])});
    a.afinar(fino);
    for(const s of [-1,1])a.tubo(curva([[s*.096,1.020,.118,.0085,.004],[s*.104,1.072,.070,.0085,.004],[s*.106,1.092,.0,.0085,.004],[s*.100,1.060,-.066,.0085,.004],[s*.090,.995,-.104,.0085,.004]],3),{lados:6,guia:[1,0,0],mat:M.preto,cor:preto,peso:[['chest',.8],[s<0?'clavicleR':'clavicleL',.2]]});
    {const c=naFrente(0,.765,.010),P=corpoPeso([0,.765,.12]);for(const s of [-1,1]){a.tubo(curva([[0,.765,c[2],.0038],[s*.022,.778,c[2]+.006,.0038],[s*.034,.766,c[2]+.004,.0038],[s*.010,.762,c[2]+.004,.0038]],3),{lados:5,mat:M.pano,cor:branco,peso:P});a.tubo(curva([[0,.765,c[2]+.004,.0036],[s*.014,.735,c[2]+.010,.0036],[s*.020,.700,c[2]+.012,.0040]],3),{lados:5,mat:M.pano,cor:branco,peso:P})}}
    colar();a.afinar(fino);
    visivel=(x,y)=>Math.abs(x)>.150&&y>.90||Math.abs(x)>.205||y>.985||y<.515;
  }
  const modelo=partes.corpo,corpo={...modelo,positions:modelo.positions.slice(),normals:modelo.normals.slice()};
  fino(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
  const vis=peleAVista(modelo,visivel);
  return compactar(a.pronta(),[peca.corpo({...corpo,indices:vis.indices},PELE)]);
}
export const cabecaRachel=(rig,partes)=>compactar(cabeloRachel(rig),[peca.cabeca(partes.cabeca,PELE),peca.olhos(partes.olhos,OURO)]);
