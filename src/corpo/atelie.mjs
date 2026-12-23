// Ateliê: junta cabelo, roupa e arma numa malha só por personagem. Cada ponto
// guarda cor, material e até quatro ossos (do corpo ou das molas do cabelo e da saia).
import {surface} from '../laboratorio/geometry/mesh.mjs';
import {bind} from '../laboratorio/deformation/skin.mjs';
import {add,sub,mul,unit,cross,dot,len,mix,clamp,X,Y,Z} from '../laboratorio/core/math/math.mjs';

export const MAT={pano:0,preto:1,couro:2,cabelo:3,metal:4,gema:5,pelo:6,madeira:7,chama:8,aco:9,cristal:10,pele:11,forro:12,saia:13};

// Curva suave que passa por todos os pontos. As linhas podem ter raio junto.
export function curva(k,passos=3){
  const s=[];
  for(let i=0;i<k.length-1;i++){
    const a=k[Math.max(0,i-1)],b=k[i],c=k[i+1],d=k[Math.min(k.length-1,i+2)];
    for(let j=0;j<passos;j++){
      const t=j/passos;
      s.push(b.map((v,n)=>v+.5*t*((c[n]-a[n])+t*((2*a[n]-5*v+4*c[n]-d[n])+t*(3*(v-c[n])+d[n]-a[n])))));
    }
  }
  s.push(k.at(-1));
  for(const p of s)for(let n=3;n<p.length;n++)p[n]=Math.max(.0006,p[n]);
  return s;
}

