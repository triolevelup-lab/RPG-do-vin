// Metros, radianos, vetores-coluna, matrizes column-major e quatérnios xyzw.
// Estas contas rodam milhares de vezes por quadro: as de 3 e 4 números são escritas por
// extenso, na mesma ordem de sempre, para não criar listas de passagem.
export const add=(a,b)=>a.length===3?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.length===3?[a[0]-b[0],a[1]-b[1],a[2]-b[2]]:a.map((v,i)=>v-b[i]);
export const mul=(a,k)=>a.length===3?[a[0]*k,a[1]*k,a[2]*k]:a.length===4?[a[0]*k,a[1]*k,a[2]*k,a[3]*k]:a.map(v=>v*k);
export const dot=(a,b)=>a.length===3?a[0]*b[0]+a[1]*b[1]+a[2]*b[2]:a.length===4?a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]:a.reduce((r,v,i)=>r+v*b[i],0);
export const len=a=>a.length===3?Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]):a.length===4?Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]+a[3]*a[3]):Math.hypot(...a);
export const unit=a=>mul(a,1/(len(a)||1));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mix=(a,b,t)=>a+(b-a)*t;
export const lerp=(a,b,t)=>a.length===3?[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]:a.length===4?[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]:a.map((v,i)=>mix(v,b[i],t));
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
export const axis=(a,r)=>{const s=Math.sin(r/2),c=Math.cos(r/2);if(a===X)return [s,0,0,c];if(a===Y)return [0,s,0,c];if(a===Z)return [0,0,s,c];const u=unit(a);return [u[0]*s,u[1]*s,u[2]*s,c]};
export const conj=q=>[-q[0],-q[1],-q[2],q[3]];
export const product=(p,q)=>{
  const x=p[0],y=p[1],z=p[2],w=p[3],a=q[0],b=q[1],c=q[2],d=q[3];
  return [w*a+x*d+y*c-z*b,w*b+y*d+z*a-x*c,w*c+z*d+x*b-y*a,w*d-x*a-y*b-z*c];
};
export const qmul=(p,q)=>{
  const x=p[0],y=p[1],z=p[2],w=p[3],a=q[0],b=q[1],c=q[2],d=q[3],e=w*a+x*d+y*c-z*b,f=w*b+y*d+z*a-x*c,g=w*c+z*d+x*b-y*a,h=w*d-x*a-y*b-z*c,k=1/(Math.sqrt(e*e+f*f+g*g+h*h)||1);
  return [e*k,f*k,g*k,h*k];
};
// q · p · q*, por extenso
export const turn=(q,p)=>{
  const x=q[0],y=q[1],z=q[2],w=q[3],a=p[0],b=p[1],c=p[2],e=w*a+y*c-z*b,f=w*b+z*a-x*c,g=w*c+x*b-y*a,h=-x*a-y*b-z*c;
  return [e*w-h*x-f*z+g*y,f*w-h*y-g*x+e*z,g*w-h*z-e*y+f*x];
};
export function between(a,b){
  const u=unit(a),v=unit(b),d=dot(u,v);
  if(d<-.9999999)return axis(cross(u,Math.abs(u[0])<.8?X:Y),Math.PI);
  const c=cross(u,v);return unit([c[0],c[1],c[2],1+d]);
}
export function slerp(a,b,t){
  let c=dot(a,b);
  if(c<0){b=mul(b,-1);c=-c}
  if(c>.9995)return unit(lerp(a,b,t));
  const angle=Math.acos(c),i=Math.sin((1-t)*angle),j=Math.sin(t*angle);
  return unit([a[0]*i+b[0]*j,a[1]*i+b[1]*j,a[2]*i+b[2]*j,a[3]*i+b[3]*j]);
}
// Escreve a matriz em "o", que já existe.
export function trsEm(o,t,q,s){
  const x=q[0],y=q[1],z=q[2],w=q[3],a=s[0],b=s[1],c=s[2],xx=x*x,yy=y*y,zz=z*z,ww=w*w,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;
  o[0]=(ww+xx-zz-yy)*a;o[1]=(wz+xy+wz+xy)*a;o[2]=(xz-wy-wy+xz)*a;o[3]=0;
  o[4]=(xy-wz-wz+xy)*b;o[5]=(ww+yy-xx-zz)*b;o[6]=(wx+yz+yz+wx)*b;o[7]=0;
  o[8]=(wy+xz+xz+wy)*c;o[9]=(yz-wx-wx+yz)*c;o[10]=(ww+zz-yy-xx)*c;o[11]=0;
  o[12]=t[0];o[13]=t[1];o[14]=t[2];o[15]=1;return o;
}
export const trs=(t=origin,q=identity,s=[1,1,1])=>trsEm([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],t,q,s);
// o = a · b. "o" não pode ser "a" nem "b".
export function comporEm(o,a,b){
  const a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15];
  for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];o[c]=a0*x+a4*y+a8*z+a12*w;o[c+1]=a1*x+a5*y+a9*z+a13*w;o[c+2]=a2*x+a6*y+a10*z+a14*w;o[c+3]=a3*x+a7*y+a11*z+a15*w}
  return o;
}
export const compose=(a,b)=>comporEm([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],a,b);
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
