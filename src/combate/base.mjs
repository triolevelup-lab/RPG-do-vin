// O inventário: a janela do "+". Mostra só quem está sendo controlado: os poderes, qual deles fica em cada um
// dos três botões e as armas que carrega. O jogo espera parado enquanto está aberta.
import {tocavel} from '../jogo/controles.mjs';
import {ARMAS,PODERES} from './arsenal.mjs';
import {ICONES} from './icones.mjs';
import {el} from './botoes.mjs';
const ic=(n,c='ic')=>{const e=el('i',c);e.style.setProperty('--ic',ICONES[n]);return e};
// Como cada arma pousa para a foto: para onde vão o eixo y e o eixo z dela na tela, o meio e o tamanho.
const POSE={lancador:{y:[1,0],z:[0,1],m:[-.004,-.06],t:.66,g:-14},arco:{y:[-1,0],z:[0,1],m:[-.177,0],t:.92,g:-58},pistola:{y:[-1,0],z:[0,1],m:[-.08,-.015],t:.25,g:12},fuzilK:{y:[-1,0],z:[0,1],m:[-.149,0],t:.60,g:14},lamina:{y:[0,-1],z:[1,0],m:[0,.271],t:.52,g:28},faca:{y:[0,-1],z:[1,0],m:[0,.095],t:.23,g:28}};
const NOTAS={lancador:[.80,.75,.45],arco:[.90,1,.60],pistola:[.36,.92,.95],lamina:[.66,.16,.85],fuzilK:[.55,.95,1],faca:[.48,.12,1]};
// O pedaço do corpo que aparece no retrato: altura do quadro e do meio dele, em metros.
const RETRATO={crane:{alto:1.72,y:1.10},reika:{alto:1.72,y:1.04},kasumi:{alto:1.60,y:.98},makoto:{alto:1.72,y:1.04},rachel:{alto:1.68,y:.98}};
function giroDe(p){// matriz de eixos para quatérnio
  const a=p.g*Math.PI/180,r=([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),0],Y=r(p.y),Z=r(p.z),X=[Y[1]*Z[2]-Y[2]*Z[1],Y[2]*Z[0]-Y[0]*Z[2],Y[0]*Z[1]-Y[1]*Z[0]],t=X[0]+Y[1]+Z[2];
  if(t>0){const s=Math.sqrt(t+1)*2;return [(Y[2]-Z[1])/s,(Z[0]-X[2])/s,(X[1]-Y[0])/s,s/4]}
  if(X[0]>Y[1]&&X[0]>Z[2]){const s=Math.sqrt(1+X[0]-Y[1]-Z[2])*2;return [s/4,(Y[0]+X[1])/s,(Z[0]+X[2])/s,(Y[2]-Z[1])/s]}
  if(Y[1]>Z[2]){const s=Math.sqrt(1+Y[1]-X[0]-Z[2])*2;return [(Y[0]+X[1])/s,s/4,(Z[1]+Y[2])/s,(Z[0]-X[2])/s]}
  const s=Math.sqrt(1+Z[2]-X[0]-Y[1])*2;return [(Z[0]+X[2])/s,(Z[1]+Y[2])/s,s/4,(X[1]-Y[0])/s];
}
export function base(J,T){
  const L=J.luta,B={},fotos=new Map();let raiz=null,fechar=null,f=null,aba='poderes',sel=null;
  const clique=()=>J.som.tocar('clique');
  function fotoDaArma(id){
    if(fotos.has(id))return fotos.get(id);const p=POSE[id],q=giroDe(p),a=p.g*Math.PI/180,[my,mz]=p.m,x=p.y[0]*my+p.z[0]*mz,y=p.y[1]*my+p.z[1]*mz;
    if(!L.armas.tipo(id).malha)return null;const c=T.fotos.arma(id,{w:300,h:180,alto:p.t,q,x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a),fundo:[.13,.11,.20]});fotos.set(id,c);return c;
  }
  const copia=c=>{const d=el('canvas');if(!c)return d;d.width=c.width;d.height=c.height;d.getContext('2d').drawImage(c,0,0);return d};
  function retrato(){const e=raiz.querySelector('aside canvas'),c=T.fotos.pessoa(f.id,{w:360,h:480,...(RETRATO[f.id]??{alto:1.72,y:.98}),giro:.38,armas:f.armas,fundo:f.ficha.escuro.map((v,i)=>.06+v*.55+f.ficha.cor[i]*.05)});T.fotos.fim();e.replaceWith(c)}

  // ---------------------------------------------------------------- poderes
  // O que fica dentro da lista responde quando o dedo sai: assim dá para arrastar a lista com o dedo em cima dele.
  const naLista=(b,fn)=>{b.onclick=fn};
  const onde=id=>f.poderes.indexOf(id);
  function colocar(id,i){const j=onde(id);if(j===i)return;if(j>=0)f.poderes[j]=f.poderes[i];f.poderes[i]=id;J.som.tocar('encaixa');T.trocou();desenhar()}
  function tirar(i){f.poderes[i]=null;J.som.tocar('volta');T.trocou();desenhar()}
  function poderes(lista,det){
    sel=f.ficha.poderes.includes(sel)?sel:f.poderes.find(Boolean)??f.ficha.poderes[0];
    const vagas=el('div','vagas');vagas.append(el('span','','Seus botões'));
    f.poderes.forEach((id,i)=>{const P=PODERES[id],b=el('button',P?id===sel?'sel':'':'vazio');b.append(ic(P?.icone??'mais'),el('em','',i+1));b.setAttribute('aria-label','Botão '+(i+1)+': '+(P?.nome??'vazio'));naLista(b,()=>{clique();if(P){sel=id;desenhar()}});vagas.append(b)});lista.append(vagas);
    const g=el('div','cartas');for(const id of f.ficha.poderes){
      const P=PODERES[id],b=el('button',(id===sel?'sel ':'')+(P.trancado?'tranca ':'')+(onde(id)>=0?'usa':'')),d=el('div');d.append(el('b','',P.nome),el('small','',P.trancado?'Trancado':`Recarga ${P.recarga} s`));b.append(ic(P.icone),d);if(onde(id)>=0)b.append(el('em','',onde(id)+1));naLista(b,()=>{clique();sel=id;desenhar()});g.append(b)}
    lista.append(g);
    const P=PODERES[sel],h=el('div','topo');h.append(ic(P.icone),el('h4','',P.nome));det[0].append(h,el('p','',P.trancado?`Este ainda está trancado: é só o tutorial. ${f.nome.split(' ')[0]} aprende mais para a frente na história.`:P.texto));
    if(P.trancado)return;
    const n=el('div','notas');for(const [a,v] of [['Recarga',P.recarga+' s'],['Alcance',P.alcance],...(P.precisa?[['Precisa de',ARMAS[P.precisa].nome]]:[])]){const q=el('span',a==='Precisa de'&&!f.tem(P.precisa)?'falta':'');q.append(el('small','',a),el('b','',v));n.append(q)}det[0].append(n);
    const p=el('div','por');p.append(el('span','',onde(sel)>=0?'Está no botão '+(onde(sel)+1)+'. Toque de novo para tirar.':'Colocar no botão'));for(let i=0;i<3;i++){const b=el('button',onde(sel)===i?'sel':'',i+1);b.setAttribute('aria-label','Colocar no botão '+(i+1));tocavel(b,()=>onde(sel)===i?tirar(i):colocar(sel,i));p.append(b)}det[1].append(p);
  }

  // Quem ainda não tem habilidades decididas: a mesma tela, com tudo no lugar e nada revelado.
  function segredos(lista,det){
    sel=typeof sel==='number'?sel:0;const vagas=el('div','vagas');vagas.append(el('span','','Seus botões'));
    f.poderes.forEach((_,i)=>{const b=el('button');b.append(ic('segredo'),el('em','',i+1));b.setAttribute('aria-label','Botão '+(i+1)+': ainda não se sabe');naLista(b,()=>{clique();sel=i;desenhar()});vagas.append(b)});
    const g=el('div','cartas segredo');for(let i=0;i<f.ficha.segredo;i++){const b=el('button',i===sel?'sel':''),d=el('div');d.append(el('b','','???'),el('small','','Recarga ???'));b.append(ic('segredo'),d);naLista(b,()=>{clique();sel=i;desenhar()});g.append(b)}
    lista.append(vagas,g);const h=el('div','topo'),n=el('div','notas');h.append(ic('segredo'),el('h4','','???'));for(const a of ['Recarga','Alcance']){const q=el('span');q.append(el('small','',a),el('b','','???'));n.append(q)}det[0].append(h,el('p','','???'),n);
  }

  // ---------------------------------------------------------------- armas
  const vagaDe=id=>f.ficha.armas.longe.includes(id)?'longe':'perto';
  function equipar(id){const v=vagaDe(id);if(f.acao&&!f.caido)f.largar(0);f.equipar(v,f.armas[v]===id?null:id);J.som.tocar(f.armas[v]?'encaixa':'volta');T.trocou();retrato();desenhar()}
  function armas(lista,det){
    const todas=[...f.ficha.armas.longe,...f.ficha.armas.perto];
    if(!todas.length){const [falta,maos]=f.ficha.semArmas,h=el('div','topo');lista.append(el('p','nada',falta));h.append(ic('punho'),el('h4','','Mãos livres'));det[0].append(h,el('p','',maos));return}
    sel=todas.includes(sel)?sel:f.armas.longe??f.armas.perto??todas[0];
    const g=el('div','cartas armas');for(const id of todas){const A=ARMAS[id],usa=f.tem(id),b=el('button',(id===sel?'sel ':'')+(A.trancado?'tranca ':'')+(usa?'usa':'')),d=el('div');d.append(el('b','',A.nome),el('small','',A.trancado?'Trancada':usa?'Equipada':vagaDe(id)==='longe'?'De longe':'De perto'));b.append(copia(fotoDaArma(id)),d);if(A.trancado)b.append(ic('cadeado','tr'));else if(usa)b.append(el('em','','✓'));naLista(b,()=>{clique();sel=id;desenhar()});g.append(b)}
    lista.append(g,el('p','resumo',`Longe: ${f.armas.longe?ARMAS[f.armas.longe].nome:'nada, só o punho'} · Perto: ${f.armas.perto?ARMAS[f.armas.perto].nome:f.armas.longe==='lancador'?'Lançador':'socos e chutes'}`));
    const A=ARMAS[sel],h=el('div','topo');h.append(el('h4','',A.completo));det[0].append(h,el('small','tipo',A.tipo));
    const q=el('div','barras');['Dano','Alcance','Rapidez'].forEach((n,i)=>{const d=el('div'),u=el('u'),v=el('i');v.style.width=NOTAS[sel][i]*100+'%';u.append(v);d.append(el('span','',n),u);q.append(d)});
    det[0].append(q,el('p','',A.trancado?'Esta ainda está trancada: é só o tutorial. Ela recebe mais para a frente na história.':A.texto));
    if(!A.trancado){const b=el('button','bt'+(f.tem(sel)?'':' forte'),f.tem(sel)?'Tirar':'Equipar');tocavel(b,()=>equipar(sel));det[1].append(b)}
  }
  function desenhar(){
    const lista=raiz.querySelector('.lista-b'),det=[...raiz.querySelector('.detalhe').children],y=lista.scrollTop;lista.textContent=det[0].textContent=det[1].textContent='';for(const b of raiz.querySelectorAll('nav [data-aba]'))b.classList.toggle('sel',b.dataset.aba===aba);
    (aba!=='poderes'?armas:f.ficha.segredo?segredos:poderes)(lista,det);lista.scrollTop=y;det[0].scrollTop=0;
  }

  // Abre para o herói pedido e devolve quando a pessoa fechar.
  B.abrir=(quem,qual='poderes')=>new Promise(ok=>{
    f=quem;aba=qual;sel=null;J.pausado=true;J.som.tocar('clique');
    raiz=el('div');raiz.id='base';raiz.style.setProperty('--cor',f.ficha.css);const p=el('div','painel'),lado=el('aside'),q=el('div','quem'),nav=el('nav');
    q.append(el('b','',f.nome),el('span','',f.ficha.poder));const dito=f.ficha.frase?'“'+f.ficha.frase+'”':f.ficha.sobre;if(dito)q.append(el('p','',dito));lado.append(el('canvas'),q);nav.append(el('h3','','Inventário'));
    for(const [id,n] of [['poderes','Poderes'],['armas','Armas']]){const b=el('button','',n);b.dataset.aba=id;tocavel(b,()=>{if(aba===id)return;clique();aba=id;sel=null;desenhar()});nav.append(b)}
    const x=el('button','fecha','✕');x.setAttribute('aria-label','Fechar o inventário');nav.append(x);const det=el('section','detalhe');det.append(el('div','texto'),el('div','pe'));p.append(lado,nav,el('section','lista-b'),det);raiz.append(p);document.body.append(raiz);
    fechar=()=>{if(!raiz)return;raiz.remove();raiz=fechar=null;J.ui.fechou=performance.now();J.som.tocar('volta');J.pausado=false;ok()};
    tocavel(x,()=>fechar?.());raiz.addEventListener('pointerdown',e=>{if(e.target===raiz)fechar?.()});
    retrato();desenhar();const L2=f.id==='kasumi'?L.armas.falta(['fuzilK','faca']):[];if(L2.length)J.equipe.trazer(L2).then(()=>{if(raiz&&aba==='armas')desenhar()}).catch(()=>{});
  });
  B.fechar=()=>{if(!fechar)return false;fechar();return true};
  Object.defineProperty(B,'aberta',{get:()=>!!raiz});
  B.soltar=()=>{B.fechar();fotos.clear()};
  return B;
}
