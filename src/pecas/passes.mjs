// Separa os triângulos da malha fixa por passe. A câmera do jogo não gira nem inclina, e o sol só
// anda num pedaço do céu; então, já ao montar o mapa, dá para saber quem está sempre de costas para
// a câmera (não entra na cor), sempre de frente (não entra no contorno, que usa o avesso) ou sempre
// de costas para o sol (não entra na sombra). A placa já jogava fora esses mesmos triângulos, mas só
// depois de calcular os pontos deles. O que balança ou se mexe fica em todos os passes.
import {PASSO,T} from './obra.mjs';
import {limitesDoSol} from '../nucleo/luz.mjs';
import {SEN as S,COS as C} from '../nucleo/render.mjs';
const QUASE=.02;// de lado para a câmera ou para o sol: na dúvida, fica
const GROSSO=.12;// o contorno mais largo que o jogo desenha, em metros
const K=PASSO>>2,SOL=limitesDoSol.flat(),semLinha=new Uint8Array(256),semSombra=new Uint8Array(256);
for(const t of [T.neon,T.tela,T.letreiro,T.halo])semLinha[t]=1;for(const t of [T.halo,T.letreiro,T.faixa])semSombra[t]=1;
export function porPasse(m){
  const {dados:u,indices:I,faixas}=m,f=new Float32Array(u.buffer,u.byteOffset,u.byteLength>>2),b=new Int8Array(u.buffer,u.byteOffset,u.byteLength);
  const L0=new I.constructor(I.length),L1=new I.constructor(I.length),L2=new I.constructor(I.length);let n0=0,n1=0,n2=0;// sombra, cor, contorno
  for(const q of faixas){
    q.de=[n0,n1,n2];const temSol=!q.semSombra,temLinha=!q.semLinha;
    for(let i=q.i0,fim=q.i0+q.n;i<fim;i+=3){
      const p=I[i],r=I[i+1],s=I[i+2],bp=p*PASSO,br=r*PASSO,bs=s*PASSO;let sol=temSol,cor=true,linha=temLinha;
      if(b[bp+15]<=0&&b[br+15]<=0&&b[bs+15]<=0&&!u[bp+26]&&!u[br+26]&&!u[bs+26]){
        const fp=p*K,fr=r*K,fs=s*K,ax=f[fr]-f[fp],ay=f[fr+1]-f[fp+1],az=f[fr+2]-f[fp+2],cx=f[fs]-f[fp],cy=f[fs+1]-f[fp+1],cz=f[fs+2]-f[fp+2],x=ay*cz-az*cy,y=az*cx-ax*cz,z=ax*cy-ay*cx,l=QUASE*Math.sqrt(x*x+y*y+z*z);
        cor=y*S+z*C>-l&&(ax!==0||cx!==0);// parede exatamente de lado não ocupa nenhum ponto da tela
        if(sol){sol=false;if(!(semSombra[u[bp+24]]&&semSombra[u[br+24]]&&semSombra[u[bs+24]]))for(let k=0;k<SOL.length;k+=3)if(x*SOL[k]+y*SOL[k+1]+z*SOL[k+2]>-l){sol=true;break}}
        // cada ponto engrossa para um lado, e o triângulo pode virar: olha a área dele na tela em toda grossura possível
        const ep=semLinha[u[bp+24]]?0:Math.max(0,b[bp+19]),er=semLinha[u[br+24]]?0:Math.max(0,b[br+19]),es=semLinha[u[bs+24]]?0:Math.max(0,b[bs+19]);
        if(!ep&&!er&&!es)linha=false;// os três pontos somem no contorno
        else if(linha&&ep&&er&&es){
          const g=1/16129,px=ep*g*b[bp+16],py=ep*g*(C*b[bp+17]-S*b[bp+18]),dx=er*g*b[br+16]-px,dy=er*g*(C*b[br+17]-S*b[br+18])-py,gx=es*g*b[bs+16]-px,gy=es*g*(C*b[bs+17]-S*b[bs+18])-py;
          const aY=C*ay-S*az,cY=C*cy-S*cz,q0=ax*cY-aY*cx,q1=ax*gy-aY*gx+dx*cY-dy*cx,q2=dx*gy-dy*gx,t=q2>0?Math.min(GROSSO,Math.max(0,-q1/2/q2)):0;
          linha=Math.min(q0,q0+GROSSO*(q1+GROSSO*q2),q0+t*(q1+t*q2))<=l;
        }
      }
      if(sol){L0[n0++]=p;L0[n0++]=r;L0[n0++]=s}if(cor){L1[n1++]=p;L1[n1++]=r;L1[n1++]=s}if(linha){L2[n2++]=p;L2[n2++]=r;L2[n2++]=s}
    }
    q.tem=[n0-q.de[0],n1-q.de[1],n2-q.de[2]];
  }
  // uma lista depois da outra
  const indices=new I.constructor(n0+n1+n2);indices.set(L0.subarray(0,n0));indices.set(L1.subarray(0,n1),n0);indices.set(L2.subarray(0,n2),n0+n1);
  for(const q of faixas){q.de[1]+=n0;q.de[2]+=n0+n1}
  return {...m,indices};
}
