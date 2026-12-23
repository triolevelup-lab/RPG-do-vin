// As horas do dia: cor do sol, da sombra e do céu, e o quanto é noite.
import {mix,smooth} from '../laboratorio/core/math/math.mjs';
//      hora  sol              sombra           céu alto         céu baixo        noite altura-do-sol  lado
const H=[[0,  [.40,.44,.80],[.225,.215,.42],[.045,.040,.140],[.16,.11,.32],1,   .95,-.50],
  [4.6,  [.40,.44,.80],[.225,.215,.42],[.050,.045,.155],[.19,.13,.36],1,   .95,-.50],
  [5.8,  [.95,.66,.66],[.42,.36,.60], [.24,.24,.52],[.95,.58,.60],.45, .55,-.95],
  [7,    [1.05,.90,.78],[.60,.54,.76],[.38,.56,.88],[1.0,.84,.78],0,   .70,-.85],
  [9.5,  [1.06,1.02,.97],[.63,.60,.82],[.34,.60,.95],[.86,.93,1.0],0,   .95,-.62],
  [15,   [1.06,1.02,.96],[.63,.60,.82],[.34,.60,.95],[.86,.93,1.0],0,   1.0,-.50],
  [17,   [1.10,.86,.66],[.60,.50,.74],[.40,.46,.82],[1.0,.76,.62],0,   .70,-.70],
  [18.2, [1.02,.72,.64],[.48,.40,.66],[.26,.22,.54],[1.0,.64,.60],.45, .55,-.90],
  [19.3, [.46,.44,.80],[.26,.235,.46],[.080,.060,.22],[.36,.18,.44],.96, .85,-.60],
  [24,   [.40,.44,.80],[.225,.215,.42],[.045,.040,.140],[.16,.11,.32],1,   .95,-.50]];
// Por onde o sol passa: os cantos do caminho dele, de dia e de noite, e a luz de teto dos lugares fechados.
const TETO=[-.36,.86,.37].map((v,i,a)=>v/Math.hypot(...a));
export const limitesDoSol=(()=>{const a=H.map(h=>h[6]),l=H.map(h=>h[7]),L=[TETO];for(const x of [Math.min(...l),Math.max(...l)])for(const y of [Math.min(...a),Math.max(...a)]){const q=Math.hypot(x,y,.62);L.push([x/q,y/q,.62/q])}return L})();
export function luzDaHora(h,tempo,dentro=false){
  let i=1;while(H[i][0]<h&&i<H.length-1)i++;
  const a=H[i-1],b=H[i],k=smooth(0,1,(h-a[0])/(b[0]-a[0])),m=n=>a[n].map((v,j)=>mix(v,b[n][j],k)),e=n=>mix(a[n],b[n],k);
  const alto=e(6),lado=e(7),l=Math.hypot(lado,alto,.62),L={solCor:m(1),sombraCor:m(2),ceuAlto:m(3),ceuBaixo:m(4),noite:e(5),solDir:[lado/l,alto/l,.62/l],tempo,vento:1};L.acesa=dentro?mix(.42,1,L.noite):L.noite;
  L.fundo=dentro?[.030,.022,.060]:m(3).map((v,j)=>mix(v,b[4][j],.3)*.6);
  if(dentro){// luz de teto: firme de dia e de noite, com sombra curta
    const n=L.noite;L.solCor=[mix(.96,.74,n),mix(.92,.68,n),mix(.95,.84,n)];L.sombraCor=[mix(.62,.40,n),mix(.58,.35,n),mix(.80,.60,n)];L.solDir=TETO;
  }
  return L;
}
