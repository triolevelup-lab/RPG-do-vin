// Desenha uma cena: sombra do sol, mundo, contornos, pessoas, transparências e brilho.
// Só a cena atual existe na placa de vídeo; ao trocar de mapa a anterior é solta.
import {programa,guardarMalha,ligarInstancias,textura,folha} from './gl.mjs';
import {mundoV,mundoF,sombraF,genteV,genteF,telaV,claraoF,borraF,fimF} from './tintas.mjs';
import {FORMATO,PASSO} from '../pecas/obra.mjs';
import {GENTE_PASSO} from '../gente/leve.mjs';

export const INCLINA=.53;// a mesma inclinação de câmera do modelo
export const SEN=Math.sin(INCLINA),COS=Math.cos(INCLINA);
const LONGE=110;
const mul4=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};

export function camera(x,y,z,alto,aspecto,inclina=INCLINA){// só as fotos de lado usam outra inclinação
  const S=Math.sin(inclina),C=Math.cos(inclina),vista=new Float32Array([1,0,0,0, 0,C,S,0, 0,-S,C,0, -x,-(y*C-z*S),-(y*S+z*C),1]);
  const projecao=new Float32Array([2/(alto*aspecto),0,0,0, 0,2/alto,0,0, 0,0,-1/LONGE,0, 0,0,0,1]);
  return {x,y,z,alto,aspecto,larg:alto*aspecto,meioZ:alto/2/SEN,S,C,vista,projecao};
}
// Onde um ponto do mundo aparece na tela, de 0 a 1.
export const naTela=(c,x,y,z)=>[.5+(x-c.x)/c.larg,.5-((y-c.y)*COS-(z-c.z)*SEN)/c.alto];

