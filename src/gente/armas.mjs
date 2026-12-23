// As armas do combate. Cada uma é modelada no espaço da mão: a origem fica na palma, +Z é para
// onde a arma aponta (sai pelo polegar) e -Y é o lado dos nós dos dedos (o fio, o cano, a frente do arco).
// Uma arma tem até quatro ossos: base, corda (puxa o arco), flecha (aparece quando está no arco) e lume.
import {mix} from '../laboratorio/core/math/math.mjs';
import {atelie,curva} from '../corpo/atelie.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar} from './aparencia.mjs';
export const OSSOS_ARMA=['base','corda','flecha','lume'];
const rigArma={bones:OSSOS_ARMA.map(id=>({id}))};
const TAU=Math.PI*2,ACO=[.27,.27,.31],FIO=[.70,.71,.78],PRETO=[.115,.112,.130],PRATA=[.76,.77,.83],BRANCO=[.92,.93,.97],LARANJA=[1,.50,.06],GELO=[.42,.80,1],ROXO=[.62,.32,1],RUBRO=[1,.12,.10],MADEIRA=[.26,.16,.12];

function ferreiro(){
  const a=atelie(rigArma,[]);
  // Lâmina chata de seção em losango: "fn(t)" devolve {a fio, c meio, b costas, e grossura} no plano y,z
  const lamina=(n,fn,{fio=FIO,meio=ACO,costas=meio,mat=M.metal,peso='base',x=0}={})=>{
    const p=[],t=[],cores=[],q=(v,xx)=>[x+xx,v[0],v[1]];
    for(let i=0;i<=n;i++){const f=fn(i/n);p.push(q(f.a,0),q(f.c,f.e),q(f.b,0),q(f.c,-f.e));cores.push(fio,meio,costas,meio);if(i)for(let j=0;j<4;j++){const k=(i-1)*4+j,l=(i-1)*4+(j+1)%4;t.push(k,l,k+4,l,l+4,k+4)}}
    t.push(0,2,1,0,3,2);const e=n*4;t.push(e,e+1,e+2,e,e+2,e+3);
    // cada face com a cor do vértice de onde nasce: o fio fica claro e o corpo escuro
    const lista=[];for(let i=0;i<t.length;i+=3){const f=[t[i],t[i+1],t[i+2]].some(v=>v%4===0);for(let k=0;k<3;k++)lista.push(f?fio:cores[t[i+k]])}
    a.malha({p,t},{mat,cor:(v,u,i)=>lista[i],peso,facetada:true});
  };
  // Bloco de quinas chanfradas: eixo y (cano) de y0 a y1, altura z0..z1, meia largura w
  const bloco=(y0,y1,z0,z1,w,cor,{mat=M.metal,peso='base',c=.006,x=0}={})=>{
    const p=[],t=[],corte=(y,k)=>{const zz0=z0+k,zz1=z1-k,ww=w-k*.7;for(const [xx,z] of [[-ww+c,zz0],[ww-c,zz0],[ww,zz0+c],[ww,zz1-c],[ww-c,zz1],[-ww+c,zz1],[-ww,zz1-c],[-ww,zz0+c]])p.push([x+xx,y,z])};
    corte(y0,c*.6);corte(y0+c,0);corte(y1-c,0);corte(y1,c*.6);
    for(let i=1;i<4;i++)for(let j=0;j<8;j++){const k=(i-1)*8+j,l=(i-1)*8+(j+1)%8;t.push(k,l,k+8,l,l+8,k+8)}
    for(let j=1;j<7;j++)t.push(0,j,j+1,24,24+j+1,24+j);
    a.malha({p,t},{mat,cor,peso,facetada:true});
  };
  const cano=(P,cor,{mat=M.metal,peso='base',lados=8,guia=[1,0,0]}={})=>a.tubo(P,{lados,guia,mat,cor,peso});
  const luz=(P,r,cor,{peso='base',lados=5}={})=>a.tubo(P.map(p=>[...p,r]),{lados,mat:M.neon,cor,peso});
  // Punho inclinado (pistola e fuzil): desce em -Z e foge para trás (+Y)
  const punho=(z0,z1,cor,{larg=.017,fundo=.026,cai=.028,mat=M.couro}={})=>a.tubo([[0,0,z1,larg*.9,fundo*.95],[0,.004,mix(z1,z0,.35),larg,fundo],[0,cai*.62,mix(z1,z0,.8),larg,fundo*1.02],[0,cai,z0,larg*1.05,fundo*1.12]],{lados:10,guia:[1,0,0],mat,cor,peso:'base'});
  return {a,lamina,bloco,cano,luz,punho,fim:()=>compactar(a.pronta(),[])};
}
const gira=(r,g)=>[Math.sin(g)*r,Math.cos(g)*r];

