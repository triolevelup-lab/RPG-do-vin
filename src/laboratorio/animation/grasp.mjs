import {trs,axis,between,conj,identity,mix,qmul,slerp,smooth,X,Z} from '../core/math/math.mjs';
import {digits,digitId,palmAxis,local} from '../skeleton/digits.mjs';

import {handleFor,fitGrip} from '../geometry/contact.mjs';

export const gestures={
  point:[.012,.93,.95,.96,.61],offer:[.085,.115,.166,.225,.16],fan:[.02,.028,.065,.125,.08],
  relaxed:[.21,.26,.31,.36,.24],open:[0,0,0,0,0],fist:[1,1,1,1,1],hold:[.78,.78,.78,.78,.78]
};
export function handState(){
  return {schemaVersion:3,reaches:[0,0,0],fit:null,item:'',gesture:'relaxed',amount:[...gestures.relaxed],target:[...gestures.relaxed],carry:0};
}
const signals=['point','offer','fan'];
export function grasp(h,gesture,item='',instant=false){
  if(!Object.hasOwn(gestures,gesture))throw Error('GRASP_MODE');
  if(gesture==='hold'?!item:item!=='')throw Error('GRASP_ITEM');
  h.fit=item&&!['baton','hammer'].includes(item)?handleFor(item):null;
  h.item=item;h.gesture=gesture;h.target=[...gestures[gesture]];
  if(instant){h.reaches=signals.map(k=>Number(k===gesture));h.amount=h.target.slice();h.carry=Number(!!item)}
}
// Recebe uma zona de pega já orientada nos eixos locais da palma.
export function graspMesh(h,geometry,width,profile){
  const fit={geometry,width,profile,...fitGrip(geometry)};
  h.item='custom';h.fit=fit;h.reaches.fill(0);h.gesture='hold';h.carry=1;
  h.target=[...gestures.hold];h.amount=h.target.slice();
}
export function curl(h,index,value){
  if(!Number.isInteger(index)||!digits[index]||!Number.isFinite(value)||value<0||value>1)throw Error('DIGIT_RANGE');
  if(h.item)throw Error('GRIP_LOCKED');
  h.gesture='manual';h.reaches.fill(0);
  h.target[index]=h.amount[index]=value;
}
export function advanceHands(hands,dt){
  const step=(x,y)=>Math.abs(y-x)<.001?y:mix(x,y,1-Math.exp(-dt*24));
  for(const h of Object.values(hands)){
    signals.forEach((key,i)=>{h.reaches[i]=step(h.reaches[i],Number(h.gesture===key))});
    h.carry=step(h.carry,Number(!!h.item));
    for(let i=0;i<h.amount.length;i++)h.amount[i]=step(h.amount[i],h.target[i]);
  }
}

// Tangentes sucessivas ao cabo de raio 16 mm. O eixo fica a 33 mm dos
// nós. A margem representa a polpa e diminui nos dedos mais finos.
export function wrapAngles(d){
  const r=16+d.r*.91,offset=Math.sqrt(33*33-r*r);
  const [a,b]=d.lengths;
  return [Math.acos(r/33),2*Math.atan((a-offset)/r),2*Math.atan((b-a+offset)/r)];
}
const wrap=digits.slice(0,4).map(wrapAngles);
const opposition=[[22,16,17],[21,11,-11],[5,15,-13]];
const folded=[[28,8,16],[24,8,-8],[10,16,-9]];
function thumbTurns(s,dirs){
  let parent=identity;
  return dirs.map(d=>{
    const world=between(local(s,palmAxis),local(s,d));
    const q=qmul(conj(parent),world);
    parent=world;
    return q;
  });
}
const thumbs=[-1,1].map(s=>[thumbTurns(s,opposition),thumbTurns(s,folded)]);
export function poseHand(rig,s,a,h){
  const mao=rig.porte?.mao??1;rig.sockets['hand'+a][1]=trs(local(s,[(h.fit?.center??19)*mao,84*mao,0]));
  const set=(id,j,q)=>{rig.get(digitId(id,j,a)).currentLocal.q=q};
  digits.forEach(({id,spread},i)=>{
    const value=h.amount[i],grip=Math.min(1,value/.78),tight=smooth(.78,1,value);
    if(id==='thumb'){
      const [base,fist]=thumbs[s<0?0:1];
      const hold=h.fit?thumbTurns(s,h.fit.opposition):base;
      for(let j=0;j<3;j++)set(id,j,slerp(slerp(identity,hold[j],grip),fist[j],smooth(.78,.92,value)));
    }else{
      const angle=(h.fit?.angles[i]??wrap[i]).map((r,j)=>mix(r*grip,[1.13,i===3?1.39:1.56,1.08][j],tight));
      const fan=spread*(1-smooth(0,.53,value))*(1-.65*h.reaches[0]-.61*h.reaches[1]+.12*h.reaches[2]);
      set(id,0,qmul(axis(X,-fan),axis(Z,-s*angle[0])));
      set(id,1,axis(Z,-s*angle[1]));
      set(id,2,axis(Z,-s*angle[2]));
    }
  });
}
