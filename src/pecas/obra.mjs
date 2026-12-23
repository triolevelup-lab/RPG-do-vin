// Obra: monta qualquer objeto do mundo (prédio, carro, móvel, poste) com formas simples.
// Cada ponto guarda cor, material e uma normal própria para o contorno escuro.
// Medidas em metros: X para a direita, Y para cima, Z para a frente da tela.
export const T={fosco:0,brilho:1,metal:2,vidro:3,fachada:4,neon:5,tela:6,letreiro:7,asfalto:8,calcada:9,grama:10,agua:11,madeira:12,marmore:13,piso:14,tecido:15,folha:16,felpudo:17,noturna:18,horizonte:19,roda:20,parede:21,faixa:22,porta:23,pelucia:24,halo:25,janela:26,viagem:27,ruina:28};
export const PASSO=36;
export const FORMATO=gl=>[[0,3,gl.FLOAT,false,false,0],[1,4,gl.BYTE,true,false,12],[2,4,gl.BYTE,true,false,16],[3,4,gl.UNSIGNED_BYTE,true,false,20],[4,4,gl.UNSIGNED_BYTE,false,true,24],[5,2,gl.FLOAT,false,false,28]];
const TAU=Math.PI*2,un=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]};
export const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export const clarear=(c,k)=>c.map(v=>Math.min(1,Math.max(0,v*k)));
export const misturar=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const sorte=s=>{let a=(s*2654435761)|0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};

