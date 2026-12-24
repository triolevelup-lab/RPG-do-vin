// Descobre quais triângulos das pessoas nunca aparecem (pele embaixo da roupa, couro cabeludo e
// mechas de dentro do cabelo, o avesso das coisas) e grava a resposta em src/gente/vistos.mjs.
// Cada pessoa é desenhada milhares de vezes num quadro que guarda QUEM ficou na frente em cada
// ponto, igual à placa faz. Quem nunca fica na frente sai sem mudar a imagem.
//   moradores: poses sorteadas dos movimentos gravados, viradas para todo lado, na câmera do jogo.
//   Rachel e Makoto: o motor de movimento de verdade (andar, correr, pular, sentar, pilotar) e poses
//   sorteadas mais abertas que as do jogo, vistas de QUALQUER direção, porque elas deitam e têm retrato.
//   Só a cabeça e o cabelo são enxugados; a roupa quase não tem o que esconder e entra para tampar.
//   Heróis e corrompidos: as posturas, os golpes, os poderes, o tranco e as quedas de combate/poses.mjs,
//   emendados no meio como na luta, na câmera do jogo e na das fotos. A roupa deles tem camada sobre
//   camada e é enxugada junto.
// Por segurança também ficam os vizinhos de tudo que aparece raramente. Se a malha mudar, a marca
// não confere e o jogo usa a malha inteira: fica mais pesado, nunca errado.
// Uso: node ferramentas/escondidos.mjs            refaz só o que mudou (1 min por morador, 5 por lutador, 15 por roupa)
//      node ferramentas/escondidos.mjs --check    só confere se está em dia e se vale em qualquer processador
//      node ferramentas/escondidos.mjs --prova    mede o erro com vistas novas, sem gravar nada
//      node ferramentas/escondidos.mjs --somar --semente=5 "rachel neon"   olha mais, sem tirar nada do que já fica
// Opções: --linhas=2 (trabalhos ao mesmo tempo); nomes para refazer só esses (guarda, tina, "rachel neon").
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {moldes,ehHomem} from '../src/gente/npcs.mjs';
import {trajes} from '../src/gente/rachel.mjs';
import {jeitoMakoto,fichaMakoto,cadeiasMakoto} from '../src/gente/makoto.mjs';
import {jogadora,poseDeJuntas} from '../src/gente/personagem.mjs';
import {sentadaNaMoto,naPose,subida,descida} from '../src/gente/piloto.mjs';
import {sentar,passarPerna,giraNoBanco} from '../src/jogo/historia.mjs';
import {poseXicara} from '../src/jogo/cafe.mjs';
import {gravar} from '../src/gente/movimentos.mjs';
import {HEROIS} from '../src/gente/herois.mjs';
import {CORROMPIDOS} from '../src/gente/corrompidos.mjs';
import {POSTURAS,COMBOS,GESTOS,ATAQUES,REACOES} from '../src/combate/poses.mjs';
import {avancoEm} from '../src/corpo/corpo.mjs';
import {inteira} from '../src/gente/oficina.mjs';
import {marcaDaMalha,abrirVistos} from '../src/gente/leve.mjs';
import {VISTOS} from '../src/gente/vistos.mjs';
const INCLINA=.53,PASSO=.004,RARO=60;// PASSO: metros por ponto, bem mais fino que a tela. RARO: em 4800 vistas
const LINHAS=[.013,.030,.046];// grossura do contorno, em metros: do plano fechado à rua vista no celular
const OLHO=15,FORRO=12,NEON=7,CABELO=3,METAL=4,LUTA={...HEROIS,...CORROMPIDOS},CORPOS={rachel:{},makoto:{jeito:jeitoMakoto,ficha:fichaMakoto,cadeias:cadeiasMakoto,homem:2}};
// cada trabalho é um conjunto de malhas desenhadas juntas; uma tampa a outra
const TRABALHOS=new Map([...moldes.map(m=>[m,[['molde',m]]]),...[...trajes.map(t=>['rachel',t.id]),['makoto','unica']].map(([q,t])=>[q+' '+t,[['cabeca',q],['roupa',q,t]]]),...Object.keys(HEROIS).map(q=>[q,[['cabeca',q],['roupa',q,'unica']]]),...Object.keys(CORROMPIDOS).map(q=>[q,[['corrompido',q]]])]);
const responde=p=>p[0]!=='roupa'||!!LUTA[p[1]],chave=p=>p.join(' '),malhas=new Map(),malha=p=>{const k=chave(p);if(!malhas.has(k))malhas.set(k,inteira(...p));return malhas.get(k)};

