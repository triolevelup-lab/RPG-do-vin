// Desenha uma cena: sombra do sol, mundo, contornos, pessoas, transparências e brilho.
// Só a cena atual existe na placa de vídeo; ao trocar de mapa a anterior é solta.
import {programa,guardarMalha,ligarInstancias,textura} from './gl.mjs';
import {mundoV,mundoF,sombraF,genteV,genteF,telaV,claraoF,borraF,fimF} from './tintas.mjs';
import {FORMATO,PASSO} from '../pecas/obra.mjs';

export const INCLINA=.53;// a mesma inclinação de câmera do modelo
export const SEN=Math.sin(INCLINA),COS=Math.cos(INCLINA);
const LONGE=110;
export const GENTE_PASSO=36;
const mul4=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};

export function camera(x,y,z,alto,aspecto,inclina=INCLINA){// só as fotos de lado usam outra inclinação
  const S=Math.sin(inclina),C=Math.cos(inclina),vista=new Float32Array([1,0,0,0, 0,C,S,0, 0,-S,C,0, -x,-(y*C-z*S),-(y*S+z*C),1]);
  const projecao=new Float32Array([2/(alto*aspecto),0,0,0, 0,2/alto,0,0, 0,0,-1/LONGE,0, 0,0,0,1]);
  return {x,y,z,alto,aspecto,larg:alto*aspecto,meioZ:alto/2/SEN,vista,projecao};
}
// Onde um ponto do mundo aparece na tela, de 0 a 1.
export const naTela=(c,x,y,z)=>[.5+(x-c.x)/c.larg,.5-((y-c.y)*COS-(z-c.z)*SEN)/c.alto];

