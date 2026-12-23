// Descobre quais triângulos dos moradores nunca aparecem (pele embaixo da roupa, couro cabeludo
// embaixo do cabelo, o avesso das coisas) e grava a resposta em src/gente/vistos.mjs.
// Cada molde é desenhado milhares de vezes, em poses sorteadas dos movimentos gravados e virado
// para todo lado, num quadro que guarda QUEM ficou na frente em cada ponto, igual à placa faz.
// Quem nunca fica na frente sai sem mudar a imagem. Por segurança também ficam os vizinhos de
// tudo que aparece raramente. Se a malha mudar, a marca não confere e o jogo usa a malha inteira.
// Uso: node ferramentas/escondidos.mjs            refaz só os moldes que mudaram (uns 2 min cada)
//      node ferramentas/escondidos.mjs --check    só confere se está em dia
//      node ferramentas/escondidos.mjs --prova    mede o erro com vistas novas, sem gravar nada
// Opções: --linhas=2 (quantos moldes ao mesmo tempo), nomes de moldes para refazer só esses.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {makeRig} from '../src/laboratorio/skeleton/rig.mjs';
import {moldes,moldar,ehHomem} from '../src/gente/npcs.mjs';
import {gravar} from '../src/gente/movimentos.mjs';
import {prepararGente,marcaDaMalha,abrirVistos} from '../src/gente/leve.mjs';
import {VISTOS} from '../src/gente/vistos.mjs';
const VISTAS=4800,SOIS=2400,RARO=60,INCLINA=.53,PASSO=.004;// PASSO: metros por ponto, bem mais fino que a tela
const OLHO=15,FORRO=12,NEON=7,CABELO=3,METAL=4;

// ---- o quadro: o mais perto ganha, e cada ponto guarda o número do triângulo
const W=Math.ceil(2.2/PASSO),H=Math.ceil(3/PASSO),fundo=new Float32Array(W*H),dono=new Int32Array(W*H);let x0=0,x1=W,y0=0,y1=H;
function limpar(){for(let y=y0;y<y1;y++){fundo.fill(-1e9,y*W+x0,y*W+x1);dono.fill(-1,y*W+x0,y*W+x1)}x0=W;x1=0;y0=H;y1=0}
// empurra: no mapa de sombra a placa afasta do sol os triângulos inclinados (polygonOffset)
function desenhar(P,I,de,n,base,soCostas,pula,empurra=0){
  for(let t=de;t<de+n;t+=3){
    const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ax=P[a],ay=P[a+1],bx=P[b],by=P[b+1],cx=P[c],cy=P[c+1],area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(!area||soCostas&&area>0||pula?.[t/3])continue;
    const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),i1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),j0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),j1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(i0>i1||j0>j1)continue;if(i0<x0)x0=i0;if(i1>=x1)x1=i1+1;if(j0<y0)y0=j0;if(j1>=y1)y1=j1+1;
    const k=1/area,dax=(by-cy)*k,dbx=(cy-ay)*k,id=base+(t-de)/3;let za=P[a+2],zb=P[b+2],zc=P[c+2];
    if(empurra){const day=(cx-bx)*k,dby=(ax-cx)*k,q=empurra*Math.max(Math.abs(dax*(za-zc)+dbx*(zb-zc)),Math.abs(day*(za-zc)+dby*(zb-zc)));za-=q;zb-=q;zc-=q}
    for(let j=j0;j<=j1;j++){
      const X=i0+.5,Y=j+.5;let u=((bx-X)*(cy-Y)-(cx-X)*(by-Y))*k,v=((cx-X)*(ay-Y)-(ax-X)*(cy-Y))*k;
      for(let i=i0,q=j*W+i0;i<=i1;i++,q++,u+=dax,v+=dbx){if(u<0||v<0||u+v>1)continue;const z=u*za+v*zb+(1-u-v)*zc;if(z>=fundo[q]){fundo[q]=z;dono[q]=id}}
    }
  }
}
function cadaDono(f){let n=0;for(let y=y0;y<y1;y++)for(let q=y*W+x0,e=y*W+x1;q<e;q++)if(dono[q]>=0){f(dono[q]);n++}return n}