// ---- Lançador Futurista do Crane: três presas de aço escuro num anel, com linhas laranja acesas.
// A origem é o centro do anel; quem segura usa "pega".
function lancador(){
  const {a,lamina,luz,fim}=ferreiro();
  for(let k=0;k<3;k++){
    const g0=k*TAU/3,ang=t=>g0+1.02*t**1.25,raio=t=>mix(.078,.330,t);
    lamina(9,t=>{const r=raio(t),g=ang(t),w=.070*(1-t)**.75*(1-.35*Math.exp(-(((t-.12)/.13)**2)))+.001;return {a:gira(r+w*.34,g+w/r*.95),c:gira(r,g),b:gira(r-w*.16,g-w/r*.72),e:.0135*(1-t)**.7+.0010}},{costas:[.18,.18,.21]});
    // garra curta na base, virada para o outro lado: dá o contorno serrilhado da folha
    lamina(4,t=>{const r=mix(.080,.158,t),g=g0-.34-.55*t,w=.034*(1-t)**.8+.001;return {a:gira(r+w*.3,g-w/r),c:gira(r,g),b:gira(r-w*.2,g+w/r*.8),e:.0095*(1-t)+.0008}},{costas:[.18,.18,.21]});
    for(const s of [-1,1])a.tubo(curva([.05,.25,.45,.64].map(t=>[s*(.0135*(1-t)**.7+.0022),...gira(raio(t),ang(t)-.02),.0050*(1-t*.6)]),2),{lados:5,mat:M.neon,cor:LARANJA,peso:'base'});
    // travas do anel
    const [y,z]=gira(.082,g0+TAU/6+.12);a.bola([0,y,z],[.021,.017,.017],{mat:M.metal,cor:[.42,.42,.47],peso:'base',lados:8,voltas:5});
  }
  const anel=(r,f,cor,mat,x=0,lados=8)=>a.aneis(Array.from({length:lados+1},(_,i)=>[i,1]),{lados:28,fecha:false,aberta:true,mat,cor,peso:'base',fn:(q,g,i)=>{const h=i/lados*TAU,R=r+f*Math.cos(h);return [x+f*Math.sin(h),Math.sin(g)*R,Math.cos(g)*R]}});
  anel(.074,.0145,[.34,.34,.39],M.metal);for(const s of [-1,1])anel(.074,.0045,LARANJA,M.neon,s*.0135,5);
  return fim();
}

