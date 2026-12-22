// Medidas do corpo e da cabeça do modelo, para a roupa e o cabelo assentarem.
import {bodyField} from '../laboratorio/modules/body.mjs';
import {mix} from '../laboratorio/core/math/math.mjs';
// Cabeça: altura, raio x, raio z, centro z.
export const cranio=[[1.183,.145,.158,.03],[1.232,.178,.19,.016],[1.29,.188,.208,.002],[1.36,.197,.219,-.006],[1.44,.197,.208,-.012],[1.505,.179,.19,-.012],[1.555,.15,.158,-.013],[1.596,.109,.116,-.014],[1.62,.063,.067,-.014]];
export const cranioF=[[1.18,.142,.15,.029],[1.231,.183,.19,.013],[1.297,.198,.211,.002],[1.375,.215,.226,-.008],[1.452,.214,.218,-.012],[1.511,.196,.198,-.013],[1.561,.163,.163,-.014],[1.6,.117,.117,-.014],[1.624,.068,.068,-.014]];
export function amostra(tab,y){
  if(y<=tab[0][0])return tab[0];
  const i=tab.findIndex(r=>r[0]>=y);if(i<0)return tab.at(-1);
  const a=tab[i-1],b=tab[i],k=(y-a[0])/(b[0]-a[0]);return a.map((v,c)=>mix(v,b[c],k));
}
// Raio da superfície do corpo numa direção, por busca do zero do campo.
export function raioDe(base,ang,y,cx=0,cz=0){
  const f=bodyField(y,base),s=Math.sin(ang),c=Math.cos(ang);let a=0,b=.26;
  for(let k=0;k<16;k++){const m=(a+b)/2;if(f(cx+s*m,cz+c*m)<0)a=m;else b=m}
  return (a+b)/2;
}