export function atelie(rig,cadeias){
  const P=[],N=[],J=[],W=[],C=[],M=[],U=[],T=[],F=[];// F: fatia da paleta (0 = cor própria)
  const ossos=new Map(rig.bones.map((b,i)=>[b.id,i]));
  let n=rig.bones.length;
  for(const c of cadeias){c.primeiro=n;n+=c.pontos.length-1}
  ossos.set('arma',n++);// o último é da arma: ela pode trocar de mão
  const num=o=>{const i=typeof o==='number'?o:ossos.get(o);if(!(i>=0&&i<n))throw Error('OSSO '+o);return i};

  // Recebe pontos e faces; calcula normais (lisas ou facetadas) e guarda tudo.
  function malha({p,t,uv},{mat,matDe,cor,peso,facetada=false,aberta=false}){
    if(!aberta){// peça fechada virada do avesso é desvirada pelo volume
      const m=p.reduce((a,v)=>add(a,v),[0,0,0]).map(v=>v/p.length);let vol=0;
      for(let i=0;i<t.length;i+=3)vol+=dot(sub(p[t[i]],m),cross(sub(p[t[i+1]],m),sub(p[t[i+2]],m)));
      if(vol<0){t=t.slice();for(let i=0;i<t.length;i+=3)[t[i+1],t[i+2]]=[t[i+2],t[i+1]]}
    }
    if(facetada){
      const q=[],u=[],f=[];
      for(const i of t){f.push(q.length);q.push(p[i]);u.push(uv?.[i]??[0,0])}
      p=q;t=f;uv=u;
    }
    const base=P.length/3,no=p.map(()=>[0,0,0]);
    for(let i=0;i<t.length;i+=3){
      const [a,b,c]=[p[t[i]],p[t[i+1]],p[t[i+2]]],k=cross(sub(b,a),sub(c,a));
      for(let j=i;j<i+3;j++){const m=no[t[j]];m[0]+=k[0];m[1]+=k[1];m[2]+=k[2]}
    }
    p.forEach((v,i)=>{
      P.push(...v);const nn=len(no[i])>1e-12?unit(no[i]):[0,1,0];N.push(...nn);
      const u=uv?.[i]??[0,0];U.push(u[0],u[1]);
      const c=typeof cor==='function'?cor(v,u,i):cor;C.push(c[0],c[1],c[2]);F.push(c[3]??0);M.push(matDe?matDe(i):mat);
      let lista=typeof peso==='function'?peso(v,u,i):Array.isArray(peso)?peso:[[peso,1]];
      if(!Array.isArray(lista))lista=[[lista,1]];
      lista=lista.filter(l=>l[1]>.002).sort((a,b)=>b[1]-a[1]).slice(0,4);
      const s=lista.reduce((a,l)=>a+l[1],0)||1;
      for(let j=0;j<4;j++){J.push(lista[j]?num(lista[j][0]):0);W.push(lista[j]?lista[j][1]/s:0)}
    });
    for(const i of t)T.push(base+i);
  }

  // Tubo ao longo de uma linha [x,y,z,largura,espessura]; fecha as duas pontas.
  function tubo(linha,o){
    const {lados=7,guia=X}=o,p=[],t=[],uv=[];let u=guia;
    linha.forEach((r,i)=>{
      const d=unit(sub(linha[Math.min(i+1,linha.length-1)].slice(0,3),linha[Math.max(i-1,0)].slice(0,3)));
      if(Math.abs(dot(u,d))>.98)u=Math.abs(d[1])<.9?Y:Z;
      const v=unit(cross(d,u));u=unit(cross(v,d));
      const [x,y,z,a,b=a]=r;
      for(let j=0;j<lados;j++){
        const g=j*Math.PI*2/lados,c=Math.cos(g)*a,s=Math.sin(g)*b;
        p.push([x+u[0]*c+v[0]*s,y+u[1]*c+v[1]*s,z+u[2]*c+v[2]*s]);uv.push([j/lados,i/(linha.length-1)]);
        if(i){const k=(i-1)*lados+j,l=(i-1)*lados+(j+1)%lados;t.push(k,l,k+lados,l,l+lados,k+lados)}
      }
    });
    for(const f of [0,linha.length-1]){
      const k=p.length;p.push(linha[f].slice(0,3));uv.push([.5,f?1:0]);
      for(let j=0;j<lados;j++){const a=f*lados+j,b=f*lados+(j+1)%lados;if(f)t.push(k,a,b);else t.push(k,b,a)}
    }
    malha({p,t,uv},o);
  }
  // Anéis horizontais [altura, raio x, raio z, x, z]; "fn" desloca cada ponto.
  function aneis(linhas,o){
    const {lados=20,fn=q=>q,fecha=true}=o,p=[],t=[],uv=[];
    linhas.forEach(([y,a,b=a,x=0,z=0],i)=>{
      for(let j=0;j<lados;j++){
        const g=j*Math.PI*2/lados;
        p.push(fn([x+a*Math.sin(g),y,z+b*Math.cos(g)],g,i));uv.push([j/lados,i/(linhas.length-1)]);
        if(i){const k=(i-1)*lados+j,l=(i-1)*lados+(j+1)%lados;t.push(k,l,k+lados,l,l+lados,k+lados)}
      }
    });
    if(fecha)for(const f of [0,linhas.length-1]){
      const k=p.length,m=[0,0,0];
      for(let j=0;j<lados;j++)for(let c=0;c<3;c++)m[c]+=p[f*lados+j][c]/lados;
      p.push(m);uv.push([.5,f?1:0]);
      for(let j=0;j<lados;j++){const a=f*lados+j,b=f*lados+(j+1)%lados;if(f)t.push(k,a,b);else t.push(k,b,a)}
    }
    malha({p,t,uv},o);
  }
  function bola([x,y,z],[a,b,c],o){
    const m=o.voltas??8;
    aneis(Array.from({length:m+1},(_,i)=>{const g=(i/m-.5)*Math.PI*.98;return [y+b*Math.sin(g),a*Math.cos(g),c*Math.cos(g),x,z]}),{lados:12,...o});
  }
  // Pedra lapidada: duas pirâmides com uma cinta, em qualquer direção.
  function gema(c,[larg,alt,fundo],o){
    const {ate=[0,1,0],frente=[0,0,1],lados=4}=o,v=unit(ate),w=unit(sub(frente,mul(v,dot(frente,v)))),u=cross(v,w);
    const p=[add(c,mul(v,alt)),add(c,mul(v,-alt))],t=[],em=(a,b,d)=>add(add(add(c,mul(u,a)),mul(w,b)),mul(v,d));
    for(let j=0;j<lados;j++){const g=j*Math.PI*2/lados;p.push(em(Math.sin(g)*larg,Math.cos(g)*fundo,0))}
    // Mesa: a frente ganha um losango menor, para a luz quebrar em mais faces.
    for(let j=0;j<lados;j++){const a=2+j,b=2+(j+1)%lados;t.push(0,a,b,1,b,a)}
    malha({p,t,uv:p.map(()=>[.5,.5])},{mat:MAT.gema,facetada:true,...o});
  }
  // Fita ou folha com frente e verso. fn(u,v,camada) devolve o ponto.
  function folha(cols,lins,fn,o){
    const p=[],t=[],uv=[],w=cols+1,tam=w*(lins+1);
    for(let k=0;k<2;k++)for(let j=0;j<=lins;j++)for(let i=0;i<=cols;i++){
      const a=p.length;p.push(fn(i/cols,j/lins,k));uv.push([i/cols,j/lins]);
      if(i&&j){if(k)t.push(a-w-1,a,a-w,a-w-1,a-1,a);else t.push(a-w-1,a-w,a,a-w-1,a,a-1)}
    }
    const b=(a,c)=>t.push(a,a+tam,c+tam,a,c+tam,c);
    for(let i=0;i<cols;i++){b(i,i+1);b(lins*w+i+1,lins*w+i)}
    for(let j=0;j<lins;j++){b((j+1)*w,j*w);b(j*w+cols,(j+1)*w+cols)}
    malha({p,t,uv},{...o,peso:typeof o.peso==='function'?o.peso:o.peso,cor:o.cor});
  }

  // Roupa colada ao corpo: a mesma superfície do modelo, um pouco para fora,
  // cortada na barra. "corta" é positivo onde o tecido existe.
  // "cortes" [[corta,cor],...] reparte a mesma superfície em cores com emenda certinha;
  // "corta" pode ser uma lista: cada corte age sobre o que sobrou do anterior.
  function roupa(campo,baixo,alto,h,{corta,desloca,cortes=[[corta]],...o}){
    // A caixa fecha a superfície por dentro: aberta na borda, ela ganharia riscos.
    const fechado=y=>{const f=campo(y),m=h*1.4,ey=Math.max(baixo[1]+m-y,y-alto[1]+m);
      return (x,z)=>Math.max(f(x,z),ey,baixo[0]+m-x,x-alto[0]+m,baixo[2]+m-z,z-alto[2]+m)};
    const s=surface('roupa',fechado,baixo,alto,h),q=[...Array(s.positions.length/3).keys()].map(i=>Array.from(s.positions.subarray(i*3,i*3+3)));
    if(desloca)q.forEach((v,i)=>{const k=desloca(v),m=s.normals;v[0]+=m[i*3]*k;v[1]+=m[i*3+1]*k;v[2]+=m[i*3+2]*k});
    for(const [onde,cor=o.cor] of cortes){
      const {p,t}=[onde].flat().reduce((m,g)=>cortar(m.p,m.t,g),{p:q,t:s.indices});if(!t.length)continue;
      const guia={positions:new Float32Array(p.flat()),normals:new Float32Array(p.length*3),joints:new Uint16Array(p.length*4),weights:new Float32Array(p.length*4),shapeId:o.modelo};
      bind(guia,rig);
      const doCorpo=i=>[0,1,2,3].map(k=>[guia.joints[i*4+k],guia.weights[i*4+k]]);
      malha({p,t},{...o,cor,aberta:true,peso:(v,u,i)=>o.peso?o.peso(v,doCorpo(i)):doCorpo(i)});
    }
  }

  // Pesos do corpo do modelo em um ponto qualquer da pele.
  const pesoDoCorpo=modelo=>v=>{
    const g={positions:new Float32Array(v),normals:new Float32Array(3),joints:new Uint16Array(4),weights:new Float32Array(4),shapeId:modelo};
    bind(g,rig);return [0,1,2,3].map(k=>[g.joints[k],g.weights[k]]);
  };

  // Parâmetro de um ponto ao longo de uma mola e a mistura entre os ossos vizinhos.
  function naMola(c,s,topo){
    const q=c.pontos.length-1,x=clamp(s*q-.5,-1,q-1),i=Math.floor(x),f=x-i,r=[];
    const osso=k=>k<0?(topo??c.pai):c.primeiro+Math.min(k,q-1);
    r.push([osso(i),1-f],[osso(i+1),f]);
    return r;
  }
  // Leva a roupa colada no corpo junto com o corpo afinado. "marcar" protege o que
  // já foi feito no tamanho final.
  let feito=0;
  const marcar=()=>{feito=P.length/3},afinar=f=>{f(P,N,J,W,feito);marcar()};
  function pronta(){
    return {total:n,soltos:cadeias.filter(c=>c.pano).map(c=>[c.primeiro,c.primeiro+c.pontos.length-1]),pontos:P.length/3,posicoes:new Float32Array(P),normais:new Float32Array(N),ossos:new Uint8Array(J),pesos:new Float32Array(W),
      cores:new Float32Array(C),fatias:new Uint8Array(F),materiais:new Float32Array(M),uvs:new Float32Array(U),indices:new Uint32Array(T)};
  }
  if(n>255)throw Error('OSSOS_DEMAIS');
  return {malha,tubo,aneis,bola,gema,folha,roupa,naMola,pesoDoCorpo,marcar,afinar,pronta};
}

