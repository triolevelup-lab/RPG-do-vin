// O povo da cidade: oito moldes leves sobre as duas bases do Character Engine. Pele,
// cabelo, roupa e detalhes saem de uma paleta, então cada molde vira dezenas de pessoas.
import {bodyField,feminine,shape,headField,makeHead} from '../laboratorio/modules/body.mjs';
import {surface,mesh} from '../laboratorio/geometry/mesh.mjs';
import {bind} from '../laboratorio/deformation/skin.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {curva,atelie,peleAVista,semente} from '../corpo/atelie.mjs';
import {raioDe} from '../corpo/medidas.mjs';
import {silhueta,FORMAS} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar} from './aparencia.mjs';
import {P,k} from './fatias.mjs';
import {maisGente} from './vizinhanca.mjs';

const TAU=Math.PI*2;
export const daRua=['marina','lia','nina','bia','caio','davi','otto'];
export const moldes=[...daRua,'robo','motoqueiro',...Object.keys(maisGente)];
const HOMENS=new Set(['caio','davi','otto','motoqueiro','ivo','gael','byteM','byteN','guarda','chef']);
export const ehHomem=m=>HOMENS.has(m);

export function olhosLeves(rig,base,n=7){
  const [cx,cy,rx,ry]=base.eye,p=[],t=[],uv=[];
  for(const s of [-1,1]){const o=p.length/3;for(let j=0;j<=n;j++){const v=j/n*2-1,y=cy+ry*v,f=headField(y,base);for(let i=0;i<=n;i++){const u=i/n*2-1,x=cx*s+rx*u;let a=0,b=.26;for(let q=0;q<13;q++){const z=(a+b)/2;if(f(x,z)<0)a=z;else b=z}p.push(x,y,b+.004);uv.push(i/n,j/n);const c=o+(n+1)*j+i;if(i*j)t.push(c-n-2,c-n-1,c,c-n-2,c,c-1)}}}
  const m=mesh('eyes',p,t,'eyes');m.shapeId=base.id;m.uvs.set(uv);return bind(m,rig,'head');
}
// Régua, linha e tesoura de quem veste gente. "cadeias" são as molas do cabelo e "fino" diminui o
// tamanho da malha: 1 para o povo da rua, perto de .5 para quem aparece de perto.
export function ferramentas(rig,base,{cadeias=[],fino=1}={}){
  const a=atelie(rig,cadeias),homem=base.id==='base-02',peso=a.pesoDoCorpo(base.id),nome=o=>rig.bones[o].id,H=M.cabelo,r=semente(homem?91:33);
  const cab=(g,y,f=0,cz=-.012)=>{const F=headField(y,base),s=Math.sin(g),c=Math.cos(g);let i=0,b=.30;for(let q=0;q<13;q++){const m=(i+b)/2;if(F(s*m,cz+c*m)<0)i=m;else b=m}return [s*(b+f),y,cz+c*(b+f)]};
  const T={a,homem,peso,cab,r,base,campoDoCorpo:y=>bodyField(y,base)};
  const noBraco=(x,y)=>Math.abs(x)>.217-(y-.8)*.18;
  const semAsa=(v,l)=>{const x=Math.abs(v[0]),y=v[1],q=smooth(.985,.930,y),nb=noBraco(x,y),L=l.map(([o,w])=>[o,w*(/^(arm|forearm|hand|clavicle)/.test(nome(o))===nb?1:1-q)]);return L.reduce((s,q)=>s+q[1],0)>.02?L:[['chest',1]]};
  const umaPerna=(v,l)=>{const q=smooth(.60,.555,v[1]),re=v[0]<0?/^(thigh|shin|foot|toes)L$/:/^(thigh|shin|foot|toes)R$/,L=l.map(([o,w])=>[o,re.test(nome(o))?w*(1-q):w]).filter(([o])=>!/^(arm|forearm|hand|clavicle)/.test(nome(o)));return L.reduce((s,q)=>s+q[1],0)>.02?L:[[v[0]<0?'thighR':'thighL',1]]};
  T.semAsa=semAsa;T.umaPerna=umaPerna;
  const campo=f=>y=>{const F=bodyField(y,base);return (x,z)=>F(x,z)-(typeof f==='function'?f(x,y,z):f)};
  // limite: recorte extra (positivo onde o tecido existe). Duas chamadas com recortes opostos dão uma costura limpa entre duas cores.
  T.tronco=({manga=.70,barra=.752,gola=homem?1.165:1.115,folga=.022,cor=k(P.cima),mat=M.pano,punho,barraCor,h=.030*fino,franze=.004,limite})=>a.roupa(campo((x,y)=>(typeof folga==='function'?folga(x,y):folga)+(noBraco(x,y)?0:.008*Math.exp(-(((y-barra-.03)/.03)**2)))),[-.46,.64,-.24],[.46,homem?1.22:1.17,.26],h,{modelo:base.id,mat,peso:semAsa,
    cor:v=>{const x=Math.abs(v[0]);return punho&&x>.24&&v[1]<manga+.022?punho:barraCor&&x<.24&&v[1]<barra+.035?barraCor:typeof cor==='function'?cor(v):cor},
    corta:v=>Math.min(v[1]-(Math.abs(v[0])>.228?manga:barra),gola-v[1],limite?limite(v):1),desloca:v=>franze*Math.sin(v[1]*74+v[2]*22+v[0]*18)*smooth(1.02,.9,v[1])});
  T.calca=({cor=k(P.baixo),folga=.012,boca=.012,barra=.08,topo=.778,mat=M.pano,h=.029*fino})=>a.roupa(y=>{const f=bodyField(Math.max(y,.10),base),e=folga+boca*smooth(.38,.12,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.014-Math.abs(x)):f(x,z)-e},[-.26,.02,-.20],[.26,.83,.20],h,{modelo:base.id,mat,peso:umaPerna,cor,corta:v=>Math.min(v[1]-barra,topo-v[1],.224-Math.abs(v[0])),desloca:v=>.004*Math.sin(v[1]*62+v[0]*30)});
  // Saia, casaco comprido: tecido que cai do quadril e acompanha as pernas. "colo":[atrás,na frente em cima,na
  // frente na barra,canela] é para quem senta de saia: os três primeiros dizem quanto o pano segue as coxas, e o
  // quarto quanto a barra da frente cai junto da canela. O resto fica com o quadril, e é ele que deita o pano no colo.
  // Nessa saia a emenda do tecido fica atrás, onde nada a puxa para os lados.
  T.pano=({de,ate,abre=.10,cor,mat=M.pano,pregas=0,folga=.03,abertura=0,lados=30,anel=5,colo,volta=colo?Math.PI:0})=>a.folha(lados,anel,(u,v,c)=>{
    const g=volta+mix(abertura,TAU-abertura,u),y=mix(de,ate,v),r0=raioDe(base,g,clamp(y,.70,1.0)),q=raioDe(base,g,.72),f=Math.max(r0,mix(r0,q,smooth(0,.3,v)))+folga+abre*v**1.2+(pregas?.012*v*Math.sin(g*pregas):.008*v*Math.sin(g*5))-(c?.008:0);
    return [Math.sin(g)*f,y,Math.cos(g)*f*.96];
  },{mat,cor,peso:(v,q)=>{const y=v[1],s=smooth(-.09,.09,v[0]),t=smooth(.74,.92,y);if(!colo){const b=smooth(.72,.40,y)*.62;return [['pelvis',(1-b)*(1-t)],['spine',t*.5],['chest',t*.5],['thighL',b*s],['thighR',b*(1-s)]]}
    const f=smooth(-.45,.45,Math.cos(volta+mix(abertura,TAU-abertura,q[0]))),k=clamp((.60-y)/(.60-ate),0,1),b=smooth(.750,.625,y)*mix(colo[0],mix(colo[1],colo[2],k),f),c=f*colo[3]*k**1.4;return [['pelvis',(1-b)*(1-t)],['spine',t],['thighL',(b-c)*s],['thighR',(b-c)*(1-s)],['shinL',c*s],['shinR',c*(1-s)]]}});
  // Um pé de cada vez: juntos, a malha larga costurava um calcanhar no outro.
  T.sapato=({alto=.125,cor=k(P.pe),sola=k(0,1.15),f=.006,h=.0265*fino,mat=M.couro})=>{
    for(const s of [-1,1])a.roupa(y=>{const l=bodyField(Math.max(.05,y),base);return (x,z)=>{const u=x*s-.106-.09*z,o=(b,c,A,B,C)=>(Math.sqrt((u/A)**2+((y-b)/B)**2+((z-c)/C)**2)-1)*Math.min(A,B,C);return Math.max(-y-.004,Math.min(o(.050,.0,.080,.085,.085),o(.040,.075,.088,.062,.128),o(.034,.150,.082,.050,.090),y>.08?Math.max(l(x,z)-.016,-x*s):9)-f,.006-x*s)}},[s<0?-.24:-.03,-.03,-.13],[s<0?.03:.24,alto+.04,.30],h,{modelo:base.id,mat,cor:v=>v[1]<.022?sola:cor,corta:v=>alto-v[1],peso:v=>{const l=s<0?'R':'L',q=smooth(.095,.15,v[2]),c=smooth(.10,.16,v[1]);return [['foot'+l,(1-q)*(1-c)],['toes'+l,q*(1-c)],['shin'+l,c]]}});
  };
  T.gola=(y0,y1,r0,r1,cor,mat=M.pano,cai=.020)=>a.aneis([[y0,r0],[(y0+y1)/2,(r0+r1)/2+.008],[y1,r1],[y1+.004,r1-.012]].map(([y,r])=>homem?[y+.028,r*1.08]:[y,r]),{lados:18,fecha:false,aberta:true,mat,cor,peso:[['neck',.55],['chest',.45]],fn:(q,g,i)=>[q[0],q[1]-cai*Math.cos(g)*(i>1),q[2]+.004]});
  T.capuz=cor=>a.aneis([[1.070,.120],[1.095,.146],[1.130,.150],[1.155,.128],[1.140,.106]].map(([y,r])=>homem?[y+.035,r*1.12]:[y,r]),{lados:18,fecha:false,aberta:true,mat:M.pano,cor,peso:[['chest',.75],['neck',.25]],fn:(q,g,i)=>{const t=smooth(.2,-1,Math.cos(g));return [q[0]*(1+.10*t),q[1]-.030*Math.cos(g)*(i>1)+.012*t,q[2]*(1+.40*t)]}});
  T.frente=(x,y,f)=>{const g=Math.atan2(x,.10),q=raioDe(base,g,y);return [Math.sin(g)*(q+f),y,Math.cos(g)*(q+f)]};
  T.cinto=(y,h,cor,f=.028)=>a.aneis([[y,f-.012],[y,f],[y+h,f],[y+h,f-.012]],{lados:20,fecha:false,aberta:true,mat:M.couro,cor,peso:v=>peso(v),fn:(q,g,i)=>{const e=raioDe(base,g,y+h/2)+[f-.012,f,f,f-.012][i];return [Math.sin(g)*e,q[1],Math.cos(g)*e]}});
  // Lapelas e camisa por baixo de um casaco aberto
  T.camisa=(cor,larg=.050,de=1.10,ate=.765,f=.030)=>a.folha(4,7,(u,v,c)=>{const y=mix(de,ate,v),x=mix(-1,1,u)*larg*(1.15-.35*v);return T.frente(x,y,f-(c?.008:0))},{mat:M.pano,cor,peso:v=>peso(v)});
  T.lapela=(cor,x0=.055,f=.034)=>{for(const s of [-1,1])a.folha(2,8,(u,v,c)=>{const y=mix(1.09,.775,v),x=s*(x0+.004+u*mix(.050,.018,v)-.012*v);return T.frente(x,y,f+.004-(c?.010:0))},{mat:M.pano,cor,peso:v=>peso(v)})};
  // Mão simples: palma com dedos juntos e o polegar.
  T.maos=(cor=k(P.pele),mat=M.pele)=>{for(const s of [-1,1]){const l=s<0?'R':'L';
    a.tubo([[s*.334,.700,.010,.030,.030],[s*.343,.672,.012,.036,.024],[s*.352,.640,.016,.041,.023],[s*.360,.605,.022,.037,.021],[s*.366,.572,.026,.026,.017],[s*.369,.556,.028,.010,.008]],{lados:7,guia:[0,0,1],mat,cor,peso:'hand'+l});
    a.tubo([[s*.340,.655,.040,.014],[s*.338,.630,.060,.015],[s*.340,.604,.068,.012],[s*.341,.592,.070,.004]],{lados:5,mat,cor,peso:'hand'+l})}};
  // ---- cabelo
  const C=(l=1)=>k(P.cabelo,l);
  T.touca=(frente,tras,f=.020,topo=.034)=>a.aneis(Array.from({length:8},(_,i)=>[i/7,1]),{lados:22,mat:H,cor:C(.88),peso:'head',fn:(q,g,i)=>{const c=Math.cos(g),y0=mix(frente,tras,smooth(.62,-.30,c)),y=mix(y0,1.612,i/7);if(i===7)return [Math.sin(g)*.004,1.624+topo,-.014+c*.004];const e=cab(g,y,i?f:.004);return [e[0],y+topo*(i/7)**2,e[2]]}});
  // mecha colada na cabeça, do alto até a ponta; g=0 é a frente
  T.mecha=(g,fim,w,{f=.030,curva:cv=0,solta=0,l=1,topo=1.575,ombro=0}={})=>{
    const n=6,L=[[Math.sin(g)*.030,1.650,-.014+Math.cos(g)*.030,w*.5,.012]];
    for(let i=1;i<=n;i++){const u=i/n,y=mix(topo,fim,u),e=cab(g+cv*u*u,Math.max(1.20,y),f+solta*u*u);L.push([e[0]*(1+ombro*smooth(1.2,1.0,y)),y+(i===n?.012:0),e[2],Math.max(.001,w*[0,1,1.1,1.05,.9,.58,.06][i]),Math.max(.001,.42*w*[0,1,1.1,1.05,.9,.6,.06][i])])}
    a.tubo(L,{lados:5,guia:[Math.cos(g),0,-Math.sin(g)],mat:H,cor:(v,q)=>C(l*mix(.80,1.12,smooth(.05,.8,q[1]))),peso:v=>{const t=smooth(1.18,1.02,v[1]);return [['head',1-t*.75],['chest',t*.75]]}});
  };
  T.franja=(lista,f=.036,w=.040)=>{for(const [x,fim,y,l=1] of lista)a.tubo(curva([[x*.45,1.640,.075,w*.7,.014],[x*.85,1.560,cab(Math.atan2(x*.85,.2),1.56,f)[2],w,.020],[mix(x,fim,.5),mix(1.55,y,.55),cab(Math.atan2(mix(x,fim,.5),.2),mix(1.55,y,.55),f+.006)[2],w*.95,.018],[fim,y,cab(Math.atan2(fim,.2),y,f)[2],.002,.002]],2),{lados:5,mat:H,cor:(v,q)=>C(l*mix(.82,1.15,smooth(.1,.8,q[1]))),peso:'head'})};
  T.C=C;return T;
}
const cabeca=(T,g,y,f)=>T.cab(g,y,f);
// ---- cada molde
const fazer={
  ...maisGente,
  marina(T){const {a}=T;// cabelo liso comprido, jaqueta curta aberta e saia de pregas
    T.touca(1.475,1.22);for(let i=0;i<13;i++){const g=mix(.75,TAU-.75,i/12);T.mecha(g,mix(.93,1.0,T.r()),.062,{f:.030,solta:.040,l:.92+.2*T.r()})}for(let i=0;i<9;i++)T.mecha(mix(.9,TAU-.9,(i+.5)/9),mix(.98,1.12,T.r()),.040,{f:.044,solta:.045,l:1.12});
    for(const s of [-1,1])T.mecha(s*.86,1.02,.042,{f:.030,solta:.01});T.franja([[-.15,-.20,1.30],[-.09,-.13,1.385],[-.02,-.05,1.39,1.1],[.05,.05,1.392],[.11,.14,1.375,1.1],[.16,.205,1.30]]);
    T.tronco({barra:.80,folga:.030,punho:k(P.extra),barraCor:k(P.cima,.8)});T.camisa(k(P.extra,1.1),.058,1.10,.79,.046);T.gola(1.085,1.145,.112,.128,k(P.cima));
    T.pano({de:.775,ate:.500,abre:.085,pregas:14,cor:(v,q)=>k(P.baixo,q[1]>.86?.72:1),lados:42,anel:4,folga:.020});T.calca({folga:.006,boca:0,cor:k(P.pe,.62),barra:.10});T.cinto(.752,.030,k(P.extra,.8),.034);T.sapato({alto:.22});return (x,y)=>y>1.09||Math.abs(x)>.30&&y<.71},
  lia(T){const {a}=T;// rabo de cavalo, moletom e legging
    T.touca(1.480,1.24,.022);for(let i=0;i<12;i++)T.mecha(mix(.85,TAU-.85,i/11),mix(1.30,1.42,T.r()),.052,{f:.030,l:.95+.2*T.r()});T.franja([[-.14,-.21,1.27],[-.08,-.15,1.37],[.0,-.06,1.40,1.1],[.07,.10,1.39],[.13,.205,1.27,1.1]]);
    a.tubo(curva([[0,1.56,-.17,.030,.030],[0,1.60,-.245,.058,.050],[0,1.50,-.315,.082,.062],[0,1.33,-.335,.086,.060],[0,1.16,-.315,.066,.046],[0,1.02,-.290,.004,.004]],2),{lados:8,mat:M.cabelo,cor:(v,q)=>T.C(mix(.85,1.15,q[1])),peso:'head'});for(const s of [-1,1])a.tubo(curva([[s*.03,1.56,-.22,.030],[s*.075,1.44,-.300,.036],[s*.085,1.26,-.320,.032],[s*.060,1.09,-.300,.003]],2),{lados:5,mat:M.cabelo,cor:T.C(1.15),peso:'head'});a.aneis([[1.565,.046],[1.590,.046]],{lados:10,mat:M.pano,cor:k(P.extra),peso:'head',fn:q=>[q[0],q[1],q[2]-.212]});
    T.tronco({barra:.68,folga:.034,punho:k(P.cima,.8),barraCor:k(P.cima,.8),franze:.006});T.capuz(k(P.cima,.92));a.folha(6,4,(u,v,c)=>T.frente(mix(-.10,.10,u)*mix(.75,1,v),mix(.85,.74,v),(c?.036:.050)),{mat:M.pano,cor:k(P.cima,.88),peso:v=>T.peso(v)});for(const s of [-1,1])a.tubo([[...T.frente(s*.04,1.06,.042),.005],[...T.frente(s*.042,.965,.044),.005]],{lados:4,mat:M.pano,cor:k(P.extra,1.1),peso:v=>T.peso(v)});
    T.calca({folga:.007,boca:0,cor:k(P.baixo)});T.sapato({alto:.115});return (x,y)=>y>1.09||Math.abs(x)>.30&&y<.71},
  nina(T){const {a}=T;// chanel e casaco comprido com cinto
    T.touca(1.475,1.21,.024);for(let i=0;i<14;i++)T.mecha(mix(.70,TAU-.70,i/13),mix(1.150,1.180,T.r()),.060,{f:.034,solta:.022,l:.92+.22*T.r()});T.franja([[-.16,-.205,1.285],[-.10,-.13,1.372],[-.04,-.065,1.366,1.1],[.02,.0,1.366],[.08,.075,1.368,1.1],[.13,.145,1.372],[.17,.205,1.285]]);
    T.tronco({barra:.745,folga:.030,punho:k(P.cima,.78)});T.pano({de:.785,ate:.330,abre:.075,abertura:.22,cor:(v,q)=>k(P.cima,q[1]>.93?.8:.96),lados:26,anel:6,folga:.030});T.cinto(.755,.036,k(P.extra),.044);T.gola(1.075,1.160,.118,.142,k(P.cima,1.08),M.pano,.036);T.lapela(k(P.cima,1.12),.018,.034);
    T.calca({folga:.008,boca:.002,cor:k(P.baixo)});T.sapato({alto:.24});return (x,y)=>y>1.09||Math.abs(x)>.30&&y<.71},
  bia(T){const {a}=T;// coque, camiseta larga e bolsa atravessada
    T.touca(1.480,1.24,.022);for(let i=0;i<12;i++)T.mecha(mix(.80,TAU-.80,i/11),mix(1.32,1.46,T.r()),.050,{f:.030,l:.95+.2*T.r()});a.bola([0,1.655,-.085],[.088,.078,.082],{mat:M.cabelo,cor:T.C(1.06),peso:'head',lados:10,voltas:7});for(const s of [-1,1])T.mecha(s*.95,1.17,.026,{f:.030,solta:.01,l:1.1});T.franja([[-.13,-.20,1.30],[-.06,-.14,1.375,1.1],[.02,.03,1.40],[.09,.14,1.37,1.1],[.14,.205,1.30]]);
    T.tronco({manga:.885,barra:.735,folga:.026,punho:k(P.cima,.85),franze:.006});T.gola(1.072,1.112,.102,.108,k(P.cima,.85));T.calca({folga:.018,boca:.040,cor:k(P.baixo),barra:.055});T.cinto(.748,.028,k(P.extra,.8),.030);T.sapato({alto:.10});
    const al=[];for(let i=0;i<=10;i++){const u=i/10,y=mix(1.085,.735,u),x=mix(-.115,.150,u);al.push([...T.frente(x,y,.036),.015,.005])}a.tubo(al,{lados:5,guia:[1,0,0],mat:M.couro,cor:k(P.extra),peso:v=>T.peso(v)});const bt=[];for(let i=0;i<=10;i++){const u=i/10,y=mix(1.085,.735,u),x=mix(-.115,.150,u),p=T.frente(x,y,.034);bt.push([p[0],y,-p[2]*1.02,.015,.005])}a.tubo(bt,{lados:5,guia:[1,0,0],mat:M.couro,cor:k(P.extra),peso:v=>T.peso(v)});
    a.aneis([[.625,.070,.026],[.632,.080,.034],[.735,.082,.036],[.745,.070,.028]],{lados:12,mat:M.couro,cor:(v,q)=>k(P.extra,q[1]>.5?1.12:.95),peso:'pelvis',fn:q=>[q[2]*1.0+.235,q[1],q[0]]});return (x,y)=>y>1.07||Math.abs(x)>.20&&y<.92},
  caio(T){const {a}=T;// cabelo curto, jaqueta aberta sobre camiseta
    T.touca(1.500,1.27,.018,.030);for(let i=0;i<13;i++)T.mecha(mix(.75,TAU-.75,i/12),mix(1.30,1.36,T.r()),.048,{f:.024,solta:.016,l:.9+.25*T.r()});for(let i=0;i<9;i++){const g=mix(-1.2,1.2,i/8);a.tubo(curva([[Math.sin(g)*.05,1.640,.02,.030,.016],[Math.sin(g)*.12,1.655,.09,.038,.020],[Math.sin(g)*.17,1.60,.185-.05*Math.abs(Math.sin(g)),.032,.016],[Math.sin(g)*.19+.02,1.52,.215-.06*Math.abs(Math.sin(g)),.002,.002]],2),{lados:5,mat:M.cabelo,cor:T.C(i%2?1.15:.98),peso:'head'})}
    T.tronco({barra:.745,folga:.030,punho:k(P.cima,.75),barraCor:k(P.cima,.8)});T.camisa(k(P.extra),.062,1.12,.755,.054);T.lapela(k(P.cima,1.1),.058,.052);T.gola(1.080,1.140,.118,.132,k(P.cima,1.05));T.calca({folga:.014,boca:.010});T.sapato({alto:.115});return (x,y)=>y>1.08||Math.abs(x)>.30&&y<.71},
  davi(T){const {a}=T;// topete, moletom e fones acesos
    T.touca(1.505,1.33,.012,.026);for(let i=0;i<11;i++){const g=mix(-1.5,1.5,i/10),h=.055+.03*T.r();a.tubo(curva([[Math.sin(g)*.10,1.595,.06*Math.cos(g)-.03,.044,.024],[Math.sin(g)*.125+.02,1.655+h*.4,.10*Math.cos(g)-.01,.048,.026],[Math.sin(g)*.120+.055,1.68+h*.5,.14*Math.cos(g),.034,.020],[Math.sin(g)*.110+.100,1.66+h*.4,.17*Math.cos(g),.002,.002]],2),{lados:5,mat:M.cabelo,cor:T.C(i%2?1.18:1),peso:'head'})}for(let i=0;i<7;i++)T.mecha(mix(1.7,TAU-1.7,i/6),1.38,.050,{f:.022,l:.95});
    for(const s of [-1,1]){a.aneis([[-.020,.040],[-.014,.056],[.014,.056],[.020,.040]],{lados:12,mat:M.couro,cor:k(P.extra,.55),peso:'head',fn:q=>[s*(.236+q[1]),1.305+q[0],q[2]+.0]});a.aneis([[-.004,.030],[.004,.030]],{lados:10,mat:M.neon,cor:k(P.extra,1.2),peso:'head',fn:q=>[s*(.258+q[1]),1.305+q[0],q[2]]})}
    {const L=[];for(let i=0;i<=10;i++){const g=mix(-1.45,1.45,i/10);L.push([Math.sin(g)*.243,1.345+Math.cos(g)*.335,-.005,.017,.012])}a.tubo(L,{lados:5,guia:[0,0,1],mat:M.couro,cor:k(P.extra,.55),peso:'head'})}
    T.tronco({barra:.665,folga:.038,punho:k(P.cima,.8),barraCor:k(P.cima,.8),franze:.007});T.capuz(k(P.cima,.92));a.folha(6,4,(u,v,c)=>T.frente(mix(-.11,.11,u)*mix(.75,1,v),mix(.84,.73,v),(c?.040:.054)),{mat:M.pano,cor:k(P.cima,.88),peso:v=>T.peso(v)});T.calca({folga:.020,boca:.016});T.sapato({alto:.14,sola:k(P.extra,1)});return (x,y)=>y>1.09||Math.abs(x)>.30&&y<.71},
  otto(T){const {a}=T;// sobretudo elegante, cachecol e cabelo para trás
    T.touca(1.500,1.25,.024,.034);for(let i=0;i<15;i++)T.mecha(mix(.95,TAU-.95,i/14),mix(1.25,1.32,T.r()),.050,{f:.026,solta:.012,l:i%2?1.12:.96});for(let i=0;i<9;i++){const g=mix(-1.0,1.0,i/8);const p=cabeca(T,g,1.505,.022),q=cabeca(T,g,1.57,.040);a.tubo(curva([[...p,.026,.014],[...q,.036,.020],[Math.sin(g)*.10,1.655,-.02,.042,.020],[Math.sin(g)*.09,1.640,-.12,.036,.018],[Math.sin(g)*.12,1.55,-.20,.003,.003]],2),{lados:5,mat:M.cabelo,cor:T.C(i%2?1.14:.98),peso:'head'})}
    T.tronco({barra:.745,folga:.034,punho:k(P.cima,.78)});T.camisa(k(P.extra,1.1),.048,1.12,.76,.056);T.lapela(k(P.cima,1.14),.045,.054);T.pano({de:.785,ate:.345,abre:.060,abertura:.16,cor:(v,q)=>k(P.cima,q[1]>.94?.8:.97),lados:26,anel:6,folga:.034});T.gola(1.060,1.150,.118,.140,k(P.extra),M.pano,.026);T.calca({folga:.010,boca:.004});T.sapato({alto:.13,sola:k(P.pe,.7)});return (x,y)=>y>1.08||Math.abs(x)>.30&&y<.71},
  robo(T){const {a}=T,B=k(P.cima),E=k(P.baixo),N=k(P.extra,1.2);// ajudante de rua: casca branca e rosto de luz
    a.aneis([[1.18,.09],[1.215,.160],[1.29,.212],[1.40,.226],[1.50,.200],[1.575,.130],[1.61,.04]],{lados:20,mat:M.couro,cor:B,peso:'head'});a.folha(10,7,(u,v,c)=>{const x=mix(-.155,.155,u),y=mix(1.255,1.465,v),q=1-((2*u-1)**4*.35+(2*v-1)**4*.35);return [x,y,Math.sqrt(Math.max(.001,.232**2-x*x*1.02-(y-1.38)**2*.5))+(c?-.02:.006)*q-.01]},{mat:M.couro,cor:k(0,.12),peso:'head'});
    for(const s of [-1,1]){a.bola([s*.070,1.375,.222],[.026,.036,.010],{mat:M.neon,cor:N,peso:'head',lados:10,voltas:6});a.aneis([[-.030,.030],[-.020,.045],[.020,.045],[.030,.030]],{lados:12,mat:M.couro,cor:E,peso:'head',fn:q=>[s*(.228+q[1]-1*0),1.375+q[0],q[2]]});a.tubo([[s*.24,1.40,0,.008],[s*.255,1.53,-.01,.006]],{lados:5,mat:M.metal,cor:k(0,.8),peso:'head'});a.bola([s*.256,1.54,-.01],[.014,.014,.014],{mat:M.neon,cor:N,peso:'head',lados:6,voltas:4})}
    a.tubo([[-.040,1.305,.224,.005],[0,1.292,.230,.005],[.040,1.305,.224,.005]],{lados:4,mat:M.neon,cor:N,peso:'head'});a.aneis([[1.05,.055],[1.19,.055]],{lados:10,mat:M.metal,cor:k(0,.45),peso:'neck'});
    a.aneis([[.80,.105,.085],[.86,.150,.115],[.95,.180,.130],[1.04,.172,.118],[1.085,.095,.080]],{lados:18,mat:M.couro,cor:B,peso:'chest'});a.bola([0,.955,.128],[.040,.040,.012],{mat:M.neon,cor:N,peso:'chest',lados:12,voltas:5});a.aneis([[.755,.085,.07],[.80,.085,.07]],{lados:12,mat:M.metal,cor:k(0,.4),peso:'spine'});a.aneis([[.625,.09,.07],[.66,.150,.110],[.735,.155,.115],[.765,.10,.085]],{lados:16,mat:M.couro,cor:E,peso:'pelvis'});
    for(const s of [-1,1]){const l=s<0?'R':'L',t=(L,c,o,m=M.couro)=>a.tubo(L,{lados:9,mat:m,cor:c,peso:o+l});a.bola([s*.215,1.02,0],[.068,.066,.066],{mat:M.couro,cor:E,peso:'arm'+l,lados:10,voltas:6});t([[s*.225,1.0,0,.040],[s*.25,.93,0,.048],[s*.272,.872,-.005,.040]],B,'arm');t([[s*.276,.855,-.007,.036],[s*.300,.79,0,.058],[s*.325,.72,.006,.050],[s*.332,.70,.008,.036]],B,'forearm');
      t([[s*.102,.665,0,.055],[s*.103,.56,.004,.070],[s*.103,.42,.010,.054]],B,'thigh');t([[s*.103,.385,.012,.050],[s*.104,.28,-.004,.075],[s*.106,.13,-.006,.066],[s*.106,.09,-.006,.050]],B,'shin');a.bola([s*.103,.385,.02],[.052,.052,.052],{mat:M.couro,cor:E,peso:'shin'+l,lados:8,voltas:6})}
    T.maos(k(P.baixo),M.couro);T.sapato({alto:.10,cor:k(P.baixo),sola:k(P.extra,.9)});return null},
  motoqueiro(T){const {a}=T,C=k(P.cabelo),J=k(P.cima),E=k(P.extra,1.1);// capacete fechado, jaqueta de proteção, luvas e botas
    const casca=(g,y)=>{const u=clamp((y-1.165)/(1.70-1.165),0,1),w=.262*Math.sqrt(Math.max(0,1-(2*Math.min(1,u*.90+.10)-1)**2*.98))*(u<.45?mix(.92,1,u/.45):1),f=Math.max(0,Math.cos(g));return [Math.sin(g)*w*.97,y,Math.cos(g)*w*1.04-.006+.030*f*f*smooth(.55,.10,u)]};
    a.aneis(Array.from({length:12},(_,i)=>[i/11,1]),{lados:26,mat:M.couro,peso:'head',cor:(v,q)=>v[1]<1.205?k(0,.30):Math.abs(v[0])<.030&&v[1]>1.50?E:C,fn:(q,g,i)=>casca(g,mix(1.165,1.70,1-(1-i/11)**1.12))});
    a.folha(14,6,(u,v,c)=>{const g=mix(-1.18,1.18,u),y=mix(1.300,1.470,v)-.012*Math.cos(g)*(1-v),p=casca(g,y),q=1-(2*u-1)**6*.9-(2*v-1)**6*.6,f=1+(c?-.05:.045)*Math.max(0,q);return [p[0]*f,y,p[2]*f]},{mat:M.couro,cor:(v,q)=>k(0,q[1]>.62&&q[1]<.80?.34:.12),peso:'head'});
    for(const y of [1.288,1.484]){const L=[];for(let i=0;i<=12;i++){const p=casca(mix(-1.24,1.24,i/12),y-.012*Math.cos(mix(-1.24,1.24,i/12))*(y<1.4));L.push([p[0]*1.022,p[1],p[2]*1.022,.007])}a.tubo(L,{lados:4,mat:y<1.4?M.neon:M.couro,cor:y<1.4?E:k(0,.25),peso:'head'})}
    for(const s of [-1,1])a.aneis([[-.012,.030],[-.004,.040],[.006,.040],[.012,.026]],{lados:10,mat:M.metal,cor:k(0,.6),peso:'head',fn:q=>[s*(.250+q[0]),1.385+q[1]*1,q[2]*1]});
    a.aneis([[1.05,.070],[1.20,.078]],{lados:12,mat:M.pano,cor:k(0,.22),peso:'neck'});
    T.tronco({barra:.735,folga:.034,gola:1.170,mat:M.couro,punho:k(0,.24),barraCor:k(0,.24),cor:J,franze:.003});T.gola(1.070,1.150,.112,.120,k(0,.26),M.couro,.010);
    for(const s of [-1,1]){a.bola([s*.236,1.030,-.004],[.074,.060,.070],{mat:M.couro,cor:k(0,.28),peso:'arm'+(s<0?'R':'L'),lados:10,voltas:6});a.tubo([[...T.frente(s*.112,1.060,.046),.010],[...T.frente(s*.100,.920,.050),.010],[...T.frente(s*.060,.780,.048),.010]],{lados:4,mat:M.neon,cor:E,peso:v=>T.peso(v)});a.bola([s*.104,.385,.074],[.056,.066,.034],{mat:M.couro,cor:k(0,.28),peso:'shin'+(s<0?'R':'L'),lados:10,voltas:6})}
    a.tubo([[...T.frente(0,1.08,.040),.008],[...T.frente(0,.76,.042),.008]],{lados:4,mat:M.metal,cor:k(0,.75),peso:v=>T.peso(v)});a.folha(6,5,(u,v,c)=>{const g=Math.PI+mix(-.62,.62,u),y=mix(1.04,.90,v),q=raioDe(shape('base-02'),g,y)+(c?.030:.044);return [Math.sin(g)*q,y,Math.cos(g)*q]},{mat:M.couro,cor:(v,q)=>q[1]>.40&&q[1]<.60?E:k(0,.28),peso:v=>T.peso(v)});
    T.calca({folga:.014,boca:.004,cor:k(P.baixo),mat:M.couro});T.cinto(.742,.034,k(0,.22),.040);T.maos(k(0,.26),M.couro);T.sapato({alto:.25,cor:k(0,.24),sola:k(0,.5)});return null}
};
export function moldar(rig,id){
  const base=shape(ehHomem(id)?'base-02':'base-01'),T=ferramentas(rig,base),visivel=fazer[id](T),pele=[],forma=silhueta(rig,T.forma??FORMAS[ehHomem(id)?'homem':'mulher']);
  if(id==='motoqueiro')T.a.afinar(forma);
  if(visivel){
    T.maos();T.a.afinar(forma);
    const corpo=surface('body',y=>bodyField(y,base),[-.46,.0,-.22],[.46,1.25,.26],.026);corpo.shapeId=base.id;bind(corpo,rig);
    const vis=peleAVista(corpo,visivel);forma(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
    const cab=bind(makeHead(.0235,base),rig,'head');
    pele.push({malha:{...corpo,indices:vis.indices},mat:M.pele,cor:k(0),fatia:P.pele},{malha:cab,mat:M.rosto,cor:k(0),fatia:P.pele},{malha:olhosLeves(rig,base),mat:M.olho,cor:k(0),fatia:P.olho});
  }
  return compactar(T.a.pronta(),pele);
}
// ---- paletas: pele, cabelo e roupa sorteados com bom gosto
const PELES=[[1,.855,.765],[.98,.80,.68],[.90,.68,.53],[.76,.54,.40],[.58,.39,.29],[.44,.29,.22]],
CABELOS=[[.20,.13,.12],[.12,.10,.14],[.42,.26,.16],[.72,.52,.28],[.88,.80,.72],[.55,.24,.18],[.36,.40,.72],[.80,.46,.66],[.48,.34,.68],[.30,.58,.60],[.66,.66,.74]],
CIMAS=[[.30,.34,.56],[.86,.84,.92],[.62,.36,.42],[.24,.22,.31],[.46,.36,.62],[.82,.66,.42],[.34,.52,.52],[.78,.52,.56],[.44,.56,.76],[.92,.76,.70],[.36,.42,.38]],
BAIXOS=[[.20,.19,.26],[.32,.36,.50],[.46,.42,.44],[.24,.26,.38],[.62,.57,.54],[.34,.26,.36]],
PES=[[.22,.20,.25],[.88,.87,.94],[.46,.32,.28],[.56,.52,.72]],EXTRAS=[[.95,.80,.45],[.90,.92,1],[.72,.52,.95],[.95,.52,.58],[.42,.78,.90],[.58,.82,.58]],OLHOS=[[.38,.26,.18],[.30,.45,.62],[.34,.52,.38],[.52,.36,.62],[.60,.42,.22]];
export function paletaDe(s,molde){
  const r=semente(s*7919+13),t=L=>L[Math.floor(r()*L.length)],c=[[1,1,1],t(PELES),t(CABELOS),t(CIMAS),t(BAIXOS),t(PES),t(EXTRAS),t(OLHOS)];
  if(molde==='otto')c[2]=t([[.70,.70,.76],[.24,.18,.17],[.14,.12,.16]]);
  if(molde==='vovo')c[2]=t([[.90,.89,.95],[.74,.74,.82],[.84,.78,.88]]);
  if(molde==='tina')c[2]=t([[.17,.12,.12],[.28,.17,.13],[.42,.22,.18],[.30,.18,.34]]);
  if(molde==='chef')c[2]=t([[.24,.17,.15],[.70,.70,.76],[.46,.26,.16]]);
  if(molde.startsWith('byte'))c[4]=[.21,.21,.31];
  // capacete na cor do cabelo sorteado ficaria sem graça: ele ganha cores próprias
  if(molde==='motoqueiro'){c[2]=t([[.94,.94,1],[.20,.18,.26],[.62,.34,.86],[.92,.36,.44],[.30,.66,.86],[1,.72,.30]]);c[3]=t([[.22,.20,.28],[.40,.30,.56],[.62,.28,.34],[.26,.36,.52],[.84,.82,.90]]);c[4]=t([[.17,.16,.22],[.24,.26,.38]])}
  if(molde==='robo'){c[3]=[.93,.94,1];c[4]=t([[.36,.38,.56],[.52,.40,.70],[.30,.50,.62]]);c[6]=t([[.40,.85,1],[.75,.55,1],[.50,1,.75]])}
  return c;
}
export function folhaDePaletas(lista){const d=new Uint8Array(lista.length*32);lista.forEach((p,i)=>p.forEach((c,j)=>{for(let q=0;q<3;q++)d[(i*8+j)*4+q]=Math.min(255,Math.round(c[q]*255));d[(i*8+j)*4+3]=255}));return d}
