// Mão no punho, pé no apoio, dedo no teclado: dobra o braço ou a perna até a ponta chegar no lugar.
// Vale por cima de qualquer pose, com peso de 0 a 1, no espaço do personagem.
import {twoBone} from '../laboratorio/rigging/ik.mjs';
import {X,Y,Z,add,sub,mul,dot,len,unit,clamp,cross,conj,qmul,turn,axis,slerp} from '../laboratorio/core/math/math.mjs';
// quatérnio a partir de três eixos (colunas)
export function deEixos(x,y,z){
  const [a,b,c]=x,[d,e,f]=y,[g,h,i]=z,t=a+e+i;let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(f-h)/s,(g-c)/s,(b-d)/s,s/4]}
  else if(a>e&&a>i){const s=Math.sqrt(1+a-e-i)*2;q=[s/4,(d+b)/s,(g+c)/s,(f-h)/s]}
  else if(e>i){const s=Math.sqrt(1+e-a-i)*2;q=[(d+b)/s,s/4,(h+f)/s,(g-c)/s]}
  else{const s=Math.sqrt(1+i-a-e)*2;q=[(g+c)/s,(h+f)/s,s/4,(b-d)/s]}
  return unit(q);
}
const giroDe=m=>deEixos(unit([m[0],m[1],m[2]]),unit([m[4],m[5],m[6]]),unit([m[8],m[9],m[10]])),em=m=>[m[12],m[13],m[14]];
// −Y ao longo do osso e X no eixo da dobra
const molde=(d,e)=>{const y=mul(d,-1);let x=sub(e,mul(y,dot(e,y)));x=unit(len(x)<1e-6?cross(Math.abs(y[1])<.9?Y:Z,y):x);return deEixos(x,y,cross(x,y))};
// Mão em volta de um punho: "dentro" aponta para o polegar e "dedos" para onde eles vão.
export function maoEm(lado,dentro,dedos){const z=unit(dentro),f=unit(sub(dedos,mul(z,dot(dedos,z)))),y=mul(f,-1);return deEixos(cross(y,z),y,z)}
const PALMA=(s,k)=>[-s*.019*k,-.084*k,0];// k: tamanho da mão
// osso: 'handR', 'handL', 'footR' ou 'footL'. alvo: centro da palma ou o tornozelo. polo: para onde vai o cotovelo ou joelho.
export function alcancar(rig,{osso,alvo,giro=null,polo,peso=1}){
  if(!(peso>.001))return;
  const braco=osso[0]==='h',A=osso.at(-1),s=A==='R'?-1:1,C=rig.get((braco?'arm':'thigh')+A),B=rig.get((braco?'forearm':'shin')+A),P=rig.get(osso);
  const Wp=giroDe(rig.bones[C.parentIndex].world),S=em(C.world),a=B.length,b=P.length,lim=(a+b)*.995;
  let T=braco&&giro?sub(alvo,turn(giro,PALMA(s,rig.porte?.mao??1))):alvo;const d=sub(T,S),l=len(d);if(l>lim)T=add(S,mul(d,lim/l));
  const ik=twoBone(S,T,polo,a,b,2.75).pose,e=cross(sub(ik[2],S),polo),dobra=unit(braco?e:mul(e,-1));
  const Wc=qmul(molde(unit(sub(ik[1],ik[0])),dobra),conj(molde(B.axis,X)));let Wb=qmul(molde(unit(sub(ik[2],ik[1])),dobra),conj(molde(P.axis,X)));
  let Q=giro??Wb;
  if(braco&&giro){const r=qmul(conj(Wb),Q),g=2*Math.atan2(dot(r,[...P.axis,0]),r[3]),k=clamp(Math.atan2(Math.sin(g),Math.cos(g)),-2.3,2.3);Wb=qmul(Wb,axis(P.axis,k*.58))}
  const por=(o,pai,W)=>{const c=o.currentLocal,q=qmul(conj(pai),W);o.currentLocal={...c,q:peso>=1?q:slerp(c.q,q,peso)}};
  por(C,Wp,Wc);por(B,Wc,Wb);if(giro)por(P,Wb,Q);
}
