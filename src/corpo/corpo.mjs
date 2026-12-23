// Corpo firme e flexível: a técnica de movimento da Beatrix (Modelo 1) e do Seypher (Modelo 2).
// O laboratório continua dono do corpo e do esqueleto; aqui só se decide a pose.
//
// 1. Tudo que mexe o corpo (andar, correr, pular, golpear) escreve a mesma lista
//    de canais: quadril, tronco, cabeça, mãos, arma e pés.
// 2. Corrente do corpo: o quadril sai primeiro, depois a coluna, o peito, a mão
//    e por último a ponta da arma. Cada grupo lê o golpe um pouco antes ou depois.
// 3. Troca de movimento sem corte: guarda a diferença para a pose nova e deixa
//    ela morrer como uma mola (inercialização), mantendo a velocidade que já tinha.
// 4. Física (fisica.mjs): tronco e arma são segurados por músculos que não
//    tremem; o corpo se inclina só o que a aceleração pede; o centro de massa
//    fica sobre os pés; a queda dobra o joelho, sem amassar o corpo.
// 5. Pés e mãos por cinemática inversa: o quadril desce sozinho para o pé alcançar
//    o chão, e o ombro acompanha a mão.
import {axis,qmul,conj,turn,unit,cross,dot,sub,add,mul,len,slerp,mix,smooth,clamp,between,trs,compose,X,Y,Z,identity} from '../laboratorio/core/math/math.mjs';
import {twoBone} from '../laboratorio/rigging/ik.mjs';
import {fk} from '../laboratorio/skeleton/rig.mjs';
import {musculo,solto,firmeza,centroDeMassa,inclinar,FICHA} from './fisica.mjs';
import {poseHand} from '../laboratorio/animation/grasp.mjs';

const TAU=Math.PI*2;
export const curto=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---------------------------------------------------------------- canais
// q quadril · g giro do quadril · t giro do tronco sobre o quadril (guinada,
// frente, lado) · c curva da coluna · h cabeça · D mão da arma · a direção da
// arma · E mão livre (presa ao peito) · pd/pe pés (x altura z guinada ponta)
// A avanço do corpo · r giro inteiro · m mão esquerda no cabo · s lugar dela no cabo
// x quem segura (0 direita, 1 esquerda) · G mão direita quando solta (presa ao peito)
const grupos={q:3,g:3,t:3,c:1,h:3,D:3,a:4,k:1,E:3,o:1,e:1,w:1,m:1,s:1,x:1,G:3,b:1,pd:5,pe:5,A:1,r:1};
export const onde={};
let total=0;
for(const [nome,n] of Object.entries(grupos)){onde[nome]=total;total+=n}
export const CANAIS=total;
const PES=onde.pd,ARMA=onde.a;