// ---- o quadro: o mais perto ganha, e cada ponto guarda o número do triângulo
const LADO=700,fundo=new Float32Array(LADO*LADO).fill(-1e9),dono=new Int32Array(LADO*LADO).fill(-1);let x0=LADO,x1=0,y0=LADO,y1=0;
function limpar(){for(let y=y0;y<y1;y++){fundo.fill(-1e9,y*LADO+x0,y*LADO+x1);dono.fill(-1,y*LADO+x0,y*LADO+x1)}x0=y0=LADO;x1=y1=0}
// empurra: no mapa de sombra a placa afasta do sol os triângulos inclinados (polygonOffset)
function desenhar(q,[de,n],soCostas,pula,empurra=0){
  const {T:P,I}=q;
  for(let t=de;t<de+n;t+=3){
    const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ax=P[a],ay=P[a+1],bx=P[b],by=P[b+1],cx=P[c],cy=P[c+1],area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(!area||soCostas&&area>0||pula?.[t/3])continue;
    const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),i1=Math.min(LADO-1,Math.floor(Math.max(ax,bx,cx)-.5)),j0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),j1=Math.min(LADO-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(i0>i1||j0>j1)continue;if(i0<x0)x0=i0;if(i1>=x1)x1=i1+1;if(j0<y0)y0=j0;if(j1>=y1)y1=j1+1;
    const k=1/area,dax=(by-cy)*k,dbx=(cy-ay)*k,id=q.base+t/3;let za=P[a+2],zb=P[b+2],zc=P[c+2];
    if(empurra){const day=(cx-bx)*k,dby=(ax-cx)*k,d=empurra*Math.max(Math.abs(dax*(za-zc)+dbx*(zb-zc)),Math.abs(day*(za-zc)+dby*(zb-zc)));za-=d;zb-=d;zc-=d}
    for(let j=j0;j<=j1;j++){
      const X=i0+.5,Y=j+.5;let u=((bx-X)*(cy-Y)-(cx-X)*(by-Y))*k,v=((cx-X)*(ay-Y)-(ax-X)*(cy-Y))*k;
      for(let i=i0,o=j*LADO+i0;i<=i1;i++,o++,u+=dax,v+=dbx){if(u<0||v<0||u+v>1)continue;const z=u*za+v*zb+(1-u-v)*zc;if(z>=fundo[o]){fundo[o]=z;dono[o]=id}}
    }
  }
}
function cadaDono(ver){let n=0;for(let y=y0;y<y1;y++)for(let o=y*LADO+x0,e=y*LADO+x1;o<e;o++)if(dono[o]>=0){ver(dono[o]);n++}limpar();return n}

