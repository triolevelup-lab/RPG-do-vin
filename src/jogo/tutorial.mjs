// A noite em que a história vira. O Makoto senta ao lado da irmã, a tevê corta para o plantão e, na rua
// destruída, os três agentes enfrentam os corrompidos: é o tutorial de combate. Depois a tela volta ao sofá.
import {quadroLivre} from './interface.mjs';
import {gravar} from './guarda.mjs';
import {sentar} from './historia.mjs';
import {plantao} from './plantao.mjs';
import {COS} from '../nucleo/render.mjs';
import {fala,pausa,quem} from './casa.mjs';
import * as G from '../vida/familia.mjs';
const PI=Math.PI,SOFA=.60;// a quanto do assento fica o pé de quem está sentado
// onde cada um está quando a cena abre: [molde, x, z, olha para, cor, diferença de tamanho]
const HEROIS=[['crane',-.15,2.35,PI],['reika',-1.75,2.95,PI-.25],['kasumi',1.45,3.05,PI+.2]];
const COMUNS=[['comum1',-3.9,-1.5,.35,0,0],['comum2',-1.35,-2.35,.1,1,.02],['comum3',.95,-1.95,0,2,0],['comum1',3.05,-2.3,-.2,3,.05],['comum3',5.1,-1.3,-.45,4,-.03]];
const CHEFES=[['chefeA',1.62,-5.75,-.05],['chefeB',3.30,-5.72,-.25]],POUSO=[[.95,-2.35],[3.55,-2.55]];

