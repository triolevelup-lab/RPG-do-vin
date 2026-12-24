// Junta os triângulos miúdos onde a superfície é lisa, com prova: um ponto só sai se ele, e todos os que
// já saíram ali perto, continuarem sobre os triângulos novos, a menos de "longe" metros, com a mesma luz,
// a mesma cor, o mesmo fio de cabelo e os mesmos ossos. Os pontos que ficam não mudam em nada.
// Só faz contas que dão o mesmo resultado em qualquer aparelho (veja firme() em oficina.mjs).
const PASSO=36,CABELO=3,OLHO=15,MAX=48,LEQUE=14;// MAX: vizinhos que cabem na conta; LEQUE: o máximo de triângulos em volta de um ponto
const vazio=()=>({k:0,n:0,fechado:false,anel:new Int32Array(MAX+1),tri:new Int32Array(MAX),A:new Int32Array(MAX),B:new Int32Array(MAX),novos:0,pts:new Int32Array(1024),em:new Int32Array(1024),np:0});
// luz: o menor cosseno entre a direção antiga e a nova; cor: em 255 avos; osso: quanto do peso pode trocar de dono;
// dobra: em metros, quanto um ponto pode sair do lugar quando o corpo dobra
export function desbastar(dados,I,{longe,luz,luzCabelo=luz,cor,osso,dobra,fio=.02,magro=.05}){
  const nv=dados.byteLength/PASSO,f=new Float32Array(dados.buffer,dados.byteOffset,nv*9),b=new Int8Array(dados.buffer,dados.byteOffset,nv*PASSO),u=new Uint8Array(dados.buffer,dados.byteOffset,nv*PASSO);
  const T=Uint32Array.from(I),nt=T.length/3,vivo=new Uint8Array(nt).fill(1),L2=longe*longe;
  // Pontos no mesmo lugar (a emenda de duas cores) só saem juntos.
  const lugar=new Int32Array(nv),gemeo=new Int32Array(nv).fill(-1);
  {const q=new Int32Array(f.buffer,f.byteOffset,nv*9);let M=1;while(M<nv*2)M<<=1;const casa=new Int32Array(M).fill(-1);
    for(let v=0;v<nv;v++){const x=q[v*9],y=q[v*9+1],z=q[v*9+2];let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=(h^h>>>15)&M-1;
      for(;;){const w=casa[h];if(w<0){casa[h]=v;lugar[v]=v;break}if(q[w*9]===x&&q[w*9+1]===y&&q[w*9+2]===z){lugar[v]=w;gemeo[v]=gemeo[w];gemeo[w]=v;break}h=h+1&M-1}}}
  // os cantos de cada ponto, em corrente; e, em cada triângulo, os pontos que saíram e ele representa
  const canto=new Int32Array(nv).fill(-1),outro=new Int32Array(nt*3);for(let c=nt*3-1;c>=0;c--){outro[c]=canto[T[c]];canto[T[c]]=c}
  const mora=new Int32Array(nt).fill(-1),seguinte=new Int32Array(nv).fill(-1),beira=new Uint8Array(nv);
  const de=new Int32Array(MAX),ate=new Int32Array(MAX),qual=new Int32Array(MAX),marca=new Int32Array(nv),puxao=new Float64Array(48);let selo=0,bx=0,by=0,bz=0;
  // Os triângulos em volta de um ponto, em ordem. Falso se eles não formam um disco ou um pedaço de disco.
  function leque(v,S){
    let k=0,antes=-1,s=-1;
    for(let c=canto[v];c>=0;){const t=c/3|0,p=outro[c];if(!vivo[t]){if(antes<0)canto[v]=p;else outro[antes]=p;c=p;continue}if(k===MAX)return false;const e=c-t*3;de[k]=T[t*3+(e+1)%3];ate[k]=T[t*3+(e+2)%3];qual[k++]=t;antes=c;c=p}
    if(k<2)return false;
    for(let i=0;i<k;i++){let tem=false;for(let j=0;j<k&&!tem;j++)tem=ate[j]===de[i];if(!tem){if(s>=0)return false;s=i}}
    S.fechado=s<0;let x=s<0?0:s;S.anel[0]=de[x];
    for(let n=0;n<k;n++){
      S.tri[n]=qual[x];const q=ate[x];if(n===k-1){if(S.fechado){if(q!==S.anel[0])return false}else S.anel[k]=q;break}
      S.anel[n+1]=q;let y=-1;for(let j=0;j<k;j++)if(de[j]===q){if(y>=0)return false;y=j}if(y<0)return false;x=y;
    }
    S.k=k;S.n=S.fechado?k:k+1;return true;
  }
  // O leque sem o ponto, puxado para anel[i]: o quanto o mais magro dos triângulos é cheio, ou -1 se algum vira ou amassa.
  function puxar(v,S,i){
    const w=S.anel[i],W=w*9,V=v*9,a0=f[W],a1=f[W+1],a2=f[W+2],v0=f[V],v1=f[V+1],v2=f[V+2];let cheio=9;S.novos=0;
    for(let j=0;j<S.k;j++){
      const A=S.anel[j],B=S.anel[(j+1)%S.n];if(A===w||B===w)continue;
      const x0=f[A*9],x1=f[A*9+1],x2=f[A*9+2],y0=f[B*9],y1=f[B*9+1],y2=f[B*9+2],e0=x0-a0,e1=x1-a1,e2=x2-a2,g0=y0-a0,g1=y1-a1,g2=y2-a2,m0=e1*g2-e2*g1,m1=e2*g0-e0*g2,m2=e0*g1-e1*g0,area=m0*m0+m1*m1+m2*m2;
      const p0=x0-v0,p1=x1-v1,p2=x2-v2,r0=y0-v0,r1=y1-v1,r2=y2-v2,o0=p1*r2-p2*r1,o1=p2*r0-p0*r2,o2=p0*r1-p1*r0,era=o0*o0+o1*o1+o2*o2,d=m0*o0+m1*o1+m2*o2;if(d<=0||d*d<.36*area*era)return -1;
      const h=(y0-x0)*(y0-x0)+(y1-x1)*(y1-x1)+(y2-x2)*(y2-x2),g=Math.sqrt(area)/Math.max(e0*e0+e1*e1+e2*e2,g0*g0+g1*g1+g2*g2,h);if(g<magro&&g<Math.sqrt(era)/Math.max(p0*p0+p1*p1+p2*p2,r0*r0+r1*r1+r2*r2,h))return -1;
      if(g<cheio)cheio=g;S.A[S.novos]=A;S.B[S.novos++]=B;
    }
    return S.novos?cheio:-1;
  }
  // O lugar do triângulo mais perto de p, em partes de cada canto (bx, by, bz). Devolve a distância ao quadrado.
  function pousar(p,A,B,C){
    A*=9;B*=9;C*=9;p*=9;const a0=f[A],a1=f[A+1],a2=f[A+2],e0=f[B]-a0,e1=f[B+1]-a1,e2=f[B+2]-a2,g0=f[C]-a0,g1=f[C+1]-a1,g2=f[C+2]-a2,w0=f[p]-a0,w1=f[p+1]-a1,w2=f[p+2]-a2;
    const ee=e0*e0+e1*e1+e2*e2,eg=e0*g0+e1*g1+e2*g2,gg=g0*g0+g1*g1+g2*g2,we=w0*e0+w1*e1+w2*e2,wg=w0*g0+w1*g1+w2*g2,D=ee*gg-eg*eg,s=D>1e-20?(gg*we-eg*wg)/D:-1,t=D>1e-20?(ee*wg-eg*we)/D:-1;
    if(s>=0&&t>=0&&s+t<=1){bx=1-s-t;by=s;bz=t;const d0=w0-e0*s-g0*t,d1=w1-e1*s-g1*t,d2=w2-e2*s-g2*t;return d0*d0+d1*d1+d2*d2}
    let k=ee>0?we/ee:0;k=k<0?0:k>1?1:k;let d0=w0-e0*k,d1=w1-e1*k,d2=w2-e2*k,m=d0*d0+d1*d1+d2*d2,d;bx=1-k;by=k;bz=0;
    k=gg>0?wg/gg:0;k=k<0?0:k>1?1:k;d0=w0-g0*k;d1=w1-g1*k;d2=w2-g2*k;d=d0*d0+d1*d1+d2*d2;if(d<m){m=d;bx=1-k;by=0;bz=k}
    const h0=g0-e0,h1=g1-e1,h2=g2-e2,hh=h0*h0+h1*h1+h2*h2,i0=w0-e0,i1=w1-e1,i2=w2-e2;k=hh>0?(i0*h0+i1*h1+i2*h2)/hh:0;k=k<0?0:k>1?1:k;d0=i0-h0*k;d1=i1-h1*k;d2=i2-h2*k;d=d0*d0+d1*d1+d2*d2;if(d<m){m=d;bx=0;by=1-k;bz=k}
    return m;
  }
  // Ali, p ficaria com a mesma aparência e os mesmos ossos?
  function igual(p,A,B,C){
    const x=bx,y=by,z=bz,q=p*PASSO,a=A*PASSO,e=B*PASSO,g=C*PASSO,n0=b[a+12]*x+b[e+12]*y+b[g+12]*z,n1=b[a+13]*x+b[e+13]*y+b[g+13]*z,n2=b[a+14]*x+b[e+14]*y+b[g+14]*z,o0=b[q+12],o1=b[q+13],o2=b[q+14];
    if(n0*o0+n1*o1+n2*o2<(b[q+15]===CABELO?luzCabelo:luz)*Math.sqrt((n0*n0+n1*n1+n2*n2)*(o0*o0+o1*o1+o2*o2)))return false;
    for(let k=24;k<27;k++)if(Math.abs(u[a+k]*x+u[e+k]*y+u[g+k]*z-u[q+k])>cor)return false;
    if(b[q+15]===CABELO)for(let k=7;k<9;k++)if(Math.abs(f[A*9+k]*x+f[B*9+k]*y+f[C*9+k]*z-f[p*9+k])>fio)return false;
    let sobra=255,d=0;for(let k=0;k<4;k++){const w=u[q+20+k];if(!w)continue;const o=u[q+16+k];let s=0;for(let j=0;j<4;j++){if(u[a+16+j]===o)s+=u[a+20+j]*x;if(u[e+16+j]===o)s+=u[e+20+j]*y;if(u[g+16+j]===o)s+=u[g+20+j]*z}sobra-=s;d+=Math.abs(w-s)}
    return d+sobra<=osso*255&&dobrar(p,A,B,C)<=dobra*255;
  }
  // Com o corpo dobrado cada canto segue os ossos dele, e o triângulo continua reto entre os três. Quanto cada
  // osso puxa os cantos para longe de p, somado: é o máximo que o ponto se afasta quando um osso gira contra o outro.
  function dobrar(p,A,B,C){
    p*=9;let n=0,soma=0;
    for(let c=0;c<3;c++){
      const V=c?c>1?C:B:A,k=c?c>1?bz:by:bx,x=f[V*9]-f[p],y=f[V*9+1]-f[p+1],z=f[V*9+2]-f[p+2];
      for(let j=0;j<4;j++){const w=u[V*PASSO+20+j]*k;if(!w)continue;const o=u[V*PASSO+16+j];let i=0;while(i<n&&puxao[i*4]!==o)i++;if(i===n){n++;puxao[i*4]=o;puxao[i*4+1]=puxao[i*4+2]=puxao[i*4+3]=0}puxao[i*4+1]+=x*w;puxao[i*4+2]+=y*w;puxao[i*4+3]+=z*w}
    }
    if(n<2)return 0;for(let i=0;i<n;i++){const x=puxao[i*4+1],y=puxao[i*4+2],z=puxao[i*4+3];soma+=Math.sqrt(x*x+y*y+z*z)}return soma;
  }
  // O ponto e todos os que moravam no leque continuam bem representados depois de puxar para anel[i]?
  function provar(v,S,i){
    const w=S.anel[i],pts=S.pts;let np=0;pts[np++]=v;for(let j=0;j<S.k;j++)for(let p=mora[S.tri[j]];p>=0;p=seguinte[p]){if(np===pts.length)return false;pts[np++]=p}
    for(let q=0;q<np;q++){
      const p=pts[q];
      if(!S.fechado&&(p===v||beira[p])){// na beira e na emenda, a linha também não sai do lugar
        const A=S.anel[0]*9,B=S.anel[S.k]*9,e0=f[B]-f[A],e1=f[B+1]-f[A+1],e2=f[B+2]-f[A+2],w0=f[p*9]-f[A],w1=f[p*9+1]-f[A+1],w2=f[p*9+2]-f[A+2],ee=e0*e0+e1*e1+e2*e2;let t=ee>0?(w0*e0+w1*e1+w2*e2)/ee:0;t=t<0?0:t>1?1:t;const d0=w0-e0*t,d1=w1-e1*t,d2=w2-e2*t;if(d0*d0+d1*d1+d2*d2>L2)return false}
      let m=1e9,t=0,x=0,y=0,z=0;for(let j=0;j<S.novos;j++){const d=pousar(p,w,S.A[j],S.B[j]);if(d<m){m=d;t=j;x=bx;y=by;z=bz}}
      if(m>L2)return false;bx=x;by=y;bz=z;if(!igual(p,w,S.A[t],S.B[t]))return false;S.em[q]=t;
    }
    S.np=np;return true;
  }
  // O destino já encosta em outro ponto do anel? Juntar ali deixaria dois triângulos colados.
  function encosta(w,S,i){
    const s=++selo,n=S.n;for(let c=canto[w];c>=0;c=outro[c]){const t=c/3|0;if(vivo[t]){marca[T[t*3]]=s;marca[T[t*3+1]]=s;marca[T[t*3+2]]=s}}
    for(let j=0;j<n;j++)if(j!==i&&marca[S.anel[j]]===s&&!(j===i+1||j===i-1||S.fechado&&(j===(i+1)%n||j===(i+n-1)%n)))return true;return false;
  }
  // Em volta de v tudo é do mesmo material e da mesma fatia da paleta?
  function mesma(v,S){for(let i=0;i<S.n;i++){const q=S.anel[i]*PASSO;if(u[q+15]!==u[v*PASSO+15]||u[q+27]!==u[v*PASSO+27])return false}return true}
  const volta=w=>{let k=0;for(let c=canto[w];c>=0;c=outro[c])k+=vivo[c/3|0];return k};
  function tirar(v,S,i){
    const w=S.anel[i];let n=0,fim=-1;for(let j=0;j<S.k;j++){const t=S.tri[j];mora[t]=-1;if(S.anel[j]===w||S.anel[(j+1)%S.n]===w)vivo[t]=0;else S.A[n++]=t}
    for(let c=canto[v];c>=0;c=outro[c]){T[c]=w;fim=c}outro[fim]=canto[w];canto[w]=canto[v];canto[v]=-1;
    if(!S.fechado)beira[v]=1;for(let q=0;q<S.np;q++){const p=S.pts[q],t=S.A[S.em[q]];seguinte[p]=mora[t];mora[t]=p}
  }
  // Todo mundo é olhado uma vez, numa ordem embaralhada que é sempre a mesma: vizinhos não saem em fila.
  const ordem=new Uint32Array(nv),S1=vazio(),S2=vazio(),vai=new Int32Array(MAX+1),nota=new Float64Array(MAX+1);
  for(let i=0;i<nv;i++)ordem[i]=i;for(let i=nv-1,s=1;i>0;i--){s=Math.imul(s,1103515245)+12345&0x7fffffff;const j=s%(i+1),x=ordem[i];ordem[i]=ordem[j];ordem[j]=x}
  for(const v of ordem){
    if(canto[v]<0||u[v*PASSO+15]===OLHO)continue;
    let v2=-1,mais=false;for(let w=lugar[v];w>=0;w=gemeo[w])if(w!==v&&canto[w]>=0){mais=v2>=0;v2=w}
    if(mais||!leque(v,S1)||S1.n<3||v2>=0&&(S1.fechado||!leque(v2,S2)||S2.fechado))continue;
    if(!mesma(v,S1)||v2>=0&&!mesma(v2,S2))continue;
    // para onde puxar: os quatro destinos que deixam os triângulos mais cheios; na beira, só pela linha dela
    let n=0;for(let i=0;i<S1.n;i+=S1.fechado?1:S1.k){const q=puxar(v,S1,i);if(q<0)continue;let j=n++;while(j>0&&nota[j-1]<q){nota[j]=nota[j-1];vai[j]=vai[j-1];j--}nota[j]=q;vai[j]=i}
    for(let c=0;c<n&&c<4;c++){
      const i=vai[c],w=S1.anel[i];if(encosta(w,S1,i)||volta(w)+S1.k-4>LEQUE)continue;puxar(v,S1,i);if(!provar(v,S1,i))continue;
      if(v2>=0){const k=i?0:S2.k,w2=S2.anel[k];if(lugar[w2]!==lugar[w]||puxar(v2,S2,k)<0||encosta(w2,S2,k)||!provar(v2,S2,k))continue;tirar(v2,S2,k)}
      tirar(v,S1,i);break;
    }
  }
  const sai=new I.constructor(nt*3);let n=0;for(let t=0;t<nt;t++)if(vivo[t]){sai[n++]=T[t*3];sai[n++]=T[t*3+1];sai[n++]=T[t*3+2]}
  return sai.slice(0,n);
}
