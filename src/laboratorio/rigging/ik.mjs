import {X,Y,Z,add,sub,mul,dot,len,unit,clamp,cross,between,turn} from '../core/math/math.mjs';

function result(pose,target,iterations,tol,reason=''){
  const error=len(sub(pose.at(-1),target));
  return {pose,error,iterations,converged:!reason&&error<=tol,reason:reason||(error<=tol?'':'residual')};
}
export function twoBone(root,target,pole,a,b,maxAngle=Math.PI,tol=1e-6){
  if(!(a>1e-8&&b>1e-8))return result([root,root,root],target,0,tol,'degenerate');
  const d=len(sub(target,root)),f=d<1e-9?mul(Y,-1):unit(sub(target,root));
  const n=sub(pole,mul(f,dot(f,pole)));
  const up=len(n)>1e-8?unit(n):unit(cross(f,Math.abs(f[0])<.85?X:Z));
  const min=Math.sqrt(Math.max(0,a*a+b*b+2*a*b*Math.cos(maxAngle)));
  const reach=clamp(d,min,a+b);
  const u=reach>1e-9?(a*a+reach*reach-b*b)/(2*reach):0;
  const joint=add(root,add(mul(f,u),mul(up,Math.sqrt(Math.max(a*a-u*u,0)))));
  return result([root,joint,add(root,mul(f,reach))],target,1,tol);
}
export function solveChain(chain,target,method='fabrik',tol=1e-5,max=36){
  const p=chain.map(v=>v.slice()),last=p.length-1;
  if(last<1)throw Error('IK_CHAIN');
  if(!['fabrik','ccd'].includes(method))throw Error('IK_METHOD');
  const lengths=p.slice(1).map((v,i)=>len(sub(v,p[i])));
  if(lengths.some(l=>!(l>1e-8)))return result(p,target,0,tol,'degenerate');
  const f=unit(sub(target,p[0]));
  if(len(sub(target,p[0]))>lengths.reduce((s,v)=>s+v,0)){
    for(let i=0;i<last;i++)p[i+1]=add(p[i],mul(f,lengths[i]));
    return result(p,target,1,tol,'unreachable');
  }
  const fix=(i,j)=>{
    const delta=sub(p[j],p[i]);
    p[j]=add(p[i],mul(len(delta)<1e-9?Y:unit(delta),lengths[Math.min(i,j)]));
  };
  let iter=0;
  while(iter<max&&len(sub(target,p[last]))>tol){
    if(method==='fabrik'){
      p[last]=target;
      for(let i=last;i>0;i--)fix(i,i-1);
      p[0]=chain[0].slice();
      for(let i=0;i<last;i++)fix(i,i+1);
    }else{
      for(let i=last-1;i>=0;i--){
        const q=between(sub(p[last],p[i]),sub(target,p[i]));
        for(let j=i+1;j<=last;j++)p[j]=add(p[i],turn(q,sub(p[j],p[i])));
      }
    }
    iter++;
  }
  return result(p,target,iter,tol);
}