// ---- um molde pronto para ser visto em qualquer pose
function estudar(rig,id,clipe,semente){
  const m=prepararGente(moldar(rig,id)),I=m.indices,n=m.dados.byteLength/36,B=m.dados.buffer,de=m.dados.byteOffset,f=new Float32Array(B,de,n*9),b=new Int8Array(B,de,n*36),u=new Uint8Array(B,de,n*36);
  const nc=m.n/3,ns=m.sombra[1]/3,nl=m.linha[1]/3,NT=nc+ns+nl,mat=new Uint8Array(n),P=new Float64Array(n*3),N=new Float64Array(n*3),T=new Float64Array(n*3),tam=clipe.total*12,osso=new Float64Array(tam),trechos=Object.values(clipe.trechos);
  for(let i=0;i<n;i++)mat[i]=b[i*36+15]&31;
  // O olho é um recorte: mostra a pele de trás nos cantos. Nunca esconde ninguém e sempre fica.
  const sempre=new Uint8Array(I.length/3);for(let t=0;t<sempre.length;t++)sempre[t]=mat[I[t*3+2]]===OLHO?1:0;
  // Contorno com um ponto de material sem contorno: a placa recorta quase tudo. Não esconde ninguém e fica.
  const solto=new Uint8Array(I.length/3),semLinha=v=>mat[v]===OLHO||mat[v]===FORRO||mat[v]===NEON;for(let t=nc+ns;t<NT;t++){const k=semLinha(I[t*3])+semLinha(I[t*3+1])+semLinha(I[t*3+2]);solto[t]=k?1:0;sempre[t]=k&&k<3?1:0}
  let s=semente;const r=()=>(s=s*16807%2147483647)/2147483647,sorte=L=>L[Math.floor(r()*L.length)];
  function pose(){// entre um quadro gravado e o próximo ou, às vezes, no meio da troca de um movimento por outro
    const a=sorte(trechos),i=Math.floor(r()*a.n),l0=(a.de+i)*tam,c=sorte(trechos),l1=(r()<.17?c.de+Math.floor(r()*c.n):a.de+(i+1)%a.n)*tam,k=r(),M=new Float64Array(12);
    for(let e=0;e<tam;e++)osso[e]=clipe.dados[l0+e]*(1-k)+clipe.dados[l1+e]*k;
    for(let v=0;v<n;v++){
      M.fill(0);for(let c=0;c<4;c++){const w=u[v*36+20+c]/255,o=u[v*36+16+c]*12;if(w)for(let e=0;e<12;e++)M[e]+=osso[o+e]*w}
      const x=f[v*9],y=f[v*9+1],z=f[v*9+2],p=b[v*36+12],q=b[v*36+13],g=b[v*36+14],o=v*3;
      for(let e=0;e<3;e++){P[o+e]=M[e*4]*x+M[e*4+1]*y+M[e*4+2]*z+M[e*4+3];N[o+e]=M[e*4]*p+M[e*4+1]*q+M[e*4+2]*g}
      const l=Math.hypot(N[o],N[o+1],N[o+2])||1;N[o]/=l;N[o+1]/=l;N[o+2]/=l;
    }
  }
  function projetar(giro,incl,dx,dy,linha){// as mesmas contas do shader das pessoas
    const s=Math.sin(giro),k=Math.cos(giro),S=Math.sin(incl),C=Math.cos(incl);
    for(let v=0;v<n;v++){
      const o=v*3,x=P[o],y=P[o+1],z=P[o+2],Z=k*z-s*x;let X=k*x+s*z,Y=C*y-S*Z,F=S*y+C*Z;
      if(linha){const q=mat[v],e=q===METAL?.55:q===CABELO?.85:q===OLHO||q===FORRO||q===NEON?0:1;if(!e){T[o]=T[o+1]=-1e5;T[o+2]=-1e8;continue}
        const a=N[o],c=N[o+2],nz=k*c-s*a;X+=(k*a+s*c)*linha*e;Y+=(C*N[o+1]-S*nz)*linha*e;F-=.016}
      T[o]=X/PASSO+W/2+dx;T[o+1]=Y/PASSO+H*.3+dy;T[o+2]=F;
    }
  }
  const olho=sempre.subarray(0,nc);
  return {m,n,f,I,nc,ns,nl,NT,sempre,pose,r,
    vista(giro,ver){const x=r(),y=r();projetar(giro,INCLINA,x,y,r()<.5?.030:.013);desenhar(T,I,m.linha[0],m.linha[1],nc+ns,true,solto);projetar(giro,INCLINA,x,y,0);desenhar(T,I,0,m.n,0,false,olho);const k=cadaDono(ver);limpar();return k},
    sol(giro,ver){projetar(giro,.45+r()*.58,r(),r(),0);desenhar(T,I,m.sombra[0],m.sombra[1],nc,false,null,1.6*.005*7**r()/PASSO);const k=cadaDono(ver);limpar();return k}};
}
function procurar(rig,id,clipe){
  const g=estudar(rig,id,clipe,11),{I,n,f,nc,ns,NT}=g,vezes=new Uint32Array(NT),marca=i=>{vezes[i]++};limpar();
  for(let i=0;i<VISTAS;i++){const k=i%8;if(!k)g.pose();const giro=(k+g.r())/8*Math.PI*2;g.vista(giro,marca);if(i<SOIS*2&&i%2)g.sol(giro,marca)}
  // pontos iguais no espaço contam como o mesmo, mesmo quando a cor ou a luz separa os dois
  const lugar=new Int32Array(n),onde=new Map();for(let i=0;i<n;i++){const k=f[i*9]+','+f[i*9+1]+','+f[i*9+2];if(!onde.has(k))onde.set(k,onde.size);lugar[i]=onde.get(k)}
  const fica=vezes.map((q,i)=>q||g.sempre[i]?1:0),arestas=(t,v)=>{const a=lugar[I[t*3]],b=lugar[I[t*3+1]],c=lugar[I[t*3+2]];for(const [p,q] of [[a,b],[b,c],[c,a]])v(p<q?p*n+q:q*n+p)};
  for(const [a,b] of [[0,nc],[nc+ns,NT]]){// na sombra a margem não faz falta: o sol só pergunta se há alguém ali
    const perto=new Set();for(let t=a;t<b;t++)if(vezes[t]&&vezes[t]<=RARO)arestas(t,e=>perto.add(e));
    for(let t=a;t<b;t++)if(!fica[t])arestas(t,e=>{if(perto.has(e))fica[t]=1});
  }
  // trechos que ficam e que saem, alternados
  const L=[];let i=0,q=1;while(i<NT){let k=i;while(k<NT&&fica[k]===q)k++;let v=k-i;while(v>127){L.push(v&127|128);v>>=7}L.push(v);i=k;q^=1}
  return {texto:marcaDaMalha(g.m)+' '+Buffer.from(L).toString('base64'),total:NT,fica:fica.reduce((a,b)=>a+b,0)};
}
function provar(rig,id,clipe){// vistas novas: quantos pontos perderiam o dono
  const g=estudar(rig,id,clipe,987654),fica=abrirVistos(VISTOS[id],g.m);if(!fica)return {erro:-1};let erro=0,pontos=0,buraco=0,sombra=0;limpar();
  for(let i=0;i<800;i++){if(i%8===0)g.pose();const k=g.r()*6.3;pontos+=g.vista(k,t=>{if(!fica[t])erro++});if(i%4===0)sombra+=g.sol(k,t=>{if(!fica[t])buraco++})}
  return {erro,pontos,buraco,sombra};
}

