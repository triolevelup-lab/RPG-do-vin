// Como uma pessoa fica em cima da moto: sentada certinho, mãos nos punhos, pés nos apoios.
// Serve para quem a gente controla e para quem passa pilotando na rua.
import {medidasMoto as M} from '../pecas/motos.mjs';
import {poseDeJuntas as P} from './personagem.mjs';
import {maoEm} from '../corpo/alcance.mjs';
import {axis,qmul,X,Y,Z} from '../laboratorio/core/math/math.mjs';
const G=Math.PI/180,SENTA=[0,.058,M.banco[1]-.005];
// Pose sentada. em = tempo da chave; mais = acréscimos por junta.
export const sentadaNaMoto=(em=0,{j={},raiz=[0,0,0],giro=[0,0,0],...mais}={})=>P({em,raiz:SENTA.map((v,i)=>v+raiz[i]),giro:[giro[0],15+giro[1],giro[2]],mao:.9,...mais,j:{spine:[0,8,0],chest:[0,6,0],neck:[0,-8,0],head:[0,-17,0],thighL:[10,-62,6],thighR:[-10,-62,-6],shinL:[0,78,0],shinR:[0,78,0],footL:[0,-16,0],footR:[0,-16,0],armL:[0,-50,6],armR:[0,-50,-6],forearmL:[0,-40,0],forearmR:[0,-40,0],...j}});
// Lugares onde mãos e pés ficam presos. v = giro do guidão, chao = 0 no apoio, 1 com o pé esquerdo no chão.
export function pontosDaMoto(v=0,chao=0,peso={}){
  const s=Math.sin(v),c=Math.cos(v),guia=(x,y,z)=>[c*x+s*(z-M.eixo),y,M.eixo+c*(z-M.eixo)-s*x],gira=([x,y,z])=>[c*x+s*z,y,c*z-s*x],L=[];
  for(const q of [1,-1]){const A=q>0?'L':'R',[x,y,z]=M.punho;
    L.push({osso:'hand'+A,alvo:guia(q*x,y+.004,z),giro:maoEm(A,gira([-q*.96,.10,.22]),gira([-q*.10,-.42,.90])),polo:[q*.95,-.55,-.35],peso:peso['mao'+A]??1})}
  const mix=(a,b,k)=>a.map((u,i)=>u+(b[i]-u)*k),[ax,ay,az]=M.apoio,pe=(q,p)=>qmul(axis(Y,q*9*G),axis(X,p*G));
  L.push({osso:'footR',alvo:[-ax,ay+.098,az-.055],giro:pe(-1,9),polo:[-.34,.55,.95],peso:peso.peR??1});
  L.push({osso:'footL',alvo:mix([ax,ay+.098,az-.055],[.300,.150,-.050],chao),giro:pe(1,9+30*chao),polo:[.34+.25*chao,.55,.95],peso:peso.peL??1});
  return L;
}
export const LADO=.62,ATRAS=-.10,PARADA=-.105;// de que lado sobe e a inclinação no descanso
export const naPose={raiz:[.045,-.028,0]};// parada, o corpo escorrega um pouco para o pé alcançar o chão
// Chaves de subir, no espaço da moto. Tempo em segundos.
export const subida=[
  P({em:0,raiz:[LADO,0,ATRAS]}),
  P({em:.34,raiz:[LADO-.05,-.02,-.10],giro:[-14,10,0],mao:.3,j:{spine:[-6,7,0],head:[-10,8,0],armL:[0,-44,2],forearmL:[0,-34,0],armR:[0,-24,-8],forearmR:[0,-24,0],thighL:[0,-10,0],shinL:[0,8,0],thighR:[0,-8,0],shinR:[0,8,0]}}),
  P({em:.72,raiz:[LADO-.16,-.015,-.13],giro:[-10,14,-14],mao:.7,j:{spine:[-4,10,6],head:[-8,2,8],armL:[0,-52,4],forearmL:[0,-34,0],armR:[0,-50,-4],forearmR:[0,-34,0],thighL:[2,-14,12],shinL:[0,12,0],thighR:[0,22,-34],shinR:[0,46,0],footR:[0,20,0]}}),
  P({em:1.06,raiz:[LADO-.36,.045,-.16],giro:[-6,18,-24],mao:.9,j:{spine:[-2,10,12],head:[-4,-2,14],armL:[0,-54,4],forearmL:[0,-34,0],armR:[0,-54,-4],forearmR:[0,-34,0],thighL:[4,-16,26],shinL:[0,8,0],thighR:[0,8,-84],shinR:[0,34,0],footR:[0,24,0]}}),
  P({em:1.36,raiz:[.075,.085,-.175],giro:[-2,16,-9],mao:.9,j:{spine:[0,9,5],head:[0,-8,5],armL:[0,-52,6],forearmL:[0,-38,0],armR:[0,-52,-6],forearmR:[0,-38,0],thighL:[6,-24,14],shinL:[0,20,0],thighR:[-8,-34,-40],shinR:[0,40,0]}}),
  sentadaNaMoto(1.66,{raiz:[.045,-.050,0],giro:[0,2,3],j:{head:[0,-4,-2],spine:[0,12,0]}}),
  // se ajeita: quadril para um lado, para o outro, e olha para a frente
  sentadaNaMoto(1.98,{raiz:[.055,-.012,.015],giro:[3,-3,-4],j:{head:[4,2,3],spine:[0,4,0]}}),
  sentadaNaMoto(2.26,{raiz:[.035,-.034,-.012],giro:[-2,2,2],sorri:.3,j:{head:[-3,-6,-2]}}),
  sentadaNaMoto(2.62,{...naPose,sorri:.7,j:{head:[0,-17,0]}})
];
// Descer é o mesmo caminho de trás para a frente, um pouco mais rápido.
export const descida=(()=>{const L=subida.slice(0,6).concat(sentadaNaMoto(1.98,naPose)),t=L.at(-1).em;return L.slice().reverse().map(p=>({...p,em:(t-p.em)*.92}))})();
const suave=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// peso de cada mão e pé ao longo da subida
export const pesosDaSubida=t=>({maoL:suave(.18,.42,t),maoR:suave(1.30,1.62,t),peR:suave(1.36,1.72,t),peL:suave(1.62,1.90,t)});
