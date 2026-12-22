import {smooth} from '../core/math/math.mjs';
import {side} from '../skeleton/rig.mjs';
import {normals} from '../geometry/mesh.mjs';

// Transição do tórax mais largo para o braço. Na parte inferior da axila
// o antebraço ainda participa. Acima dela, sua influência passa à clavícula.
function shoulder(x,y,a){
  const boundary=.222-(Math.min(y,1.04)-.8)*.18;
  const spread=.018+.076*smooth(.82,.982,y);
  const arm=smooth(boundary-spread,boundary+spread,x);
  const forearm=1-smooth(.795,.906,y);
  const chest=smooth(.82,.906,y);
  if(y<.906){
    return [['arm'+a,arm*(1-forearm)],['forearm'+a,arm*forearm],
      ['spine',(1-arm)*(1-chest)],['chest',(1-arm)*chest]];
  }
  const neck=smooth(1.055,1.13,y)*(1-smooth(.075,.16,x));
  const clavicle=.63*smooth(.08,.165,x)*smooth(.906,.992,y);
  const rest=(1-neck)*(1-arm);
  return [['neck',neck],['arm'+a,(1-neck)*arm],['clavicle'+a,rest*clavicle],['chest',rest*(1-clavicle)]];
}
function weights(px,y,z,wide){
  const a=side(px),x=Math.abs(px);
  const pair=(i,j,t)=>[[i,1-t],[j,t]];
  if(y>1.135)return pair('neck','head',smooth(1.13,1.205,y));
  if(wide&&y>.82)return shoulder(x,y,a);
  if(y>1.07&&x<.123)return pair('chest','neck',smooth(1.055,1.13,y));
  if(y>.545&&y<1.124){
    const boundary=(wide ? .222 : .217)-(y-.8)*.18;
    const arm=y<.94?Number(x>boundary):smooth(boundary-.058,boundary+.057,x);
    if(arm>0){
      if(y<.763)return pair('hand'+a,'forearm'+a,smooth(.653,.718,y));
      if(y<.94)return pair('forearm'+a,'arm'+a,smooth(.795,.906,y));
      return [['arm'+a,arm],['clavicle'+a,(1-arm)*.63],['chest',(1-arm)*.37]];
    }
  }
  if(y>.865)return pair('spine','chest',smooth(.87,.975,y));
  if(y>.70)return pair('pelvis','spine',smooth(.735,.865,y));
  if(y>.49)return pair('pelvis','thigh'+a,smooth(.751,.498,y)*smooth(.0,.065,x+Math.max(0,.599-y)));
  if(y>.226)return pair('shin'+a,'thigh'+a,smooth(.304,.44,y));
  if(z>.082&&y<.12)return pair('foot'+a,'toes'+a,smooth(.088,.15,z));
  return pair('foot'+a,'shin'+a,smooth(.075,.157,y));
}
export function bind(m,rig,fixed){
  const p=m.positions;
  m.live=p.slice();m.shading=m.normals.slice();
  m.influence=new Float32Array(p.length/3);
  for(let i=0;i<p.length/3;i++){
    const entries=fixed?[[fixed,1]]:m.handWeights?.[i]??weights(p[i*3],p[i*3+1],p[i*3+2],m.shapeId==='base-02');
    for(let j=0;j<entries.length;j++){
      const [id,w]=entries[j];
      if(!rig.ids.has(id))throw Error('BIND_ID '+id);
      m.joints[4*i+j]=rig.ids.get(id);
      m.weights[4*i+j]=w;
    }
  }
  validateBind(m,rig);
  return m;
}
export function validateBind(m,rig){
  if(m.weights.length!==m.positions.length/3*4||m.joints.length!==m.weights.length)throw Error('BIND_SIZE');
  for(let i=0;i<m.weights.length;i+=4){
    let sum=0;
    for(let k=i;k<i+4;k++){
      const w=m.weights[k];
      if(!(w>=0)||m.joints[k]>=rig.bones.length)throw Error('BIND_INVALID');
      sum+=w;
    }
    if(Math.abs(sum-1)>1e-5)throw Error('BIND_SUM');
  }
}
export function selectBone(m,bone){
  m.influence.fill(0);
  for(let k=0;k<m.weights.length;k++)if(m.joints[k]===bone)m.influence[k>>2]+=m.weights[k];
}
// Soma com quatro influências, sem alocar vetores dentro do laço por vértice.
export function lbs(m,rig){
  const p=m.positions;
  for(let i=0,k=0;i<p.length;i+=3,k+=4){
    const x=p[i],y=p[i+1],z=p[i+2];
    let a=0,b=0,c=0;
    for(let j=k;j<k+4;j++){
      const w=m.weights[j];
      if(!w)continue;
      const f=rig.bones[m.joints[j]].skin;
      a+=w*(f[0]*x+f[4]*y+f[8]*z+f[12]);
      b+=w*(f[1]*x+f[5]*y+f[9]*z+f[13]);
      c+=w*(f[2]*x+f[6]*y+f[10]*z+f[14]);
    }
    m.live[i]=a;m.live[i+1]=b;m.live[i+2]=c;
  }
  normals(m.live,m.indices,m.shading);
  return m.live;
}
