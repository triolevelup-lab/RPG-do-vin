// Mão no punho, pé no apoio, dedo no teclado: dobra o braço ou a perna até a ponta chegar no lugar.
// Vale por cima de qualquer pose, com peso de 0 a 1, no espaço do personagem.
import {X,sub,mul,dot,unit,clamp,cross} from '../laboratorio/core/math/math.mjs';
import {tres,canal3,soma,tira,vezes,cruz,unidade,tamanho,giro,contra,junta,vira,desliza,dosEixos,moldura,dobrar,girarOsso} from '../laboratorio/core/math/contas.mjs';
// quatérnio a partir de três eixos (colunas)
export function deEixos(x,y,z){
  const [a,b,c]=x,[d,e,f]=y,[g,h,i]=z,t=a+e+i;let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(f-h)/s,(g-c)/s,(b-d)/s,s/4]}
  else if(a>e&&a>i){const s=Math.sqrt(1+a-e-i)*2;q=[s/4,(d+b)/s,(g+c)/s,(f-h)/s]}
  else if(e>i){const s=Math.sqrt(1+e-a-i)*2;q=[(d+b)/s,s/4,(h+f)/s,(g-c)/s]}
  else{const s=Math.sqrt(1+i-a-e)*2;q=[(g+c)/s,(h+f)/s,s/4,(b-d)/s]}
  return unit(q);
}
const giroDe=m=>dosEixos(unidade(canal3(m,0)),unidade(canal3(m,4)),unidade(canal3(m,8)));
// Mão em volta de um punho: "dentro" aponta para o polegar e "dedos" para onde eles vão.
export function maoEm(lado,dentro,dedos){const z=unit(dentro),f=unit(sub(dedos,mul(z,dot(dedos,z)))),y=mul(f,-1);return deEixos(cross(y,z),y,z)}
const PALMA=(s,k)=>tres(-s*.019*k,-.084*k,0);// k: tamanho da mão
const DOBRA={meio:null,fim:null};
// osso: 'handR', 'handL', 'footR' ou 'footL'. alvo: centro da palma ou o tornozelo. polo: para onde vai o cotovelo ou joelho.
export function alcancar(rig,{osso,alvo,giro:pede=null,polo,peso=1}){
  if(!(peso>.001))return;
  const braco=osso[0]==='h',A=osso.at(-1),s=A==='R'?-1:1,C=rig.get((braco?'arm':'thigh')+A),B=rig.get((braco?'forearm':'shin')+A),P=rig.get(osso);
  const Wp=giroDe(rig.bones[C.parentIndex].world),S=canal3(C.world,12),a=B.length,b=P.length,lim=(a+b)*.995;
  let T=braco&&pede?tira(alvo,vira(pede,PALMA(s,rig.porte?.mao??1))):alvo;const d=tira(T,S),l=tamanho(d);if(l>lim)T=soma(S,vezes(d,lim/l));
  dobrar(DOBRA,S,T,polo,a,b,2.75);const {meio,fim}=DOBRA,e=cruz(tira(fim,S),polo),dobra=unidade(braco?e:vezes(e,-1));
  const Wc=junta(moldura(unidade(tira(meio,S)),dobra),contra(moldura(B.axis,X)));let Wb=junta(moldura(unidade(tira(fim,meio)),dobra),contra(moldura(P.axis,X)));
  const Q=pede??Wb,u=P.axis;
  if(braco&&pede){const r=junta(contra(Wb),Q),g=2*Math.atan2(r[0]*u[0]+r[1]*u[1]+r[2]*u[2]+r[3]*0,r[3]),k=clamp(Math.atan2(Math.sin(g),Math.cos(g)),-2.3,2.3);Wb=junta(Wb,giro(u,k*.58))}
  const por=(o,pai,W)=>{const q=junta(contra(pai),W);girarOsso(o,peso>=1?q:desliza(o.currentLocal.q,q,peso))};
  por(C,Wp,Wc);por(B,Wc,Wb);if(pede)por(P,Wb,Q);
}