// Corta uma malha onde g(ponto)=0, criando a borda certinha.
export function cortar(p,t,g){
  const v=p.map(g),q=[],novo=new Map(),r=[];
  const por=(k,f)=>{if(!novo.has(k)){novo.set(k,q.length);q.push(f())}return novo.get(k)};
  const inteiro=i=>por(i,()=>p[i]);
  const meio=(a,b)=>{const [i,j]=a<b?[a,b]:[b,a];return por(i+'_'+j,()=>{const k=v[i]/(v[i]-v[j]);return p[i].map((x,c)=>mix(x,p[j][c],k))})};
  for(let i=0;i<t.length;i+=3){
    const f=[t[i],t[i+1],t[i+2]],d=f.filter(a=>v[a]>0).length;
    if(!d)continue;
    if(d===3){r.push(...f.map(inteiro));continue}
    const k=f.findIndex((a,j)=>(v[a]>0)===(d===1)),[a,b,c]=[f[k],f[(k+1)%3],f[(k+2)%3]];
    if(d===1)r.push(inteiro(a),meio(a,b),meio(a,c));
    else{const m=meio(a,b),n=meio(a,c),B=inteiro(b),C=inteiro(c);r.push(m,B,C,m,C,n)}
  }
  return {p:q,t:r};
}
// Mesma pele do modelo, sem os triângulos que ficam debaixo da roupa. Não muda
// o modelo: é outra lista de faces sobre os mesmos pontos.
export function peleAVista(corpo,aparece){
  const f=[],p=corpo.positions;
  for(let i=0;i<corpo.indices.length;i+=3){
    let v=false;
    for(let k=i;k<i+3;k++){const j=corpo.indices[k]*3;if(aparece(p[j],p[j+1],p[j+2])){v=true;break}}
    if(v)f.push(corpo.indices[i],corpo.indices[i+1],corpo.indices[i+2]);
  }
  return {...corpo,indices:new Uint32Array(f)};
}
export const semente=n=>{let a=n;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
