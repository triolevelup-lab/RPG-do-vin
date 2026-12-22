import {attachHands} from '../geometry/hands.mjs';
import {masculine} from './masculine.mjs';
import {surface,profile,union,oval} from '../geometry/mesh.mjs';

// Perfis [altura, centro X, centro Z, raio X, raio Z] em metros.
// As duas metades são fundidas antes da extração, incluindo as articulações.
const trunk=profile([
  [.586,0,0,.025,.03],[.62,0,0,.12,.084],[.685,0,-.009,.19,.131],
  [.735,0,-.007,.19,.128],[.80,0,0,.166,.115],[.86,0,.004,.145,.106],
  [.93,0,.001,.159,.117],[1,0,0,.178,.124],[1.055,0,0,.19,.107],
  [1.083,0,0,.175,.088],[1.094,0,0,.145,.078],[1.106,0,0,.104,.071],[1.14,0,0,.079,.077],
  [1.235,0,0,.085,.081]
]);
const arm=profile([
  [.63,.348,.015,.034,.036],[.69,.336,.009,.041,.044],
  [.725,.325,.006,.057,.056],[.794,.302,-.004,.062,.062],[.857,.276,-.007,.055,.056],
  [.94,.246,0,.06,.062],[1.018,.208,0,.07,.07],[1.067,.189,0,.061,.061],
  [1.082,.178,0,.044,.044]
]);
const leg=profile([
  [.05,.106,-.007,.067,.063],[.10,.106,-.009,.065,.066],
  [.16,.105,-.01,.066,.066],[.24,.104,-.017,.078,.08],
  [.29,.103,-.012,.077,.077],[.36,.103,.011,.071,.074],
  [.396,.103,.012,.077,.081],[.48,.102,.007,.089,.094],
  [.566,.102,-.002,.097,.109],[.632,.1,-.007,.104,.119],
  [.70,.092,-.01,.095,.11],[.735,.084,-.01,.081,.088]
]);
const skull=profile([
  [1.125,0,.066,.018,.023],[1.142,0,.054,.082,.087],
  [1.18,0,.029,.142,.15],[1.231,0,.013,.183,.19],
  [1.297,0,.002,.198,.211],[1.375,0,-.008,.215,.226],
  [1.452,0,-.012,.214,.218],[1.511,0,-.013,.196,.198],
  [1.561,0,-.014,.163,.163],[1.6,0,-.014,.117,.117],
  [1.624,0,-.014,.068,.068],[1.635,0,-.014,.017,.018]
]);

export const feminine={
  id:'base-01',torso:trunk,arm,leg,skull,
  chest:(x,y,z,d)=>y>.86&&y<1.1?union(d,oval(x-.071,y-.958,z-.087,.092,.086,.076),.039):d,
  ear:[.198,1.287,.005,.041,.061,.044],
  eye:[.083,1.296,.058,.074]
};
export function shape(id){
  if(id===feminine.id)return feminine;
  if(id===masculine.id)return masculine;
  throw Error('SHAPE_ID '+id);
}
export function bodyField(y,base=feminine){
  const t=base.torso(y),a=base.arm(y),l=base.leg(y);
  return (px,z)=>{
    const x=Math.abs(px);
    let d=base.chest(x,y,z,t(x,z));
    if(y>.48)d=union(d,a(x,z),.036);
    if(y<.86)d=union(d,l(x,z),.043);
    if(y<.21){
      const u=x-.106-.09*z;
      const heel=oval(u,y-.054,z+.004,.075,.072,.078);
      const foot=oval(u,y-.043,z-.068,.085,.058,.123);
      const toe=oval(u,y-.035,z-.145,.089,.046,.066);
      d=Math.max(-y,union(d,union(heel,union(foot,toe,.023),.02),.027));
    }
    return d;
  };
}
export function headField(y,base=feminine){
  const ring=base.skull(y);
  const [ex,ey,ez,rx,ry,rz]=base.ear;
  return (x,z)=>{
    const dome=ring(x,z);
    const ears=oval(Math.abs(x)-ex,y-ey,z-ez,rx,ry,rz);
    return union(dome,ears,.014);
  };
}
export function makeBody(h=.011,base=feminine){
  const shell=surface('body',y=>bodyField(y,base),[-.46,-.04,-.22],[.46,1.41,.26],h);
  const m=attachHands(shell,base.id==='base-02');
  m.shapeId=base.id;
  return m;
}
export function makeHead(h=.01,base=feminine){
  const m=surface('head',y=>headField(y,base),[-.28,1.073,-.293],[.28,1.69,.285],h);
  m.shapeId=base.id;
  return m;
}