// Mão + arma: a arma sai pelo +Z da mão e o fio acompanha os nós dos dedos (-Y).
export function giroDaArma(direcao,fio){
  const z=unit(direcao);let y=sub(mul(fio,-1),mul(z,-dot(fio,z)));
  if(len(y)<.05)y=sub(Y,mul(z,z[1]));
  y=unit(y);
  return deEixos(cross(y,z),y,z);
}
function deEixos(x,y,z){
  const m00=x[0],m11=y[1],m22=z[2],t=m00+m11+m22;let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}
  else if(m00>m11&&m00>m22){const s=Math.sqrt(1+m00-m11-m22)*2;q=[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}
  else if(m11>m22){const s=Math.sqrt(1+m11-m00-m22)*2;q=[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}
  else{const s=Math.sqrt(1+m22-m00-m11)*2;q=[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}
  return unit(q);
}
// Uma pose escrita à mão vira a lista de canais. "l" é para onde a arma aponta e
// "f" para onde vai o fio.
export function pose(p,base){
  const v=base?base.slice():new Float64Array(CANAIS);
  if(!base)v[ARMA+3]=1;
  for(const [nome,valor] of Object.entries(p)){
    if(nome==='l'){v.set(giroDaArma(valor,p.f??[0,-1,0]),ARMA);continue}
    if(nome==='f'||nome==='em'||nome==='ini'||nome==='fim')continue;
    if(!(nome in grupos))throw Error('CANAL '+nome);
    if(grupos[nome]===1)v[onde[nome]]=valor;else v.set(valor,onde[nome]);
  }
  return v;
}

// ---------------------------------------------------------------- golpes
// Adiantamento de cada parte, em segundos: é isso que faz o golpe nascer no
// quadril e chegar na ponta da arma.
const tempoDe={q:.040,g:.045,t:.022,c:.022,h:.060,D:0,a:0,k:0,E:-.010,o:0,e:-.01,w:0,m:0,s:0,x:0,G:0,b:0,pd:0,pe:0,A:0,r:0};
const macios=new Set(['D','a','E','G','t','g','c']);// curva cheia onde o movimento segue; nenhuma passa do ponto
export function trilha(chaves,{semFio=false}={}){
  const canais=Array.from({length:CANAIS},()=>null);
  // O fio da arma segue o caminho da lâmina entre as chaves.
  const comArma=chaves.filter(k=>k.l),giros=[];
  comArma.forEach((k,i)=>{
    const l=j=>unit(comArma[clamp(j,0,comArma.length-1)].l);
    // Cajado não tem fio: a mão fica na linha do antebraço, sem torcer o punho.
    if(semFio&&!k.f){let q=giroDaArma(k.l,sub(k.D,[-.20,1.10,-.12]));if(i&&dot(q,giros[i-1])<0)q=mul(q,-1);giros.push(q);return}
    const rumo=k.f??(k.ini?sub(l(i+1),l(i)):k.fim?sub(l(i),l(i-1)):sub(l(i+1),l(i-1)));
    const fio=len(rumo)<1e-4?[0,-1,0]:rumo;let q=giroDaArma(k.l,fio);
    if(i&&!k.f){// a lâmina corta dos dois lados: usa o gume que torce menos o punho
      const o=giroDaArma(k.l,mul(fio,-1));if(Math.abs(dot(o,giros[i-1]))>Math.abs(dot(q,giros[i-1])))q=o;
    }
    if(i&&dot(q,giros[i-1])<0)q=mul(q,-1);
    giros.push(q);
  });
  for(const nome of Object.keys(grupos)){
    const i0=onde[nome];
    if(nome==='a'){
      for(let c=0;c<4;c++)canais[i0+c]={t:comArma.map(k=>k.em),v:giros.map(q=>q[c])};
      continue;
    }
    const usa=chaves.filter(k=>k[nome]!==undefined);
    for(let c=0;c<grupos[nome];c++)
      canais[i0+c]={t:usa.map(k=>k.em),v:usa.map(k=>grupos[nome]===1?k[nome]:k[nome][c]??0)};
  }
  for(const nome of Object.keys(grupos))for(let c=0;c<grupos[nome];c++){
    const f=canais[onde[nome]+c],{t,v}=f,n=t.length;
    f.atraso=tempoDe[nome];f.d=v.map((x,i)=>{
      if(!i||i===n-1)return 0;
      const a=(v[i]-v[i-1])/(t[i]-t[i-1]),b=(v[i+1]-v[i])/(t[i+1]-t[i]);
      if(macios.has(nome)){const p=t[i]-t[i-1],s=t[i+1]-t[i];if(a*b<=0)return 0;const m=(a*s+b*p)/(p+s),lim=2.6*Math.min(Math.abs(a),Math.abs(b));return clamp(m,-lim,lim)}
      return a*b<=0?0:2*a*b/(a+b);
    });
  }
  return {canais,fim:chaves.at(-1).em};
}
function ler({t,v,d},x){
  const n=t.length;
  if(!n)return NaN;
  if(x<=t[0])return v[0];
  if(x>=t[n-1])return v[n-1];
  let i=1;while(t[i]<x)i++;
  const h=t[i]-t[i-1],u=(x-t[i-1])/h,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*v[i-1]+(u3-2*u2+u)*h*d[i-1]+(3*u2-2*u3)*v[i]+(u3-u2)*h*d[i];
}
export function lerTrilha(tr,x,saida,base){
  for(let i=0;i<CANAIS;i++){
    const c=tr.canais[i],k=c.t.length?ler(c,x+c.atraso):base[i];
    saida[i]=k;
  }
  // Os pés da trilha são marcados no chão, onde o golpe começou. Desconta o
  // avanço e o giro do corpo para o pé de apoio não escorregar.
  const A=saida[onde.A],r=saida[onde.r],s=Math.sin(-r),c=Math.cos(-r);
  for(const o of [onde.pd,onde.pe]){
    const px=saida[o],pz=saida[o+2]-A;
    saida[o]=c*px+s*pz;saida[o+2]=c*pz-s*px;saida[o+3]-=r;
  }
  return saida;
}
export const avancoEm=(tr,x)=>ler(tr.canais[onde.A],x)||0;
export const giroEm=(tr,x)=>ler(tr.canais[onde.r],x)||0;

// ---------------------------------------------------------------- andar e correr
// Um pé: apoio que anda para trás na velocidade do corpo, depois a passagem.
function passada(p,apoio,meio,alto,chute,saida){
  if(p<apoio){
    const s=p/apoio;
    saida.z=meio*(1-2*s);saida.y=0;
    saida.ponta=-.36*(1-smooth(0,.22,s))*saida.calcanhar+(.62+.34*chute)*smooth(.56,1,s);
  }else{
    const w=(p-apoio)/(1-apoio),e=w*w*w*(w*(6*w-15)+10);
    saida.z=-meio+2*meio*(e+.055*Math.sin(Math.PI*w)*(w-.35)*2);
    saida.y=alto*Math.sin(Math.PI*Math.min(1,w*1.02)**(.62+.2*(1-chute)))**1.15;
    saida.ponta=(.62+.34*chute)*(1-smooth(0,.55,w))+chute*.55*Math.sin(Math.PI*clamp(w*1.5,0,1))-.36*saida.calcanhar*smooth(.6,1,w);
  }
  return saida;
}
// Corrida solta: o pé sai do chão na velocidade do chão, sobe para trás, a coxa
// puxa o joelho para a frente e o pé já desce voltando. Sem parada nas pontas.
function corrida(p,apoio,meio,alto,saida){
  if(p<apoio){
    const s=p/apoio;
    saida.z=meio*(1-2*s);saida.y=0;saida.ponta=-.14*(1-smooth(0,.25,s))+1.0*smooth(.42,1,s);
  }else{
    const w=(p-apoio)/(1-apoio),w2=w*w,w3=w2*w,m=-2*meio*(1-apoio)/apoio;
    saida.z=meio*((3*w2-2*w3)*2-1)+m*(.62*(w3-2*w2+w)+.42*(w3-w2));
    saida.y=alto*Math.sin(Math.PI*w**.74)**1.1;
    saida.ponta=mix(1.0,1.25,smooth(0,.3,w))*(1-smooth(.25,.85,w))-.14*smooth(.6,1,w);
  }
  return saida;
}
const TROTE={apoio:[.38,.29],pe:0,atras:0,sobe:[0,0],quica:0,quadril:0,ombro:0,inclina:0,braco:0};// quem não tem corrida própria
// Coluna: o quadril cai do lado da perna que está no ar e os ombros caem do lado
// contrário, um instante depois. Entre os dois a coluna faz um "S" visto de costas.
// quadril = inclinação dele (andar, correr, disparar), em radianos; peso = quanto ele vai para
// cima do pé de apoio; ombros/depois = quanto
// o tronco dobra sobre o quadril; costas = curva de perfil; mola = quanto ela cede no passo.
function coluna(saida,K,{corre,dispara,anda,F,meio,firme}){
  // O músculo demora e o corpo deitado para a frente mistura giro com inclinação. Por isso
  // o pedido de cada passo já vem calculado em duas partes (junto e um quarto de passo depois).
  const de=l=>mix(mix(l[0],l[1],corre),l[2],dispara),O=onde,C=Math.cos,g=F-meio,q=de(K.quadril);
  saida[O.g+2]=mix(saida[O.g+2],-q*C(g),anda);saida[O.q]=mix(saida[O.q],-de(K.peso)*C(g),anda);
  saida[O.t+2]=mix(saida[O.t+2],(de(K.ombros)*C(g)+de(K.depois)*Math.sin(g))*(1-.58*firme),anda);// com a espada na mão o tronco segura mais
  saida[O.c]=mix(saida[O.c],de(K.costas)+de(K.mola)*C(2*(F-meio)-.5),anda);
}
// Braço solto que vai para a frente e para trás ao lado das costelas. Atrás o cotovelo
// puxa e a mão para no quadril; na frente a mão sobe e entra um pouco. b vai de -1 a 1.
function balanco(b,M,corre,dispara){
  const f=.5+.5*b,p=i=>{const a=M.andar[i],c=M.correr[i],d=M.disparar[i],l=k=>mix(k[0],k[1],i===2?f:f**1.25);return mix(mix(l(a),l(c),corre),l(d),dispara)};
  return [p(0),p(1),p(2)];
}
const cotovelo=(f,M,corre)=>mix(M.cotovelo[0],mix(M.cotovelo[1],M.cotovelo[2],f),corre);// andar, correr atrás, correr na frente
export const ritmoDe=(v,j)=>cadencia(v)/(j.passo??1)*(j.corrida?mix(1,j.corrida.ritmo,smooth(1.35,2.2,v)):1);
export const cadencia=v=>v<.01?0:v<1.3?.62+.40*v/1.05:mix(1.02,1.98,clamp((v-1.05)/2.35,0,1)**.8);

// Escreve em "saida" a pose de quem está no chão. e = estado do corpo, j = jeito do personagem.
export function locomover(e,j,saida){
  const v=e.vel,anda=smooth(.05,.7,v),corre=smooth(1.35,2.2,v),dispara=smooth(2.4,3.3,v);
  const parado=1-anda,f=e.fase,t=e.tempo;
  const base=j.calmo,guarda=e.guarda*(1-corre*.7);
  // Parado: respiração, peso que muda de perna e olhar solto.
  const ar=Math.sin(t*1.75),ar2=Math.sin(t*1.75-.7),troca=e.peso;
  for(let i=0;i<CANAIS;i++)saida[i]=mix(base[i],j.guarda[i],guarda);
  const G=j.guarda,qa=slerp([base[ARMA],base[ARMA+1],base[ARMA+2],base[ARMA+3]],[G[ARMA],G[ARMA+1],G[ARMA+2],G[ARMA+3]],guarda);
  const O=onde;
  if(parado>0){
    const p=parado*(1-guarda*.55);
    saida[O.q]+=p*.012*troca;saida[O.q+1]+=parado*(-.002+.002*ar);
    saida[O.g+2]+=p*.022*troca;saida[O.t+2]-=p*.030*troca;
    saida[O.t+1]+=parado*(.008*ar2);saida[O.c]+=parado*-.009*ar;
    saida[O.h]+=p*.14*Math.sin(t*.37+1.2)*Math.sin(t*.21);
    saida[O.E+1]+=parado*.003*ar2;
    // Em guarda o corpo fica baixo e quieto: só a respiração mexe.
    saida[O.q+1]+=guarda*parado*.003*Math.sin(t*2.4);
  }
  if(anda>0){
    const R=j.corrida??TROTE,z=j.corrida?corre:0,T=1/Math.max(ritmoDe(v,j),.5),apoio=mix(.60,mix(R.apoio[0],R.apoio[1],dispara),corre);
    const meio=Math.min(v*T*apoio/2,.40)/1,alto=mix(.055,mix(.17,.25,dispara),corre)*(j.joelho??1),C=Math.cos,S=Math.sin;
    const F=f*TAU,meioApoio=apoio/2*TAU,k=anda;
    const n=(i,x)=>{saida[i]=mix(saida[i],x,k)},s=(i,x)=>{saida[i]+=k*x};
    const largo=mix(.085,.055,corre)*j.largura;
    for(const [o,fase,lado] of [[O.pd,f,-1],[O.pe,(f+.5)%1,1]]){
      const p=passada(fase,apoio,meio,alto,corre*(j.joelho??1),e.pe);
      if(z>0){const c=corrida(fase,apoio,meio,mix(R.pe,R.pe*1.35,dispara),e.solto);p.z=mix(p.z,c.z-R.atras,z);p.y=mix(p.y,c.y,z);p.ponta=mix(p.ponta,c.ponta,z)}
      e.pe.calcanhar=(1-corre*.55)*(j.calcanhar??1);
      n(o,lado*(largo+.02*corre*S(TAU*fase)));n(o+1,p.y);n(o+2,p.z-.015*corre);n(o+3,lado*(.10-.06*corre));n(o+4,p.ponta);
    }
    // Quadril: sobe e desce, vai para cima do pé de apoio, gira com a perna da
    // frente e cai do lado que está no ar.
    const sobe=C(2*F-2*meioApoio);
    n(O.q,-.020*(1-corre*.55)*j.rebola*C(F-meioApoio));
    n(O.q+1,-.028-.026*corre-.02*dispara+z*mix(R.sobe[0],R.sobe[1],dispara)+sobe*mix(.010,-.021-z*R.quica,corre));
    n(O.q+2,mix(.0,.03,corre));
    // Medidas de corredores: o quadril gira uns 12 graus de ponta a ponta e o
    // tronco desconta isso, então ombros e cabeça seguem virados para a frente.
    n(O.g,(mix(.09,.11,corre)+z*R.quadril)*j.rebola*C(F));
    n(O.g+1,mix(.02,.07,corre)+.04*dispara+z*R.inclina*.5);
    n(O.g+2,-mix(.040,.032,corre)*j.rebola*C(F-meioApoio));
    n(O.t,-(mix(.15,.21,corre)+z*R.ombro)*(j.torce??1)*C(F-.15-.25*z));
    n(O.t+1,mix(.02,.11,corre)+.07*dispara+z*R.inclina*.5+(.010+.022*z)*C(2*F-2*meioApoio-.7));
    n(O.t+2,mix(.038,.030,corre)*j.rebola*C(F-meioApoio));
    n(O.c,-.02*corre);
    n(O.h,0);n(O.h+1,.02-z*R.inclina*.55);n(O.h+2,0);
    // Mão livre: cotovelo dobra mais na frente e o pulso chega por último.
    const b=C(F-.30),frente=.5+.5*b;
    // Andando o braço vai quase esticado; correndo dobra e passa ao lado das
    // costelas, sem cruzar a frente do corpo.
    n(O.E,mix(.315,.300-.022*frente,corre));
    n(O.E+1,mix(.695+.020*frente,.790+.075*frente,corre));
    n(O.E+2,mix(.035+.085*b,.050+(.135+z*R.braco)*b,corre));
    n(O.o,mix(.10,.24,corre));n(O.e,0);n(O.b,mix(.30,1,corre));// correndo, a mão livre fecha
    if(j.coluna)coluna(saida,j.coluna,{corre,dispara,anda,F,meio:meioApoio,firme:e.armado??1});
    if(j.bracos){
      const m=balanco(b,j.bracos,corre,dispara);n(O.E,m[0]);n(O.E+1,m[1]);n(O.E+2,m[2]);n(O.o,cotovelo(frente,j.bracos,corre));
    }
    // Mão da arma: o jeito de carregar é de cada um.
    j.carregar(saida,qa,{F,k,anda,corre,dispara,guarda});
  }
  if(j.luz){
    // Espada guardada na luz: a mão direita fica livre e faz o espelho da esquerda,
    // meia passada depois. "armado" vai de 0 (mãos livres) a 1 (espada na mão).
    const livre=1-(e.armado??1),solta=balanco(-Math.cos(f*TAU-.30),j.bracos,corre,dispara);solta[0]*=-1;
    solta.forEach((x,i)=>{saida[O.G+i]=mix([-base[O.E],base[O.E+1]+parado*.003*ar2,base[O.E+2]][i],x,anda)});
    saida[O.m]*=1-livre;saida[O.w]=mix(saida[O.w],mix(saida[O.o],cotovelo(.5-.5*Math.cos(f*TAU-.30),j.bracos,corre),anda),livre);
    // Chamar: o braço sobe ao lado da cabeça e a lâmina nasce para o alto. Guardar: o
    // braço estica para a frente e para fora, e a espada some na luz da palma. Os dois
    // valem parado, andando e correndo.
    for(const [k,mao,l,fio,abre] of [[e.saca??0,[-.345,1.130,.215],[-.20,.94,.28],[0,-.28,.96],.30],[e.estica??0,[-.500,.985,.235],[-.66,.62,.42],[-.35,-.70,.62],.10]]){
      const s=smooth(0,1,k);if(s<=0)continue;
      mao.forEach((x,i)=>{saida[O.D+i]=mix(saida[O.D+i],x,s)});
      saida[O.m]*=1-s;saida[O.w]=mix(saida[O.w],abre,s);saida[O.k]=mix(saida[O.k],.5,s);
      const q=slerp(qa,giroDaArma(l,fio),s);for(let i=0;i<4;i++)qa[i]=q[i];
    }
  }
  saida.set(unit(qa),ARMA);
  return saida;
}
// Pulo: encolhe, estica, recolhe as pernas no alto e abre para cair.
export function noAr(e,j,saida){
  const vy=e.vy,sobe=smooth(.2,2.3,vy),cai=smooth(-.3,-2.3,vy),alto=1-Math.max(sobe,cai),O=onde,k=smooth(.6,2.2,e.vel);
  saida.set(j.guarda);
  const pd=[-.10,.02+.17*alto+.03*sobe,-.10*sobe*k+.10*alto-.04*cai,-.1,.75*sobe+.45*alto+.25*cai];
  const pe=[.10,.02+.10*alto+.10*sobe,.16*sobe*k-.13*alto+.12*cai,.1,.35*sobe+.75*alto+.05*cai];
  saida.set(pd,O.pd);saida.set(pe,O.pe);
  saida.set([0,-.02+.05*sobe,.02],O.q);
  saida.set([.05*k,-.03*sobe+.12*alto+.02*cai,0],O.g);
  saida.set([-.08*k,-.06*sobe+.17*alto+.05*cai,0],O.t);
  saida[O.c]=-.05*sobe+.07*alto;
  saida.set([0,-.06*sobe+.06*alto+.12*cai,0],O.h);
  saida.set([.33+.05*cai,.80+.05*alto+.10*cai,.06],O.E);
  saida[O.o]=.30+.2*cai;saida[O.b]=mix(.3,1,k);
  if(j.luz)saida.set([-.33-.05*cai,.80+.05*alto+.10*cai,.06],O.G);
  j.voar(saida,{sobe,alto,cai,corre:k});
  return saida;
}

// ---------------------------------------------------------------- o corpo
export function corpo(rig,jeito,maos,ficha=FICHA.seypher,saia=null){
  const b=n=>rig.get(n),at=n=>b(n).at,j=jeito,porte=rig.porte,PE=porte?.pe??1,PEITO=at('chest'),doPeito=porte?.doPeito??(p=>sub(p,PEITO));
  const e={vel:0,fase:0,tempo:j.semente??0,guarda:0,peso:1,alvoPeso:1,trocaPeso:3,vy:0,pe:{calcanhar:1},solto:{}};
  let saida=new Float64Array(CANAIS),fonte=new Float64Array(CANAIS);
  const antes=new Float64Array(CANAIS),ritmo=new Float64Array(CANAIS);
  const resto=new Float64Array(CANAIS),restoV=new Float64Array(CANAIS);
  let meia=.07,novo=true,pronto=false;
  // O que cede com a física: inclinação do corpo, joelhos na queda, equilíbrio
  // e a arma na mão. A rapidez de cada um sai da força e da inércia da ficha.
  const F={frente:solto(),lado:solto(),queda:solto(),olha:solto(),bx:solto(),bz:solto(),armaP:solto(),armaY:solto(),recuo:solto(),peito:[solto(),solto(),solto()],esq:[solto(),solto(),solto()],dir:[solto(),solto(),solto()],desvio:[solto(),solto(),solto()],falta:solto()};
  const inerciaTronco=ficha.corpo*.50*.026,fTronco=firmeza(ficha.tronco,inerciaTronco),fArma=firmeza(ficha.braco,ficha.arma.inercia);
  let aF=0,aL=0,giroAntes=0,noChao=true;
  const apertoR=[...maos.R.amount],fora={arma:null};const rolos={R:{},L:{}};let noCabo=null;const raiz={r:0,y:0,pronta:false};
  const medida={mao:0,solta:0,desvio:0,com:[0,0,0],apoio:null,fTronco,fArma};

  const lados=[-1,1].map(s=>{
    const A=s<0?'R':'L',o={s,A};
    o.clav=sub(at('clavicle'+A),at('chest'));o.ombro=sub(at('arm'+A),at('clavicle'+A));
    const br=sub(at('forearm'+A),at('arm'+A)),an=sub(at('hand'+A),at('forearm'+A));
    o.braco=len(br);o.ante=len(an);o.dBraco=unit(br);o.dAnte=unit(an);
    o.baseBraco=conj(moldura(o.dBraco,X));o.baseAnte=conj(moldura(o.dAnte,X));
    o.coxaDe=sub(at('thigh'+A),at('pelvis'));
    const cx=sub(at('shin'+A),at('thigh'+A)),cn=sub(at('foot'+A),at('shin'+A));
    o.coxa=len(cx);o.canela=len(cn);
    o.baseCoxa=conj(moldura(unit(cx),X));o.baseCanela=conj(moldura(unit(cn),X));
    o.tornozelo=at('foot'+A)[1];
    return o;
  });
  // Referencial de um osso: -Y ao longo dele, X no eixo da dobra.
  function moldura(d,eixo){
    const y=mul(d,-1);let x=sub(eixo,mul(y,dot(eixo,y)));
    x=unit(len(x)<1e-6?cross(Math.abs(y[1])<.9?Y:Z,y):x);
    return deEixos(x,y,cross(x,y));
  }
  const ypr=(y,p,r)=>qmul(qmul(axis(Y,y),axis(X,p)),axis(Z,r));
  const local=(osso,pai,mundo)=>{b(osso).currentLocal={...b(osso).restLocal,q:qmul(conj(pai),mundo)}};

  // Troca de movimento: o que falta para a pose nova vira uma mola que se apaga.
  function trocar(tempo=.07){novo=true;meia=Math.max(.001,tempo)}

  function mover(dt,o){
    e.tempo+=dt;
    // Aceleração de verdade do corpo no chão, para a frente e para o lado.
    const suave=1-Math.exp(-dt*14);
    aF+=((o.aFrente??0)-aF)*suave;aL+=((o.aLado??0)-aL)*suave;
    const alfa=clamp((o.curva-giroAntes)/Math.max(dt,1e-4),-60,60);giroAntes=o.curva;noChao=!o.ar;
    e.vel=o.vel;e.vy=o.vy;e.armado=o.armado??1;e.saca=o.saca??0;e.estica=o.estica??0;e.palma=o.palma??0;
    e.guarda+=((o.guarda?1:0)-e.guarda)*(1-Math.exp(-dt*(o.guarda?9:3)));
    if(o.vel>.05)e.fase=(e.fase+dt*ritmoDe(o.vel,j))%1;
    else if((e.trocaPeso-=dt)<0){e.alvoPeso*=-1;e.trocaPeso=3.4+2.6*Math.abs(Math.sin(e.tempo*7))}
    e.peso+=(e.alvoPeso-e.peso)*(1-Math.exp(-dt*1.9));
    // A queda chega com a velocidade que tinha; os joelhos param o corpo.
    if(o.pousou){const v=Math.min(3.4,Math.abs(o.impacto??2.5));F.queda.v-=v*.95;F.armaP.v+=v*.9}
    const golpe=o.trilha?.4:1;
    musculo(F.frente,inclinar(aF,.17)*golpe,3.4,dt);
    musculo(F.lado,-inclinar(aL,mix(.15,j.corrida?.curva??.15,smooth(1.35,2.2,e.vel)))*golpe,3.4,dt);// quem corre deita na curva
    musculo(F.olha,clamp(o.curva*.045,-.26,.26)*golpe,4,dt);
    musculo(F.queda,0,2.5,dt);
    musculo(F.recuo,0,4.5,dt);
    // A arma tem peso: resiste ao giro do corpo e pende um pouco, sem soltar.
    const I=ficha.arma.inercia,peso=ficha.arma.massa*ficha.arma.meio;
    musculo(F.armaY,clamp(-I*alfa/ficha.braco-peso*aL/ficha.braco*.5,-.06,.06),fArma,dt);
    musculo(F.armaP,clamp(peso*9.81/ficha.braco,0,.05),fArma,dt);
  }
  // Batida no alvo: a arma e o peito devolvem parte do impulso.
  function bater(forca=1){F.recuo.v-=1.1*forca;F.armaP.v-=2.2*forca;F.armaY.v*=.3}

  // Monta a pose do quadro. o = {trilha,quando,ar,olhar,altura}
  function posar(dt,o){
    if(o.trilha)lerTrilha(o.trilha,o.quando,fonte,j.guarda);
    else if(o.ar)noAr(e,j,fonte);
    else locomover(e,j,fonte);
    // A mesma rotação tem dois sinais; fica com o mais perto da pose anterior.
    if(pronto){let d=0;for(let i=0;i<4;i++)d+=fonte[ARMA+i]*antes[ARMA+i];if(d<0)for(let i=0;i<4;i++)fonte[ARMA+i]*=-1}
    if(novo&&pronto)for(let i=0;i<CANAIS;i++){resto[i]=antes[i]-fonte[i];restoV[i]=clamp(ritmo[i],-9,9)*.55}
    if(novo&&pronto){const r=onde.r;resto[r]=curto(resto[r]);restoV[r]*=.4;resto[onde.A]=restoV[onde.A]=0}
    novo=false;
    // Preparo do pulo: dobra os joelhos, leva o tronco para a frente e os braços para trás.
    if(o.agacha>0){const a=o.agacha,O=onde;fonte[O.q+1]-=.115*a;fonte[O.q+2]-=.02*a;fonte[O.t+1]+=.24*a;fonte[O.h+1]-=.10*a;for(const i of [O.E,O.G]){fonte[i+1]+=.05*a;fonte[i+2]-=.17*a}}
    const d=2*Math.LN2/meia,ex=Math.exp(-d*dt);
    for(let i=0;i<CANAIS;i++){
      const j1=restoV[i]+resto[i]*d;
      resto[i]=ex*(resto[i]+j1*dt);restoV[i]=ex*(restoV[i]-j1*d*dt);
      const x=fonte[i]+resto[i];
      ritmo[i]=pronto&&dt>1e-5?(x-antes[i])/dt:0;
      antes[i]=saida[i]=x;
    }
    pronto=true;
    montar(dt,o);
  }

  function montar(dt,o){
    const O=onde,v=saida,altura=o.altura??0;
    const V=(k,n=3)=>{const i=O[k];return n===3?[v[i],v[i+1],v[i+2]]:n===4?[v[i],v[i+1],v[i+2],v[i+3]]:[v[i],v[i+1],v[i+2],v[i+3],v[i+4]]};
    const queda=clamp(F.queda.x,-.17,0),curva=F.olha.x;
    if(dt>0)equilibrar(dt,o);
    // --- quadril
    const [gy,gx,gz]=V('g'),q=V('q');
    const Wq=ypr(gy,gx+F.frente.x*.45-queda*.8,gz+F.lado.x*.6);
    // perna comprida dobra muito mais o joelho com a mesma descida: o quadril fica mais alto
    const centro=[q[0]+F.bx.x,at('pelvis')[1]+q[1]+queda+(porte?.012:0),q[2]+F.bz.x+queda*.25];
    // --- pés: onde o tornozelo precisa ficar
    const pes=lados.map(l=>{
      const [x,y,z,g,p0]=V(l.s<0?'pd':'pe',5),salto=j.salto*(1-smooth(.02,.10,y)*.3);
      const p=Math.max(p0,-.5)+salto*(p0>=0?1:.4),G=axis(Y,g),R=axis(X,p);
      const pivo=[0,0,(p>0?.118:-.066)*PE];
      const torn=add([x,Math.max(0,y),z],turn(G,add(pivo,turn(R,sub([0,l.tornozelo,0],pivo)))));
      return {l,G,R,p,torn,y,g};
    });
    // O quadril desce até as duas pernas alcançarem o chão, sem esticar de vez.
    let falta=0;
    for(const f of pes){
      const h=add(centro,turn(Wq,f.l.coxaDe)),L=(f.l.coxa+f.l.canela)*(porte?.995:.985);
      const dx=f.torn[0]-h[0],dz=f.torn[2]-h[2],alc=f.torn[1]+Math.sqrt(Math.max(.04,L*L-dx*dx-dz*dz));
      // Chegando no limite da perna ele já vem baixando, em vez de bater no limite.
      const sobra=alc-h[1],m=porte?.016:.035,baixa=sobra>m?0:sobra<-m?sobra:-((m-sobra)**2)/(4*m);
      falta=Math.min(falta,baixa*(1-smooth(.03,.12,f.y)*(o.ar?1:.75)));
    }
    // O peso do corpo não deixa o quadril dar soquinho: ele chega lá em dois quadros.
    if(!F.falta.pronto){F.falta.pronto=true;F.falta.x=falta}
    musculo(F.falta,falta,o.trilha?22:9,Math.max(dt,1e-5));
    centro[1]+=F.falta.x;
    b('pelvis').currentLocal={...b('pelvis').restLocal,t:centro,q:Wq};
    for(const f of pes){
      const {l,G,R}=f,H=add(centro,turn(Wq,l.coxaDe));
      const g=curto(f.g-gy)*.6+gy,polo=[Math.sin(g)+l.s*.13,.0,Math.cos(g)];
      const ik=twoBone(H,f.torn,polo,l.coxa,l.canela).pose,dobra=unit(cross(polo,sub(ik[2],H)));
      const Wc=qmul(moldura(unit(sub(ik[1],ik[0])),dobra),l.baseCoxa),Wn=qmul(moldura(unit(sub(ik[2],ik[1])),dobra),l.baseCanela);
      local('thigh'+l.A,Wq,Wc);local('shin'+l.A,Wc,Wn);
      local('foot'+l.A,Wn,qmul(G,R));
      b('toes'+l.A).currentLocal={...b('toes'+l.A).restLocal,q:axis(X,f.p>0?-Math.min(.78,f.p*.86):.1*f.p)};
    }
    // --- coluna: segurada pelo músculo do tronco, chega e para
    const [ty,tx,tz]=V('t'),c=v[O.c];
    const alvo=[ty+curva*.35,tx+F.frente.x*.55-queda*1.5+F.recuo.x,tz+F.lado.x*.4],P=F.peito;
    if(!P.pronto){P.pronto=true;P.forEach((m,i)=>{m.x=alvo[i]})}
    P.forEach((m,i)=>musculo(m,alvo[i],o.trilha?fTronco*1.6:fTronco,Math.max(dt,1e-5)));
    const Qe=ypr(alvo[0]*.46,alvo[1]*.48+c,alvo[2]*.5),Qp=ypr(P[0].x-alvo[0]*.46,P[1].x-alvo[1]*.48-c,P[2].x-alvo[2]*.5);
    const We=qmul(Wq,Qe),Wp=qmul(We,Qp);
    b('spine').currentLocal={...b('spine').restLocal,q:Qe};
    b('chest').currentLocal={...b('chest').restLocal,q:Qp};
    const pEsp=add(centro,turn(Wq,b('spine').restLocal.t)),pPeito=add(pEsp,turn(We,b('chest').restLocal.t));
    // --- cabeça: fica no rumo do olhar e o pescoço divide o giro
    let [hy,hx,hz]=V('h');
    if(o.olhar!==undefined&&o.olhar!==null)hy=mix(hy,clamp(o.olhar,-1.15,1.15),o.trilha?.35:.75);
    hy+=curva*.8;
    let rel=qmul(conj(Wp),ypr(hy,hx,hz));
    if(rel[3]<0)rel=mul(rel,-1);
    const ang=2*Math.acos(clamp(rel[3],-1,1));
    if(ang>1.35)rel=slerp(identity,rel,1.35/ang);
    const Qn=slerp(identity,rel,.42);
    b('neck').currentLocal={...b('neck').restLocal,q:Qn};
    b('head').currentLocal={...b('head').restLocal,q:qmul(conj(Qn),rel)};
    // --- braços
    const noPeito=p=>add(pPeito,turn(Wp,doPeito(p)));
    const D0=V('D');let D=porte?porte.doCorpo(D0):D0,Qa=unit(V('a',4));
    const preso=clamp(v[O.k],0,1);
    if(preso>0){D=lerp3(D,noPeito(D0),preso);Qa=slerp(Qa,qmul(Wp,Qa),preso)}
    D=[D[0]+F.bx.x*(1-preso),D[1]+queda*.8*(1-preso),D[2]+F.bz.x*(1-preso)];
    Qa=qmul(ypr(F.armaY.x,F.armaP.x,0),Qa);
    if(saia)Qa=desviar(D,Qa,centro,dt);
    let E=noPeito(pendurar(F.esq,V('E'),dt,o)),Qe2=null;
    // Troca de mão: primeiro as duas fecham no cabo, a arma passa a seguir a
    // esquerda e só então a direita solta. Na volta é o contrário.
    const passa=clamp(v[O.x],0,1),duas=Math.max(clamp(v[O.m],0,1),smooth(0,.3,passa)),daEsquerda=smooth(.3,.5,passa),armado=smooth(0,1,e.armado??1),firme=(1-smooth(.5,1,passa))*armado;
    // Mão livre: solta parado e andando, fechada correndo. Com a luz na palma, abre.
    const livres=i=>mix(Math.max(.02,v[O.b]*[.8,.95,1,1.05,.8][i]),[.95,.97,.97,.97,.97][i],smooth(.55,.95,v[O.b]));
    const fechada=[.42,.50,.54,.58,.45];// segurando uma coisa leve: xícara, celular, guidão
    maos.R.amount=apertoR.map((x,i)=>mix(mix(mix(livres(i),fechada[i],Math.max(armado,o.pega?.[0]??0)),.05,e.palma??0),x,smooth(.25,.8,firme)*(1-(e.palma??0))));
    const mR=braco(lados[0],firme<1?lerp3(noPeito(pendurar(F.dir,V('G'),dt,o)),D,firme):(F.dir.pronto=false,D),Qa,v[O.w],true,firme,0,o.trilha&&j.fio?.60:Math.PI);
    Qa=mR.alvo;// a lâmina gira junto com a mão
    if(duas>.01){
      const eixo=turn(Qa,Z);E=lerp3(E,add(D,mul(eixo,v[O.s])),duas);
      // A outra mão pega o cabo pelo lado de dentro.
      const q=qmul(conj(Qa),giroDaArma(eixo,sub(E,noPeito([.202,1.026,0]))));
      if(duas<.1)aperto.g=undefined;
      Qe2=qmul(Qa,axis(Z,torcer(aperto,curto(2*Math.atan2(q[2],q[3])),dt,16)));
    }
    maos.L.amount=maos.L.amount.map((x,i)=>mix(mix(livres(i),fechada[i],o.pega?.[1]??0),.78,smooth(.4,.9,duas)));
    const mL=braco(lados[1],E,Qe2,v[O.o],false,duas,v[O.e]);
    // A arma é rígida na mão que segura: sai da mão de verdade, não do desejo.
    // O punho tem limite; o resto é o cabo inclinando na palma, até uns 40 graus.
    // Rodar dentro da mão fechada não conta: é o cabo escorregando nos dedos.
    const naPalma=q=>{
      const m=turn(q,Z),z=turn(Qa,Z),g=Math.acos(clamp(dot(m,z),-1,1));
      return g>.70?qmul(between(z,unit(add(mul(m,Math.sin(g-.70)),mul(z,Math.sin(.70))))),Qa):Qa;
    };
    let cabo=mR.palma,Qw=naPalma(mR.arma);
    if(daEsquerda>0){
      const q=naPalma(qmul(mL.arma,qmul(conj(mL.alvo),Qa))),p=sub(mL.palma,mul(turn(q,Z),v[O.s]));
      Qw=slerp(Qw,q,daEsquerda);cabo=lerp3(cabo,p,daEsquerda);
    }
    medida.solta=duas>.98?len(sub(mL.palma,add(cabo,mul(turn(Qw,Z),v[O.s])))):0;
    medida.desvio=Math.acos(clamp(dot(turn(Qw,Z),turn(Qa,Z)),-1,1));
    poseHand(rig,-1,'R',maos.R);poseHand(rig,1,'L',maos.L);
    // O corpo não estica nem amassa: quem absorve a queda é a perna.
    const chao=trs([0,altura,0],axis(Y,v[O.r]));
    fk(rig,chao);Object.assign(raiz,{r:v[O.r],y:altura,pronta:!!noCabo});
    noCabo=compose(chao,trs(cabo,Qw));
    fora.arma=compose(noCabo,trs([.34-maos.R.fit.center/1000,-.596,-.01],identity));

    function braco(l,alvoMao,Q,aberto,arma,forca=1,pulso=0,gira=Math.PI){
      const {s,A}=l,clav=add(pPeito,turn(Wp,l.clav)),ombro0=add(clav,turn(Wp,l.ombro));
      const vai=turn(conj(Wp),sub(alvoMao,ombro0)),d=len(vai)||1;
      // O ombro sobe e avança com a mão: um terço do movimento do braço é dele.
      const sobe=.50*smooth(-.75,.95,vai[1]/d),frente=clamp(vai[2]/d*.26-s*vai[0]/d*.24*smooth(-.2,.5,vai[2]/d),-.34,.46);
      const Wcl=qmul(Wp,qmul(axis(Y,-s*frente),axis(Z,s*sobe))),S=add(clav,turn(Wcl,l.ombro));
      local('clavicle'+A,Wp,Wcl);
      // Cotovelo: para baixo e para trás; abre quando a mão sobe ou cruza o peito.
      const acima=smooth(-.1,.75,vai[1]/d),ab=clamp(aberto+acima*.45,-.3,1.2);
      const polo=turn(Wp,[s*(.30+.95*ab),-.85+.72*ab,-.52+.12*ab]);
      const lim=(l.braco+l.ante)*.992;let ik,dobra,L=0,QR=Q,QM=Q,inclina=0,desfaz=identity;
      const alcancar=q=>{
        const punho=q?sub(alvoMao,mul(turn(q,pegada(s,maos)),forca)):alvoMao,DS=sub(punho,S);L=len(DS);
        ik=twoBone(S,L>lim?add(S,mul(DS,lim/L)):punho,polo,l.braco,l.ante,2.52).pose;dobra=unit(cross(sub(ik[2],S),polo));
      };
      alcancar(Q);
      if(Q){
        // Pegada de aperto de mão: a mão gira no cabo até ficar na linha do
        // antebraço, e o que ainda falta o cabo faz passando inclinado pela palma.
        // O punho quase não dobra.
        const rolo=rolos[A];let giro=0,leva=0;
        for(let vez=0;vez<2;vez++){
          const a=turn(conj(Q),unit(sub(ik[2],ik[1]))),r=Math.hypot(a[0],a[1]);
          giro=rolo.g===undefined||r>.12?curto(Math.atan2(a[0],-a[1])-Math.atan2(l.dAnte[0],-l.dAnte[1])):rolo.g;if(vez)giro=girarAte(rolo,giro,dt,Math.min(gira+1.2,2.6),18);
          // A arma acompanha até "gira"; daí em diante só a mão escorrega no cabo.
          leva=clamp(giro,-gira,gira);QR=qmul(Q,axis(Z,leva));inclina=clamp(Math.atan2(a[2],Math.max(r,.05))*.66,-.30,.72);
          QM=qmul(qmul(Q,axis(Z,giro)),axis(X,-inclina));desfaz=qmul(axis(X,inclina),axis(Z,leva-giro));alcancar(QM);
        }
      }
      const Wb=qmul(moldura(unit(sub(ik[1],ik[0])),dobra),l.baseBraco);
      let Wa=qmul(moldura(unit(sub(ik[2],ik[1])),dobra),l.baseAnte);
      const solta=qmul(Wa,qmul(axis(X,-.10+pulso),axis(Z,-s*.12)));
      const Qm=Q?(forca<.999?slerp(solta,QM,smooth(.05,.95,forca)):QM):solta;
      // Parte do giro do punho é feita pelo antebraço.
      const rel=qmul(conj(Wa),Qm);let g=2*Math.atan2(dot(rel,[...l.dAnte,0]),rel[3]);
      g=girarAte(l,curto(g),dt,2.3,26);
      Wa=qmul(Wa,axis(l.dAnte,g*.58));
      let mao=qmul(conj(Wa),Qm);if(mao[3]<0)mao=mul(mao,-1);
      const gm=2*Math.acos(clamp(mao[3],-1,1));
      if(gm>1.5)mao=slerp(identity,mao,1.5/gm);
      local('arm'+A,Wcl,Wb);local('forearm'+A,Wb,Wa);
      b('hand'+A).currentLocal={...b('hand'+A).restLocal,q:mao};
      if(arma)medida.mao=Math.max(0,L-lim);
      const q=qmul(Wa,mao);
      return {q,palma:add(ik[2],turn(q,pegada(s,maos))),alvo:QR,arma:qmul(q,desfaz)};
    }
  }
  // Equilíbrio: leva o quadril até o centro de massa cair dentro do apoio dos
  // pés, adiantado pela aceleração (altura x a/g), como um pêndulo invertido.
  function equilibrar(dt,o){
    const c=medida.com=centroDeMassa(rig,{...ficha.arma,massa:ficha.arma.massa*(e.armado??1),onde:noCabo});
    const pe=['R','L'].map(l=>{const f=b('foot'+l).world,d=b('toes'+l).world;return [(f[12]+d[12])/2,(f[14]+d[14])/2,Math.min(f[13],d[13]+.05)]});
    const baixo=Math.min(pe[0][2],pe[1][2]),em=pe.filter(p=>p[2]<baixo+.045);
    let ex=0,ez=0;medida.apoio=null;
    if(!o.ar&&noChao&&e.vel<.5&&!saida[onde.r]){
      const folga=.045,x0=Math.min(...em.map(p=>p[0]))-folga,x1=Math.max(...em.map(p=>p[0]))+folga,z0=Math.min(...em.map(p=>p[1]))-.07,z1=Math.max(...em.map(p=>p[1]))+.08;
      const px=c[0]-c[1]*clamp(aL/9.81,-.2,.2)*.5,pz=c[2]-c[1]*clamp(aF/9.81,-.2,.2)*.5;
      ex=clamp(px,x0,x1)-px;ez=clamp(pz,z0,z1)-pz;medida.apoio=[x0,x1,z0,z1];
    }
    const lim=.09;
    musculo(F.bx,clamp(F.bx.x+ex*1.25,-lim,lim)*(e.vel<.5?1:0),2.6,dt);
    musculo(F.bz,clamp(F.bz.x+ez*1.25,-lim,lim)*(e.vel<.5?1:0),2.6,dt);
  }
  // Braço livre: um peso pendurado no ombro. Vai para o lugar dele devagar, fica
  // para trás quando o corpo arranca e nunca encosta na barriga nem na saia.
  function pendurar(m,p,dt,o){
    const alvo=[p[0]+clamp(-aL*.0025,-.03,.03),p[1],p[2]+clamp(-aF*.0035,-.05,.05)];
    const [a,b]=ficha.barriga,fora=q=>{
      const n=Math.hypot(q[0],q[2])||1e-4,x=q[0]/n,z=q[2]/n;
      let r=1/Math.hypot(x/a,z/b);if(saia&&q[1]<saia.topo)r=Math.max(r,saia.repouso(q[1],x,z));
      r+=.055;if(n<r){q[0]=x*r;q[2]=z*r}return q;
    };
    fora(alvo);
    if(!m.pronto){m.pronto=true;m.forEach((v,i)=>{v.x=alvo[i];v.v=0})}
    const f=o.trilha?3.0:e.vel>.05?8:4;
    m.forEach((v,i)=>musculo(v,alvo[i],f,Math.max(dt,1e-5)));
    return fora(m.map(v=>v.x));
  }
  // Cajado comprido: gira na mão o necessário para só apertar o vestido. Quem
  // segura é a perna. Usa a posição da saia do quadro anterior.
  const LADO=.30;
  function desviar(D,Q,centro,dt){
    const l0=turn(Q,Z);let l=l0;const s=Math.sin(raiz.r),c=Math.cos(raiz.r),desce=centro[1]-at('pelvis')[1];
    for(let volta=0;volta<3&&raiz.pronta;volta++){
      let pior=.001,onde=null;
      for(let u=.10;u<.94;u+=.07){
        const p=sub(D,mul(l,u)),y=p[1]-desce,px=p[0]-centro[0],dz=p[2]-centro[2],R=Math.hypot(px,dz)||1e-4;
        // Rente ao eixo do corpo, sai pelo lado da mão que segura: não cruza as pernas.
        const dx=px-LADO*(1-smooth(.05,.34,R)),n=Math.hypot(dx,dz)||1e-4,x=dx/n,z=dz/n;
        if(y>saia.topo||y<.10)continue;
        const X=c*x+s*z,W=c*z-s*x,perna=saia.perna(c*centro[0]+s*centro[2],p[1]+raiz.y,c*centro[2]-s*centro[0],X,W)+.040;
        const falta=Math.max(y>saia.barra-.02?saia.repouso(y,x,z)-.020:0,perna)-R;
        if(falta*u>pior){pior=falta*u;onde=[centro[0]+x*(R+falta),p[1],centro[2]+z*(R+falta)]}
      }
      if(!onde)break;l=unit(sub(D,onde));
    }
    F.desvio.forEach((m,i)=>musculo(m,l[i]-l0[i],34,Math.max(dt,1e-5)));
    const novo=unit(add(l0,F.desvio.map(m=>m.x)));
    return qmul(between(l0,novo),Q);
  }
  // Torção do antebraço e da mão no cabo: um músculo gira rápido, mas não pula.
  const aperto={};
  // Antebraço e mão giram até um limite para cada lado e voltam pelo mesmo
  // caminho: nunca dão a volta completa.
  function girarAte(l,g,dt,lim,max){
    if(l.g===undefined)return l.g=clamp(g,-lim,lim);
    const alvo=Math.abs(g)>lim?lim*Math.sign(l.g||g):g;
    return l.g+=clamp(alvo-l.g,-max*dt,max*dt);
  }
  function torcer(l,g,dt,max){
    if(l.g===undefined)return l.g=g;
    return l.g+=clamp(curto(g-l.g),-max*dt,max*dt);
  }
  const lerp3=(a,c,t)=>[mix(a[0],c[0],t),mix(a[1],c[1],t),mix(a[2],c[2],t)];
  const pegada=(s,m)=>[-s*(m[s<0?'R':'L'].fit?.center??19)/1000,-.084,0].map(v=>v*(porte?.mao??1));
  Object.assign(fora,{estado:e,mover,posar,trocar,bater,medida,canais:()=>saida,cabo:()=>noCabo});
  return fora;
}
