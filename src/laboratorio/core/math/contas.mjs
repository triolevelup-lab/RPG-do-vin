// As contas do corpo sem criar nada na memória: cada resposta sai de uma roda de listas que já existem.
// Um corpo faz centenas destas por quadro. Criando uma lista para cada uma, o navegador parava no meio dos
// golpes para limpar a memória. São as contas de math.mjs, na mesma ordem: o resultado é igual até a última casa.
// REGRA: o que sai daqui só vale até o fim da conta daquele corpo. Para guardar, copie.
import {X,Y,Z,clamp} from './math.mjs';
const RODA=512,T3=Array.from({length:RODA},()=>[.5,.5,.5]),T4=Array.from({length:RODA},()=>[.5,.5,.5,.5]);let i3=0,i4=0;
const novo3=()=>T3[i3=i3+1&RODA-1],novo4=()=>T4[i4=i4+1&RODA-1];
// Lista só de números quebrados, para guardar: escrever nela nunca cria nada.
export const quebrados=v=>{const o=v.length===4?[.5,.5,.5,.5]:[.5,.5,.5];for(let i=0;i<o.length;i++)o[i]=v[i];return o};

// ---------------------------------------------------------------- pontos
export const tres=(x,y,z)=>{const o=novo3();o[0]=x;o[1]=y;o[2]=z;return o};
export const canal3=(v,i)=>{const o=novo3();o[0]=v[i];o[1]=v[i+1];o[2]=v[i+2];return o};
export const soma=(a,b)=>{const o=novo3();o[0]=a[0]+b[0];o[1]=a[1]+b[1];o[2]=a[2]+b[2];return o};
export const tira=(a,b)=>{const o=novo3();o[0]=a[0]-b[0];o[1]=a[1]-b[1];o[2]=a[2]-b[2];return o};
export const vezes=(a,k)=>{const o=novo3();o[0]=a[0]*k;o[1]=a[1]*k;o[2]=a[2]*k;return o};
export const cruz=(a,b)=>{const o=novo3();o[0]=a[1]*b[2]-a[2]*b[1];o[1]=a[2]*b[0]-a[0]*b[2];o[2]=a[0]*b[1]-a[1]*b[0];return o};
export const unidade=a=>{const o=novo3(),k=1/(Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1);o[0]=a[0]*k;o[1]=a[1]*k;o[2]=a[2]*k;return o};
export const meio3=(a,b,t)=>{const o=novo3();o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;o[2]=a[2]+(b[2]-a[2])*t;return o};
export const tamanho=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);

