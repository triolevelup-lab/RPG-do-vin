// Metros, radianos, vetores-coluna, matrizes column-major e quatérnios xyzw.
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const mul=(a,k)=>a.map(v=>v*k);
export const dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0);
export const len=a=>Math.hypot(...a);
export const unit=a=>mul(a,1/(len(a)||1));
export const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const mix=(a,b,t)=>a+(b-a)*t;
export const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export function smooth(a,b,t){
  const u=clamp((t-a)/(b-a),0,1);
  return u*u*(3-2*u);
}
export const X=[1,0,0];
export const Y=[0,1,0];
export const Z=[0,0,1];
export const origin=[0,0,0];
export const identity=[0,0,0,1];
export const axis=(a,r)=>[...mul(unit(a),Math.sin(r/2)),Math.cos(r/2)];
export const conj=([x,y,z,w])=>[-x,-y,-z,w];
export const product=([x,y,z,w],[a,b,c,d])=>[
  w*a+x*d+y*c-z*b,w*b+y*d+z*a-x*c,w*c+z*d+x*b-y*a,w*d-x*a-y*b-z*c
];
export const qmul=(a,b)=>unit(product(a,b));
export const turn=(q,p)=>product(product(q,[...p,0]),conj(q)).slice(0,3);
export function between(a,b){
  const u=unit(a),v=unit(b),d=dot(u,v);
  if(d<-.9999999)return axis(cross(u,Math.abs(u[0])<.8?X:Y),Math.PI);
  return unit([...cross(u,v),1+d]);
}
export function slerp(a,b,t){
  let c=dot(a,b);
  if(c<0){b=mul(b,-1);c=-c}
  if(c>.9995)return unit(lerp(a,b,t));
  const angle=Math.acos(c);
  return unit(add(mul(a,Math.sin((1-t)*angle)),mul(b,Math.sin(t*angle))));
}
export function trs(t=origin,q=identity,s=[1,1,1]){
  return [...mul(turn(q,X),s[0]),0,...mul(turn(q,Y),s[1]),0,...mul(turn(q,Z),s[2]),0,...t,1];
}
export function compose(a,b){
  const out=Array(16);
  for(let i=0;i<16;i++){
    const r=i%4,c=i-r;
    out[i]=a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3];
  }
  return out;
}
export function inverse(m){
  const a=m.slice(),b=trs();
  for(let j=0;j<4;j++){
    let best=j;
    for(let i=j+1;i<4;i++)if(Math.abs(a[4*j+i])>Math.abs(a[4*j+best]))best=i;
    if(Math.abs(a[4*j+best])<1e-12)throw Error('MAT_SINGULAR');
    for(const k of [a,b])for(let c=0;c<16;c+=4)
      [k[c+j],k[c+best]]=[k[c+best],k[c+j]];
    const diag=a[j*5];
    for(const k of [a,b])for(let c=0;c<16;c+=4)k[c+j]/=diag;
    for(let i=0;i<4;i++)if(i!==j){
      const f=a[4*j+i];
      for(const k of [a,b])for(let c=0;c<16;c+=4)k[c+i]-=f*k[c+j];
    }
  }
  return b;
}
export function point(m,[x,y,z],w=1){
  return [0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]*w);
}