// ---- malha pronta para ser vestida e vista
function preparar(m,base){
  const I=m.indices,n=m.dados.byteLength/36,B=m.dados.buffer,de=m.dados.byteOffset,NT=I.length/3,cor=m.n/3,sombra=cor+m.sombra[1]/3,b=new Int8Array(B,de,n*36),mat=new Uint8Array(n),sempre=new Uint8Array(NT),pula=new Uint8Array(NT);
  for(let i=0;i<n;i++)mat[i]=b[i*36+15]&31;const semLinha=v=>mat[v]===OLHO||mat[v]===FORRO||mat[v]===NEON?1:0;
  for(let t=0;t<NT;t++){
    // O olho é um recorte: mostra a pele de trás nos cantos. Nunca esconde ninguém e sempre fica.
    if(t<cor)sempre[t]=pula[t]=mat[I[t*3+2]]===OLHO?1:0;
    // Contorno com um ponto de material sem contorno: a placa recorta quase tudo. Não esconde ninguém e fica.
    else if(t>=sombra){const k=semLinha(I[t*3])+semLinha(I[t*3+1])+semLinha(I[t*3+2]);pula[t]=k?1:0;sempre[t]=k&&k<3?1:0}
  }
  return {m,I,n,b,u:new Uint8Array(B,de,n*36),f:new Float32Array(B,de,n*9),NT,cor,sombra,mat,sempre,pula,base,P:new Float64Array(n*3),N:new Float64Array(n*3),T:new Float64Array(n*3)};
}
function vestir(q,osso){
  const {n,f,b,u,P,N}=q,M=new Float64Array(12);
  for(let v=0;v<n;v++){
    M.fill(0);for(let c=0;c<4;c++){const w=u[v*36+20+c]/255,o=u[v*36+16+c]*12;if(w)for(let e=0;e<12;e++)M[e]+=osso[o+e]*w}
    const x=f[v*9],y=f[v*9+1],z=f[v*9+2],p=b[v*36+12],r=b[v*36+13],g=b[v*36+14],o=v*3;
    for(let e=0;e<3;e++){P[o+e]=M[e*4]*x+M[e*4+1]*y+M[e*4+2]*z+M[e*4+3];N[o+e]=M[e*4]*p+M[e*4+1]*r+M[e*4+2]*g}
    const l=Math.hypot(N[o],N[o+1],N[o+2])||1;N[o]/=l;N[o+1]/=l;N[o+2]/=l;
  }
}
function projetar(q,[giro,incl],dx,dy,linha){// as mesmas contas do shader das pessoas
  const {n,P,N,T,mat}=q,s=Math.sin(giro),k=Math.cos(giro),S=Math.sin(incl),C=Math.cos(incl);
  for(let v=0;v<n;v++){
    const o=v*3,x=P[o],y=P[o+1]-.85,z=P[o+2],Z=k*z-s*x;let X=k*x+s*z,Y=C*y-S*Z,F=S*y+C*Z;
    if(linha){const m=mat[v],e=m===METAL?.55:m===CABELO?.85:m===OLHO||m===FORRO||m===NEON?0:1;if(!e){T[o]=T[o+1]=-1e5;T[o+2]=-1e8;continue}
      const a=N[o],c=N[o+2],nz=k*c-s*a;X+=(k*a+s*c)*linha*e;Y+=(C*N[o+1]-S*nz)*linha*e;F-=.016}
    T[o]=X/PASSO+LADO/2+dx;T[o+1]=Y/PASSO+LADO/2+dy;T[o+2]=F;
  }
}