// ---- Arco futurista da Kasumi: branco, prata e preto, vidro azulado e um fio laranja.
export const ARCO={corda:.150,ponta:.575,flecha:.66};
function flechaEm(a,base,eixo,lado,peso,comp=.66){
  // haste, ponta de prata e três penas azul-claras; "base" é o encaixe da corda
  const q=(t,u=0,w=0)=>[base[0]+eixo[0]*t+lado[0]*u+(w),base[1]+eixo[1]*t+lado[1]*u,base[2]+eixo[2]*t+lado[2]*u];
  a.tubo([[...q(0),.0042],[...q(comp-.06),.0042]],{lados:6,mat:M.metal,cor:[.17,.17,.21],peso});
  a.tubo([[...q(comp-.075),.0050],[...q(comp-.060),.0125,.0045],[...q(comp-.045),.0115,.0045],[...q(comp),.0008]],{lados:4,guia:lado,mat:M.metal,cor:BRANCO,peso});
  a.tubo([[...q(.004),.0062],[...q(.016),.0062]],{lados:6,mat:M.neon,cor:GELO,peso});
  for(const g of [.5,.5+TAU/3,.5+2*TAU/3]){const u=Math.cos(g),w=Math.sin(g),p=[[.024,0],[.040,.024],[.110,.026],[.135,0]].map(([t,r])=>q(t,u*r,w*r)),d=[[...p[0]],[...p[1]],[...p[2]],[...p[3]]];a.malha({p:d,t:[0,1,2,0,2,3,0,2,1,0,3,2]},{mat:M.pano,cor:[.50,.72,1],peso,aberta:true,facetada:true})}
}
function arco(){
  const {a,lamina,bloco,cano,luz,fim}=ferreiro();
  // punho preto, com o corpo branco que se abre para os dois lados
  a.tubo([[0,0,-.075,.017,.020],[0,-.002,-.04,.0165,.021],[0,-.002,.04,.0165,.021],[0,0,.075,.017,.020]],{lados:10,guia:[1,0,0],mat:M.couro,cor:PRETO,peso:'base'});
  for(const s of [-1,1]){
    const z=v=>s*v;
    // corpo branco facetado que sai do punho
    lamina(5,t=>{const v=mix(.062,.262,t),y=mix(-.004,.030,t**1.5),w=mix(.034,.020,t)+.016*Math.exp(-(((t-.25)/.2)**2));return {a:[y-w*1.15,z(v+.012)],c:[y,z(v)],b:[y+w*.9,z(v-.006)],e:mix(.0185,.0105,t)}},{fio:BRANCO,meio:[.84,.85,.91],costas:PRATA});
    // vidro azul encaixado e a peça laranja
    for(const x of [-1,1]){a.tubo([[x*.0175,-.010,z(.092),.0100,.0040],[x*.0165,-.004,z(.135),.0120,.0040],[x*.0130,.010,z(.185),.0050,.0030]],{lados:6,guia:[0,1,0],mat:M.neon,cor:[.20,.50,.92],peso:'base'});a.tubo([[x*.0135,.012,z(.200),.0040],[x*.0120,.022,z(.232),.0036]],{lados:5,mat:M.neon,cor:LARANJA,peso:'base'})}
    // lâmina longa, que curva para trás e volta na ponta
    const Y=t=>mix(.030,.158,Math.sin(Math.min(1,t*1.04)*1.42)**1.35)-.030*Math.max(0,(t-.80)/.2)**1.5,V=t=>mix(.246,ARCO.ponta+.022,t);
    lamina(10,t=>{const w=.024*(1-t)**.55+.0045;return {a:[Y(t)-w,z(V(t)+.010*(1-t))],c:[Y(t),z(V(t))],b:[Y(t)+w*.75,z(V(t)-.008*(1-t))],e:.0088*(1-t)**.6+.0022}},{fio:PRATA,meio:[.30,.31,.36],costas:PRETO});
    luz([.06,.25,.45,.65].map(t=>[0,Y(t)-(.024*(1-t)**.55+.0045)-.001,z(V(t)+.010*(1-t))]),.0032,GELO);
    // espigão branco para fora, no fim do corpo
    lamina(3,t=>{const w=.020*(1-t)+.001;return {a:[mix(-.012,-.052,t)-w*.4,z(mix(.200,.300,t)+w*.2)],c:[mix(-.004,-.050,t),z(mix(.200,.300,t))],b:[mix(.012,-.046,t)+w*.2,z(mix(.196,.300,t))],e:.0080*(1-t)+.0012}},{fio:BRANCO,meio:BRANCO,costas:PRATA});
    a.bola([0,ARCO.corda-.006,z(ARCO.ponta-.010)],[.0070,.0085,.0085],{mat:M.metal,cor:PRATA,peso:'base',lados:7,voltas:4});
  }
  cano([[0,-.030,-.022,.0055],[0,-.034,0,.0062],[0,-.030,.022,.0055]],PRATA);
  // a corda: as pontas são do arco, o meio é do osso "corda"
  a.tubo([[0,ARCO.corda,-ARCO.ponta+.012,.0024],[0,ARCO.corda,0,.0026],[0,ARCO.corda,ARCO.ponta-.012,.0024]],{lados:4,mat:M.neon,cor:[.72,.90,1],peso:(v,u)=>Math.abs(v[2])<.02?'corda':'base'});
  flechaEm(a,[0,ARCO.corda,0],[0,-1,0],[0,0,1],'flecha',ARCO.flecha);
  return fim();
}
// Flecha solta: a origem é o meio da haste e ela voa para +Z
function flecha(){const {a,fim}=ferreiro();flechaEm(a,[0,0,-.33],[0,0,1],[0,1,0],'base',.66);return fim()}