if(!isMainThread){
  const rig=makeRig(),clipe={},{prova}=workerData;
  parentPort.on('message',id=>{const h=ehHomem(id);clipe[h]??=gravar(h);parentPort.postMessage({id,...(prova?provar:procurar)(rig,id,clipe[h])})});
}else{
  const op=process.argv.slice(2),pedidos=op.filter(a=>!a.startsWith('--')),tem=n=>op.includes('--'+n),rig=makeRig(),prova=tem('prova');
  const velho=id=>!abrirVistos(VISTOS[id],prepararGente(moldar(rig,id)));
  const fila=pedidos.length?pedidos:prova?[...moldes]:moldes.filter(velho);
  if(tem('check')){if(fila.length)throw Error('Moldes sem prova de triângulos escondidos: '+fila.join(' ')+'. Rode node ferramentas/escondidos.mjs');console.log('triângulos escondidos em dia')}
  else if(!fila.length)console.log('nada mudou');
  else{
    const novo={...VISTOS},quantos=Math.min(fila.length,+(op.find(a=>a.startsWith('--linhas='))?.slice(9)??2)),t0=performance.now();
    const gravarTudo=()=>writeFile(fileURLToPath(new URL('../src/gente/vistos.mjs',import.meta.url)),`
// Feito por ferramentas/escondidos.mjs: quais triângulos de cada morador podem aparecer na tela.
// Marca da malha e, em seguida, trechos que ficam e que saem, alternados. Não edite à mão.
export const VISTOS={
${moldes.filter(m=>novo[m]).map(m=>m+":'"+novo[m]+"'").join(',\n')}
};
`);
    await Promise.all(Array.from({length:quantos},()=>new Promise((ok,ruim)=>{
      const w=new Worker(new URL(import.meta.url),{workerData:{prova}}),dar=()=>{const id=fila.shift();if(id)w.postMessage(id);else{w.terminate();ok()}};w.on('error',ruim);
      w.on('message',async r=>{const s=((performance.now()-t0)/1000).toFixed(0)+' s';
        if(prova)console.log(r.id.padEnd(12),r.erro<0?'marca velha':`tela: ${r.erro} de ${(r.pontos/1e6).toFixed(1)} milhões de pontos · sombra: ${r.buraco} de ${(r.sombra/1e6).toFixed(1)} milhões`,s);
        else{novo[r.id]=r.texto;await gravarTudo();console.log(r.id.padEnd(12),r.total,'->',r.fica,'triângulos ('+Math.round(100*r.fica/r.total)+'%)',(r.texto.length/1024).toFixed(1)+' KB',s)}
        dar()});dar();
    })));
  }
}