export function tutorial(J){
  const {ui,som,luta:L,combate:K,estado:E}=J,P=plantao(J),T={},esperas=new Set(),na=(...e)=>E.quem==='makoto'&&e.includes(E.etapa);
  // espera uma coisa acontecer no jogo, e não no relógio: a pausa para tudo junto. Devolve se aconteceu a tempo.
  const ate=(cond,max=1e9)=>new Promise(ok=>esperas.add({cond,max,ok}));
  T.passo=dt=>{for(const e of esperas){const v=e.cond();if(v||(e.max-=dt)<=0){esperas.delete(e);e.ok(!!v)}}};
  // Tudo o que vem depois do sofá é preparado enquanto a história ainda está em casa.
  T.adiantar=()=>{if(na('sofa','luta'))J.equipe.trazer([...(na('sofa')?P.falta():[]),...L.falta()]).catch(console.error)};

  // ================= no sofá, com a irmã =================
  // O lugar vazio do sofá é o destino desta etapa: o botão ganha outro nome e chama de mais longe.
  T.preparar=c=>{
    if(c.id!=='mkSala')return;const t=c.toques.find(t=>t.acao==='sentar'),{r}=t;
    Object.defineProperties(t,{nome:{get:()=>na('sofa')?'Sentar com ela':'Sofá'},r:{get:()=>na('sofa')?1.15:r},antes:{get:()=>na('sofa')}});
  };
  // Os dois sentados lado a lado e vistos de lado: ela está na frente, então o quadro desce até os ombros dela.
  const noSofa=()=>{J.foco={x:-1.95,z:0,y:(2.44-1.05)/COS,alto:2.1}};
  // sentado, ele vira só o pescoço: positivo é para o lado da câmera, onde ela está
  const virarRosto=(giro,frente=0)=>{const h=J.h,V=h.extra??={neck:[0,0,0],head:[0,0,0]},[a,b,c]=[V.neck[0],V.head[0],V.head[1]];return J.animar(.32,k=>{V.neck[0]=a+(giro*.4-a)*k;V.head[0]=b+(giro*.6-b)*k;V.head[1]=c+(frente-c)*k}).then(()=>{if(!giro&&!frente&&h.extra===V)h.extra=null})};
  const doSofa=J.fazer.sentar;J.fazer.sentar=t=>na('sofa')&&J.cena.id==='mkSala'?comEla(t):doSofa(t);
  async function comEla(t){
    const n=quem(J,'velha');T.adiantar();n.mudo=true;
    await J.sentar(t);J.sentada=false;J.travar(true);J.semRelogio=true;J.salvar();
    n.falando=true;noSofa();n.ato(G.tedio);n.toque(2.4,{...G.hmph,sinal:'sPontos'});await fala(J,n,'Vai me atrapalhar de novo?');
    virarRosto(46,-3);await J.diz('Só vim ver televisão.');
    n.toque(3,{...G.vergonha});await fala(J,n,'...Então fica quieto. E a pipoca fica no meio.');
    // a tevê corta o desenho no meio
    virarRosto(0);som.tocar('plantao');J.canal=1;n.toque(1.4,{...G.assusta,mira:null,sinal:'sSusto'});await pausa(J,.7);
    n.toque(3,{...G.brava,sinal:'sRaiva'});await fala(J,n,'Ei! Bem na melhor parte do meu desen... do meu documentário!');
    n.falando=false;n.ato(G.tedio);await J.diz('Espera. É um plantão.');
    J.foco={x:-5.72,z:-3.22,y:1.16,alto:1.9};await pausa(J,1.15);som.tocar('estatica');await P.tv.chiado(1,420);
    await P.assistir();await T.lutar();
  }

  // ================= a luta =================
  const chefes=()=>L.corrompidos.filter(o=>o.chefe),vivos=q=>L.corrompidos.some(o=>o.vivo&&!!o.chefe===q),foco=(x,z,y,alto)=>{L.foco={x,z,y,alto}};
  const diz=(f,t)=>ui.falar(f.nome,t,{aoFalar:f.h.falar,cru:true});
  // Plano fechado: corta para quem fala, meio de frente e com o queixo erguido. A cabeça fica perto da beira de
  // cima do quadro, porque a caixa de fala ocupa a parte de baixo.
  const plano=(f,alto,lado=0)=>{foco(f.x+lado,f.z,(f.h.chao||0)+1.82*f.h.k+(.08-.5)*alto/COS,alto);J.focoJa()};
  const close=async(f,t,{g=.45,alto=2.0,seg=.35}={})=>{f.calma=true;f.h.extra={neck:[0,-5,0],head:[0,-9,0]};if(g!==null){f.h.levar(f.x,f.z,g);f.virar(g)}plano(f,alto);await pausa(J,seg);await diz(f,t);f.h.extra=null};
  // Enquanto a câmera olha para outro lado, os três se juntam de novo: ninguém fala atrás de um poste.
  const formar=(L_)=>L.herois.forEach((f,i)=>{const [x,z,g]=L_[i];if(f.acao)f.largar(0);f.h.levar(x,z,g);f.h.impulso=null;f.virar(g)});
  T.lutar=async()=>{
    E.etapa='luta';E.montada=false;J.travar(true);J.semRelogio=true;gravar(E);
    await J.irPara('ruinas',null,{modo:'carregar',cima:'TUTORIAL DO CAPÍTULO 1',titulo:'A Primeira Luta',dica:'Três agentes, cinco corrompidos na rua e dois que só observam. Você começa com o Crane.',
      antes:async V=>{P.fim();ui.mostrarHud(true);J.pessoas.soltar(J.h);J.sentada=J.semColisao=false;J.foco=null;J.canal=0;await J.equipe.trazer(L.falta(),{urgente:true,aviso:k=>V.vai(.25+.2*k)})},
      arruma:c=>{L.montar(c,{herois:HEROIS,comuns:COMUNS,chefes:CHEFES});K.fotografar();for(const o of chefes())o.naLuta=false;L.parada=true;for(const f of L.herois)f.calma=true;foco(1.0,-1.6,1.1,6.6);document.body.classList.add('lutando')},
      // a luta corre por conta própria: a troca de mapa não espera por ela
      depois:()=>{luta().catch(e=>{console.error(e);T.voltar()})}});
  };
  async function luta(){
    const [crane,reika,kasumi]=L.herois,conta={bateu:0,tiro:0,poder:0,trocou:0,base:0};
    L.ouvintes.add((n,d)=>{if(n==='feriu'&&d.de===L.eu)conta.bateu++;if(n==='poder'&&d.f===L.eu)conta.poder++;if(n==='trocou')conta.trocou++;if(n==='tiro'&&d===L.eu)conta.tiro++;if(n==='base')conta.base++;
      // ninguém perde o tutorial: se os três caírem, os três levantam
      if(n==='caiu'&&L.herois.every(f=>f.caido))L.depois(1.5,()=>{for(const f of L.herois)if(f.caido){f.levantar(.7);L.fx.levantou(f)}L.controlar(L.herois[0],true);K.dizer('De pé! Eles também estão cansados.',3.2)})});
    // ---- eles chegam
    await pausa(J,1.3);foco(2.45,-4.4,1.5,4.6);await pausa(J,1.5);
    await close(kasumi,'Cinco na rua. E os dois lá atrás não se mexem.',{g:-.35});
    await close(reika,'Estão esperando. Então vamos pela ordem.',{g:.40});
    await close(crane,'Deixe comigo. Eu resolvo.',{g:.25});
    for(const f of L.herois)f.virar(PI);comeca();K.comuns();
    // ---- as dicas entram uma de cada vez e saem assim que a pessoa faz
    const acabou=()=>!vivos(false),dica=async(t,onde,cond,max=15)=>{if(acabou()||cond())return;K.mostrar(...onde);K.dizer(t,max);await ate(()=>cond()||acabou(),max);K.mostrar();K.dizer('');await ate(acabou,1.1)};
    (async()=>{
      const c0={...conta};await dica([K.icone('punho'),'Chegue perto e toque para bater. Segure para não parar.'],['bater'],()=>conta.bateu>c0.bateu+3);
      // quem não tem arma de longe (a Reika) pula esta dica
      const t0=conta.tiro,disco=L.eu.id==='crane';await dica([K.icone(disco?'disco':'arco'),disco?'De longe o botão vira a arma: o disco vai e volta.':'De longe o botão vira a arma dela.'],['bater'],()=>conta.tiro>t0||!L.eu.armas.longe);
      const p0=conta.poder;await dica(['Os três botões em volta são os poderes de quem você controla.'],['poderes'],()=>conta.poder>p0);
      const q0=conta.trocou;await dica(['Toque em um rosto lá em cima para lutar com outra pessoa.'],['time'],()=>conta.trocou>q0);
      const b0=conta.base;await dica([K.icone('mais'),'Aqui fica o inventário: os poderes e as armas de quem você controla.'],['mais'],()=>conta.base>b0,12);
    })().catch(console.error);
    await ate(acabou);K.mostrar();K.dizer('');await pausa(J,1.7);
    // ---- os dois do fundo resolvem descer
    para();const [a,b]=chefes();for(const f of L.herois){if(f.caido)f.levantar(1);f.vida=f.vidaMax;f.tonto=f.preso=0;L.fx.levantou(f)}
    plano(a,3.0,.84);formar([[.55,1.55,PI],[-1.05,2.05,PI-.2],[2.35,2.15,PI+.2]]);await pausa(J,.9);await diz(a,'A Humanidade já não é mais o suficiente.');
    await close(kasumi,'O alvo nunca escapa.',{g:-.40});await close(reika,'O invisível também protege. E eu sou a prova disso.',{g:.40});
    for(const f of L.herois)f.virar(PI);foco(2.0,-3.0,1.15,6.4);J.focoJa();await pausa(J,.7);await Promise.all([a,b].map((f,i)=>desce(f,...POUSO[i],i*.22)));await pausa(J,.45);
    J.cena.clima='chefes';K.chefes();for(const f of [a,b])f.naLuta=true;comeca();K.dizer('Os dois de uma vez! Saia de cima da marca no chão antes do golpe.',5);
    await ate(()=>!vivos(true));E.viu.venceu=true;gravar(E);K.dizer('');J.equipe.trazer(J.punhos.falta()).catch(console.error);J.cena.clima='silencio';som.tocar('venceu');await pausa(J,2.1);
    // ---- acabou
    para();for(const f of L.herois)if(f.caido)f.levantar(1);await pausa(J,.4);formar([[.55,1.55,.3],[-.85,1.85,.5],[1.95,1.95,-.4]]);
    await close(crane,'Pronto. Eu disse que resolvia.',{g:.3,alto:2.5});await close(reika,'Nós resolvemos.',{g:.5});
    await pausa(J,.3);T.voltar();
  }
  // solta todo mundo para lutar, ou para todo mundo para conversar
  function comeca(){for(const f of L.lutadores)f.calma=false;L.parada=false;L.foco=null;K.raiz.hidden?K.abrir():0;J.travar(false)}
  function para(){L.parada=true;J.travar(true);K.mostrar();K.dizer('')}
  // Desce do monte num pulo: corre até a beira, salta e bate no chão com força.
  async function desce(f,x,z,espera){
    if(espera)await pausa(J,espera);f.semColisao=true;f.calma=false;const g=Math.atan2(x-f.x,z-f.z),en=f.guiado={x:Math.sin(g),z:Math.cos(g),forca:.9,correr:true};
    await ate(()=>f.z>-5.25,1.2);en.pular=true;await ate(()=>f.h.noAr,.6);en.pular=false;await ate(()=>!f.h.noAr,1.6);f.guiado=null;f.semColisao=false;
    L.fx.pancada(f,f.x,f.z+.1,2.2);L.tremer(.16);som.tocar('pancada');som.tocar('rugido');
  }

  // ================= de volta ao sofá =================
  T.voltar=async()=>{
    J.travar(true);som.tocar('estatica');await P.tv.chiado(1,520);const s={x:-1.42,z:-2.25,y:.47,g:-PI/2};
    await J.irPara('mkSala',[s.x+Math.sin(s.g)*SOFA,s.z+Math.cos(s.g)*SOFA,s.g],{modo:'porta',quieto:true,titulo:'De volta para casa',
      // Os botões de luta que ficam com o Makoto são preparados aqui, com a tela escura. A luta só sai da memória
      // depois: enquanto se espera, a zona ainda está sendo desenhada.
      antes:async()=>{await J.punhos.preparar();K.soltar();L.soltar();J.h=J.pessoas.atual().h();J.pessoas.soltar(J.h);J.foco=null},
      arruma:(c,h)=>{const p=sentar(SOFA-.02,s.y-.585).at(-1);J.semColisao=true;h.livre=false;h.encenar([{...p,em:0},{...p,em:99}],{entra:0,segura:true});J.canal=1;noSofa()},
      depois:()=>{fim().catch(console.error)}});
  };
  async function fim(){
    const n=quem(J,'velha');n.mudo=true;n.vez=null;n.ato({...G.tedio,corpo:null});for(let i=0;i<2;i++)await quadroLivre();
    await P.tv.chiado(0,620);P.tv.fim();await pausa(J,.7);virarRosto(34,-6);await pausa(J,.4);await J.diz('Nossa...');
    n.falando=true;n.ato(G.canal(n),99);await pausa(J,.45);J.canal=0;som.tocar('tv');await fala(J,n,'Pronto, acabou. Agora fica quieto que o meu documentário voltou.');
    virarRosto(0);n.falando=n.mudo=false;J.familia.voltar(n);J.foco=null;J.semRelogio=false;E.viu.luta=true;J.historia.ir('livre',false);J.ficarSentado();
    J.punhos.apresentar();ui.aviso('Agora os botões de luta são do Makoto também.',4600);ui.aviso('Fim desta parte! A história do Makoto continua na próxima atualização.',6000,true);
  }
  // Quem saiu no meio da luta volta direto para o começo dela.
  T.noMeio=()=>na('luta');T.assistir=P.assistir;T.tv=P.tv;
  return T;
}