// ---- Lâmina curta da Kasumi: reta, branca e preta, com o fio de luz azul.
function laminaKasumi(){
  const {a,lamina,bloco,luz,fim}=ferreiro();
  a.tubo([[0,0,-.100,.0125,.0165],[0,0,-.085,.0135,.0180],[0,0,.052,.0130,.0175],[0,0,.062,.0140,.0190]],{lados:8,guia:[1,0,0],mat:M.couro,cor:PRETO,peso:'base'});
  for(let i=0;i<4;i++)a.tubo([[0,0,-.066+i*.032,.0148,.0194],[0,0,-.056+i*.032,.0148,.0194]],{lados:8,guia:[1,0,0],mat:M.metal,cor:[.34,.34,.39],peso:'base'});
  bloco(-.040,.034,.060,.084,.0135,BRANCO);bloco(-.018,.018,-.118,-.098,.0125,PRATA);
  lamina(8,t=>{const z=mix(.082,.660,t),w=t>.86?mix(1,.02,(t-.86)/.14):1;return {a:[-.0265*w-.002,z+(t>.86?0:0)],c:[.004,z-.012*(1-w)],b:[.0215*(t>.80?mix(1,.10,(t-.80)/.20):1),z-.050*(1-w)],e:.0072*(t>.9?mix(1,.1,(t-.9)/.1):1)}},{fio:[.86,.90,.98],meio:[.52,.54,.62],costas:PRETO});
  for(const s of [-1,1])luz([[s*.0068,.007,.110],[s*.0068,.007,.300],[s*.0064,.008,.500]],.0032,GELO);
  return fim();
}

// ---- Pistolas: o corpo é o mesmo, a pintura e a mira mudam.
function pistola(tom){
  const {a,bloco,cano,luz,punho,fim}=ferreiro(),clara=tom==='kasumi',casco=clara?BRANCO:[.17,.15,.21],aco=clara?[.30,.31,.36]:[.26,.24,.31],lume=clara?GELO:ROXO;
  punho(-.092,.018,clara?PRETO:[.120,.105,.150]);
  bloco(-.178,.046,.028,.064,.0155,casco);bloco(-.150,.030,.010,.034,.0135,aco);bloco(-.205,-.165,.034,.056,.0110,PRETO);
  cano([[0,-.200,.045,.0062],[0,-.214,.045,.0062]],[.50,.50,.56]);
  for(const s of [-1,1])luz([[s*.0160,-.150,.046],[s*.0160,-.050,.046]],.0034,lume);
  a.tubo(curva([[0,-.012,.010,.0036],[0,-.042,-.006,.0036],[0,-.058,.012,.0036]],3),{lados:5,mat:M.metal,cor:PRETO,peso:'base'});
  bloco(-.012,.030,.062,.074,.0050,PRETO);if(clara)bloco(-.140,-.040,-.004,.014,.0090,PRATA);else bloco(-.176,-.150,.062,.074,.0040,PRETO);
  return fim();
}

