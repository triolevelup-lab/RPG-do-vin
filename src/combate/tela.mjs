// A tela do combate: os quadradinhos dos três heróis, o botão de bater, os três poderes, o "+" e a vida
// dos corrompidos. Aqui só se mostra o que a luta diz e se avisa o que o dedo pediu; quem decide é luta.mjs.
import {tocavel} from '../jogo/controles.mjs';
import {ARMAS,PODERES,TIME} from './arsenal.mjs';
import {ICONES} from './icones.mjs';
import {fotografo} from './fotos.mjs';
import {base} from './base.mjs';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},limita=(v,a,b)=>v<a?a:v>b?b:v;
export const desenho=(e,icone)=>{if(e.dataset.ic!==icone){e.dataset.ic=icone;e.style.setProperty('--ic',ICONES[icone])}};
// Só escreve na página quando o número mudou de verdade.
const muda=(e,nome,v)=>{if(e['_'+nome]===v)return false;e['_'+nome]=v;return true};
const LONGE={lancador:'disco',arco:'arco',pistola:'pistola'};
export function telaDeCombate(J){
  const L=J.luta,T={},hud=document.getElementById('hud'),raiz=el('div');raiz.id='combate';raiz.hidden=true;hud.append(raiz);
  const perigo=el('div','perigo'),time=el('div','time'),inimigos=el('div','inimigos'),combo=el('div','combo'),dica=el('div','dica'),mais=el('button','mais'),bate=el('button','bate'),poderes=[0,1,2].map(i=>el('button','pod'));
  combo.append(el('b'),el('span','','golpes'));combo.hidden=dica.hidden=true;mais.append(el('i'));mais.setAttribute('aria-label','Poderes e armas');desenho(mais.firstChild,'mais');
  bate.append(el('i'));bate.setAttribute('aria-label','Bater');for(const [i,b] of poderes.entries()){b.append(el('u'),el('i'),el('b'),el('span'));b.setAttribute('aria-label','Poder '+(i+1))}
  raiz.append(perigo,time,inimigos,combo,dica,mais,...poderes,bate);
  T.raiz=raiz;T.botoes={mais,bate,poderes,time};const F=T.fotos=fotografo(J);T.base=base(J,T);

  // ---------------------------------------------------------------- lugar dos botões
  // O de bater fica no canto, o pulo em cima dele e os três poderes em arco do lado do polegar.
  const pulo=document.getElementById('bPulo');
  function arrumar(){
    if(raiz.hidden)return;const em_pe=innerHeight>innerWidth,u=em_pe?limita(innerWidth/430,.86,1.15):limita(Math.min(innerHeight/270,innerWidth/640),.86,1.42),pe=em_pe?46:0,cx=57*u,cy=63*u+pe,R=79*u;raiz.style.setProperty('--u',u.toFixed(3));
    const por=(b,x,y,l)=>{b.style.right=`calc(env(safe-area-inset-right) + ${(x-l/2).toFixed(1)}px)`;b.style.bottom=`calc(env(safe-area-inset-bottom) + ${(y-l/2).toFixed(1)}px)`;b.style.width=b.style.height=l.toFixed(1)+'px'};
    por(bate,cx,cy,82*u);por(pulo,cx-1*u,cy+80*u,52*u);[204,165,126].forEach((g,i)=>{const a=g*Math.PI/180;por(poderes[i],cx-Math.cos(a)*R*1.02,cy+Math.sin(a)*R*1.02,48*u)});
  }
  addEventListener('resize',arrumar);

  // ---------------------------------------------------------------- toques
  let segura=0,batendo=false;const livre=()=>!raiz.hidden&&L.ligada&&!L.parada&&!J.travado&&!J.pausado&&!J.ui.ocupada;
  const treme=(b,t)=>{b.classList.remove('nao');void b.offsetWidth;b.classList.add('nao');J.som.tocar('nao');if(t)T.dizer(t)};
  T.bater=()=>{if(livre())L.atacar()};
  tocavel(bate,()=>{batendo=true;segura=0;bate.classList.add('preso');T.bater()},()=>{batendo=false;bate.classList.remove('preso')});
  T.usar=i=>{
    if(!livre())return;const f=L.eu,b=poderes[i],id=f.poderes[i],r=L.poder(f,i);if(r==='foi'){b.classList.remove('foi');void b.offsetWidth;b.classList.add('foi');return}
    if(!id)return treme(b,'Botão vazio. Toque no + para escolher um poder.');if(r==='recarga')return treme(b);if(r==='longe')return treme(b,id==='carregado'?'O disco ainda está voltando.':'Chegue mais perto de um inimigo.');if(ARMAS[r])treme(b,`${PODERES[id].nome} precisa de: ${ARMAS[r].nome}. Toque no + para equipar.`);
  };
  poderes.forEach((b,i)=>tocavel(b,()=>T.usar(i)));
  tocavel(mais,()=>{if(livre())T.abrirBase()});
  T.abrirBase=async()=>{batendo=false;L.avisar('base',L.eu);await T.base.abrir(L.eu);T.trocou()};
  const TECLAS={KeyJ:()=>T.bater(),Digit1:()=>T.usar(0),Digit2:()=>T.usar(1),Digit3:()=>T.usar(2),KeyB:()=>{if(livre())T.abrirBase()},Tab:()=>{const V=L.herois,n=V.indexOf(L.eu);for(let k=1;k<V.length;k++){const f=V[(n+k)%V.length];if(!f.caido){escolher(f);break}}}};
  addEventListener('keydown',e=>{const f=TECLAS[e.code];if(!f||e.repeat||raiz.hidden||!livre())return;e.preventDefault();f()});

  // ---------------------------------------------------------------- quadradinhos
  const casas=new Map();
  function escolher(f){if(!livre()||L.eu===f)return;if(f.caido)return treme(casas.get(f).b,f.nome.split(' ')[0]+' já volta.');L.controlar(f)}
  function montarTime(){
    time.textContent='';casas.clear();
    for(const f of L.herois){
      const b=el('button','heroi'),foto=T.cabecas?.get(f.id)??el('canvas'),v=el('u','vida'),t=el('s');v.append(el('i'));b.append(foto,t,v,el('b','',f.nome.split(' ')[0]));b.style.setProperty('--cor',f.ficha.css);b.setAttribute('aria-label','Controlar '+f.nome);
      tocavel(b,()=>escolher(f));time.append(b);casas.set(f,{b,v:v.firstChild,t});
    }
  }
  // Fotografa as cabeças uma vez só, enquanto a tela de carregar ainda está na frente.
  const ROSTO={crane:{alto:.50},reika:{alto:.47,rosto:.125},kasumi:{alto:.47},chefeA:{alto:.50},chefeB:{alto:.50}};
  T.fotografar=()=>{
    guardar();if(T.cabecas)return;T.cabecas=new Map();const f=[[.42,.19,.07],[.27,.13,.46],[.13,.25,.42],[.30,.05,.09],[.22,.07,.36]];
    for(const [i,id] of [...TIME,'chefeA','chefeB'].entries())T.cabecas.set(id,F.pessoa(id,{w:132,h:132,giro:.26,fundo:f[i],rosto:.105,...ROSTO[id]}));F.fim();
  };

  // ---------------------------------------------------------------- inimigos: contagem ou as barras dos chefes
  let pintas=[],barras=[];
  T.comuns=()=>{inimigos.textContent='';barras=[];const V=L.corrompidos.filter(o=>!o.chefe),d=el('div','conta');d.append(el('span','','Corrompidos'));pintas=V.map(o=>{const i=el('i');d.append(i);return [o,i]});inimigos.append(d)};
  T.chefes=()=>{inimigos.textContent='';pintas=[];barras=L.corrompidos.filter(o=>o.chefe).map(o=>{const d=el('div','chefe'),m=el('div'),v=el('u'),r=el('s'),i=el('i');v.append(r,i);m.append(el('b','',o.nome),v);const c=T.cabecas?.get(o.id);if(c)d.append(c);d.append(m);d.style.setProperty('--cor',o.id==='chefeB'?'#b14dff':'#ff3148');inimigos.append(d);return {o,d,i,r,atras:1}})};

  // ---------------------------------------------------------------- dicas e combo
  let dicaT=0;
  T.dizer=(t,s=2.6)=>{dica.textContent='';if(!t){dica.hidden=true;dicaT=0;return}dica.append(...(Array.isArray(t)?t:[t]).map(x=>x instanceof Node?x:document.createTextNode(x)));dica.hidden=false;dica.classList.remove('entra');void dica.offsetWidth;dica.classList.add('entra');dicaT=s};
  T.icone=n=>{const i=el('i','ic');desenho(i,n);return i};
  // Acende um botão para o tutorial mostrar onde tocar.
  T.mostrar=(...nomes)=>{const q={bater:[bate],poderes,mais:[mais],time:[...casas.values()].map(c=>c.b),pulo:[pulo]};for(const k in q)for(const b of q[k])b.classList.toggle('olha',nomes.includes(k))};
  let n=0,nT=0;
  const ouvir=(nome,d)=>{
    if(nome==='trocou')T.trocou();
    if(nome==='feriu'&&d.de&&d.de===L.eu&&d.f.lado!=='heroi'){n++;nT=2.4;if(n>=3){combo.hidden=false;combo.firstChild.textContent=n;combo.classList.remove('pula');void combo.offsetWidth;combo.classList.add('pula')}}
    if(nome==='feriu'&&d.f.lado==='heroi'){const c=casas.get(d.f);if(c){c.b.classList.remove('doi');void c.b.offsetWidth;c.b.classList.add('doi')}}
    if(nome==='caiu'&&d===L.eu){n=0;nT=0;combo.hidden=true}
  };
  T.trocou=()=>{const f=L.eu;if(!f)return;raiz.style.setProperty('--cor',f.ficha.css);for(const [q,c] of casas)c.b.classList.toggle('eu',q===f);
    poderes.forEach((b,i)=>{const P=PODERES[f.poderes[i]];b.classList.toggle('vazio',!P);desenho(b.children[1],P?.icone??'mais');b.children[3].textContent=P?.curto??'';b.setAttribute('aria-label',P?.nome??'Botão vazio')})};

  // ---------------------------------------------------------------- abrir, fechar e cada quadro
  // Os desenhos são pintados de verdade atrás da tela de carregar, no tamanho certo: assim nenhum botão pisca um
  // quadrado branco na primeira troca de ícone.
  let gaveta=null;const guardar=()=>{if(gaveta)return;gaveta=el('div');gaveta.id='gaveta';for(const n in ICONES){const i=el('i');desenho(i,n);gaveta.append(i)}document.body.append(gaveta)};
  T.abrir=()=>{document.body.classList.add('lutando');raiz.hidden=false;arrumar();montarTime();T.trocou();L.ouvintes.add(ouvir);n=nT=0;combo.hidden=dica.hidden=true};
  T.fechar=()=>{raiz.hidden=true;document.body.classList.remove('lutando');batendo=false;L.ouvintes.delete(ouvir);for(const k of ['right','bottom','width','height'])pulo.style[k]='';T.mostrar();time.textContent=inimigos.textContent='';casas.clear();pintas=[];barras=[]};
  T.soltar=()=>{T.fechar();gaveta?.remove();gaveta=null;F.soltar();T.cabecas=null;T.base.soltar()};
  T.passo=dt=>{
    if(raiz.hidden)return;const f=L.eu;if(!f)return;
    if(batendo){segura+=dt;if(segura>.22){segura=.02;T.bater()}}
    const modo=L.modo(),ic=modo==='longe'?LONGE[f.armas.longe]??'punho':'punho';desenho(bate.firstChild,ic);if(muda(bate,'modo',modo))bate.classList.toggle('longe',modo==='longe');
    poderes.forEach((b,i)=>{
      const id=f.poderes[i],P=PODERES[id],r=id?f.recarga[id]??0:0,k=P?Math.ceil(r/P.recarga*60)/60:0;
      if(muda(b,'r',k)){b.firstChild.style.setProperty('--n',k);b.classList.toggle('espera',k>0)}const s=r>0?Math.ceil(r):'';if(muda(b,'s',s))b.children[2].textContent=s;
      const falta=!!(P?.precisa&&!f.tem(P.precisa));if(muda(b,'falta',falta))b.classList.toggle('falta',falta);const usa=id==='absorver'&&!!f.absorve||id==='fantasma'&&f.fantasma>0||id==='foco'&&f.foco>0;if(muda(b,'usa',usa))b.classList.toggle('usa',usa);
    });
    for(const [q,c] of casas){const k=Math.round(q.vida/q.vidaMax*100);if(muda(c.v,'k',k)){c.v.style.transform=`scaleX(${k/100})`;c.b.classList.toggle('fraco',k<30)}const cai=q.caido>0,s=cai?Math.max(1,Math.ceil(q.volta)):'';if(muda(c.t,'s',s))c.t.textContent=s;if(muda(c.b,'cai',cai))c.b.classList.toggle('caiu',cai)}
    for(const [o,i] of pintas)if(muda(i,'v',o.vivo))i.classList.toggle('fora',!o.vivo);
    for(const b of barras){const k=b.o.vida/b.o.vidaMax,q=Math.round(k*250)/250;b.atras+=(k-b.atras)*(1-Math.exp(-dt*(b.atras-k>.002?2.4:9)));if(muda(b.i,'k',q))b.i.style.transform=`scaleX(${q})`;const a=Math.round(b.atras*250)/250;if(muda(b.r,'k',a))b.r.style.transform=`scaleX(${a})`;if(muda(b.d,'m',!b.o.vivo))b.d.classList.toggle('fora',!b.o.vivo);if(muda(b.d,'f',!!b.o.cabeca?.furia))b.d.classList.toggle('furia',!!b.o.cabeca?.furia)}
    const p=f.caido?0:limita((.34-f.vida/f.vidaMax)/.34,0,1);if(muda(perigo,'p',Math.round(p*20)))perigo.style.opacity=(p*.85).toFixed(2);
    if(nT>0&&(nT-=dt)<=0){n=0;combo.hidden=true}
    if(dicaT>0&&(dicaT-=dt)<=0)dica.hidden=true;
  };
  return T;
}