// ---------------------------------------------------------------- giros
export const canal4=(v,i)=>{const o=novo4();o[0]=v[i];o[1]=v[i+1];o[2]=v[i+2];o[3]=v[i+3];return o};
export const unidade4=a=>{const o=novo4(),k=1/(Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]+a[3]*a[3])||1);o[0]=a[0]*k;o[1]=a[1]*k;o[2]=a[2]*k;o[3]=a[3]*k;return o};
export const oposto4=a=>{const o=novo4();o[0]=a[0]*-1;o[1]=a[1]*-1;o[2]=a[2]*-1;o[3]=a[3]*-1;return o};
// giro de r radianos em volta de um eixo
export const giro=(a,r)=>{
  const o=novo4(),s=Math.sin(r/2);o[0]=0;o[1]=0;o[2]=0;o[3]=Math.cos(r/2);
  if(a===X)o[0]=s;else if(a===Y)o[1]=s;else if(a===Z)o[2]=s;
  else{const k=1/(Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1);o[0]=a[0]*k*s;o[1]=a[1]*k*s;o[2]=a[2]*k*s}
  return o;
};
export const contra=q=>{const o=novo4();o[0]=-q[0];o[1]=-q[1];o[2]=-q[2];o[3]=q[3];return o};
// primeiro q, depois p
export const junta=(p,q)=>{
  const x=p[0],y=p[1],z=p[2],w=p[3],a=q[0],b=q[1],c=q[2],d=q[3],e=w*a+x*d+y*c-z*b,f=w*b+y*d+z*a-x*c,g=w*c+z*d+x*b-y*a,h=w*d-x*a-y*b-z*c,k=1/(Math.sqrt(e*e+f*f+g*g+h*h)||1),o=novo4();
  o[0]=e*k;o[1]=f*k;o[2]=g*k;o[3]=h*k;return o;
};
// guinada, frente e lado
export const ypr=(y,p,r)=>junta(junta(giro(Y,y),giro(X,p)),giro(Z,r));
// o ponto p girado por q
export const vira=(q,p)=>{
  const x=q[0],y=q[1],z=q[2],w=q[3],a=p[0],b=p[1],c=p[2],e=w*a+y*c-z*b,f=w*b+z*a-x*c,g=w*c+x*b-y*a,h=-x*a-y*b-z*c,o=novo3();
  o[0]=e*w-h*x-f*z+g*y;o[1]=f*w-h*y-g*x+e*z;o[2]=g*w-h*z-e*y+f*x;return o;
};
export const desliza=(a,b,t)=>{
  let c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(c<0){s=-1;c=-c}
  const b0=b[0]*s,b1=b[1]*s,b2=b[2]*s,b3=b[3]*s;let x,y,z,w;
  if(c>.9995){x=a[0]+(b0-a[0])*t;y=a[1]+(b1-a[1])*t;z=a[2]+(b2-a[2])*t;w=a[3]+(b3-a[3])*t}
  else{const g=Math.acos(c),i=Math.sin((1-t)*g),j=Math.sin(t*g);x=a[0]*i+b0*j;y=a[1]*i+b1*j;z=a[2]*i+b2*j;w=a[3]*i+b3*j}
  const o=novo4(),k=1/(Math.sqrt(x*x+y*y+z*z+w*w)||1);o[0]=x*k;o[1]=y*k;o[2]=z*k;o[3]=w*k;return o;
};
// o giro que leva a direção a até a direção b
export const entre=(a,b)=>{
  const u=unidade(a),v=unidade(b),d=u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  if(d<-.9999999)return giro(cruz(u,Math.abs(u[0])<.8?X:Y),Math.PI);
  const c=cruz(u,v),o=novo4();o[0]=c[0];o[1]=c[1];o[2]=c[2];o[3]=1+d;return unidade4(o);
};
// o giro que tem estes três eixos
export const dosEixos=(x,y,z)=>{
  const m00=x[0],m11=y[1],m22=z[2],t=m00+m11+m22,o=novo4();
  if(t>0){const s=Math.sqrt(t+1)*2;o[0]=(y[2]-z[1])/s;o[1]=(z[0]-x[2])/s;o[2]=(x[1]-y[0])/s;o[3]=s/4}
  else if(m00>m11&&m00>m22){const s=Math.sqrt(1+m00-m11-m22)*2;o[0]=s/4;o[1]=(y[0]+x[1])/s;o[2]=(z[0]+x[2])/s;o[3]=(y[2]-z[1])/s}
  else if(m11>m22){const s=Math.sqrt(1+m11-m00-m22)*2;o[0]=(y[0]+x[1])/s;o[1]=s/4;o[2]=(z[1]+y[2])/s;o[3]=(z[0]-x[2])/s}
  else{const s=Math.sqrt(1+m22-m00-m11)*2;o[0]=(z[0]+x[2])/s;o[1]=(z[1]+y[2])/s;o[2]=s/4;o[3]=(x[1]-y[0])/s}
  return unidade4(o);
};
// Referencial de um osso: -Y ao longo dele, X no eixo da dobra.
export const moldura=(d,eixo)=>{
  const y=vezes(d,-1);let x=tira(eixo,vezes(y,eixo[0]*y[0]+eixo[1]*y[1]+eixo[2]*y[2]));
  x=unidade(tamanho(x)<1e-6?cruz(Math.abs(y[1])<.9?Y:Z,y):x);return dosEixos(x,y,cruz(x,y));
};
// Joelho e cotovelo: do quadril (ou ombro) até a ponta pedida, dobrando para o lado do polo.
// Deixa em "o" o meio (a dobra) e o fim (até onde a ponta chegou).
export function dobrar(o,raiz,alvo,polo,a,b,abre=Math.PI){
  const tx=alvo[0]-raiz[0],ty=alvo[1]-raiz[1],tz=alvo[2]-raiz[2],d=Math.sqrt(tx*tx+ty*ty+tz*tz),f=novo3();
  if(d<1e-9){f[0]=Y[0]*-1;f[1]=Y[1]*-1;f[2]=Y[2]*-1}else{const k=1/(d||1);f[0]=tx*k;f[1]=ty*k;f[2]=tz*k}
  const n=tira(polo,vezes(f,f[0]*polo[0]+f[1]*polo[1]+f[2]*polo[2])),u=tamanho(n)>1e-8?unidade(n):unidade(cruz(f,Math.abs(f[0])<.85?X:Z));
  const min=Math.sqrt(Math.max(0,a*a+b*b+2*a*b*Math.cos(abre))),vai=clamp(d,min,a+b),m=vai>1e-9?(a*a+vai*vai-b*b)/(2*vai):0,h=Math.sqrt(Math.max(a*a-m*m,0)),M=novo3(),F=novo3();
  M[0]=raiz[0]+(f[0]*m+u[0]*h);M[1]=raiz[1]+(f[1]*m+u[1]*h);M[2]=raiz[2]+(f[2]*m+u[2]*h);
  F[0]=raiz[0]+f[0]*vai;F[1]=raiz[1]+f[1]*vai;F[2]=raiz[2]+f[2]*vai;o.meio=M;o.fim=F;
}
// Dá um giro ao osso. A lista é do próprio osso, então nada é criado a cada quadro.
export const girarOsso=(b,q)=>{const m=b.meu;m[0]=q[0];m[1]=q[1];m[2]=q[2];m[3]=q[3];b.currentLocal.q=m};