// ---- Fuzil de assalto do Corrompido e o fuzil da Kasumi (bloqueado no tutorial).
function fuzil(tom){
  const {a,bloco,cano,luz,punho,fim}=ferreiro(),claro=tom==='kasumi',casco=claro?[.86,.87,.92]:[.155,.150,.170],aco=[.26,.26,.30],lume=claro?GELO:RUBRO;
  punho(-.098,.016,PRETO);
  bloco(-.170,.110,.020,.082,.0190,casco);bloco(-.390,-.160,.030,.076,.0170,aco);bloco(-.330,-.200,.018,.034,.0150,PRETO);
  cano([[0,-.380,.056,.0085],[0,-.520,.056,.0085]],[.34,.34,.39]);cano([[0,-.505,.056,.0135],[0,-.560,.056,.0135]],PRETO);
  // coronha, carregador curvo, mira e alça
  bloco(.104,.210,.034,.066,.0120,aco);bloco(.196,.262,-.020,.078,.0165,casco);bloco(.120,.210,-.002,.016,.0070,PRETO);
  a.tubo(curva([[0,-.078,.026,.0120,.024],[0,-.090,-.050,.0120,.024],[0,-.116,-.118,.0125,.024]],3),{lados:8,guia:[1,0,0],mat:M.metal,cor:[.20,.20,.235],peso:'base'});
  bloco(-.110,.020,.088,.100,.0070,PRETO);bloco(-.088,-.012,.098,.132,.0130,aco);cano([[0,-.092,.115,.0100],[0,-.098,.115,.0100]],lume,{mat:M.neon});
  for(const s of [-1,1]){luz([[s*.0195,-.150,.062],[s*.0195,-.020,.062]],.0036,lume);luz([[s*.0175,-.370,.052],[s*.0175,-.270,.052]],.0030,lume)}
  a.tubo(curva([[0,-.006,.010,.0040],[0,-.046,-.010,.0040],[0,-.064,.014,.0040]],3),{lados:5,mat:M.metal,cor:PRETO,peso:'base'});
  return fim();
}

