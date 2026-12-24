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
import {unit,dot,sub,mul,len,mix,smooth,clamp,trsEm,comporEm,X,Y,Z,identity} from '../laboratorio/core/math/math.mjs';
import {tres,canal3,soma,tira,vezes,cruz,unidade,meio3,tamanho,canal4,unidade4,oposto4,giro,contra,junta,ypr,vira,desliza,entre,dosEixos,moldura,dobrar,girarOsso} from '../laboratorio/core/math/contas.mjs';
import {fk} from '../laboratorio/skeleton/rig.mjs';
import {musculo,solto,firmeza,partesDe,centroDeMassa,inclinar,FICHA} from './fisica.mjs';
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
export const giroDaArma=(direcao,fio)=>armaPara(direcao,fio).slice();// para guardar
function armaPara(direcao,fio){// vale só até o fim da conta (contas.mjs)
  const z=unidade(direcao);let y=tira(vezes(fio,-1),vezes(z,-(fio[0]*z[0]+fio[1]*z[1]+fio[2]*z[2])));
  if(tamanho(y)<.05)y=tira(Y,vezes(z,z[1]));
  y=unidade(y);
  return dosEixos(cruz(y,z),y,z);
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
  const G=j.guarda,qa=desliza(canal4(base,ARMA),canal4(G,ARMA),guarda);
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
      const q=desliza(qa,armaPara(l,fio),s);for(let i=0;i<4;i++)qa[i]=q[i];
    }
  }
  const q=unidade4(qa);for(let i=0;i<4;i++)saida[ARMA+i]=q[i];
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
// Dedos da mão livre: solta, fechada na corrida e segurando uma coisa leve (xícara, celular, guidão).
const SOLTA=[.8,.95,1,1.05,.8],CORRE=[.95,.97,.97,.97,.97],SEGURA=[.42,.50,.54,.58,.45],OMBRO=[.202,1.026,0],UM=[1,1,1];
export function corpo(rig,jeito,maos,ficha=FICHA.seypher,saia=null){
  const b=n=>rig.get(n),at=n=>b(n).at,j=jeito,porte=rig.porte,PE=porte?.pe??1,MAO=porte?.mao??1,PEITO=at('chest'),PELVE=at('pelvis')[1],doPeito=porte?.doPeito??(p=>tira(p,PEITO));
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
  const apertoR=[...maos.R.amount],fora={},massas=partesDe(rig),raiz={r:0,y:0,pronta:false};
  // Onde a bacia está e as matrizes do corpo e do cabo: as listas são sempre as mesmas.
  const centro=[.5,.5,.5],meioDoPeso=[.5,.5,.5],CHAO=new Float64Array(16),PUNHO=new Float64Array(16),CABO=new Float64Array(16);let noCabo=null;
  // Giros da bacia, da coluna e do peito e o lugar do peito, valendo só durante a montagem da pose.
  let Wq=null,We=null,Wp=null,pPeito=null;

  const lados=[-1,1].map(s=>{
    const A=s<0?'R':'L',o={s,A,mao:maos[A],pisa:s<0?onde.pd:onde.pe,rolo:{},
      oClav:b('clavicle'+A),oBraco:b('arm'+A),oAnte:b('forearm'+A),oMao:b('hand'+A),oCoxa:b('thigh'+A),oCanela:b('shin'+A),oPe:b('foot'+A),oDedo:b('toes'+A)};
    o.clav=sub(at('clavicle'+A),at('chest'));o.ombro=sub(at('arm'+A),at('clavicle'+A));
    const br=sub(at('forearm'+A),at('arm'+A)),an=sub(at('hand'+A),at('forearm'+A));
    o.braco=len(br);o.ante=len(an);o.dBraco=unit(br);o.dAnte=unit(an);o.lim=(o.braco+o.ante)*.992;o.doCabo=Math.atan2(o.dAnte[0],-o.dAnte[1]);
    o.baseBraco=contra(moldura(o.dBraco,X)).slice();o.baseAnte=contra(moldura(o.dAnte,X)).slice();
    o.coxaDe=sub(at('thigh'+A),at('pelvis'));
    const cx=sub(at('shin'+A),at('thigh'+A)),cn=sub(at('foot'+A),at('shin'+A));
    o.coxa=len(cx);o.canela=len(cn);o.perna=(o.coxa+o.canela)*(porte?.995:.985);
    o.baseCoxa=contra(moldura(unit(cx),X)).slice();o.baseCanela=contra(moldura(unit(cn),X)).slice();
    o.tornozelo=at('foot'+A)[1];
    return o;
  });
  const oBacia=b('pelvis'),oColuna=b('spine'),oPeito=b('chest'),oPescoco=b('neck'),oCabeca=b('head');
  // Volta o osso para o lugar de repouso com o giro desta pose. "local" recebe os giros vistos do chão.
  const posto=(o,q)=>{const c=o.currentLocal,r=o.restLocal;c.t=r.t;c.s=r.s;girarOsso(o,q)};
  const local=(o,pai,mundo)=>posto(o,junta(contra(pai),mundo));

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
    const queda=clamp(F.queda.x,-.17,0);
    if(dt>0)equilibrar(dt,o);
    pernas(dt,o,queda);tronco(dt,o,queda);bracos(dt,o,queda);
    poseHand(rig,-1,'R',maos.R);poseHand(rig,1,'L',maos.L);
    // O corpo não estica nem amassa: quem absorve a queda é a perna.
    raiz.r=saida[onde.r];raiz.y=o.altura??0;raiz.pronta=!!noCabo;
    trsEm(CHAO,tres(0,raiz.y,0),giro(Y,raiz.r),UM);fk(rig,CHAO);
    noCabo=comporEm(CABO,CHAO,PUNHO);
  }

  function pernas(dt,o,queda){
    const O=onde,v=saida,gy=v[O.g];
    // --- quadril
    Wq=ypr(gy,v[O.g+1]+F.frente.x*.45-queda*.8,v[O.g+2]+F.lado.x*.6);
    // perna comprida dobra muito mais o joelho com a mesma descida: o quadril fica mais alto
    centro[0]=v[O.q]+F.bx.x;centro[1]=PELVE+v[O.q+1]+queda+(porte?.012:0);centro[2]=v[O.q+2]+F.bz.x+queda*.25;
    // --- pés: onde o tornozelo precisa ficar
    for(const l of lados){
      const i=l.pisa,y=v[i+1],p0=v[i+4],salto=j.salto*(1-smooth(.02,.10,y)*.3);
      const p=Math.max(p0,-.5)+salto*(p0>=0?1:.4),G=giro(Y,v[i+3]),R=giro(X,p),pivo=tres(0,0,(p>0?.118:-.066)*PE);
      l.torn=soma(tres(v[i],Math.max(0,y),v[i+2]),vira(G,soma(pivo,vira(R,tira(tres(0,l.tornozelo,0),pivo)))));
      l.giroPe=junta(G,R);l.ponta=p;l.alto=y;
    }
    // O quadril desce até as duas pernas alcançarem o chão, sem esticar de vez.
    let falta=0;
    for(const l of lados){
      const h=soma(centro,vira(Wq,l.coxaDe)),L=l.perna,T=l.torn;
      const dx=T[0]-h[0],dz=T[2]-h[2],alc=T[1]+Math.sqrt(Math.max(.04,L*L-dx*dx-dz*dz));
      // Chegando no limite da perna ele já vem baixando, em vez de bater no limite.
      const sobra=alc-h[1],m=porte?.016:.035,baixa=sobra>m?0:sobra<-m?sobra:-((m-sobra)**2)/(4*m);
      falta=Math.min(falta,baixa*(1-smooth(.03,.12,l.alto)*(o.ar?1:.75)));
    }
    // O peso do corpo não deixa o quadril dar soquinho: ele chega lá em dois quadros.
    if(!F.falta.pronto){F.falta.pronto=true;F.falta.x=falta}
    musculo(F.falta,falta,o.trilha?22:9,Math.max(dt,1e-5));
    centro[1]+=F.falta.x;
    posto(oBacia,Wq);oBacia.currentLocal.t=centro;
    for(const l of lados){
      const H=soma(centro,vira(Wq,l.coxaDe)),g=curto(v[l.pisa+3]-gy)*.6+gy,polo=tres(Math.sin(g)+l.s*.13,.0,Math.cos(g));
      dobrar(l,H,l.torn,polo,l.coxa,l.canela);const dobra=unidade(cruz(polo,tira(l.fim,H)));
      const Wc=junta(moldura(unidade(tira(l.meio,H)),dobra),l.baseCoxa),Wn=junta(moldura(unidade(tira(l.fim,l.meio)),dobra),l.baseCanela);
      local(l.oCoxa,Wq,Wc);local(l.oCanela,Wc,Wn);local(l.oPe,Wn,l.giroPe);
      posto(l.oDedo,giro(X,l.ponta>0?-Math.min(.78,l.ponta*.86):.1*l.ponta));
    }
  }

  function tronco(dt,o,queda){
    const O=onde,v=saida,curva=F.olha.x,c=v[O.c],P=F.peito,f=o.trilha?fTronco*1.6:fTronco,h=Math.max(dt,1e-5);
    // --- coluna: segurada pelo músculo do tronco, chega e para
    const a0=v[O.t]+curva*.35,a1=v[O.t+1]+F.frente.x*.55-queda*1.5+F.recuo.x,a2=v[O.t+2]+F.lado.x*.4;
    if(!P.pronto){P.pronto=true;P[0].x=a0;P[1].x=a1;P[2].x=a2}
    musculo(P[0],a0,f,h);musculo(P[1],a1,f,h);musculo(P[2],a2,f,h);
    const Qe=ypr(a0*.46,a1*.48+c,a2*.5),Qp=ypr(P[0].x-a0*.46,P[1].x-a1*.48-c,P[2].x-a2*.5);
    We=junta(Wq,Qe);Wp=junta(We,Qp);posto(oColuna,Qe);posto(oPeito,Qp);
    pPeito=soma(soma(centro,vira(Wq,oColuna.restLocal.t)),vira(We,oPeito.restLocal.t));
    // --- cabeça: fica no rumo do olhar e o pescoço divide o giro
    let hy=v[O.h];
    if(o.olhar!==undefined&&o.olhar!==null)hy=mix(hy,clamp(o.olhar,-1.15,1.15),o.trilha?.35:.75);
    hy+=curva*.8;
    let rel=junta(contra(Wp),ypr(hy,v[O.h+1],v[O.h+2]));
    if(rel[3]<0)rel=oposto4(rel);
    const ang=2*Math.acos(clamp(rel[3],-1,1));
    if(ang>1.35)rel=desliza(identity,rel,1.35/ang);
    const Qn=desliza(identity,rel,.42);
    posto(oPescoco,Qn);posto(oCabeca,junta(contra(Qn),rel));
  }

  const noPeito=p=>soma(pPeito,vira(Wp,doPeito(p)));
  function bracos(dt,o,queda){
    const O=onde,v=saida,D0=canal3(v,O.D);let D=porte?porte.doCorpo(D0):D0,Qa=unidade4(canal4(v,O.a));
    const preso=clamp(v[O.k],0,1);
    if(preso>0){D=meio3(D,noPeito(D0),preso);Qa=desliza(Qa,junta(Wp,Qa),preso)}
    D=tres(D[0]+F.bx.x*(1-preso),D[1]+queda*.8*(1-preso),D[2]+F.bz.x*(1-preso));
    Qa=junta(ypr(F.armaY.x,F.armaP.x,0),Qa);
    if(saia)Qa=desviar(D,Qa,centro,dt);
    let E=noPeito(pendurar(F.esq,canal3(v,O.E),dt,o)),Qe2=null;
    // Troca de mão: primeiro as duas fecham no cabo, a arma passa a seguir a
    // esquerda e só então a direita solta. Na volta é o contrário.
    const passa=clamp(v[O.x],0,1),duas=Math.max(clamp(v[O.m],0,1),smooth(0,.3,passa)),daEsquerda=smooth(.3,.5,passa),armado=smooth(0,1,e.armado??1),firme=(1-smooth(.5,1,passa))*armado;
    // Mão livre: solta parado e andando, fechada correndo. Com a luz na palma, abre.
    const aberta=v[O.b],corre=smooth(.55,.95,aberta),pegaR=Math.max(armado,o.pega?.[0]??0),pegaL=o.pega?.[1]??0,palma=e.palma??0,noCaboR=smooth(.25,.8,firme)*(1-palma),noCaboL=smooth(.4,.9,duas),mR=maos.R.amount,mL=maos.L.amount;
    for(let i=0;i<5;i++){
      const livre=mix(Math.max(.02,aberta*SOLTA[i]),CORRE[i],corre);
      mR[i]=mix(mix(mix(livre,SEGURA[i],pegaR),.05,palma),apertoR[i],noCaboR);mL[i]=mix(mix(livre,SEGURA[i],pegaL),.78,noCaboL);
    }
    const R=lados[0],L=lados[1];if(firme>=1)F.dir.pronto=false;
    braco(dt,R,firme<1?meio3(noPeito(pendurar(F.dir,canal3(v,O.G),dt,o)),D,firme):D,Qa,v[O.w],firme,0,o.trilha&&j.fio?.60:Math.PI);
    Qa=R.alvo;// a lâmina gira junto com a mão
    if(duas>.01){
      const eixo=vira(Qa,Z);E=meio3(E,soma(D,vezes(eixo,v[O.s])),duas);
      // A outra mão pega o cabo pelo lado de dentro.
      const q=junta(contra(Qa),armaPara(eixo,tira(E,noPeito(OMBRO))));
      if(duas<.1)aperto.g=undefined;
      Qe2=junta(Qa,giro(Z,torcer(aperto,curto(2*Math.atan2(q[2],q[3])),dt,16)));
    }
    braco(dt,L,E,Qe2,v[O.o],duas,v[O.e],Math.PI);
    // A arma é rígida na mão que segura: sai da mão de verdade, não do desejo.
    let cabo=R.palma,Qw=naPalma(R.arma,Qa);
    if(daEsquerda>0){
      const q=naPalma(junta(L.arma,junta(contra(L.alvo),Qa)),Qa),p=tira(L.palma,vezes(vira(q,Z),v[O.s]));
      Qw=desliza(Qw,q,daEsquerda);cabo=meio3(cabo,p,daEsquerda);
    }
    trsEm(PUNHO,cabo,Qw,UM);
  }
  // O punho tem limite; o resto é o cabo inclinando na palma, até uns 40 graus.
  // Rodar dentro da mão fechada não conta: é o cabo escorregando nos dedos.
  function naPalma(q,Qa){
    const m=vira(q,Z),z=vira(Qa,Z),g=Math.acos(clamp(m[0]*z[0]+m[1]*z[1]+m[2]*z[2],-1,1));
    return g>.70?junta(entre(z,unidade(soma(vezes(m,Math.sin(g-.70)),vezes(z,Math.sin(.70))))),Qa):Qa;
  }

  // Um braço inteiro. Deixa no lado "l" a palma, o giro pedido (alvo) e o da arma. Q null = mão solta.
  function braco(dt,l,mao,Q,aberto,forca,pulso,gira){
    const s=l.s,clav=soma(pPeito,vira(Wp,l.clav)),ombro0=soma(clav,vira(Wp,l.ombro));
    const vai=vira(contra(Wp),tira(mao,ombro0)),d=tamanho(vai)||1;
    // O ombro sobe e avança com a mão: um terço do movimento do braço é dele.
    const sobe=.50*smooth(-.75,.95,vai[1]/d),frente=clamp(vai[2]/d*.26-s*vai[0]/d*.24*smooth(-.2,.5,vai[2]/d),-.34,.46);
    const Wcl=junta(Wp,junta(giro(Y,-s*frente),giro(Z,s*sobe))),S=soma(clav,vira(Wcl,l.ombro));
    local(l.oClav,Wp,Wcl);
    // Cotovelo: para baixo e para trás; abre quando a mão sobe ou cruza o peito.
    const acima=smooth(-.1,.75,vai[1]/d),ab=clamp(aberto+acima*.45,-.3,1.2);
    l.S=S;l.polo=vira(Wp,tres(s*(.30+.95*ab),-.85+.72*ab,-.52+.12*ab));l.vai=mao;l.forca=forca;
    let QR=Q,QM=Q,desfaz=identity;
    levar(l,Q);
    if(Q){
      // Pegada de aperto de mão: a mão gira no cabo até ficar na linha do
      // antebraço, e o que ainda falta o cabo faz passando inclinado pela palma.
      // O punho quase não dobra.
      const rolo=l.rolo;
      for(let vez=0;vez<2;vez++){
        const a=vira(contra(Q),unidade(tira(l.fim,l.meio))),r=Math.hypot(a[0],a[1]);
        let g=rolo.g===undefined||r>.12?curto(Math.atan2(a[0],-a[1])-l.doCabo):rolo.g;if(vez)g=girarAte(rolo,g,dt,Math.min(gira+1.2,2.6),18);
        // A arma acompanha até "gira"; daí em diante só a mão escorrega no cabo.
        const leva=clamp(g,-gira,gira),inclina=clamp(Math.atan2(a[2],Math.max(r,.05))*.66,-.30,.72);QR=junta(Q,giro(Z,leva));
        QM=junta(junta(Q,giro(Z,g)),giro(X,-inclina));desfaz=junta(giro(X,inclina),giro(Z,leva-g));levar(l,QM);
      }
    }
    const Wb=junta(moldura(unidade(tira(l.meio,S)),l.dobra),l.baseBraco);
    let Wa=junta(moldura(unidade(tira(l.fim,l.meio)),l.dobra),l.baseAnte);
    const solta=junta(Wa,junta(giro(X,-.10+pulso),giro(Z,-s*.12)));
    const Qm=Q?(forca<.999?desliza(solta,QM,smooth(.05,.95,forca)):QM):solta;
    // Parte do giro do punho é feita pelo antebraço.
    const rel=junta(contra(Wa),Qm),u=l.dAnte,g=girarAte(l,curto(2*Math.atan2(rel[0]*u[0]+rel[1]*u[1]+rel[2]*u[2]+rel[3]*0,rel[3])),dt,2.3,26);
    Wa=junta(Wa,giro(u,g*.58));
    let q=junta(contra(Wa),Qm);if(q[3]<0)q=oposto4(q);
    const gm=2*Math.acos(clamp(q[3],-1,1));
    if(gm>1.5)q=desliza(identity,q,1.5/gm);
    local(l.oBraco,Wcl,Wb);local(l.oAnte,Wb,Wa);posto(l.oMao,q);
    q=junta(Wa,q);l.palma=soma(l.fim,vira(q,pegada(l)));l.alvo=QR;l.arma=junta(q,desfaz);
  }
  // Dobra o braço até o punho chegar no lugar em que a palma, girada por q, fica na mão pedida.
  function levar(l,q){
    const punho=q?tira(l.vai,vezes(vira(q,pegada(l)),l.forca)):l.vai,DS=tira(punho,l.S),L=tamanho(DS);
    dobrar(l,l.S,L>l.lim?soma(l.S,vezes(DS,l.lim/L)):punho,l.polo,l.braco,l.ante,2.52);l.dobra=unidade(cruz(tira(l.fim,l.S),l.polo));
  }
  // Equilíbrio: leva o quadril até o centro de massa cair dentro do apoio dos
  // pés, adiantado pela aceleração (altura x a/g), como um pêndulo invertido.
  function equilibrar(dt,o){
    let ex=0,ez=0;
    if(!o.ar&&noChao&&e.vel<.5&&!saida[onde.r]){
      const c=meioDoPeso;centroDeMassa(c,massas,ficha.arma,ficha.arma.massa*(e.armado??1),noCabo);
      const f=lados[0].oPe.world,d=lados[0].oDedo.world,h=lados[1].oPe.world,i=lados[1].oDedo.world,xR=(f[12]+d[12])/2,zR=(f[14]+d[14])/2,yR=Math.min(f[13],d[13]+.05),xL=(h[12]+i[12])/2,zL=(h[14]+i[14])/2,yL=Math.min(h[13],i[13]+.05);
      // só o pé que está no chão serve de apoio
      const baixo=Math.min(yR,yL),R=yR<baixo+.045,L=yL<baixo+.045,folga=.045;
      const x0=(R?L?Math.min(xR,xL):xR:xL)-folga,x1=(R?L?Math.max(xR,xL):xR:xL)+folga,z0=(R?L?Math.min(zR,zL):zR:zL)-.07,z1=(R?L?Math.max(zR,zL):zR:zL)+.08;
      const px=c[0]-c[1]*clamp(aL/9.81,-.2,.2)*.5,pz=c[2]-c[1]*clamp(aF/9.81,-.2,.2)*.5;
      ex=clamp(px,x0,x1)-px;ez=clamp(pz,z0,z1)-pz;
    }
    const lim=.09;
    musculo(F.bx,clamp(F.bx.x+ex*1.25,-lim,lim)*(e.vel<.5?1:0),2.6,dt);
    musculo(F.bz,clamp(F.bz.x+ez*1.25,-lim,lim)*(e.vel<.5?1:0),2.6,dt);
  }
  // Braço livre: um peso pendurado no ombro. Vai para o lugar dele devagar, fica
  // para trás quando o corpo arranca e nunca encosta na barriga nem na saia.
  function pendurar(m,p,dt,o){
    const alvo=afastar(tres(p[0]+clamp(-aL*.0025,-.03,.03),p[1],p[2]+clamp(-aF*.0035,-.05,.05)));
    if(!m.pronto){m.pronto=true;for(let i=0;i<3;i++){m[i].x=alvo[i];m[i].v=0}}
    const f=o.trilha?3.0:e.vel>.05?8:4,h=Math.max(dt,1e-5);
    for(let i=0;i<3;i++)musculo(m[i],alvo[i],f,h);
    return afastar(tres(m[0].x,m[1].x,m[2].x));
  }
  function afastar(q){
    const n=Math.hypot(q[0],q[2])||1e-4,x=q[0]/n,z=q[2]/n;
    let r=1/Math.hypot(x/ficha.barriga[0],z/ficha.barriga[1]);if(saia&&q[1]<saia.topo)r=Math.max(r,saia.repouso(q[1],x,z));
    r+=.055;if(n<r){q[0]=x*r;q[2]=z*r}return q;
  }
  // Cajado comprido: gira na mão o necessário para só apertar o vestido. Quem
  // segura é a perna. Usa a posição da saia do quadro anterior.
  const LADO=.30;
  function desviar(D,Q,centro,dt){
    const l0=vira(Q,Z);let l=l0;const s=Math.sin(raiz.r),c=Math.cos(raiz.r),desce=centro[1]-PELVE;
    for(let volta=0;volta<3&&raiz.pronta;volta++){
      let pior=.001,lugar=null;
      for(let u=.10;u<.94;u+=.07){
        const p=tira(D,vezes(l,u)),y=p[1]-desce,px=p[0]-centro[0],dz=p[2]-centro[2],R=Math.hypot(px,dz)||1e-4;
        // Rente ao eixo do corpo, sai pelo lado da mão que segura: não cruza as pernas.
        const dx=px-LADO*(1-smooth(.05,.34,R)),n=Math.hypot(dx,dz)||1e-4,x=dx/n,z=dz/n;
        if(y>saia.topo||y<.10)continue;
        const X=c*x+s*z,W=c*z-s*x,perna=saia.perna(c*centro[0]+s*centro[2],p[1]+raiz.y,c*centro[2]-s*centro[0],X,W)+.040;
        const falta=Math.max(y>saia.barra-.02?saia.repouso(y,x,z)-.020:0,perna)-R;
        if(falta*u>pior){pior=falta*u;lugar=tres(centro[0]+x*(R+falta),p[1],centro[2]+z*(R+falta))}
      }
      if(!lugar)break;l=unidade(tira(D,lugar));
    }
    for(let i=0;i<3;i++)musculo(F.desvio[i],l[i]-l0[i],34,Math.max(dt,1e-5));
    return junta(entre(l0,unidade(soma(l0,tres(F.desvio[0].x,F.desvio[1].x,F.desvio[2].x)))),Q);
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
  // onde a palma fica, vista do osso da mão
  const pegada=l=>tres(-l.s*(l.mao.fit?.center??19)/1000*MAO,-.084*MAO,0*MAO);
  Object.assign(fora,{estado:e,mover,posar,trocar,bater,canais:()=>saida,cabo:()=>noCabo});
  return fora;
}