// ---- de onde vêm as poses e as direções
const sorteio=s=>()=>(s=s*16807%2147483647)/2147483647,clipes={};
function morador(id,r){
  const c=clipes[ehHomem(id)]??=gravar(ehHomem(id)),tam=c.total*12,osso=new Float64Array(tam),trechos=Object.values(c.trechos),sorte=L=>L[Math.floor(r()*L.length)];
  return {
    pose(){// entre um quadro gravado e o próximo ou, às vezes, no meio da troca de um movimento por outro
      const a=sorte(trechos),i=Math.floor(r()*a.n),d=sorte(trechos),l0=(a.de+i)*tam,l1=(r()<.17?d.de+Math.floor(r()*d.n):a.de+(i+1)%a.n)*tam,k=r();
      for(let e=0;e<tam;e++)osso[e]=c.dados[l0+e]*(1-k)+c.dados[l1+e]*k;return osso},
    olha:()=>INCLINA,sol:()=>.45+r()*.58};
}
// juntas e até onde cada uma vai, em graus: mais do que qualquer cena do jogo pede
const ABRE={head:[[-45,45],[-30,35],[-25,25]],neck:[[-20,20],[-15,15],[-12,12]],chest:[[-25,25],[-15,25],[-15,15]],spine:[[-25,25],[-20,40],[-18,18]],
  armR:[[-80,80],[-120,60],[-125,30]],armL:[[-80,80],[-120,60],[-30,125]],forearmR:[[-80,80],[-130,10],[-34,20]],forearmL:[[-80,80],[-130,10],[-20,34]],clavicleL:[[-8,8],[-8,8],[-8,12]],clavicleR:[[-8,8],[-8,8],[-12,8]],
  thighL:[[-40,40],[-112,35],[-15,45]],thighR:[[-40,40],[-112,35],[-45,15]],shinL:[[-10,10],[0,130],[-5,5]],shinR:[[-10,10],[0,130],[-5,5]],footL:[[-15,15],[-25,35],[-10,10]],footR:[[-15,15],[-25,35],[-10,10]]};