// Versões simples de uma pessoa para a sombra e para o contorno: junta pontos vizinhos numa
// grade e reaproveita os mesmos vértices. Na tela sai igual, com uma fração dos triângulos.
function simplificar(m,passo,grade){
  const f=new Float32Array(m.dados.buffer,m.dados.byteOffset,m.dados.byteLength>>2),k=passo>>2,n=f.length/k,casa=new Map(),rep=new Uint32Array(n),I=m.indices,sai=[],ja=new Set();
  for(let i=0;i<n;i++){const c=(Math.floor(f[i*k]/grade)+512)*1048576+(Math.floor(f[i*k+1]/grade)+512)*1024+Math.floor(f[i*k+2]/grade)+512,q=casa.get(c);if(q===undefined){casa.set(c,i);rep[i]=i}else rep[i]=q}
  for(let i=0;i<I.length;i+=3){const a=rep[I[i]],b=rep[I[i+1]],c=rep[I[i+2]];if(a===b||b===c||a===c)continue;const s=[a,b,c].sort((x,y)=>x-y),h=s[0]+'.'+s[1]+'.'+s[2];if(ja.has(h))continue;ja.add(h);sai.push(a,b,c)}
  return sai;
}
export function render(tela){
  const gl=tela.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('SEM_WEBGL2');
  const P={mundo:programa(gl,mundoV,mundoF,'mundo'),mundoS:programa(gl,mundoV,sombraF,'mundoS'),gente:programa(gl,genteV,genteF,'gente'),genteS:programa(gl,genteV,sombraF,'genteS'),
    clarao:programa(gl,telaV,claraoF,'clarao'),borra:programa(gl,telaV,borraF,'borra'),fim:programa(gl,telaV,fimF,'fim')};
  const vazio=gl.createVertexArray();
  const branca=textura(gl,1,1,{dados:new Uint8Array([0,0,0,255])}),paletaVazia=textura(gl,1,1,{dados:new Uint8Array([255,255,255,255])});
  let letras=branca;
  const Q={sombra:2048,brilho:true,amostras:4,contorno:true};
  let sombra=null,alvo=null,W=0,H=0;
  function telaSombra(){
    if(sombra?.lado===Q.sombra)return;
    if(sombra){gl.deleteTexture(sombra.t);gl.deleteFramebuffer(sombra.f)}
    const t=textura(gl,Q.sombra,Q.sombra,{interno:gl.DEPTH_COMPONENT24,formato:gl.DEPTH_COMPONENT,tipo:gl.UNSIGNED_INT});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    sombra={t,f,lado:Q.sombra};
  }
  function telas(){
    if(alvo){for(const t of alvo.tx)gl.deleteTexture(t);for(const f of alvo.fb)gl.deleteFramebuffer(f);for(const r of alvo.rb)gl.deleteRenderbuffer(r)}
    const tx=[],fb=[],rb=[],n=Math.min(Q.amostras,gl.getParameter(gl.MAX_SAMPLES));
    const cor=gl.createRenderbuffer(),prof=gl.createRenderbuffer(),ms=gl.createFramebuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,cor);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);
    gl.bindRenderbuffer(gl.RENDERBUFFER,prof);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);
    gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,cor);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,prof);
    rb.push(cor,prof);fb.push(ms);
    const lisa=(w,h)=>{const t=textura(gl,w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);tx.push(t);fb.push(f);return {t,f,w,h}};
    const w4=Math.max(4,W>>2),h4=Math.max(4,H>>2),w8=Math.max(4,W>>3),h8=Math.max(4,H>>3);
    alvo={tx,fb,rb,ms,cena:lisa(W,H),a:lisa(w4,h4),b:lisa(w4,h4),c:lisa(w8,h8),d:lisa(w8,h8),amostras:Q.amostras};
  }
  function medir(w,h){
    w=Math.max(16,w|0);h=Math.max(16,h|0);if(w===W&&h===H&&alvo?.amostras===Q.amostras)return;
    W=tela.width=w;H=tela.height=h;telas();
  }
  // ---- guardar malhas
  const malhaMundo=m=>{const g=guardarMalha(gl,{dados:m.dados,indices:m.indices,formato:FORMATO(gl),passo:PASSO});g.faixas=m.faixas;g.caixa=m.caixa;g.tris=m.indices.length/3;return g};
  const malhaPeca=m=>{const g=malhaMundo(m);g.inst=ligarInstancias(gl,g,6,[4,4,4]);g.dados=new Float32Array(12*64);return g};
  const malhaGente=m=>{
    const I=m.indices,s=simplificar(m,GENTE_PASSO,.042),l=simplificar(m,GENTE_PASSO,.017),t=new I.constructor(I.length+s.length+l.length);t.set(I);t.set(s,I.length);t.set(l,I.length+s.length);
    const g=guardarMalha(gl,{dados:m.dados,indices:t,passo:GENTE_PASSO,formato:[[0,3,gl.FLOAT,false,false,0],[1,4,gl.BYTE,true,false,12],[2,4,gl.UNSIGNED_BYTE,false,true,16],[3,4,gl.UNSIGNED_BYTE,true,false,20],[4,4,gl.UNSIGNED_BYTE,true,false,24],[5,2,gl.FLOAT,false,false,28]]});
    g.inst=ligarInstancias(gl,g,6,[4,4,4]);g.dados=new Float32Array(12*16);g.n=I.length;g.sombra=[I.length,s.length];g.linha=[I.length+s.length,l.length];g.tris=I.length/3;return g;
  };
  const texturaOssos=(ossos,linhas,dados=null)=>textura(gl,ossos*3,linhas,{interno:gl.RGBA32F,formato:gl.RGBA,tipo:gl.FLOAT,filtro:gl.NEAREST,dados});
  function mandarOssos(t,ossos,dados){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,ossos*3,1,gl.RGBA,gl.FLOAT,dados)}
  const texturaPaleta=(n,dados)=>textura(gl,8,n,{filtro:gl.NEAREST,dados});
  function usarLetras(canvas){
    letras=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,letras);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }
  // Mapa de luz: cada poste, vitrine e neon pinta uma poça colorida no chão; o alfa
  // guarda o escuro suave junto de paredes e móveis.
  function mapaDeLuz(lim,luzes,ocupado,porMetro=4){
    const w=Math.ceil((lim.x1-lim.x0)*porMetro),h=Math.ceil((lim.z1-lim.z0)*porMetro),f=new Float32Array(w*h*3),o=new Float32Array(w*h),d=new Uint8Array(w*h*4);
    for(const l of luzes){
      const r=l.r,x0=Math.max(0,Math.floor((l.x-r-lim.x0)*porMetro)),x1=Math.min(w-1,Math.ceil((l.x+r-lim.x0)*porMetro)),z0=Math.max(0,Math.floor((l.z-r-lim.z0)*porMetro)),z1=Math.min(h-1,Math.ceil((l.z+r-lim.z0)*porMetro)),k=l.f??1;
      for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
        const dx=((i+.5)/porMetro+lim.x0-l.x)/r/(l.sx??1),dz=((j+.5)/porMetro+lim.z0-l.z)/r/(l.sz??1),q=dx*dx+dz*dz;if(q>=1)continue;
        const v=(1-q)*(1-q)*k,p=(j*w+i)*3;f[p]+=l.cor[0]*v;f[p+1]+=l.cor[1]*v;f[p+2]+=l.cor[2]*v;
      }
    }
    for(const c of ocupado){const x0=Math.max(0,Math.round((c.x0-lim.x0)*porMetro)),x1=Math.min(w,Math.round((c.x1-lim.x0)*porMetro)),z0=Math.max(0,Math.round((c.z0-lim.z0)*porMetro)),z1=Math.min(h,Math.round((c.z1-lim.z0)*porMetro));for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++)o[j*w+i]=c.k??1}
    const R=Math.max(1,Math.round(.45*porMetro)),t=new Float32Array(w*h);
    for(let v=0;v<2;v++){
      for(let j=0;j<h;j++){let s=0;for(let i=-R;i<w;i++){s+=(i+R<w?o[j*w+i+R]:0)-(i-R-1>=0?o[j*w+i-R-1]:0);if(i>=0)t[j*w+i]=s/(2*R+1)}}
      for(let i=0;i<w;i++){let s=0;for(let j=-R;j<h;j++){s+=(j+R<h?t[(j+R)*w+i]:0)-(j-R-1>=0?t[(j-R-1)*w+i]:0);if(j>=0)o[j*w+i]=s/(2*R+1)}}
    }
    for(let i=0;i<w*h;i++){for(let c=0;c<3;c++)d[i*4+c]=Math.min(255,f[i*3+c]*127.5);d[i*4+3]=255*(1-.42*Math.min(1,o[i]*1.5))}
    return {t:textura(gl,w,h,{dados:d}),r:[lim.x0,lim.z0,porMetro/w,porMetro/h]};
  }

  // ---- o quadro
  const conta={desenhos:0,tris:0};
  const linhaDe=()=>Math.max(1.15*(W/Math.max(1,tela.clientWidth)),1);
  function luzes(p,L,cena){
    gl.uniform3fv(p.u('solDir'),L.solDir);gl.uniform3fv(p.u('solCor'),L.solCor);gl.uniform3fv(p.u('sombraCor'),L.sombraCor);gl.uniform3fv(p.u('ceuAlto'),L.ceuAlto);gl.uniform3fv(p.u('ceuBaixo'),L.ceuBaixo);
    gl.uniform1f(p.u('noite'),L.noite);gl.uniform1f(p.u('tempo'),L.tempo);gl.uniform1f(p.u('dentro'),cena.dentro?1:0);gl.uniform1f(p.u('temSombra'),1);gl.uniform1f(p.u('acesa'),L.acesa);
    gl.uniformMatrix4fv(p.u('sombraM'),false,sombra.m);gl.uniform1i(p.u('sombraT'),1);gl.uniform1i(p.u('luzT'),2);gl.uniform4fv(p.u('luzR'),cena.luz.r);
  }
  function matrizSombra(cam,L){
    // Caixa mínima, vista do sol, do que aparece na tela (chão e fachadas).
    const d=L.solDir,f=[-d[0],-d[1],-d[2]],l0=Math.hypot(d[0],d[2]),r=[d[2]/l0,0,-d[0]/l0],u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]],U=u[1]<0?u.map(v=>-v):u;
    const w=cam.larg/2+.6,mz=cam.meioZ+.6,t=cam.alto/COS,pts=[[-w,0,-mz],[w,0,-mz],[-w,0,mz],[w,0,mz],[-w,t,mz],[w,t,mz]].map(p=>[cam.x+p[0],p[1],cam.z+p[2]]);
    let a=[Infinity,Infinity,Infinity],b=[-Infinity,-Infinity,-Infinity];
    for(const p of pts)[r,U,d].forEach((e,i)=>{const v=p[0]*e[0]+p[1]*e[1]+p[2]*e[2];a[i]=Math.min(a[i],v);b[i]=Math.max(b[i],v)});
    const ex=(b[0]-a[0])/2,ey=(b[1]-a[1])/2,te=2*ex/Q.sombra,tf=2*ey/Q.sombra,cx=Math.round((a[0]+b[0])/2/te)*te,cy=Math.round((a[1]+b[1])/2/tf)*tf,z0=a[2]-2,z1=b[2]+60,ez=(z1-z0)/2,cz=(z0+z1)/2;
    sombra.m=new Float32Array([r[0]/ex,U[0]/ey,-d[0]/ez,0,r[1]/ex,U[1]/ey,-d[1]/ez,0,r[2]/ex,U[2]/ey,-d[2]/ez,0,-cx/ex,-cy/ey,cz/ez,1]);
    sombra.teste=c=>{// a caixa do objeto toca a caixa vista do sol?
      let q=[Infinity,Infinity],s=[-Infinity,-Infinity];
      for(let i=0;i<8;i++){const x=i&1?c.x1:c.x0,y=i&2?c.y1:0,z=i&4?c.z1:c.z0;[r,U].forEach((e,k)=>{const v=x*e[0]+y*e[1]+z*e[2];if(v<q[k])q[k]=v;if(v>s[k])s[k]=v})}
      return s[0]>cx-ex&&q[0]<cx+ex&&s[1]>cy-ey&&q[1]<cy+ey;
    };
  }
  const aparece=(cam,c)=>c.x1>cam.x-cam.larg/2-.3&&c.x0<cam.x+cam.larg/2+.3&&c.y1*COS-(c.z0-cam.z)*SEN>-cam.alto/2-.3&&-(c.z1-cam.z)*SEN<cam.alto/2+.3;
  function quadro(cena,cam,L,op={}){
    conta.desenhos=conta.tris=0;telaSombra();matrizSombra(cam,L);
    // 1. quem aparece. Cada peça repetida vira uma lista curta de cópias.
    const lotes=[],sumindo=[],folgaX=cam.larg/2+5,meia=cam.larg/2+.1,topo=cam.alto/2,halos=[];
    for(const p of cena.pecas){
      let n=0,cauda=null;const m=p.malha,lista=p.lista;
      if(m.dados.length<lista.length*12)m.dados=new Float32Array(lista.length*12+48);
      const D=m.dados,R=p.raio,A=p.alto;
      for(const o of lista){
        if(o.some>=.99||o.oculto)continue;
        const r=R*(o.sx??1),dx=o.x-cam.x;if(dx>folgaX+r||dx<-folgaX-r)continue;
        const y=-(o.z-cam.z)*SEN;if(y-r>topo+.4||y+A*(o.sy??1)*COS+r<-topo-3)continue;
        // fora da tela mas perto dela: só a sombra pode aparecer
        if(dx>meia+r||dx<-meia-r||y-r>topo+.2||y+A*(o.sy??1)*COS+r<-topo){if(!p.semSombra)(cauda??=[]).push(o);continue}
        if(o.some>.01){sumindo.push([p,o]);(cauda??=[]).push(o);continue}
        const c=o.cor;D[n]=o.x;D[n+1]=o.y??0;D[n+2]=o.z;D[n+3]=o.g??0;D[n+4]=o.sx??1;D[n+5]=o.sy??1;D[n+6]=o.sz??o.sx??1;D[n+7]=o.fase??0;D[n+8]=c?c[0]:1;D[n+9]=c?c[1]:1;D[n+10]=c?c[2]:1;D[n+11]=o.a??1;n+=12;
      }
      // cópias que estão sumindo ficam no fim da lista: ainda fazem sombra
      const n0=n;if(cauda)for(const o of cauda){D[n]=o.x;D[n+1]=o.y??0;D[n+2]=o.z;D[n+3]=o.g??0;D[n+4]=o.sx??1;D[n+5]=o.sy??1;D[n+6]=o.sz??o.sx??1;D[n+7]=o.fase??0;D[n+8]=D[n+9]=D[n+10]=D[n+11]=1;n+=12}
      if(n){m.inst.encher(D,n/12);(p.halo?halos:lotes).push([p,n0/12,n/12])}
    }
    const povo=[];
    for(const g of cena.gente){
      let n=0;const m=g.malha;if(!m)continue;if(m.dados.length<g.lista.length*12)m.dados=new Float32Array(g.lista.length*12+24);const D=m.dados;
      for(const o of g.lista){
        if(o.oculto)continue;const dx=o.x-cam.x,y=-(o.z-cam.z)*SEN;if(dx>folgaX||dx<-folgaX||y-1>topo||y+2.2<-topo-2)continue;
        D[n]=o.x;D[n+1]=o.y??0;D[n+2]=o.z;D[n+3]=o.g;D[n+4]=o.l0??0;D[n+5]=o.l1??0;D[n+6]=o.lm??0;D[n+7]=o.k??1;D[n+8]=o.pal??0;D[n+9]=o.pisca??0;D[n+10]=Number(o.homem??0);D[n+11]=o.sorri??0;n+=12;
      }
      if(n){m.inst.encher(D,n/12);povo.push([g,n/12])}
    }
    const desenhar=(m,i0,n,k)=>{if(k===0)return;if(k)gl.drawElementsInstanced(gl.TRIANGLES,n,m.tipo,i0*m.bytes,k);else gl.drawElements(gl.TRIANGLES,n,m.tipo,i0*m.bytes);conta.desenhos++;conta.tris+=n/3*(k||1)};
    const padrao=()=>{gl.vertexAttrib4f(6,0,0,0,0);gl.vertexAttrib4f(7,1,1,1,0);gl.vertexAttrib4f(8,1,1,1,1)};
    const fixos=cena.fixos,vis=[],som=[],cai=[];
    for(const m of fixos)for(const f of m.faixas){
      const v=aparece(cam,f.caixa);if(v){if(f.some>.99)0;else if(f.some>.01)cai.push([m,f]);else vis.push([m,f])}
      if(!f.semSombra&&sombra.teste(f.caixa))som.push([m,f]);
    }
    const passarFixos=lista=>{let u=null,i0=0,n=0;const vai=()=>{if(n)desenhar(u,i0,n)};padrao();for(const [m,f] of lista){if(m!==u){vai();u=m;gl.bindVertexArray(m.vao);i0=f.i0;n=f.n}else if(f.i0===i0+n)n+=f.n;else{vai();i0=f.i0;n=f.n}}vai()};
    // 2. sombra do sol
    gl.bindFramebuffer(gl.FRAMEBUFFER,sombra.f);gl.viewport(0,0,Q.sombra,Q.sombra);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2.5);
    const id=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
    let p=P.mundoS;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u('vista'),false,id);gl.uniformMatrix4fv(p.u('projecao'),false,sombra.m);gl.uniform1f(p.u('linha'),0);gl.uniform1f(p.u('tempo'),L.tempo);gl.uniform1f(p.u('vento'),L.vento??1);gl.uniform1i(p.u('soSombra'),1);
    passarFixos(som);
    for(const [q,,n] of lotes)if(!q.semSombra){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,n)}
    if(povo.length){p=P.genteS;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u('vista'),false,id);gl.uniformMatrix4fv(p.u('projecao'),false,sombra.m);gl.uniform1f(p.u('linha'),0);gl.uniform1i(p.u('ossos'),0);gl.uniform1i(p.u('paleta'),3);gl.disable(gl.CULL_FACE);
      for(const [g,n] of povo){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.ossos);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.paleta??paletaVazia);gl.bindVertexArray(g.malha.vao);desenhar(g.malha,...g.malha.sombra,n)}gl.enable(gl.CULL_FACE)}
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 3. a cena
    gl.bindFramebuffer(gl.FRAMEBUFFER,alvo.ms);gl.viewport(0,0,W,H);const f=cena.fundo??L.fundo;gl.clearColor(f[0],f[1],f[2],0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sombra.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,cena.luz.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letras);
    const pm=P.mundo;p=pm;gl.useProgram(p.p);luzes(p,L,cena);gl.uniformMatrix4fv(p.u('vista'),false,cam.vista);gl.uniformMatrix4fv(p.u('projecao'),false,cam.projecao);gl.uniform1i(p.u('letras'),0);gl.uniform3f(p.u('olho'),0,SEN,COS);gl.uniform1f(p.u('vento'),L.vento??1);gl.uniform1i(p.u('soSombra'),0);gl.uniform1f(p.u('some'),0);gl.uniform1f(p.u('linha'),0);
    passarFixos(vis);for(const [q,n] of lotes){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,n)}
    const px=cam.alto/H,tr=linhaDe()*px;
    if(Q.contorno){gl.cullFace(gl.FRONT);gl.uniform1f(p.u('linha'),tr);passarFixos(vis.filter(v=>!v[1].semLinha));for(const [q,n] of lotes)if(!q.semLinha){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,n)}gl.cullFace(gl.BACK)}
    if(povo.length){
      p=P.gente;gl.useProgram(p.p);luzes(p,L,cena);gl.uniformMatrix4fv(p.u('vista'),false,cam.vista);gl.uniformMatrix4fv(p.u('projecao'),false,cam.projecao);gl.uniform1i(p.u('ossos'),0);gl.uniform1i(p.u('paleta'),3);gl.uniform1f(p.u('some'),0);
      for(const [g,n] of povo){
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.ossos);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.paleta??paletaVazia);gl.bindVertexArray(g.malha.vao);
        if(Q.contorno){gl.cullFace(gl.FRONT);gl.uniform1f(p.u('linha'),tr);desenhar(g.malha,...g.malha.linha,n);gl.cullFace(gl.BACK)}
        gl.disable(gl.CULL_FACE);gl.uniform1f(p.u('linha'),0);desenhar(g.malha,0,g.malha.n,n);gl.enable(gl.CULL_FACE);
      }
    }
    // 4. o que está sumindo na frente da jogadora: primeiro a profundidade, depois a cor
    p=pm;gl.useProgram(p.p);gl.uniform1f(p.u('linha'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letras);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    const cada=(fn,some)=>{gl.uniform1f(p.u('some'),some);gl.colorMask(false,false,false,false);fn();gl.colorMask(true,true,true,true);gl.depthMask(false);fn();gl.depthMask(true)};
    for(const [m,q] of cai)cada(()=>passarFixos([[m,q]]),q.some);
    for(const [q,o] of sumindo){const c=o.cor??[1,1,1];q.malha.inst.encher(new Float32Array([o.x,o.y??0,o.z,o.g??0,o.sx??1,o.sy??1,o.sz??o.sx??1,o.fase??0,...c,1]),1);gl.bindVertexArray(q.malha.vao);cada(()=>desenhar(q.malha,0,q.malha.n,1),o.some)}
    // 5. luz que só soma: poças, faróis e hologramas
    if(halos.length){gl.uniform1f(p.u('some'),0);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);for(const [q,n] of halos){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,n)}gl.enable(gl.CULL_FACE);gl.depthMask(true)}
    gl.disable(gl.BLEND);gl.bindVertexArray(vazio);
    // 6. brilho e tela
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,alvo.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,alvo.cena.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE0);
    const cheia=(q,de,para,ex,ey)=>{gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,para?.f??null);gl.viewport(0,0,para?.w??W,para?.h??H);gl.bindTexture(gl.TEXTURE_2D,de.t);gl.uniform1i(q.u('cena'),0);gl.uniform2f(q.u('e'),ex,ey);gl.drawArrays(gl.TRIANGLES,0,3)};
    const forca=Q.brilho?(op.brilho??(.62+.45*L.noite)):0;
    if(forca){const {a,b,c,d,cena:s}=alvo;cheia(P.clarao,s,a,1/s.w,1/s.h);cheia(P.borra,a,b,1/a.w,0);cheia(P.borra,b,a,0,1/a.h);cheia(P.borra,a,c,1/c.w,0);cheia(P.borra,c,d,0,1/c.h);cheia(P.borra,d,c,1.7/c.w,0);cheia(P.borra,c,d,0,1.7/c.h)}
    const q=P.fim;gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.uniform1i(q.u('cena'),0);gl.uniform1i(q.u('b1'),1);gl.uniform1i(q.u('b2'),2);gl.uniform1f(q.u('forca'),forca);gl.uniform1f(q.u('vinheta'),op.vinheta??.30);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,alvo.a.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,alvo.d.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,alvo.cena.t);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {gl,Q,medir,quadro,malhaMundo,malhaPeca,malhaGente,texturaOssos,mandarOssos,texturaPaleta,usarLetras,mapaDeLuz,conta,soltarTextura:t=>gl.deleteTexture(t),get largura(){return W},get altura(){return H}};
}