export function render(tela){
  const gl=tela.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('SEM_WEBGL2');
  const emParalelo=gl.getExtension('KHR_parallel_shader_compile');
  const P={mundo:programa(gl,mundoV,mundoF,'mundo'),mundoS:programa(gl,mundoV,sombraF,'mundoS'),gente:programa(gl,genteV,genteF,'gente'),genteS:programa(gl,genteV,sombraF,'genteS'),
    clarao:programa(gl,telaV,claraoF,'clarao'),borra:programa(gl,telaV,borraF,'borra'),fim:programa(gl,telaV,fimF,'fim')};
  // Espera os programas sem parar a página (quando o navegador sabe avisar) e confere cada um.
  let conferidos=null;const pronto=()=>conferidos??=(async()=>{const L=Object.values(P),fim=performance.now()+12000;if(emParalelo)while(!gl.isContextLost()&&performance.now()<fim&&!L.every(p=>p.acabou(emParalelo)))await new Promise(r=>setTimeout(r,8));for(const p of L)p.conferir();aquecer()})();
  const vazio=gl.createVertexArray();
  const branca=textura(gl,1,1,{dados:new Uint8Array([0,0,0,255])}),paletaVazia=textura(gl,1,1,{dados:new Uint8Array([255,255,255,255])});
  let letras=branca;
  const Q={sombra:2048,brilho:true,amostras:4,contorno:true};
  let sombra=null,alvo=null,W=0,H=0,largura=0;
  function telaSombra(){
    if(sombra?.lado===Q.sombra)return;
    if(sombra){gl.deleteTexture(sombra.t);gl.deleteFramebuffer(sombra.f)}
    const t=textura(gl,Q.sombra,Q.sombra,{interno:gl.DEPTH_COMPONENT24,formato:gl.DEPTH_COMPONENT,tipo:gl.UNSIGNED_INT});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    sombra={t,f,lado:Q.sombra,m:new Float32Array(16)};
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
    largura=0;w=Math.max(16,w|0);h=Math.max(16,h|0);if(w===W&&h===H&&alvo?.amostras===Q.amostras)return;
    W=tela.width=w;H=tela.height=h;telas();if(quente&&quente!==Q.amostras)aquecer();
  }
  // ---- guardar malhas
  const malhaMundo=m=>{const g=guardarMalha(gl,{dados:m.dados,indices:m.indices,formato:FORMATO(gl),passo:PASSO});g.faixas=m.faixas;g.caixa=m.caixa;
    // cada faixa diz onde começa e quanto tem em cada passe: 0 sombra, 1 cor, 2 contorno (veja pecas/passes.mjs)
    for(const f of g.faixas)if(!f.de){f.de=[f.i0,f.i0,f.i0];f.tem=[f.semSombra?0:f.n,f.n,f.semLinha?0:f.n]}return g};
  const malhaPeca=m=>{const g=malhaMundo(m);g.inst=ligarInstancias(gl,g,6,[4,4,4]);g.dados=new Float32Array(12*64);return g};
  const malhaGente=m=>{// m vem de prepararGente: cor, sombra e contorno na mesma lista
    const g=guardarMalha(gl,{dados:m.dados,indices:m.indices,passo:GENTE_PASSO,formato:[[0,3,gl.FLOAT,false,false,0],[1,4,gl.BYTE,true,false,12],[2,4,gl.UNSIGNED_BYTE,false,true,16],[3,4,gl.UNSIGNED_BYTE,true,false,20],[4,4,gl.UNSIGNED_BYTE,true,false,24],[5,2,gl.FLOAT,false,false,28]]});
    g.inst=ligarInstancias(gl,g,6,[4,4,4]);g.dados=new Float32Array(12*16);g.n=m.n;g.sombra=m.sombra;g.linha=m.linha;g.dentro=m.dentro;g.tris=m.n/3;return g;
  };
  const texturaOssos=(ossos,linhas,dados=null)=>textura(gl,ossos*3,linhas,{interno:gl.RGBA32F,formato:gl.RGBA,tipo:gl.FLOAT,filtro:gl.NEAREST,dados});
  function mandarOssos(t,ossos,dados,linha=0,linhas=1){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,linha,ossos*3,linhas,gl.RGBA,gl.FLOAT,dados)}
  // Quem se mexe todo quadro guarda os ossos numa folha só, em rodízio (veja gl.mjs): uma linha para cada corpo.
  // Corpo cabe em 128 ossos; arma tem 4, então mora numa folha estreita. Se faltar linha, nasce outra folha.
  const folhas=[];
  function vaga(ossos,n=1,fundo=false){
    const larg=ossos<=4?12:384;for(const f of folhas)if(f.larg===larg){const v=f.vaga(n,fundo);if(v)return v}
    const f=folha(gl,larg,larg===12?128:48);folhas.push(f);return f.vaga(n,fundo);
  }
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
      const r=l.r,a=r*(l.sx??1),b=r*(l.sz??1),x0=Math.max(0,Math.floor((l.x-a-lim.x0)*porMetro)),x1=Math.min(w-1,Math.ceil((l.x+a-lim.x0)*porMetro)),z0=Math.max(0,Math.floor((l.z-b-lim.z0)*porMetro)),z1=Math.min(h-1,Math.ceil((l.z+b-lim.z0)*porMetro)),k=l.f??1;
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

  // ---- o quadro. As listas abaixo são reaproveitadas: nada é criado a cada quadro.
  const conta={desenhos:0,tris:0},lotes=[],halos=[],povo=[],cai=[],sumindo=[],cauda=[],UMA=new Float32Array(12),SEM_AURA=new Float32Array(4),ECO=new Float32Array(4);
  const ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),ALVOS_MS=[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT];
  // o traço tem a mesma largura na tela em qualquer tamanho de imagem. A largura da tela é lida só quando muda.
  const linhaDe=w=>{largura||=tela.clientWidth;return Math.max(1.15*(w/Math.max(1,largura)),1)};
  function luzes(p,L,cena){
    gl.uniform3fv(p.u('solDir'),L.solDir);gl.uniform3fv(p.u('solCor'),L.solCor);gl.uniform3fv(p.u('sombraCor'),L.sombraCor);gl.uniform3fv(p.u('ceuAlto'),L.ceuAlto);gl.uniform3fv(p.u('ceuBaixo'),L.ceuBaixo);
    gl.uniform1f(p.u('noite'),L.noite);gl.uniform1f(p.u('tempo'),L.tempo);gl.uniform1f(p.u('dentro'),cena.dentro?1:0);gl.uniform1f(p.u('temSombra'),1);gl.uniform1f(p.u('acesa'),L.acesa);gl.uniform1f(p.u('canal'),L.canal??0);
    gl.uniformMatrix4fv(p.u('sombraM'),false,sombra.m);gl.uniform1i(p.u('sombraT'),1);gl.uniform1i(p.u('luzT'),2);gl.uniform4fv(p.u('luzR'),cena.luz.r);
  }
  // ---- o que o sol vê: eixos (r deitado, u em pé) e a caixa mínima, neles, do que aparece na tela
  const sol={r0:1,r2:0,u0:0,u1:1,u2:0,x0:0,x1:0,y0:0,y1:0,puxaX:0,puxaZ:0,chao:0},lim=new Float64Array(6);
  let cx0=0,cx1=0,cy0=0,cy1=0,S=SEN,C=COS;// a janela da câmera: x do mundo e altura na tela
  function matrizSombra(cam,L,chao){
    // Caixa mínima, vista do sol, do que aparece na tela (chão e fachadas).
    const d=L.solDir,l0=Math.hypot(d[0],d[2]),r0=d[2]/l0,r2=-d[0]/l0;let u0=-d[1]*r2,u1=-d[2]*r0+d[0]*r2,u2=d[1]*r0;if(u1<0){u0=-u0;u1=-u1;u2=-u2}
    const w=cam.larg/2+.6,mz=cam.meioZ+.6,t=cam.alto/COS;lim[0]=lim[1]=lim[2]=Infinity;lim[3]=lim[4]=lim[5]=-Infinity;
    for(let i=0;i<6;i++){const x=cam.x+(i&1?w:-w),y=i>3?t:0,z=cam.z+(i<2?-mz:mz),a=x*r0+z*r2,b=x*u0+y*u1+z*u2,c=x*d[0]+y*d[1]+z*d[2];
      if(a<lim[0])lim[0]=a;if(a>lim[3])lim[3]=a;if(b<lim[1])lim[1]=b;if(b>lim[4])lim[4]=b;if(c<lim[2])lim[2]=c;if(c>lim[5])lim[5]=c}
    const ex=(lim[3]-lim[0])/2,ey=(lim[4]-lim[1])/2,te=2*ex/Q.sombra,tf=2*ey/Q.sombra,mx=Math.round((lim[0]+lim[3])/2/te)*te,my=Math.round((lim[1]+lim[4])/2/tf)*tf,z0=lim[2]-2,z1=lim[5]+60,ez=(z1-z0)/2,mc=(z0+z1)/2,m=sombra.m;
    m[0]=r0/ex;m[1]=u0/ey;m[2]=-d[0]/ez;m[4]=0;m[5]=u1/ey;m[6]=-d[1]/ez;m[8]=r2/ex;m[9]=u2/ey;m[10]=-d[2]/ez;m[12]=-mx/ex;m[13]=-my/ey;m[14]=mc/ez;m[3]=m[7]=m[11]=0;m[15]=1;
    sol.r0=r0;sol.r2=r2;sol.u0=u0;sol.u1=u1;sol.u2=u2;sol.x0=mx-ex;sol.x1=mx+ex;sol.y0=my-ey;sol.y1=my+ey;
    // para onde a sombra anda a cada metro de altura, e até que altura ela desce
    sol.puxaX=-d[0]/Math.max(.05,d[1]);sol.puxaZ=-d[2]/Math.max(.05,d[1]);sol.chao=chao;
  }
  // A sombra desta caixa pode aparecer? Ela precisa tocar o mapa de sombra e o rastro dela, até o
  // chão mais baixo do mapa, precisa cruzar a tela. Quem não passa aqui não muda nada na imagem.
  const vulto=new Float64Array(6);// x0,x1,z0,z1,y0,y1 de quem está sendo olhado
  function fazSombra(){
    const x0=vulto[0],x1=vulto[1],z0=vulto[2],z1=vulto[3],y0=vulto[4],y1=vulto[5],{r0,r2,u0,u1,u2,chao}=sol;
    if((r0>0?r0*x1:r0*x0)+(r2>0?r2*z1:r2*z0)<sol.x0||(r0>0?r0*x0:r0*x1)+(r2>0?r2*z0:r2*z1)>sol.x1)return false;
    if((u0>0?u0*x1:u0*x0)+(u2>0?u2*z1:u2*z0)+u1*y1<sol.y0||(u0>0?u0*x0:u0*x1)+(u2>0?u2*z0:u2*z1)+u1*y0>sol.y1)return false;
    const alto=Math.max(0,y1-chao),px=sol.puxaX*alto,a=sol.puxaZ*alto,b=sol.puxaZ*Math.max(0,y0-chao);
    if(x1+(px>0?px:0)<cx0||x0+(px<0?px:0)>cx1)return false;
    if(Math.max(C*y1-S*z0,C*chao-S*(z0+Math.min(a,b)))<cy0||Math.min(C*y0-S*z1,C*chao-S*(z1+Math.max(a,b)))>cy1)return false;
    return true;
  }
  const aparece=(cam,c)=>c.x1>cam.x-cam.larg/2-.3&&c.x0<cam.x+cam.larg/2+.3&&c.y1*COS-(c.z0-cam.z)*SEN>-cam.alto/2-.3&&-(c.z1-cam.z)*SEN<cam.alto/2+.3;
  // Escrevem uma cópia na lista que vai para a placa e dizem se algum número mudou desde o último quadro.
  const f32=Math.fround;
  function peca(D,n,o){const c=o.cor,x=o.sx??1;let m=false,v;
    v=f32(o.x);if(D[n+0]!==v){D[n+0]=v;m=true}v=f32(o.y??0);if(D[n+1]!==v){D[n+1]=v;m=true}v=f32(o.z);if(D[n+2]!==v){D[n+2]=v;m=true}v=f32(o.g??0);if(D[n+3]!==v){D[n+3]=v;m=true}
    v=f32(x);if(D[n+4]!==v){D[n+4]=v;m=true}v=f32(o.sy??1);if(D[n+5]!==v){D[n+5]=v;m=true}v=f32(o.sz??x);if(D[n+6]!==v){D[n+6]=v;m=true}v=f32(o.fase??0);if(D[n+7]!==v){D[n+7]=v;m=true}
    v=f32(c?c[0]:1);if(D[n+8]!==v){D[n+8]=v;m=true}v=f32(c?c[1]:1);if(D[n+9]!==v){D[n+9]=v;m=true}v=f32(c?c[2]:1);if(D[n+10]!==v){D[n+10]=v;m=true}v=f32(o.a??1);if(D[n+11]!==v){D[n+11]=v;m=true}return m}
  function pessoa(D,n,o){let m=false,v;
    v=f32(o.x);if(D[n+0]!==v){D[n+0]=v;m=true}v=f32(o.y??0);if(D[n+1]!==v){D[n+1]=v;m=true}v=f32(o.z);if(D[n+2]!==v){D[n+2]=v;m=true}v=f32(o.g);if(D[n+3]!==v){D[n+3]=v;m=true}
    v=f32(o.l0??0);if(D[n+4]!==v){D[n+4]=v;m=true}v=f32(o.l1??0);if(D[n+5]!==v){D[n+5]=v;m=true}v=f32(o.lm??0);if(D[n+6]!==v){D[n+6]=v;m=true}v=f32(o.k??1);if(D[n+7]!==v){D[n+7]=v;m=true}
    v=f32(o.pal??0);if(D[n+8]!==v){D[n+8]=v;m=true}v=f32(o.pisca??0);if(D[n+9]!==v){D[n+9]=v;m=true}v=f32(Number(o.homem??0));if(D[n+10]!==v){D[n+10]=v;m=true}v=f32(o.sorri??0);if(D[n+11]!==v){D[n+11]=v;m=true}return m}
  // As cópias só voltam para a placa quando mudam: poste e árvore parados não custam envio.
  function mandar(m,n,mudou){if(mudou||m.valem!==n){m.inst.encher(m.dados,n);m.valem=n}}
  function espaco(m,quantos,folga){if(m.dados.length<quantos*12){m.dados=new Float32Array(quantos*12+folga*12);m.valem=-1}return m.dados}
  function desenhar(m,i0,n,k){if(k===0)return;if(k)gl.drawElementsInstanced(gl.TRIANGLES,n,m.tipo,i0*m.bytes,k);else gl.drawElements(gl.TRIANGLES,n,m.tipo,i0*m.bytes);conta.desenhos++;conta.tris+=n/3*(k||1)}
  // Uma cópia só, com os números passados direto: nada é enviado no meio do desenho.
  const UMAS=[0,4,8].map(i=>UMA.subarray(i,i+4)),sozinha=()=>{for(let i=0;i<3;i++)gl.vertexAttrib4fv(6+i,UMAS[i])};
  const padrao=()=>{gl.vertexAttrib4f(6,0,0,0,0);gl.vertexAttrib4f(7,1,1,1,0);gl.vertexAttrib4f(8,1,1,1,1)};
  // Malha fixa. Faixas seguidas viram um desenho só, e um trecho pequeno que está fora da tela vai
  // junto: custa menos do que mais uma chamada. passe: 0 sombra, 1 cor, 2 contorno.
  const PONTE=2400;
  function passarFixos(fixos,passe){
    padrao();
    for(const m of fixos){
      let i0=-1,fim=0;gl.bindVertexArray(m.vao);
      for(const f of m.faixas){
        const q=passe?f.mostra:f.escurece,a=f.de[passe],n=f.tem[passe];if(!n)continue;// 1 entra, 0 pode ir junto, -1 não pode
        if(i0>=0&&(q<0||a-fim>PONTE)){desenhar(m,i0,fim-i0);i0=-1}
        if(q>0){if(i0<0)i0=a;fim=a+n}
      }
      if(i0>=0)desenhar(m,i0,fim-i0);
    }
  }
  function ossosDe(g,vao=g.malha.vao){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.ossos.t??g.ossos);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.paleta??paletaVazia);gl.bindVertexArray(vao)}
  // o que está sumindo: primeiro só a profundidade, depois a cor por cima
  const soFundo=()=>gl.colorMask(false,false,false,false),comCor=()=>{gl.colorMask(true,true,true,true);gl.depthMask(false)};
  const TODA=new Float32Array([1,1,2,2]),PARTE=new Float32Array(4);// que pedaço da tela da cena está em uso, e até onde se pode ler
  function cheia(q,de,para,ex,ey){gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,para.f);gl.viewport(0,0,para.w,para.h);gl.bindTexture(gl.TEXTURE_2D,de.t);gl.uniform1i(q.u('cena'),0);gl.uniform2f(q.u('e'),ex,ey);gl.drawArrays(gl.TRIANGLES,0,3)}
  function quadro(cena,cam,L,op={}){
    conta.desenhos=conta.tris=0;telaSombra();
    // Quando a placa não dá conta, a cena usa só um canto das telas e a última passada estica: nada é criado de novo.
    const esc=op.escala??1,w=esc<1?Math.max(16,Math.round(W*esc)):W,h=esc<1?Math.max(16,Math.round(H*esc)):H;let corte=TODA;if(esc<1){corte=PARTE;PARTE[0]=w/W;PARTE[1]=h/H;PARTE[2]=(w-.5)/W;PARTE[3]=(h-.5)/H}
    // Tudo que muda vai para a placa aqui e na lista de cópias logo abaixo, antes do primeiro desenho. Um envio
    // no meio da cena obriga a placa do celular a guardar e reler a imagem inteira.
    for(const f of folhas)f.enviar();cena.efeitos?.enviar();
    S=cam.S;C=cam.C;const meiaX=cam.larg/2+.15,meiaY=cam.alto/2+.15;cx0=cam.x-meiaX;cx1=cam.x+meiaX;cy0=cam.y*C-cam.z*S-meiaY;cy1=cam.y*C-cam.z*S+meiaY;
    matrizSombra(cam,L,cena.baixo??0);
    // 1. quem aparece. Cada peça repetida vira uma lista curta de cópias: primeiro as que estão na
    // tela, depois as que só entram pela sombra.
    lotes.length=halos.length=povo.length=cai.length=sumindo.length=0;
    for(const p of cena.pecas){
      if(p.soNoite&&L.noite<.004)continue;// de dia essa luz é nada
      const m=p.malha,lista=p.lista,D=espaco(m,lista.length,4),raio=p.raio+.05,A=p.alto,B=p.baixo;let n=0,mudou=false;cauda.length=0;
      for(let i=0;i<lista.length;i++){
        const o=lista[i];if(o.some>=.99||o.oculto)continue;
        const sx=o.sx??1,sy=o.sy??1,r=raio*Math.max(Math.abs(sx),Math.abs(o.sz??sx)),y=o.y??0,y0=y+B*sy,y1=y+A*sy;
        if(o.x+r<cx0||o.x-r>cx1||C*y1-S*(o.z-r)<cy0||C*y0-S*(o.z+r)>cy1){if(!p.semSombra){vulto[0]=o.x-r;vulto[1]=o.x+r;vulto[2]=o.z-r;vulto[3]=o.z+r;vulto[4]=y0;vulto[5]=y1;if(fazSombra())cauda.push(o)}continue}
        if(o.some>.01){sumindo.push(p,o);cauda.push(o);continue}
        if(peca(D,n,o))mudou=true;n+=12;
      }
      p.n0=n/12;for(let i=0;i<cauda.length;i++){if(peca(D,n,cauda[i]))mudou=true;n+=12}p.n=n/12;
      if(n){mandar(m,p.n,mudou);(p.halo?halos:lotes).push(p)}
    }
    for(const g of cena.gente){
      const m=g.malha,lista=g.lista;if(!m)continue;const D=espaco(m,lista.length,2);let n=0,mudou=false,viraPo=false;cauda.length=0;
      for(let i=0;i<lista.length;i++){
        const o=lista[i];if(o.oculto)continue;
        // braços abertos, pernas esticadas no banco; quem a gente controla também deita
        const r=o.rig?2.4:.95,y=o.y??0;
        if(o.x+r<cx0||o.x-r>cx1||C*(y+2.2)-S*(o.z-r)<cy0||C*(y-.3)-S*(o.z+r)>cy1){vulto[0]=o.x-r;vulto[1]=o.x+r;vulto[2]=o.z-r;vulto[3]=o.z+r;vulto[4]=y-.3;vulto[5]=y+2.2;if(fazSombra())cauda.push(o);continue}
        if(pessoa(D,n,o))mudou=true;n+=12;if(o.lm<-.002)viraPo=true;
      }
      g.n0=n/12;g.viraPo=viraPo;for(let i=0;i<cauda.length;i++){if(pessoa(D,n,cauda[i]))mudou=true;n+=12}g.n=n/12;
      if(n){mandar(m,g.n,mudou);povo.push(g)}
    }
    const fixos=cena.fixos;
    for(const m of fixos)for(const f of m.faixas){
      const c=f.caixa,s=f.some;f.mostra=aparece(cam,c)?1:0;if(s>.01){if(f.mostra&&s<=.99)cai.push(m,f);f.mostra=-1}
      if(f.semSombra)f.escurece=0;else{vulto[0]=c.x0;vulto[1]=c.x1;vulto[2]=c.z0;vulto[3]=c.z1;vulto[4]=Math.min(0,c.y0);vulto[5]=c.y1;f.escurece=fazSombra()?1:0}
    }
    // 2. sombra do sol
    gl.bindFramebuffer(gl.FRAMEBUFFER,sombra.f);gl.viewport(0,0,Q.sombra,Q.sombra);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2.5);
    let p=P.mundoS;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u('vista'),false,ID);gl.uniformMatrix4fv(p.u('projecao'),false,sombra.m);gl.uniform1f(p.u('linha'),0);gl.uniform1f(p.u('tempo'),L.tempo);gl.uniform1f(p.u('vento'),L.vento??1);gl.uniform1i(p.u('soSombra'),1);
    passarFixos(fixos,0);
    for(const q of lotes)if(!q.semSombra){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,q.n)}
    if(povo.length){p=P.genteS;gl.useProgram(p.p);gl.uniform1f(p.u('soSombra'),1);gl.uniformMatrix4fv(p.u('vista'),false,ID);gl.uniformMatrix4fv(p.u('projecao'),false,sombra.m);gl.uniform1f(p.u('linha'),0);gl.uniform1i(p.u('ossos'),0);gl.uniform1i(p.u('paleta'),3);gl.disable(gl.CULL_FACE);
      for(const g of povo){if(g.semSombra)continue;ossosDe(g);desenhar(g.malha,g.malha.sombra[0],g.malha.sombra[1],g.n)}gl.enable(gl.CULL_FACE)}
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 3. a cena
    gl.bindFramebuffer(gl.FRAMEBUFFER,alvo.ms);gl.viewport(0,0,w,h);const f=cena.fundo??L.fundo;gl.clearColor(f[0],f[1],f[2],0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sombra.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,cena.luz.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letras);
    const pm=P.mundo;p=pm;gl.useProgram(p.p);luzes(p,L,cena);gl.uniformMatrix4fv(p.u('vista'),false,cam.vista);gl.uniformMatrix4fv(p.u('projecao'),false,cam.projecao);gl.uniform1i(p.u('letras'),0);gl.uniform3f(p.u('olho'),0,SEN,COS);gl.uniform1f(p.u('vento'),L.vento??1);gl.uniform1i(p.u('soSombra'),0);gl.uniform1f(p.u('some'),0);gl.uniform1f(p.u('linha'),0);
    passarFixos(fixos,1);for(const q of lotes){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,q.n0)}
    const px=cam.alto/h,tr=linhaDe(w)*px;
    if(Q.contorno){gl.cullFace(gl.FRONT);gl.uniform1f(p.u('linha'),tr);passarFixos(fixos,2);for(const q of lotes)if(!q.semLinha){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,q.n0)}gl.cullFace(gl.BACK)}
    if(povo.length){
      p=P.gente;gl.useProgram(p.p);luzes(p,L,cena);gl.uniformMatrix4fv(p.u('vista'),false,cam.vista);gl.uniformMatrix4fv(p.u('projecao'),false,cam.projecao);gl.uniform1i(p.u('ossos'),0);gl.uniform1i(p.u('paleta'),3);gl.uniform1f(p.u('some'),0);
      for(const g of povo){
        if(!g.n0||g.some>.01)continue;ossosDe(g);gl.uniform4fv(p.u('aura'),g.aura??SEM_AURA);
        if(Q.contorno){gl.cullFace(gl.FRONT);gl.uniform1f(p.u('linha'),tr);desenhar(g.malha,g.malha.linha[0],g.malha.linha[1],g.n0);gl.cullFace(gl.BACK)}
        gl.disable(gl.CULL_FACE);gl.uniform1f(p.u('linha'),0);desenhar(g.malha,0,g.malha.n,g.n0);if(g.viraPo&&g.malha.dentro?.[1])desenhar(g.malha,g.malha.dentro[0],g.malha.dentro[1],g.n0);gl.enable(gl.CULL_FACE);
      }
    }
    // 4. o que está sumindo na frente da jogadora: primeiro a profundidade, depois a cor
    p=pm;gl.useProgram(p.p);gl.uniform1f(p.u('linha'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letras);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    if(cai.length)padrao();
    for(let i=0;i<cai.length;i+=2){const m=cai[i],q=cai[i+1],a=q.de[1],n=q.tem[1];gl.uniform1f(p.u('some'),q.some);gl.bindVertexArray(m.vao);soFundo();desenhar(m,a,n);comCor();desenhar(m,a,n);gl.depthMask(true)}
    for(let i=0;i<sumindo.length;i+=2){const m=sumindo[i].malha,o=sumindo[i+1];peca(UMA,0,o);UMA[11]=1;sozinha();gl.uniform1f(p.u('some'),o.some);gl.bindVertexArray(m.so);soFundo();desenhar(m,0,m.n);comCor();desenhar(m,0,m.n);gl.depthMask(true)}
    // corpo intangível: a gente vê o cenário através dele e só a beira acende
    {let ha=false;for(const g of povo)if(g.n0&&g.some>.01){
      if(!ha){ha=true;p=P.gente;gl.useProgram(p.p);gl.disable(gl.CULL_FACE);gl.uniform1f(p.u('linha'),0)}
      ossosDe(g);gl.uniform4fv(p.u('aura'),g.aura??SEM_AURA);gl.uniform1f(p.u('some'),g.some);soFundo();desenhar(g.malha,0,g.malha.n,g.n0);comCor();desenhar(g.malha,0,g.malha.n,g.n0);gl.depthMask(true)}
      // imagens que o corpo deixou para trás: a mesma malha com os ossos guardados em outra linha
      for(const g of povo)if(g.ecos?.length){
        if(!ha){ha=true;p=P.gente;gl.useProgram(p.p);gl.disable(gl.CULL_FACE);gl.uniform1f(p.u('linha'),0)}
        ossosDe(g,g.malha.so);for(const e of g.ecos){const q=e.t/e.dura;if(q>=1)continue;pessoa(UMA,0,e.item);sozinha();ECO[0]=g.aura[0];ECO[1]=g.aura[1];ECO[2]=g.aura[2];ECO[3]=1.1*e.forca;gl.uniform4fv(p.u('aura'),ECO);gl.uniform1f(p.u('some'),1-(1-q)*(1-q)*.55*e.forca);soFundo();desenhar(g.malha,0,g.malha.n);comCor();desenhar(g.malha,0,g.malha.n);gl.depthMask(true)}}
      if(ha){gl.uniform1f(p.u('some'),0);gl.enable(gl.CULL_FACE);p=pm;gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letras)}}
    // 5. luz que só soma: poças, faróis e hologramas
    if(halos.length){gl.uniform1f(p.u('some'),0);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);for(const q of halos){gl.bindVertexArray(q.malha.vao);desenhar(q.malha,0,q.malha.n,q.n0)}gl.enable(gl.CULL_FACE);gl.depthMask(true)}
    // efeitos 2D do combate (veja nucleo/efeitos.mjs), por cima da cena e atrás do que estiver na frente deles
    if(cena.efeitos){const n=cena.efeitos.desenhar(cam,L);conta.desenhos+=n;conta.tris+=cena.efeitos.n*2}
    gl.disable(gl.BLEND);gl.bindVertexArray(vazio);
    // 6. brilho e tela. Copiada a imagem, o que ficou na tela de quatro amostras pode ser jogado fora:
    // sem este aviso a placa do celular grava tudo na memória a cada quadro, à toa.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,alvo.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,alvo.cena.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,ALVOS_MS);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE0);
    const forca=Q.brilho?(op.brilho??(.62+.45*L.noite)):0;
    if(forca){const {a,b,c,d,cena:s}=alvo;gl.useProgram(P.clarao.p);gl.uniform4fv(P.clarao.u('corte'),corte);cheia(P.clarao,s,a,1/s.w,1/s.h);cheia(P.borra,a,b,1/a.w,0);cheia(P.borra,b,a,0,1/a.h);cheia(P.borra,a,c,1/c.w,0);cheia(P.borra,c,d,0,1/c.h);cheia(P.borra,d,c,1.7/c.w,0);cheia(P.borra,c,d,0,1.7/c.h)}
    const q=P.fim;gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.uniform1i(q.u('cena'),0);gl.uniform1i(q.u('b1'),1);gl.uniform1i(q.u('b2'),2);gl.uniform1f(q.u('forca'),forca);gl.uniform1f(q.u('vinheta'),op.vinheta??.30);gl.uniform4fv(q.u('corte'),corte);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,alvo.a.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,alvo.d.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,alvo.cena.t);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  // A primeira vez que um programa encontra uma combinação nova de malha, transparência e tela, a placa termina
  // de montar o desenho na hora: um engasgo bem no meio do golpe. Aqui uma cena de brinquedo, de triângulos sem
  // tamanho, passa por todas elas de uma vez, atrás da tela de carregar.
  let quente=0;const FRACA={solDir:[.3,.8,.5],solCor:[1,1,1],sombraCor:[1,1,1],ceuAlto:[1,1,1],ceuBaixo:[1,1,1],fundo:[.05,.04,.09],noite:.5,tempo:0,acesa:1};
  function aquecer(efeitos=null){
    quente=Q.amostras;const caixa={x0:-1,x1:1,y0:0,y1:1,z0:-1,z1:1},m=(passo,o)=>({dados:new ArrayBuffer(passo*3),indices:new Uint16Array(3),caixa,...o}),faixa={i0:0,n:3,caixa},aqui={x:0,z:0,g:0},
      F=malhaMundo(m(PASSO,{faixas:[{...faixa},{...faixa,some:.5}]})),A=malhaPeca(m(PASSO,{faixas:[]})),B=malhaPeca(m(PASSO,{faixas:[]})),pele={n:3,sombra:[0,3],linha:[0,3],dentro:[0,3]},G=malhaGente(m(GENTE_PASSO,pele)),I=malhaGente(m(GENTE_PASSO,pele)),
      ossos=texturaOssos(4,1),luz=mapaDeLuz({x0:-1,x1:1,z0:-1,z1:1},[],[]),peca={raio:1,alto:1,baixo:0};
    if(efeitos){efeitos.conferir();efeitos.limpar();for(const soma of [false,true])efeitos.quad('faixa',soma,0,0,0,0,0,0,0,0,0,0,0,0,[1,1,1],1)}
    quadro({fixos:[F],pecas:[{...peca,malha:A,lista:[aqui,{...aqui,some:.5}]},{...peca,malha:B,halo:true,lista:[aqui]}],gente:[{malha:G,ossos,lista:[aqui]},{malha:I,ossos,some:.5,aura:SEM_AURA,lista:[aqui],ecos:[{t:0,dura:1,forca:1,item:aqui}]}],luz,efeitos},camera(0,0,0,4,1),FRACA);
    efeitos?.limpar();for(const x of [F,A,B,G,I])x.soltar();gl.deleteTexture(ossos);gl.deleteTexture(luz.t);
  }
  return {gl,Q,pronto,aquecer,perdida:()=>gl.isContextLost(),medir,quadro,malhaMundo,malhaPeca,malhaGente,texturaOssos,mandarOssos,vaga,texturaPaleta,usarLetras,mapaDeLuz,conta,soltarTextura:t=>gl.deleteTexture(t),get largura(){return W},get altura(){return H}};
}