// ---- Machadinha e faca dos chefes; cano torto com um pedaço de concreto dos comuns.
function machadinha(tom){
  const {a,lamina,bloco,luz,fim}=ferreiro(),lume=tom==='a'?RUBRO:ROXO;
  a.tubo([[0,.006,-.150,.0120,.0175],[0,.002,-.120,.0115,.0165],[0,0,.10,.0110,.0155],[0,-.004,.345,.0110,.0160]],{lados:8,guia:[1,0,0],mat:M.couro,cor:[.120,.112,.130],peso:'base'});
  for(const z of [-.10,-.05,0])a.tubo([[0,0,z-.008,.0130,.0180],[0,0,z+.008,.0130,.0180]],{lados:8,guia:[1,0,0],mat:M.metal,cor:[.30,.30,.34],peso:'base'});
  bloco(-.036,.030,.268,.338,.0165,[.24,.24,.28]);
  // lâmina larga em meia-lua e o bico de trás
  const n=8;lamina(n,t=>{const g=mix(-.98,.98,t),k=Math.cos(g);return {a:[-.150-.020*k+.030*(1-k),.303+.128*Math.sin(g)*1.02],c:[-.105+.012*(1-k),.303+.094*Math.sin(g)],b:[-.028,.303+.034*Math.sin(g)],e:.0088}},{fio:[.78,.78,.84],meio:[.36,.35,.40],costas:[.24,.24,.28]});
  lamina(4,t=>({a:[mix(.026,.118,t),.303+.026*(1-t)-.016*t],c:[mix(.026,.118,t),.303-.016*t],b:[mix(.026,.118,t),.303-.026*(1-t)-.016*t],e:.0100*(1-t)+.0010}),{fio:[.66,.66,.72],meio:[.34,.34,.39]});
  for(const s of [-1,1])luz([[s*.0092,-.104,.258],[s*.0100,-.094,.303],[s*.0092,-.104,.348]],.0032,lume);
  return fim();
}
function faca(){
  const {a,lamina,bloco,fim}=ferreiro();
  a.tubo([[0,.002,-.072,.0110,.0160],[0,0,-.02,.0105,.0150],[0,0,.052,.0110,.0155]],{lados:8,guia:[1,0,0],mat:M.couro,cor:PRETO,peso:'base'});bloco(-.028,.022,.050,.062,.0100,[.30,.30,.34]);
  lamina(6,t=>{const w=t>.6?mix(1,.03,((t-.6)/.4)**1.3):1;return {a:[-.0225*w-.001,mix(.060,.262,t)],c:[.004-.004*(1-w),mix(.060,.262,t)],b:[.0150*(t>.45?mix(1,-.35,(t-.45)/.55):1),mix(.060,.258,t)],e:.0052*(t>.8?mix(1,.12,(t-.8)/.2):1)}},{fio:[.82,.82,.88],meio:[.40,.40,.46],costas:[.22,.22,.26]});
  return fim();
}
function cano(){
  const {a,fim}=ferreiro(),FERRUGEM=[.34,.21,.16],P=[[0,.004,-.200],[.004,0,-.05],[-.004,-.004,.18],[.010,-.022,.40],[-.004,-.050,.545]];
  a.tubo(curva(P.map(p=>[...p,.0150]),3),{lados:7,mat:M.metal,cor:(v,u)=>mix(0,1,Math.sin(u[1]*31)*.5+.5)>.55?[.30,.28,.30]:FERRUGEM,peso:'base'});
  const n=(i,k)=>.5+.5*Math.sin(i*12.9898+k*78.233);
  for(const [y,z,r,s] of [[-.046,.520,.066,1],[-.020,.575,.046,7],[-.082,.565,.040,13]])a.gema([0,y,z],[r*(.9+.2*n(s,1)),r*(.8+.4*n(s,2)),r*(.8+.3*n(s,3))],{lados:6,ate:[.3*n(s,4),.4,1],mat:M.pano,cor:[.44,.43,.46],peso:'base'});
  for(const [x,y,z] of [[.040,-.110,.60],[-.036,-.020,.65]])a.tubo([[0,-.050,.55,.0052],[x*.7,y*.8,z*.96,.0050],[x,y,z+.03,.0046]],{lados:5,mat:M.metal,cor:FERRUGEM,peso:'base'});
  return fim();
}
// ---- Microfone do repórter, com a caixinha da emissora
function microfone(){
  const {a,bloco,fim}=ferreiro();
  a.tubo([[0,0,-.075,.0105],[0,0,-.06,.0125],[0,0,.085,.0145],[0,0,.100,.0175]],{lados:10,mat:M.metal,cor:PRETO,peso:'base'});
  a.aneis([[0,1],[1,1],[2,1],[3,1],[4,1]],{lados:12,mat:M.pano,cor:[.23,.23,.27],peso:'base',fn:(q,g,i)=>{const r=[.012,.026,.0300,.024,.006][i],z=[.098,.108,.128,.148,.157][i];return [Math.sin(g)*r,Math.cos(g)*r,z]}});
  bloco(-.030,.030,.040,.086,.0300,[.90,.20,.26],{mat:M.pano,c:.005});for(const s of [-1,1]){a.tubo([[s*.0305,-.016,.063,.0050],[s*.0305,.016,.063,.0050]],{lados:4,mat:M.pano,cor:BRANCO,peso:'base'});a.tubo([[-.016,s*.0305,.063,.0050],[.016,s*.0305,.063,.0050]],{lados:4,mat:M.pano,cor:BRANCO,peso:'base'})}
  return fim();
}

const FEITAS={lancador,arco,flecha,lamina:laminaKasumi,pistola:()=>pistola('kasumi'),fuzilK:()=>fuzil('kasumi'),fuzil:()=>fuzil('corrompido'),pistolaB:()=>pistola('corrompida'),machadinhaA:()=>machadinha('a'),machadinhaB:()=>machadinha('b'),faca,cano,microfone};
export const armas=Object.keys(FEITAS);
export const arma=id=>FEITAS[id]();