export function obra(){
  let cabeV=2048,cabeI=6144,nv=0,ni=0,buf=new ArrayBuffer(cabeV*PASSO),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf),I=new Uint32Array(cabeI);
  let M=[1,0,0,0,1,0,0,0,1],D=[0,0,0];const faixas=[];
  const caixa3={x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity};let limites={...caixa3};
  const giraP=(x,y,z)=>[M[0]*x+M[3]*y+M[6]*z+D[0],M[1]*x+M[4]*y+M[7]*z+D[1],M[2]*x+M[5]*y+M[8]*z+D[2]];
  const giraN=(x,y,z)=>un(M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z);
  function crescer(v,i){
    if(nv+v>cabeV){cabeV=Math.max(cabeV*2,nv+v);const n=new ArrayBuffer(cabeV*PASSO);new Uint8Array(n).set(u.subarray(0,nv*PASSO));buf=n;f=new Float32Array(n);b=new Int8Array(n);u=new Uint8Array(n)}
    if(ni+i>cabeI){cabeI=Math.max(cabeI*2,ni+i);const n=new Uint32Array(cabeI);n.set(I.subarray(0,ni));I=n}
  }
  const s8=x=>Math.max(-127,Math.min(127,Math.round(x*127))),u8=x=>Math.max(0,Math.min(255,Math.round(x*255)));
  // p: pontos, t: faces, n: normais, c: normais do contorno, uv: coordenadas da pintura.
  function por(p,t,n,c,uv,o={}){
    const {cor=[.8,.8,.8],tipo=0,s=0,b:br=0,vento=0,linha=1,parte=0,x:ex=0,porPonto}=o,base=nv;
    crescer(p.length,t.length);
    for(let i=0;i<p.length;i++){
      const k=nv*9,q=nv*PASSO,P=giraP(...p[i]),N=giraN(...n[i]),C=giraN(...c[i]);
      f[k]=P[0];f[k+1]=P[1];f[k+2]=P[2];
      if(P[0]<limites.x0)limites.x0=P[0];if(P[0]>limites.x1)limites.x1=P[0];if(P[1]<limites.y0)limites.y0=P[1];if(P[1]>limites.y1)limites.y1=P[1];if(P[2]<limites.z0)limites.z0=P[2];if(P[2]>limites.z1)limites.z1=P[2];
      const w=typeof vento==='function'?vento(p[i]):vento,cc=porPonto?porPonto(p[i],uv?.[i],n[i]):typeof cor==='function'?cor(p[i],uv?.[i]):cor;
      b[q+12]=s8(N[0]);b[q+13]=s8(N[1]);b[q+14]=s8(N[2]);b[q+15]=s8(w);
      b[q+16]=s8(C[0]);b[q+17]=s8(C[1]);b[q+18]=s8(C[2]);b[q+19]=s8(linha);
      u[q+20]=u8(cc[0]);u[q+21]=u8(cc[1]);u[q+22]=u8(cc[2]);u[q+23]=u8(br);
      u[q+24]=tipo;u[q+25]=s&255;u[q+26]=parte;u[q+27]=ex&255;
      f[k+7]=uv?uv[i][0]:0;f[k+8]=uv?uv[i][1]:0;nv++;
    }
    for(let i=0;i<t.length;i++)I[ni++]=base+t[i];
  }
  // Faces retas: cada uma com a sua normal; o contorno usa a média dos cantos.
  function facetas(quads,o={}){
    const p=[],t=[],n=[],uv=[],soma=new Map(),ch=q=>Math.round(q[0]*2e3)+','+Math.round(q[1]*2e3)+','+Math.round(q[2]*2e3);
    for(const q of quads){
      const v=q.p,a=v[0],B=v[1],C=v[2],nn=un((B[1]-a[1])*(C[2]-a[2])-(B[2]-a[2])*(C[1]-a[1]),(B[2]-a[2])*(C[0]-a[0])-(B[0]-a[0])*(C[2]-a[2]),(B[0]-a[0])*(C[1]-a[1])-(B[1]-a[1])*(C[0]-a[0])),k=p.length;
      v.forEach((x,i)=>{p.push(x);n.push(nn);uv.push(q.uv?.[i]??[0,0]);const h=ch(x),m=soma.get(h)??[0,0,0];m[0]+=nn[0];m[1]+=nn[1];m[2]+=nn[2];soma.set(h,m)});
      for(let i=2;i<v.length;i++)t.push(k,k+i-1,k+i);
    }
    por(p,t,n,p.map(x=>un(...soma.get(ch(x)))),uv,o);
  }
  // Superfície lisa: calcula a normal média de cada ponto.
  function lisa(p,t,uv,o={}){
    const n=p.map(()=>[0,0,0]);
    for(let i=0;i<t.length;i+=3){
      const a=p[t[i]],B=p[t[i+1]],C=p[t[i+2]],x=(B[1]-a[1])*(C[2]-a[2])-(B[2]-a[2])*(C[1]-a[1]),y=(B[2]-a[2])*(C[0]-a[0])-(B[0]-a[0])*(C[2]-a[2]),z=(B[0]-a[0])*(C[1]-a[1])-(B[1]-a[1])*(C[0]-a[0]);
      for(let k=i;k<i+3;k++){const m=n[t[k]];m[0]+=x;m[1]+=y;m[2]+=z}
    }
    const N=n.map(v=>un(...v));por(p,t,N,N,uv,o);
  }
  // Caixa com canto chanfrado (ch). lados: quais faces existem ('nsltc' + 'b' de baixo).
  // topo/lado: troca cor e material só daquelas faces.
  function caixa(x,y,z,w,h,d,o={}){
    const {ch=0,sem='b',topo,frente,...r}=o,X=w/2,Z=d/2,c=Math.min(ch,w/2.01,d/2.01,h/2.01),x0=x-X,x1=x+X,z0=z-Z,z1=z+Z,y0=y,y1=y+h,g=[],a=x0+c,B=x1-c,e=z0+c,F=z1-c,l=y0+c,m=y1-c;
    const q=(p,uv)=>({p,uv}),L=[],TP=[],FR=[];
    if(!sem.includes('s'))(frente?FR:L).push(q([[a,l,z1],[B,l,z1],[B,m,z1],[a,m,z1]],[[c,c],[w-c,c],[w-c,h-c],[c,h-c]]));
    if(!sem.includes('n'))L.push(q([[B,l,z0],[a,l,z0],[a,m,z0],[B,m,z0]],[[c,c],[w-c,c],[w-c,h-c],[c,h-c]]));
    if(!sem.includes('l'))L.push(q([[x1,l,F],[x1,l,e],[x1,m,e],[x1,m,F]],[[c,c],[d-c,c],[d-c,h-c],[c,h-c]]));
    if(!sem.includes('o'))L.push(q([[x0,l,e],[x0,l,F],[x0,m,F],[x0,m,e]],[[c,c],[d-c,c],[d-c,h-c],[c,h-c]]));
    if(!sem.includes('t'))(topo?TP:L).push(q([[a,y1,F],[B,y1,F],[B,y1,e],[a,y1,e]],[[c,c],[w-c,c],[w-c,d-c],[c,d-c]]));
    if(!sem.includes('b'))L.push(q([[a,y0,e],[B,y0,e],[B,y0,F],[a,y0,F]],[[0,0],[w,0],[w,d],[0,d]]));
    if(c>0){
      const E=topo?TP:L;
      E.push(q([[a,m,z1],[B,m,z1],[B,y1,F],[a,y1,F]]),q([[B,m,z0],[a,m,z0],[a,y1,e],[B,y1,e]]),q([[x1,m,F],[x1,m,e],[B,y1,e],[B,y1,F]]),q([[x0,m,e],[x0,m,F],[a,y1,F],[a,y1,e]]));
      L.push(q([[B,l,z1],[x1,l,F],[x1,m,F],[B,m,z1]]),q([[x0,l,F],[a,l,z1],[a,m,z1],[x0,m,F]]),q([[x1,l,e],[B,l,z0],[B,m,z0],[x1,m,e]]),q([[a,l,z0],[x0,l,e],[x0,m,e],[a,m,z0]]));
      E.push(q([[B,m,z1],[x1,m,F],[B,y1,F]]),q([[x0,m,F],[a,m,z1],[a,y1,F]]),q([[x1,m,e],[B,m,z0],[B,y1,e]]),q([[a,m,z0],[x0,m,e],[a,y1,e]]));
      if(!sem.includes('b'))L.push(q([[a,y0,F],[B,y0,F],[B,l,z1],[a,l,z1]]),q([[B,y0,e],[a,y0,e],[a,l,z0],[B,l,z0]]),q([[B,y0,F],[B,y0,e],[x1,l,e],[x1,l,F]]),q([[a,y0,e],[a,y0,F],[x0,l,F],[x0,l,e]]),q([[B,y0,F],[x1,l,F],[B,l,z1]]),q([[a,y0,F],[a,l,z1],[x0,l,F]]),q([[B,y0,e],[B,l,z0],[x1,l,e]]),q([[a,y0,e],[x0,l,e],[a,l,z0]]));
      else{// sem fundo: a parede desce reta até o chão
        L.push(q([[a,y0,z1],[B,y0,z1],[B,l,z1],[a,l,z1]]),q([[B,y0,z0],[a,y0,z0],[a,l,z0],[B,l,z0]]),q([[x1,y0,F],[x1,y0,e],[x1,l,e],[x1,l,F]]),q([[x0,y0,e],[x0,y0,F],[x0,l,F],[x0,l,e]]),
          q([[B,y0,z1],[x1,y0,F],[x1,l,F],[B,l,z1]]),q([[x0,y0,F],[a,y0,z1],[a,l,z1],[x0,l,F]]),q([[x1,y0,e],[B,y0,z0],[B,l,z0],[x1,l,e]]),q([[a,y0,z0],[x0,y0,e],[x0,l,e],[a,l,z0]]));
      }
    }
    if(L.length)facetas(L,r);if(TP.length)facetas(TP,{...r,...topo});if(FR.length)facetas(FR,{...r,...frente});
    return g;
  }
  // Caixa macia (cantos redondos): sofá, almofada, colchão, carroceria. fn deforma cada ponto.
  function macia(x,y,z,w,h,d,r,o={}){
    const {n=3,fn,...q}=o,R=Math.min(r,w/2,h/2,d/2),A=[w/2-R,h/2-R,d/2-R],p=[],t=[],uv=[],s=[];
    const linha=[];for(let i=0;i<=n;i++)linha.push([-1,Math.tan((i/n-1)*Math.PI/4)]);for(let i=0;i<=n;i++)linha.push([1,Math.tan((i/n)*Math.PI/4)]);
    const m=linha.length;
    for(const [e,a,c,sg] of [[2,0,1,1],[2,0,1,-1],[0,2,1,-1],[0,2,1,1],[1,0,2,-1],[1,0,2,1]]){
      if(e===1&&sg===-1&&o.semFundo!==false)continue;
      const k=p.length;
      for(let j=0;j<m;j++)for(let i=0;i<m;i++){
        const v=[0,0,0],c0=[0,0,0];v[e]=sg;c0[e]=sg*A[e];
        const [si,ti]=linha[i],[sj,tj]=linha[j];v[a]=si<0?ti:ti;v[c]=tj;c0[a]=si*A[a];c0[c]=sj*A[c];
        const l=Math.hypot(...v),P=[0,1,2].map(b=>c0[b]+v[b]/l*R);
        let S=[x+P[0],y+h/2+P[1],z+P[2]];if(fn)S=fn(S,P);
        p.push(S);uv.push([P[a]+(a===0?w:d)/2,P[c]+(c===1?h:d)/2]);
        if(i&&j){const q0=k+(j-1)*m+i-1,q1=q0+1,q2=k+j*m+i-1,q3=q2+1,vira=(e===2?sg>0:e===0?sg<0:sg<0);if(vira)t.push(q0,q1,q3,q0,q3,q2);else t.push(q0,q3,q1,q0,q2,q3)}
      }
    }
    // junta pontos iguais entre faces para a luz passar lisa pelos cantos
    const mapa=new Map(),np=[],nu=[],id=p.map((v,i)=>{const h=Math.round(v[0]*5e3)+','+Math.round(v[1]*5e3)+','+Math.round(v[2]*5e3);if(!mapa.has(h)){mapa.set(h,np.length);np.push(v);nu.push(uv[i])}return mapa.get(h)}),nt=[];
    for(let i=0;i<t.length;i+=3){const [a,c,e]=[id[t[i]],id[t[i+1]],id[t[i+2]]];if(a!==c&&c!==e&&a!==e)nt.push(a,c,e)}
    lisa(np,nt,nu,q);
  }
  // Perfil redondo em volta de um eixo vertical: [[altura,raio]...]
  function torno(x,y,z,perfil,o={}){
    const {lados=16,fecha=true,liso=true,sx=1,sz=1,fn,...q}=o,p=[],t=[],uv=[];
    perfil.forEach(([h,r],i)=>{for(let j=0;j<lados;j++){const g=j*TAU/lados,P=[x+Math.sin(g)*r*sx,y+h,z+Math.cos(g)*r*sz];p.push(fn?fn(P,g,i):P);uv.push([j/lados*TAU*r,h]);
      if(i){const a=(i-1)*lados+j,c=(i-1)*lados+(j+1)%lados;t.push(a,c,a+lados,c,c+lados,a+lados)}}});
    const tampa=(k,cima)=>{const m=[0,0,0];for(let j=0;j<lados;j++)for(let c=0;c<3;c++)m[c]+=p[k*lados+j][c]/lados;const P=[],Q=[];for(let j=0;j<lados;j++)P.push(p[k*lados+j]);P.push(m);
      for(let j=0;j<lados;j++){const c=(j+1)%lados;if(cima)Q.push(lados,j,c);else Q.push(lados,c,j)}const n=P.map(()=>[0,cima?1:-1,0]);return [P,Q,n]};
    if(liso)lisa(p,t,uv,q);else{const F=[];for(let i=0;i<t.length;i+=6)F.push({p:[p[t[i]],p[t[i+1]],p[t[i+4]],p[t[i+2]]],uv:[uv[t[i]],uv[t[i+1]],uv[t[i+4]],uv[t[i+2]]]});facetas(F,q)}
    if(fecha){const [P,Q,n]=tampa(perfil.length-1,true);por(P,Q,n,P.map((v,i)=>i===lados?[0,1,0]:un((v[0]-x),.6*perfil.at(-1)[1],(v[2]-z))),P.map(v=>[v[0]-x,v[2]-z]),{...q,...o.topo})}
  }
  const cilindro=(x,y,z,r,h,o={})=>torno(x,y,z,o.ch?[[0,r],[h-o.ch,o.r1??r],[h,(o.r1??r)-o.ch]]:[[0,r],[h,o.r1??r]],o);
  function bola(x,y,z,rx,ry=rx,rz=rx,o={}){
    const m=o.voltas??8,l=[];for(let i=0;i<=m;i++){const g=(i/m-.5)*Math.PI*.995;l.push([ry*Math.sin(g),Math.cos(g)])}
    torno(x,y,z,l,{lados:12,fecha:false,...o,sx:rx,sz:rz});
  }
  function tubo(linha,r,o={}){
    const {lados=8,fecha=true,...q}=o,p=[],t=[],uv=[];let g=[1,0,0],comp=0;
    linha.forEach((v,i)=>{
      const a=linha[Math.max(0,i-1)],c=linha[Math.min(linha.length-1,i+1)],d=un(c[0]-a[0],c[1]-a[1],c[2]-a[2]);if(i)comp+=Math.hypot(v[0]-linha[i-1][0],v[1]-linha[i-1][1],v[2]-linha[i-1][2]);
      if(Math.abs(d[0]*g[0]+d[1]*g[1]+d[2]*g[2])>.95)g=Math.abs(d[1])<.9?[0,1,0]:[0,0,1];
      const w=un(d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]);g=un(w[1]*d[2]-w[2]*d[1],w[2]*d[0]-w[0]*d[2],w[0]*d[1]-w[1]*d[0]);
      const R=typeof r==='function'?r(i/(linha.length-1)):r;
      for(let j=0;j<lados;j++){const k=j*TAU/lados,s=Math.sin(k)*R,e=Math.cos(k)*R;p.push([v[0]+g[0]*e+w[0]*s,v[1]+g[1]*e+w[1]*s,v[2]+g[2]*e+w[2]*s]);uv.push([j/lados,comp]);
        if(i){const a0=(i-1)*lados+j,b0=(i-1)*lados+(j+1)%lados;t.push(a0,b0,a0+lados,b0,b0+lados,a0+lados)}}
    });
    if(fecha)for(const k of [0,linha.length-1]){const c=p.length;p.push(linha[k]);uv.push([0,0]);for(let j=0;j<lados;j++){const a=k*lados+j,e=k*lados+(j+1)%lados;if(k)t.push(c,a,e);else t.push(c,e,a)}}
    lisa(p,t,uv,q);
  }
  // Polígono (visto de cima, [x,z]) levantado do chão: telhado, praça, balcão.
  function prisma(pts,y,h,o={}){
    let area=0;pts.forEach((a,i)=>{const c=pts[(i+1)%pts.length];area+=a[0]*c[1]-c[0]*a[1]});if(area>0)pts=pts.slice().reverse();
    const {topo,...r}=o,F=[];let c=0;
    if(h>0)pts.forEach((a,i)=>{const e=pts[(i+1)%pts.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);F.push({p:[[a[0],y,a[1]],[e[0],y,e[1]],[e[0],y+h,e[1]],[a[0],y+h,a[1]]],uv:[[c,0],[c+l,0],[c+l,h],[c,h]]});c+=l});
    const tp={p:pts.map(a=>[a[0],y+h,a[1]]),uv:pts.map(a=>[a[0],a[1]])};
    if(topo){facetas(F,r);facetas([tp],{...r,...topo})}else facetas([...F,tp],r);
  }
  // Placa reta: canto de baixo à esquerda (a), direita (c) e altura. uv de 0 a 1.
  const placa=(a,c,h,o={})=>facetas([{p:[a,c,[c[0],c[1]+h,c[2]],[a[0],a[1]+h,a[2]]],uv:o.uv??[[0,0],[1,0],[1,1],[0,1]]}],{linha:0,...o});
  const chao=(x0,z0,x1,z1,y,o={})=>facetas([{p:[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],uv:o.uv??[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]}],{linha:0,...o});
  // Corpo feito de fatias: cada fatia é uma lista de pontos na mesma ordem.
  function fatias(L,o={}){
    const {fecha=true,volta=true,...q}=o,p=[],t=[],uv=[],n=L[0].length;
    L.forEach((f,i)=>f.forEach((v,j)=>{p.push(v);uv.push([j/n,i/(L.length-1)]);if(i&&(volta||j<n-1)){const a=(i-1)*n+j,c=(i-1)*n+(j+1)%n;t.push(a,c,a+n,c,c+n,a+n)}}));
    if(fecha)for(const k of [0,L.length-1]){const c=p.length,m=[0,1,2].map(e=>L[k].reduce((s,v)=>s+v[e],0)/n);p.push(m);uv.push([.5,.5]);for(let j=0;j<n;j++){const a=k*n+j,e=k*n+(j+1)%n;if(k)t.push(c,a,e);else t.push(c,e,a)}}
    lisa(p,t,uv,q);
  }
  function em([x,y,z],giro,fn){
    const m=M,d=D;D=giraP(x,y,z);
    const [gy,gx=0,gz=0]=Array.isArray(giro)?giro:[giro??0],a=Math.cos(gy),c=Math.sin(gy),e=Math.cos(gx),g=Math.sin(gx),h=Math.cos(gz),k=Math.sin(gz);
    // R = Ry * Rx * Rz, em colunas
    const R=[a*h+c*g*k,e*k,-c*h+a*g*k,-a*k+c*g*h,e*h,c*k+a*g*h,c*e,-g,a*e],Q=[];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)Q.push(m[j]*R[i*3]+m[j+3]*R[i*3+1]+m[j+6]*R[i*3+2]);
    M=Q;fn();M=m;D=d;
  }
  function parte(info,fn){const i0=ni,l=limites;limites={...caixa3};fn();if(ni>i0)faixas.push({...info,i0,n:ni-i0,caixa:limites});limites={x0:Math.min(l.x0,limites.x0),x1:Math.max(l.x1,limites.x1),y0:Math.min(l.y0,limites.y0),y1:Math.max(l.y1,limites.y1),z0:Math.min(l.z0,limites.z0),z1:Math.max(l.z1,limites.z1)}}
  // Cola a malha pronta de uma peça num lugar do mapa, com as mesmas contas que a placa faria com a cópia solta.
  function colar(m,{x,y=0,z,g=0,sx=1,sy=1,sz=sx},info={}){parte(info,()=>{
    const n=m.pontos,T=m.indices,F=new Float32Array(m.dados.buffer,m.dados.byteOffset,n*9),s=Math.sin(g),k=Math.cos(g),L=limites;crescer(n,T.length);u.set(m.dados,nv*PASSO);
    for(let i=0;i<n;i++){
      const o=(nv+i)*9,q=(nv+i)*PASSO,a=F[i*9]*sx,c=F[i*9+2]*sz,X=k*a+s*c+x,Y=F[i*9+1]*sy+y,Z=k*c-s*a+z;f[o]=X;f[o+1]=Y;f[o+2]=Z;
      if(X<L.x0)L.x0=X;if(X>L.x1)L.x1=X;if(Y<L.y0)L.y0=Y;if(Y>L.y1)L.y1=Y;if(Z<L.z0)L.z0=Z;if(Z>L.z1)L.z1=Z;
      for(let e=12;e<17;e+=4){const v=b[q+e]/127,w=b[q+e+2]/127;b[q+e]=s8(k*v+s*w);b[q+e+2]=s8(k*w-s*v)}
    }
    for(let i=0;i<T.length;i++)I[ni++]=nv+T[i];nv+=n;
  })}
  return {por,colar,facetas,lisa,caixa,macia,torno,cilindro,bola,tubo,prisma,placa,chao,fatias,em,parte,faixas,
    get pontos(){return nv},get caixa3(){return limites},
    pronta(){
      // o que foi desenhado fora de uma "parte" também entra, numa faixa própria
      const F=faixas.slice().sort((a,b)=>a.i0-b.i0),soltas=[];let k=0;
      const sobra=(a,b)=>{const c={...caixa3};for(let i=a;i<b;i++){const q=I[i]*9;c.x0=Math.min(c.x0,f[q]);c.x1=Math.max(c.x1,f[q]);c.y0=Math.min(c.y0,f[q+1]);c.y1=Math.max(c.y1,f[q+1]);c.z0=Math.min(c.z0,f[q+2]);c.z1=Math.max(c.z1,f[q+2])}soltas.push({i0:a,n:b-a,caixa:c})};
      for(const q of F){if(q.i0>k)sobra(k,q.i0);k=q.i0+q.n}if(k<ni)sobra(k,ni);
      faixas.push(...soltas);
      // Primeiro o que pode sumir (prédios), depois o resto, sem sombra e por fim sem contorno: assim
      // cada passe encontra tudo de que precisa em um trecho seguido da lista.
      const grupo=q=>(q.semSombra?2:0)+(q.semLinha?4:0)+(q.some===undefined&&q.casa===undefined?1:0);faixas.sort((a,b)=>grupo(a)-grupo(b)||a.i0-b.i0);
      const indices=nv<65536?new Uint16Array(ni):new Uint32Array(ni);k=0;for(const q of faixas){indices.set(I.subarray(q.i0,q.i0+q.n),k);q.i0=k;k+=q.n}
      return {dados:new Uint8Array(buf,0,nv*PASSO).slice(),indices,faixas,caixa:limites,pontos:nv}}};
}