function controlada(quem,r){
  const h=jogadora(0,0,0,CORPOS[quem]),entre=(a,b)=>a+(b-a)*r(),quadros=(n,en,v)=>{for(let i=0;i<n;i++){h.passo(i===2?en:{...en,pular:false},1/60,null,null);h.posar(1/60,v)}},cenas=[subida,descida,sentar(),passarPerna(),giraNoBanco()];let en={x:0,z:0},vez=0;
  const sorteada=()=>{const j={},f=entre(.3,1),deita=r()<.2;for(const n in ABRE)if(r()<.8)j[n]=ABRE[n].map(([a,b])=>entre(a,b)*f);return poseDeJuntas({em:0,raiz:[0,-.12*r(),0],giro:deita?[entre(-60,60),entre(-80,80),entre(-90,90)]:[entre(-25,25),entre(-34,30),entre(-34,34)],j,mao:r()})};
  return {
    pose(){
      const vento=r()<.5?.06:entre(.3,1.4);h.segurar(r()<.15?poseXicara:null);h.gole=r();vez++;
      if(vez%2){// de verdade: parada, andando, correndo, virando e pulando
        h.encena=null;h.w=0;h.livre=true;if(r()<.4){const a=r()*6.3;en=r()<.25?{x:0,z:0}:{x:Math.sin(a),z:Math.cos(a),forca:entre(.2,1),correr:r()<.4}}quadros(6+Math.floor(r()*20),{...en,pular:r()<.12},vento);
      }else if(r()<.3){const L=cenas[Math.floor(r()*cenas.length)],t=r()*L.at(-1).em;h.encena=null;h.encenar(L,{entra:0,segura:true});h.encena.t=t;quadros(3+Math.floor(r()*12),{},vento)}
      else{const p=r()<.15?sentadaNaMoto(0,r()<.5?naPose:{}):sorteada();h.encena=null;h.encenar([{...p,em:0},{...p,em:99}],{entra:0,segura:true});if(r()<.2)h.levar(0,0,0);quadros(4+Math.floor(r()*14),{},vento)}
      return h.ossos},
    olha:()=>r()<.5?INCLINA:Math.asin(entre(-1,1)),sol:()=>r()<.5?.45+r()*.58:Math.asin(entre(-1,1))};
}
// Quem luta: as posturas, os golpes e os poderes dele, os trancos e as quedas de todos, pegos no meio e
// emendados no que vinha antes. As quedas têm lugar garantido: é nelas que a manga e a barra se abrem.
const trilhas=(...L)=>L.flatMap(m=>Object.values(m)).map(g=>g.trilha),QUEDAS=trilhas(REACOES),GOLPES={heroi:trilhas(COMBOS,GESTOS),corrompido:trilhas(ATAQUES,{x:COMBOS.lancador})},ehDele=quem=>HEROIS[quem]?n=>!/^chefe|^morto/.test(n):quem.startsWith('chefe')?n=>n.startsWith('chefe'):n=>n==='morto';
function lutadora(quem,r){
  const D=LUTA[quem],jeito={...D.jeito},h=jogadora(0,0,0,{jeito,ficha:D.ficha,cadeias:D.cadeias,homem:D.homem}),entre=(a,b)=>a+(b-a)*r(),sorte=L=>L[Math.floor(r()*L.length)],foto=!quem.startsWith('comum'),GUARDAS=Object.keys(POSTURAS).filter(ehDele(quem)).map(n=>POSTURAS[n]),DELE=GOLPES[HEROIS[quem]?'heroi':'corrompido'];
  const quadros=(n,en,cada)=>{for(let i=0;i<n;i++){cada?.();h.passo(i===2?en:{...en,pular:false},1/60,null,null);h.posar(1/60,.25)}};
  return {
    pose(){
      if(r()<.5){const P=sorte(GUARDAS);jeito.guarda=P.guarda;jeito.carregar=P.carregar??(()=>{});h.armado=P.armado}
      h.guarda=r()<.85;h.extra=r()<.1?{neck:[0,-5,0],head:[0,-9,0]}:null;h.trilha=null;h.tec.trocar(.12);
      if(r()<.2){const a=r()*6.3,v=entre(1,5.5);h.impulso={x:Math.sin(a)*v,z:Math.cos(a)*v,freio:7}}
      if(r()<.6){const T=sorte(r()<.35?QUEDAS:DELE),passa=entre(.6,2);let t=r()*T.fim;h.trilha=T;h.tec.trocar(.09);quadros(3+Math.floor(r()*14),{},()=>{const de=t;t=Math.min(T.fim,t+entre(.6,1.4)/60);h.quando=t;h.avanca+=(avancoEm(T,t)-avancoEm(T,de))*passa})}
      else{const a=r()*6.3,en=r()<.35?{x:0,z:0}:{x:Math.sin(a),z:Math.cos(a),forca:entre(.2,1),correr:r()<.45};quadros(6+Math.floor(r()*18),{...en,pular:r()<.15})}
      return h.ossos},
    olha:()=>foto&&r()<.15?entre(.10,INCLINA):INCLINA,sol:()=>.45+r()*.58};
}
function estudar(nome,semente){
  const r=sorteio(semente),[quem,traje]=nome.split(' '),L=[];let total=0;for(const p of TRABALHOS.get(nome)){const q=preparar(malha(p),total);L.push(q);total+=q.NT}
  const v=LUTA[quem]?lutadora(quem,r):traje?controlada(quem,r):morador(nome,r);limpar();
  return {L,total,r,pose(){const o=v.pose();for(const q of L)vestir(q,o)},
    vista(giro,ver){const d=[giro,v.olha()],x=r(),y=r(),l=LINHAS[Math.floor(r()*LINHAS.length)];for(const q of L){projetar(q,d,x,y,l);desenhar(q,q.m.linha,true,q.pula)}for(const q of L){projetar(q,d,x,y,0);desenhar(q,[0,q.m.n],false,q.pula)}return cadaDono(ver)},
    sol(giro,ver){const d=[giro,v.sol()],x=r(),y=r(),e=1.6*.005*7**r()/PASSO;for(const q of L){projetar(q,d,x,y,0);desenhar(q,q.m.sombra,false,null,e)}return cadaDono(ver)}};
}
// quantas vezes cada triângulo ficou na frente
const VISTAS=4800,quantas=nome=>VISTAS*(nome.includes(' ')||LUTA[nome]?3:1);
function procurar(nome,semente){
  const g=estudar(nome,semente+1013*[...TRABALHOS.keys()].indexOf(nome)),vezes=new Uint32Array(g.total),marca=i=>{vezes[i]++},vistas=quantas(nome);
  for(let i=0;i<vistas;i++){const k=i%8;if(!k)g.pose();const giro=(k+g.r())/8*Math.PI*2;g.vista(giro,marca);if(i%2)g.sol(giro,marca)}
  return {contas:g.L.map(q=>vezes.slice(q.base,q.base+q.NT))};
}
function provar(nome){// vistas novas: quantos pontos perderiam o dono
  const g=estudar(nome,987654),fica=new Uint8Array(g.total);TRABALHOS.get(nome).forEach((p,i)=>fica.set(abrirVistos(VISTOS[chave(p)],g.L[i].m)??new Uint8Array(g.L[i].NT).fill(1),g.L[i].base));let erro=0,pontos=0,buraco=0,sombra=0;
  for(let i=0;i<800;i++){if(i%8===0)g.pose();const k=g.r()*6.3;pontos+=g.vista(k,t=>{if(!fica[t])erro++});if(i%4===0)sombra+=g.sol(k,t=>{if(!fica[t])buraco++})}
  return {erro,pontos,buraco,sombra};
}
// decide quem fica e escreve em trechos que ficam e que saem, alternados
function fechar(p,vezes,vistas,velho){
  const {I,n,f,NT,cor,sombra,sempre,m}=preparar(malha(p),0),lugar=new Int32Array(n),onde=new Map();
  // pontos iguais no espaço contam como o mesmo, mesmo quando a cor ou a luz separa os dois
  for(let i=0;i<n;i++){const k=f[i*9]+','+f[i*9+1]+','+f[i*9+2];if(!onde.has(k))onde.set(k,onde.size);lugar[i]=onde.get(k)}
  const raro=RARO*vistas/VISTAS,fica=Uint8Array.from(vezes,(q,i)=>q||sempre[i]||velho?.[i]?1:0),arestas=(t,v)=>{const a=lugar[I[t*3]],b=lugar[I[t*3+1]],c=lugar[I[t*3+2]];for(const [p,q] of [[a,b],[b,c],[c,a]])v(p<q?p*n+q:q*n+p)};
  for(const [a,b] of [[0,cor],[sombra,NT]]){// na sombra a margem não faz falta: o sol só pergunta se há alguém ali
    const perto=new Set();for(let t=a;t<b;t++)if(vezes[t]&&vezes[t]<=raro)arestas(t,e=>perto.add(e));
    for(let t=a;t<b;t++)if(!fica[t])arestas(t,e=>{if(perto.has(e))fica[t]=1});
  }
  const L=[];let i=0,q=1;while(i<NT){let k=i;while(k<NT&&fica[k]===q)k++;let v=k-i;while(v>127){L.push(v&127|128);v>>=7}L.push(v);i=k;q^=1}
  return {texto:marcaDaMalha(m)+' '+Buffer.from(L).toString('base64'),NT,fica:fica.reduce((a,b)=>a+b,0)};
}

