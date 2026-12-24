import {trs,between,conj,identity,mix,qmul,smooth,X,Z} from '../core/math/math.mjs';
import {digits,digitId,palmAxis,local} from '../skeleton/digits.mjs';
import {giro,junta,desliza} from '../core/math/contas.mjs';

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
// Cada mão guarda os giros dos 15 ossos dos dedos e o pedido que os gerou. Pedido igual ao do quadro anterior: nada é refeito.
const FECHADO=[1.13,1.56,1.08],MINIMO=[1.13,1.39,1.08];
function minhaMao(rig,a){
  const ossos=[];for(const {id} of digits)for(let j=0;j<3;j++)ossos.push(rig.get(digitId(id,j,a)));
  return {ossos,giros:ossos.map(()=>[.5,.5,.5,.5]),pedido:new Float64Array(9).fill(NaN),fit:undefined,segura:null};
}
export function poseHand(rig,s,a,h){
  const M=(rig.dedos??={})[a]??=minhaMao(rig,a),p=M.pedido,q=h.amount,r=h.reaches,mao=rig.porte?.mao??1;let igual=p[8]===mao;
  if(M.fit!==h.fit||!igual){M.fit=h.fit;p[8]=mao;igual=false;M.segura=h.fit?thumbTurns(s,h.fit.opposition):thumbs[s<0?0:1][0];rig.sockets['hand'+a][1]=trs(local(s,[(h.fit?.center??19)*mao,84*mao,0]))}
  for(let i=0;i<5;i++)if(p[i]!==q[i]){p[i]=q[i];igual=false}
  for(let i=0;i<3;i++)if(p[i+5]!==r[i]){p[i+5]=r[i];igual=false}
  if(!igual)fecharDedos(M,s,h);
  for(let i=0;i<15;i++)M.ossos[i].currentLocal.q=M.giros[i];
}
function fecharDedos(M,s,h){
  const por=(k,q)=>{const o=M.giros[k];o[0]=q[0];o[1]=q[1];o[2]=q[2];o[3]=q[3]},r=h.reaches;
  for(let i=0;i<5;i++){
    const value=h.amount[i],grip=Math.min(1,value/.78),tight=smooth(.78,1,value),k=i*3;
    if(i===4){
      const fist=thumbs[s<0?0:1][1],solta=smooth(.78,.92,value);
      for(let j=0;j<3;j++)por(k+j,desliza(desliza(identity,M.segura[j],grip),fist[j],solta));
    }else{
      const A=h.fit?.angles[i]??wrap[i],F=i===3?MINIMO:FECHADO,a0=mix(A[0]*grip,F[0],tight),a1=mix(A[1]*grip,F[1],tight),a2=mix(A[2]*grip,F[2],tight);
      const fan=digits[i].spread*(1-smooth(0,.53,value))*(1-.65*r[0]-.61*r[1]+.12*r[2]);
      por(k,junta(giro(X,-fan),giro(Z,-s*a0)));por(k+1,giro(Z,-s*a1));por(k+2,giro(Z,-s*a2));
    }
  }
}