if(!isMainThread)parentPort.on('message',nome=>parentPort.postMessage({nome,...(workerData.prova?provar(nome):procurar(nome,workerData.semente))}));
else{
  const op=process.argv.slice(2),pedidos=op.filter(a=>!a.startsWith('--')),tem=n=>op.includes('--'+n),valor=(n,v)=>+(op.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]??v),prova=tem('prova'),somar=tem('somar'),emDia=new Map(),certo=p=>{const k=chave(p);if(!emDia.has(k))emDia.set(k,!!abrirVistos(VISTOS[k],malha(p)));return emDia.get(k)};
  let fila=pedidos.length?pedidos:prova?[...TRABALHOS.keys()]:[...TRABALHOS.keys()].filter(n=>!TRABALHOS.get(n).filter(responde).every(certo));
  if(tem('check')){
    if(fila.length)throw Error('Pessoas sem prova de triângulos escondidos: '+fila.join(', ')+'. Rode node ferramentas/escondidos.mjs');
    // a marca tem de sair igual em qualquer aparelho: refaz tudo em três processadores de mentira
    const chaves=Object.keys(VISTOS),ruins=new Set();await Promise.all([1,2,3].map(semente=>new Promise((ok,ruim)=>{const w=new Worker(new URL('./outro-processador.mjs',import.meta.url),{workerData:{semente,chaves}});w.on('error',ruim);w.on('message',L=>{L.forEach((m,i)=>{if(m!==VISTOS[chaves[i]].split(' ')[0])ruins.add(chaves[i])});ok()})})));
    if(ruins.size)throw Error('A malha muda conforme o processador: '+[...ruins].join(', ')+'. Alguma conta escapou de firme() em src/gente/oficina.mjs');
    console.log('triângulos escondidos em dia, e iguais em outros processadores');
  }
  else if(!fila.length)console.log('nada mudou');
  else{
    // a cabeça serve para todas as roupas: só fecha a conta com todas elas
    if(!prova&&fila.some(n=>n.startsWith('rachel ')))fila=[...new Set([...fila,...trajes.map(t=>'rachel '+t.id)])];
    const novo={...VISTOS},somas=new Map(),olhadas=new Map(),falta=new Map(),t0=performance.now(),quantos=Math.min(fila.length,valor('linhas',2));for(const n of fila)for(const p of TRABALHOS.get(n).filter(responde))falta.set(chave(p),(falta.get(chave(p))??0)+1);
    const ordem=[...new Set([...TRABALHOS.values()].flat().filter(responde).map(chave))],gravarTudo=()=>writeFile(fileURLToPath(new URL('../src/gente/vistos.mjs',import.meta.url)),`
// Feito por ferramentas/escondidos.mjs: quais triângulos de cada pessoa podem aparecer na tela.
// Marca da malha e, em seguida, trechos que ficam e que saem, alternados. Não edite à mão.
export const VISTOS={
${ordem.filter(k=>novo[k]).map(k=>"'"+k+"':'"+novo[k]+"'").join(',\n')}
};
`);
    const guardar=async r=>{const s=((performance.now()-t0)/1000).toFixed(0)+' s';
      if(prova)return console.log(r.nome.padEnd(17),`tela: ${r.erro} de ${(r.pontos/1e6).toFixed(1)} milhões de pontos · sombra: ${r.buraco} de ${(r.sombra/1e6).toFixed(1)} milhões`,s);
      for(const [i,p] of TRABALHOS.get(r.nome).entries()){if(!responde(p))continue;const k=chave(p),soma=somas.get(k);if(soma)r.contas[i].forEach((v,j)=>soma[j]+=v);else somas.set(k,r.contas[i]);falta.set(k,falta.get(k)-1);olhadas.set(k,(olhadas.get(k)??0)+quantas(r.nome));
        if(!falta.get(k)){const q=fechar(p,somas.get(k),olhadas.get(k),somar?abrirVistos(VISTOS[k],malha(p)):null);novo[k]=q.texto;await gravarTudo();console.log(k.padEnd(24),q.NT,'->',q.fica,'triângulos ('+Math.round(100*q.fica/q.NT)+'%)',(q.texto.length/1024).toFixed(1)+' KB',s)}}};
    await Promise.all(Array.from({length:quantos},()=>new Promise((ok,ruim)=>{
      const w=new Worker(new URL(import.meta.url),{workerData:{prova,semente:valor('semente',11)}}),dar=()=>{const n=fila.shift();if(n)w.postMessage(n);else{w.terminate();ok()}};w.on('error',ruim);w.on('message',async r=>{await guardar(r);dar()});dar();
    })));
  }
  process.exit(0);
}
