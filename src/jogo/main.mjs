// Project Horizon: monta tudo, troca de mapa e roda cada quadro.
import {render,camera,naTela,SEN,COS} from '../nucleo/render.mjs';
import {equipe} from '../nucleo/equipe.mjs';
import {luzDaHora} from '../nucleo/luz.mjs';
import {ritmo,nitidez} from '../nucleo/ritmo.mjs';
import {medidor} from '../nucleo/medidor.mjs';
import {poseDeJuntas} from '../gente/personagem.mjs';
import {trajes} from '../gente/rachel.mjs';
import {pintarLetreiros} from '../pecas/letreiros.mjs';
import {catalogo,opcoesDoCatalogo} from '../pecas/catalogo.mjs';
import {obra,T} from '../pecas/obra.mjs';
import {carga} from '../mundo/carga.mjs';
import {novaCena} from '../mundo/cena.mjs';
import {lugares,cidades} from '../mundo/lugares.mjs';
import {desenharMapa} from './mapa.mjs';
import {povo} from '../vida/povo.mjs';
import {cidadeViva} from '../vida/cidade.mjs';
import {familia} from '../vida/familia.mjs';
import {controles,tocavel} from './controles.mjs';
import {interface_,espera,quadroLivre} from './interface.mjs';
import {som as fazerSom} from './som.mjs';
import {ler,gravar,novo} from './guarda.mjs';
import {acordar,acoes,sentar,passarPerna,giraNoBanco} from './historia.mjs';
import {objetos} from './objetos.mjs';
import {beber,poseXicara} from './cafe.mjs';
import {roteiro} from './roteiro.mjs';
import {motoDaRachel} from './moto.mjs';
import {jogarCartas} from './trabalho.mjs';
import {elenco as montarElenco} from './elenco.mjs';
import {voz} from './vozes.mjs';
import {comecoDoMakoto} from './capitulo2.mjs';
import {trem as relogioDoTrem} from './trem.mjs';
import {ligarCasa} from './casa.mjs';
import {tutorial as fazerTutorial} from './tutorial.mjs';
import {luta as fazerLuta} from '../combate/luta.mjs';
import {telaDeCombate} from '../combate/tela.mjs';
import {punhos as fazerPunhos} from '../combate/punhos.mjs';

const $=i=>document.getElementById(i),tela=$('tela'),limita=(v,a,b)=>Math.max(a,Math.min(b,v)),curto=a=>Math.atan2(Math.sin(a),Math.cos(a));
const estado=ler(),som=fazerSom(),ui=interface_(som);som.volume(estado.som.m,estado.som.e);
let R;try{R=render(tela)}catch(e){document.body.innerHTML='<p style="padding:30px;font:18px sans-serif;color:#efe9ff">Este navegador não abriu o WebGL2, que desenha o jogo. Tente no Chrome atualizado.</p>';throw e}
const J={estado,som,ui,R,cena:null,h:null,foco:null,travado:true,vivo:false,tempo:0};globalThis.HORIZONTE=J;
const C=carga(R,catalogo,opcoesDoCatalogo),mede=medidor(R,som);mede.ligar(estado.medidor);
const celular=matchMedia('(pointer:coarse)').matches;let nivel=estado.qualidade==='auto'?(celular?1:0):estado.qualidade,cam=null,camX=0,camZ=0,camA=7,viajando=false,area=$('area');
// ---- qualidade: 0 é a mais bonita. No automático o jogo desce um degrau se ficar pesado.
const degraus=[{esc:1,sombra:2048,am:4,brilho:true},{esc:.86,sombra:1536,am:4,brilho:true},{esc:.72,sombra:1024,am:2,brilho:true},{esc:.58,sombra:1024,am:2,brilho:false}];
function medir(){const d=degraus[nivel],q=Math.min(devicePixelRatio||1,2)*d.esc;R.Q.sombra=d.sombra;R.Q.amostras=d.am;R.Q.brilho=d.brilho;R.medir(innerWidth*q,innerHeight*q)}
addEventListener('resize',()=>{medir();if(J.pausado&&cam)desenhar()});medir();
// depois de uma foto fora da tela, volta ao tamanho certo e redesenha
J.medir=()=>{medir();if(J.cena&&cam)desenhar()};
const ctl=controles(area,{acao:()=>agir(),pulo:()=>ui.falando||J.sentada?agir():pular(),menu:()=>pausa(),zoom:d=>{estado.zoom=d===0?(estado.zoom+1)%3:limita(estado.zoom+d,0,2)}});
tocavel($('bAcao'),()=>agir());tocavel($('bMenu'),()=>pausa());tocavel($('bPulo'),()=>J.sentada?agir():pular());
// ---- pulo: vale andando, correndo ou parada
let querPular=0;
function pular(){if(J.travado||J.sentada||J.pausado||ui.ocupada||viajando||J.montada)return;querPular=luta.ligada||punhos.batendo()?.50:.14}
const O=J.objetos=objetos(J),gole=J.beber=beber(J),H=J.historia=roteiro(J);O.alvo=()=>H.alvo();J.trem=relogioDoTrem(J);const moto=J.moto=motoDaRachel(J);
// Quem a gente controla fala com o próprio nome e o próprio jeito.
const E=J.equipe=equipe(),pessoas=J.pessoas=montarElenco(R,estado,E),luta=J.luta=fazerLuta(J),combate=J.combate=telaDeCombate(J),punhos=J.punhos=fazerPunhos(J,combate);
Object.defineProperty(J,'quem',{get:()=>estado.quem});J.nome=()=>pessoas.atual().nome;J.diz=t=>ui.falar(J.nome(),t,{aoFalar:J.h.falar});
{const falar=ui.falar;ui.falar=(quem,texto,op)=>falar(quem==='Rachel'?J.nome():quem,op?.cru?texto:voz(texto,J.quem,estado.hora),op)}
J.travar=v=>{J.travado=v;ctl.travar(v);$('hud').classList.toggle('quieto',v);if(J.h)J.h.livre=!v;if(v){ui.acao('');punhos.parar()}};
J.salvar=()=>{const c=J.cena,h=J.h;if(!c||!h||!J.vivo||c.semSalvar)return;estado.cena=c.id;estado.x=h.x;estado.z=h.z;estado.g=h.giro;estado.montada=!!J.montada;gravar(estado)};

// ---- quem aparece na tela
const festa=(a,c)=>poseDeJuntas({em:0,sorri:1,giro:[0,-4,c],j:{armL:[0,-24,a],forearmL:[0,-24,18],armR:[0,-24,-a],forearmR:[0,-24,-18],head:[0,-8,-c],thighL:[0,-6,4],thighR:[0,-6,-4]}}),FESTA=[festa(126,4),festa(108,-4)];
J.novoCorpo=()=>{const b=pessoas.atual().novoCorpo();b.encenarJa=p=>{b.encenar([{...p,em:0},{...p,em:99}],{entra:.05,segura:true})};return b};
const retratos=new Map(),roupa=id=>pessoas.de('rachel').roupa(id),elenco=()=>pessoas.atual().gente();
function vestir(id){estado.roupa=id;const c=J.cena;if(c&&J.quem==='rachel')c.gente[1].malha=roupa(id)}
let estudio=null;
function retrato(id,w,h,alto,y){// desenha a Rachel sozinha, quase de frente, para o corpo aparecer na proporção certa
  if(!estudio){const s=novaCena('estudio','',{x0:-3,x1:3,z0:-3,z1:3},{dentro:true,fundo:[.33,.25,.56]});s.obra.chao(-5,-6,5,3,0,{cor:[.30,.24,.48],tipo:T.fosco});estudio={fixos:[R.malhaMundo(s.obra.pronta())],pecas:[],gente:[],dentro:true,fundo:s.fundo,luz:R.mapaDeLuz(s.lim,[{x:-1,z:1,r:3,cor:[.6,.5,1],f:.4}],[])};estudio.boneca=pessoas.de('rachel').novoCorpo();estudio.boneca.levar(0,0,.12);for(let i=0;i<50;i++){estudio.boneca.passo({},1/60);estudio.boneca.posar(1/60)}estudio.ossos=R.texturaOssos(estudio.boneca.total,1,estudio.boneca.ossos)}
  const b=estudio.boneca;b.g=b.giro;b.pisca=0;estudio.gente=[{malha:pessoas.de('rachel').cabeca(),ossos:estudio.ossos,lista:[b]},{malha:roupa(id),ossos:estudio.ossos,lista:[b]}];
  const am=R.Q.sombra;R.Q.sombra=1024;R.medir(w,h);R.quadro(estudio,camera(0,y,0,alto,w/h,.15),luzDaHora(11,1,true),{vinheta:0});
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(tela,0,0);R.Q.sombra=am;medir();if(J.cena&&cam)desenhar();return c;
}
// De lado, correndo, parada, pulando e comemorando: viram a bonequinha do jogo 2D do trabalho.
let vazio=null;
J.fotosDeLado=async(w,h,alto,aviso)=>{
  if(!estudio)retrato(estado.roupa,64,64,2,.8);if(!vazio){const s=novaCena('fotos','',{x0:-3,x1:3,z0:-3,z1:3},{dentro:true});s.obra.caixa(0,-60,0,.1,.1,.1,{cor:[0,0,0]});vazio=R.malhaMundo(s.obra.pronta())}
  const G=Math.PI/2-.36,b=J.novoCorpo(),ossos=R.texturaOssos(b.total,1,b.ossos),cena={...estudio,fixos:[vazio],fundo:[.10,.02,1]},[cab,cor]=elenco(),anda={x:Math.sin(G),z:Math.cos(G),forca:1,correr:true},sai={},velho=[R.Q.sombra,R.Q.brilho];
  b.levar(0,0,G);cena.gente=[cab,cor].map(m=>({malha:m.malha,ossos,lista:[b]}));J.parado=true;let feitas=0;
  const passa=(n,en={},v=.2)=>{for(let i=0;i<n;i++){b.passo(en,1/60);b.posar(1/60,v)}},foto=async nome=>{b.g=b.giro;R.Q.sombra=512;R.Q.brilho=false;R.medir(w,h);R.mandarOssos(ossos,b.total,b.ossos);R.quadro(cena,camera(b.x,alto/2-.05,b.z,alto,w/h,.13),luzDaHora(11,1,true),{vinheta:0});const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true}).drawImage(tela,0,0);(sai[nome]??=[]).push(c);[R.Q.sombra,R.Q.brilho]=velho;await aviso?.(++feitas/15)};
  passa(50);await foto('parada');passa(34);await foto('parada');passa(70,anda);
  for(let k=0;k<8;k++){for(let i=0;i<60;i++){const a=b.tec.estado.fase;passa(1,anda);const z=b.tec.estado.fase,q=k/8;if(a<=z?a<q&&z>=q||q===0&&z<a:q>=a||q<=z)break}await foto('corre')}
  passa(1,{...anda,pular:true});passa(11,anda);await foto('pula');passa(7,anda);await foto('pula');passa(12,anda);await foto('cai');passa(60);
  await b.encenarJa(FESTA[0]);passa(30);await foto('festa');await b.encenarJa(FESTA[1]);passa(12);await foto('festa');medir();J.parado=false;return sai;
};
J.escolherRoupa=async()=>J.quem!=='rachel'?undefined:ui.abrir('Guarda-roupa',async(caixa,fecha)=>{
  const g=ui.el('div','roupas');caixa.append(g);
  for(const t of trajes){
    const b=ui.el('button','roupa'+(t.id===estado.roupa?' usa':'')),d=ui.el('div');let v=ui.el('canvas');v.width=300;v.height=400;d.append(ui.el('b','',t.nome),ui.el('small','',t.texto));b.append(v,d);g.append(b);
    b.onclick=()=>{if(t.id===estado.roupa)return fecha();som.tocar('roupa');vestir(t.id);J.salvar();fecha(t.id)};
    quadroLivre().then(async()=>{if(!retratos.has(t.id)){await E.trazer(pessoas.de('rachel').falta(t.id),{urgente:true});for(const x of trajes){if(x.id===t.id)break;while(!retratos.has(x.id))await espera(16)}retratos.set(t.id,retrato(t.id,300,400,2.42,.82))}v.replaceWith(retratos.get(t.id))});
  }
});
J.retratoGrande=async()=>{const j=$('janela'),v=retrato(estado.roupa,560,640,1.02,1.30);v.style.cssText='height:min(343px,58vh);width:auto;aspect-ratio:7/8;border-radius:150px 150px 18px 18px;border:3px solid #9cc0ff;box-shadow:0 0 34px rgba(122,162,255,.7);align-self:start;margin-top:4vh';j.textContent='';j.append(v);j.hidden=false;$('fala').style.zIndex=99};
J.fecharRetrato=()=>{$('janela').hidden=true;$('fala').style.zIndex=''};
J.telefone=()=>ui.abrir('Mensagens',c=>{const t=ui.el('div');t.style.cssText='margin:0 auto 6px;width:210px;height:min(380px,60vh);border-radius:30px;border:6px solid #1a1338;background:linear-gradient(180deg,#2a1f66,#140e38 60%);box-shadow:0 0 26px rgba(140,110,255,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:18px';const h=ui.el('b','',$('relogio').querySelector('b').textContent);h.style.cssText='font-size:38px;font-weight:300';const m=ui.el('p','','Hoje não tenho nenhuma mensagem.');m.style.cssText='margin:0;padding:12px 14px;border-radius:14px;background:rgba(150,125,255,.22);font-size:15px';t.append(h,ui.el('small','',pessoas.atual().completo),m);c.append(t)},{larga:'320px'}).then(()=>J.diz('Hoje não tenho nenhuma mensagem.'));

// ---- pequenos movimentos guiados
const tarefas=new Set();
J.animar=(dura,fn)=>new Promise(ok=>{const t={t:0,dura,fn,ok};tarefas.add(t)});
let guia=null;
J.andarAte=(x,z,{perto=.10,correr=false,max=6}={})=>new Promise(ok=>{J.h.livre=true;guia={x,z,perto,correr,t:max,ok}});
J.virarPara=g=>{const h=J.h,a=h.giro,d=curto(g-a);return J.animar(Math.min(.5,.12+Math.abs(d)*.14),k=>{h.levar(h.x,h.z,a+d*k)})};
J.sentar=async t=>{
  // assento com mesa na frente (s.tras): chega por trás e passa as pernas por cima do banco
  const s=t.lugar??J.cena.sentar,h=J.h,d=s.tras?-.46:.60,y=(s.y??.38)-.585;J.travar(true);await J.andarAte(s.x+Math.sin(s.g)*d,s.z+Math.cos(s.g)*d,{perto:s.tras?.05:.10,max:s.tras?1.4:2.5});J.semColisao=true;h.livre=false;await J.virarPara(s.g);
  await h.encenar(s.tras?(s.tras==='gira'?giraNoBanco:passarPerna)(-d,y):sentar(d+(s.fundo??-.02),y),{entra:.12,sai:.55,segura:true});J.ficarSentado();
  if(s.fala)await J.diz(s.fala);
};
J.ficarSentado=()=>{J.sentada=true;J.travado=false;ctl.travar(false);$('hud').classList.remove('quieto');J.h.livre=false;ui.acao('Levantar','senta')};
async function levantar(){if(!J.sentada)return;J.sentada=false;J.travado=true;await J.h.soltarPose();J.semColisao=false;J.travar(false)}
// Rede de segurança: quem está livre e empurra o analógico tem de sair do lugar. Se uma pose ficou presa
// no corpo, ela é solta; se a pessoa ficou dentro de um móvel, vai para o ponto livre mais perto.
let parada=0,deOnde=[0,0],quisSair=0;
function vigiar(en,dt){
  const h=J.h,c=J.cena;if(J.sentada){quisSair=!J.travado&&!ui.ocupada&&ctl.ler().forca>.35?quisSair+dt:0;if(quisSair>.12){quisSair=0;levantar()}parada=0;return}
  if(!(en.forca>.3)||guia||J.travado||J.montada||ui.ocupada||viajando||h.noAr){parada=0;deOnde=[h.x,h.z];return}
  if(Math.hypot(h.x-deOnde[0],h.z-deOnde[1])>.06){parada=0;deOnde=[h.x,h.z];return}
  parada+=dt;if(parada<.7)return;parada=0;h.livre=true;if(h.encena){h.encena.segura=false;h.encena.t=Math.max(h.encena.t,h.encena.dura)}J.semColisao=false;
  if(c.colisor?.livre(h.x,h.z,.17)===false)for(let r=.15;r<1.6;r+=.15){for(let i=0;i<16;i++){const g=Math.atan2(en.x,en.z)+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8,x=h.x+Math.sin(g)*r,z=h.z+Math.cos(g)*r;if(c.colisor.livre(x,z,.24)){h.levar(x,z,h.giro);return}}}
}

// ---- troca de mapa
const cenaPovo=povo(R,E),viva=cidadeViva(J,cenaPovo);J.povo=cenaPovo;J.viva=viva;const lar=J.familia=familia(J);ligarCasa(J);
const montarCena=(id,op)=>{const c=lugares[id](op);c.id=id;return c};
function abrirCena(id,op,c=montarCena(id,op)){
  if(guia){const ok=guia.ok;guia=null;ok()}
  O.preparar(c);moto.preparar(c);lar.preparar(c);tutorial.preparar(c);C.trocar(c);J.cena=c;c.gente=elenco();c.ab=0;
  if(c.cidade)estado.cidade=c.cidade;viva.entrar(c);J.trem.preparar(c);J.trem.povoar(c);lar.entrar();som.clima(c.clima??(c.dentro?(c.loja?'loja':'casa'):estaNoite()?'noite':'cidade'));J.toque=null;if(J.vivo)H.mostrar();return c;
}
const estaNoite=()=>estado.hora<6||estado.hora>=18.4;
function copiarTela(){const t=$('troca');t.width=tela.width;t.height=tela.height;desenhar();t.getContext('2d').drawImage(tela,0,0);t.style.transition='none';t.style.opacity=1}
function dissolver(ms=420){const t=$('troca');requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.transition=`opacity ${ms}ms`;t.style.opacity=0}))}
// modo: 'porta' escurece, 'zona' dissolve sem parar de andar, 'carregar' mostra a tela de espera
J.irPara=async(id,chegada,{modo='porta',titulo,cima,dica,antes,arruma,depois,quieto}={})=>{
  if(viajando)return;viajando=true;let h=J.h;
  // a família tem corpo de protagonista: se ainda não veio da oficina, espera na tela de carregar
  const falta=lar.faltaEm(id);if(falta.length){const a=antes;modo='carregar';titulo??='Chegando em casa';antes=async L=>{await a?.(L);await E.trazer(falta,{urgente:true,aviso:k=>L.vai(.25+.18*k)})}}
  if(modo==='zona'){
    copiarTela();const x=h.x,z=h.z,g=h.giro,yaw=h.yaw,v=h.vel;abrirCena(id,{});
    const p=J.cena.portas?.find(p=>p.id===chegada);if(p){const [a,b]=p.chega;h.x=p.lado==='n'||p.lado==='s'?limita(x,p.em-(p.larg??1)/2+.3,p.em+(p.larg??1)/2-.3):a;h.z=p.lado==='n'||p.lado==='s'?b:limita(z,p.em-(p.larg??1)/2+.3,p.em+(p.larg??1)/2-.3)}else if(Array.isArray(chegada)){h.x=chegada[0];h.z=chegada[1]}
    h.giro=g;h.yaw=yaw;h.vel=v;mirarJa();dissolver();folga=true;
  }else{
    J.travar(true);let L=null;
    if(modo==='porta'){if(!quieto)som.tocar('porta');await ui.escuro(1,quieto?300:170)}else{await ui.escuro(1,220);L=ui.carregar(titulo??'',false,dica,cima);ui.escuro(0,10);await L.vai(.25)}
    await antes?.(L);h=J.h;await L?.vai(.45);const c=abrirCena(id,{});await L?.vai(.8);
    const p=c.portas?.find(p=>p.id===chegada),q=p?p.chega:typeof chegada==='function'?chegada(c):Array.isArray(chegada)?chegada:c.nasce??[0,0,0];h.levar(q[0],q[1],q[2]??0);h.chao=c.chaoEm?.(q[0],q[1])??0;if(J.montada)moto.parar();arruma?.(c,h);for(let i=0;i<12;i++)h.posar(1/40);
    // escadas e portas do trem: termina de sair andando
    const anda=p?.anda??(q.length>3?[q[3],q[4]]:null);mirarJa();desenhar();await quadroLivre();
    if(L){for(let i=0;i<3;i++){quadro(performance.now(),true);await quadroLivre()}await L.fim()}else ui.escuro(0,240);
    viajando=false;if(depois)await depois();else{if(anda){J.semColisao=true;await J.andarAte(anda[0],anda[1],{max:8});J.semColisao=false}J.travar(false)}
  }
  const c=J.cena;if(c.nome&&(modo!=='zona'||!c.dentro)&&!h.oculto)ui.lugar(c.nome,c.parte??'');viajando=false;c.entrou?.(J);lar.aoEntrar(c);if(!J.travado)J.salvar();
};
// Saídas do mapa: portas, corredores que continuam e a borda da zona.
function verSaidas(){
  const c=J.cena,h=J.h;if(viajando||J.travado)return;
  for(const s of c.saidas)if(h.x>s.x0&&h.x<s.x1&&h.z>s.z0&&h.z<s.z1&&(!J.montada||s.moto||avisarMoto(s))){
    const p=s.porta;if(s.acao){J.travar(true);return s.acao(s)}
    if(p?.so&&p.so!==J.quem){J.travar(true);J.diz(p.so==='makoto'?'Este é o masculino. O meu é o do lado.':'Este é o feminino. O meu é o do lado.').then(()=>J.andarAte(p.chega[0],p.chega[1]+.4,{max:2})).then(()=>J.travar(false));return}
    const [id,cheg]=s.para;if(id==='quarto'||J.quem!=='rachel'||estado.roupa!=='pijama'||!(id==='predio'||s.rua))return J.irPara(id,cheg,{modo:p?.segue||s.zona?'zona':'porta',quieto:!!(p?.fundo||p?.escada)});
    if(!s.avisou){s.avisou=true;J.travar(true);J.diz('Sair de pijama? Nem pensar. Primeiro o guarda-roupa.').then(()=>{J.andarAte(p.chega[0]-.0,p.chega[1]+.35).then(()=>{J.travar(false);s.avisou=false})})}
    return;
  }
  const v=viva.borda?.(h);if(v){const [id,x,z]=v;J.irPara(id,[x,z],{modo:'zona'})}
}

// ---- câmera: para no limite do mapa, como no modelo
function mirar(){
  const c=J.cena,h=J.h,asp=innerWidth/innerHeight,z=[1,.74,1.22][estado.zoom],q=!J.foco&&luta.ligada?luta.camera(asp):null,f=J.foco??q;
  let alto=f?.alto??(c.dentro?limita(4.7/asp,c.alto*.92,9.4):limita(6.9/asp,9.8,14.8))*(c.dentro&&estado.zoom===2?1.08:z);if(f&&asp<1)alto=Math.max(alto,3.1/asp);const larg=alto*asp;
  // pilotando, a câmera olha um pouco adiante
  const fx=J.montada?Math.sin(h.giro)*moto.v*.26:0,fz=J.montada?Math.cos(h.giro)*moto.v*.30:0;
  let x=f?f.x:h.x+fx,v=f?-f.z*SEN+(f.y??.6)*COS:-(h.z+fz)*SEN+(Math.max(h.y,c.dentro?h.y:-.35)+.72)*COS+(c.dentro?0:alto*.10);
  const L=c.lim,m=c.dentro?.9:0,X0=L.x0-m,X1=L.x1+m,V1=c.dentro?2.7*COS-L.z0*SEN+.35:-L.z0*SEN+(f&&!q?14:c.topo??0),V0=-L.z1*SEN-(c.dentro?.55:0);
  x=X1-X0<=larg?(X0+X1)/2:limita(x,X0+larg/2,X1-larg/2);v=V1-V0<=alto?(V0+V1)/2:limita(v,V0+alto/2,V1-alto/2);
  return [x,-v/SEN,alto];
}
function mirarJa(){[camX,camZ,camA]=mirar()}J.focoJa=mirarJa;

// ---- o que dá para tocar agora
const fazer=acoes(J);J.fazer=fazer;const tutorial=J.tutorial=fazerTutorial(J);
function escolherToque(){
  const h=J.h,c=J.cena;J.toque=null;if(J.sentada){ui.acao(J.travado?'':'Levantar','senta');return}
  if(J.montada){const p=moto.pertoDeParar()&&!J.travado&&!viajando&&!ui.ocupada;if(p){J.toque=descer;ui.acao('Descer da moto','moto')}else ui.acao('');return}
  if(J.travado||viajando||ui.ocupada){ui.acao('');return}
  let m=null,d0=9;for(const t of c.toques){if(!t.r||t.quando&&!t.quando())continue;const d=Math.hypot(h.x-t.x,h.z-t.z)/t.r;if(d<1&&d<d0){d0=d;m=t}}
  let n=null,d1=1.25;for(const L of [cenaPovo.lista,lar.lista])for(const p of L){if(p.oculto||p.mudo)continue;const a=curto(Math.atan2(p.x-h.x,p.z-h.z)-h.giro),d=p.dJog+(Math.abs(a)>1.2?.5:0)-(p.longe?p.longe-1.25:0);if(d<d1){d1=d;n=p}}
  if(n&&(!m||!m.antes&&d1<d0*m.r*.8)){J.toque={npc:n};ui.acao('Falar','fala')}else if(m){J.toque=m;ui.acao(m.nome,m.icone??(m.acao==='sentar'?'senta':'mao'))}else ui.acao('');
}
async function agir(){
  if(ui.avancar())return;if(luta.ligada)return combate.bater();if(J.pausado||ui.janelaAberta||viajando||performance.now()-(ui.fechou??-999)<260)return;if(J.sentada)return J.travado?undefined:levantar();
  const t=J.toque;if(!t||J.travado)return;som.tocar('clique');J.travar(true);const h=J.h;
  if(t.npc){await conversar(t.npc);J.travar(false);return}
  if(t.acao==='sentar')return fazer.sentar(t);
  if(t.semGiro){J.travar(false);return t.acao()}
  await J.virarPara(Math.atan2(t.x-h.x,(t.z-(t.fundo??.6))-h.z));
  try{const r=typeof t.acao==='function'?await t.acao(J,t):await fazer[t.acao]?.(t);if(r!=='segue')J.travar(false)}catch(e){console.error(e);J.travar(false)}
}
async function conversar(n){
  const h=J.h;cenaPovo.falarCom(n,true);h.olhar=n;await J.virarPara(Math.atan2(n.x-h.x,n.z-h.z));
  if(n.conversa)await n.conversa(J,n);else for(const f of n.falas)await ui.falar(n.nome,f,{aoFalar:s=>n.falaT=s+.4});
  cenaPovo.falarCom(n,false);h.olhar=null;
}
J.conversar=conversar;

const descer={acao:()=>moto.desmontar(),semGiro:true};
let avisou=0;function avisarMoto(s){if(s.para&&performance.now()-avisou>6000){avisou=performance.now();ui.aviso('De moto não dá para entrar. Estacione aqui fora primeiro.')}return false}
// ---- cada quadro
let antes=0,conta=0,relogioPasso=0,folga=false;const pulso=ritmo(),nitida=nitidez(),VISTA={escala:1},PARADA={x:0,z:0,forca:0},falhou=new Set(),vidaEmVolta=[['cidade',dt=>viva.passo(dt)],['família',dt=>lar.passo(dt)],['moto',()=>moto.barrar()],['mapa',(dt,c)=>{for(const f of c.atualizar)f(dt,J)}],['tutorial',dt=>tutorial.passo(dt)]];
function desenhar(){
  const c=J.cena,v=luta.ligada?luta.treme:0;cam=camera(camX+Math.sin(J.tempo*71)*v*.42,0,camZ+Math.cos(J.tempo*59)*v*.55,camA,innerWidth/innerHeight);const L=luzDaHora(estado.hora,J.tempo,c.dentro);c.luzPropria?.(L);L.canal=J.canal??0;viva.antesDeDesenhar?.(cam,L);
  if(luta.ligada)luta.mandar();else pessoas.atual().mandar();for(const n of lar.lista)n.p.mandar();VISTA.escala=estado.qualidade==='auto'?nitida.escala:1;R.quadro(c,cam,L,VISTA);J.cam=cam;
}
// Um passo de até 1/60 s: aqui a pessoa anda, bate, pula e esbarra nas coisas. Todo quadro tem pelo menos um; o
// que atrasou tem mais, e por isso anda o tempo certo em vez de virar câmera lenta. O dedo é lido em cada um.
let pulou=false,pousou=false,pisou=false;
function passo(dt){
  const c=J.cena,h=J.h;let en=ctl.ler();
  if(guia){const dx=guia.x-h.x,dz=guia.z-h.z,d=Math.hypot(dx,dz);guia.t-=dt;if(d<guia.perto||guia.t<0){const ok=guia.ok;guia=null;en={x:0,z:0};h.livre=!J.travado;ok()}else en={x:dx/d,z:dz/d,forca:guia.correr?.95:limita(d*1.2,.3,.62),correr:guia.correr}}
  else if(J.travado||ui.ocupada||J.sentada)en=PARADA;
  if(J.vivo&&!luta.ligada&&!punhos.batendo())vigiar(en,dt);
  if(querPular>0){querPular-=dt;if(!h.noAr&&!J.travado&&(luta.ligada?luta.solta():punhos.solta())){en={x:en.x,z:en.z,forca:en.forca,correr:en.correr,pular:true};querPular=0}}
  if(luta.ligada)luta.passo(dt,en);
  else if(J.montada&&!moto.ocupada){moto.pilotar(en,dt,c.colisor,c.chaoEm);h.passo({},dt,null,c.chaoEm)}
  else{const col=J.semColisao?null:c.colisor;punhos.mover(en,dt,col,c.chaoEm)||h.passo(en,dt,col,c.chaoEm)}
  if(h.pulou)pulou=true;if(h.pousou)pousou=true;if(h.pisou)pisou=true;
}
function quadro(agora,manual){
  if(!manual){requestAnimationFrame(quadro);if(!pulso.vale(agora))return}
  const d=agora-antes;antes=agora;if(!J.cena||J.parado||J.pausado)return;// quem manda parar é o navegador: página escondida não recebe quadro nenhum
  const inicio=performance.now();if(!manual)mede.quadro(d,conta,nivel,VISTA.escala);if(!manual&&estado.qualidade==='auto'&&nitida.olhar(d,conta)&&nivel<3){nivel++;nitida.zerar();medir()}
  const dt=folga?1/60:limita(d/1000,.001,.10);folga=false;J.tempo+=dt;const c=J.cena,h=J.h;// folga: a demora de trocar de zona não conta como tempo
  if(J.vivo&&!J.semRelogio){const calma=H.devagar();if(!calma||estado.hora<23.4||estado.hora>23.6)estado.hora+=dt/60*(calma?.25:1);if(estado.hora>=24){estado.hora-=24;estado.dia++}ui.relogio(estado.hora,estado.dia)}
  for(const t of tarefas){t.t+=dt;const k=Math.min(1,t.t/t.dura);t.fn(k*k*(3-2*k));if(k>=1){tarefas.delete(t);t.ok()}}
  pulou=pousou=pisou=false;for(let i=0,n=pulso.passos(dt),q=dt/n;i<n;i++)passo(q);
  // daqui para baixo é o que aparece: uma vez por quadro
  if(luta.ligada){luta.mostrar();combate.passo(dt)}else{gole.passo(dt);moto.passo(dt);h.posar(dt,c.dentro?.06:.5);h.g=h.giro}
  punhos.passo(dt);
  if(pulou){som.tocar('pulo');O.poeira(h,4,.55)}if(pousou){som.tocar('pouso');O.poeira(h,9)}O.passo(dt);
  if(pisou)som.tocar(c.dentro?(estado.roupa==='pijama'&&J.quem==='rachel'?'passoMacio':c.passo??'passoMadeira'):'passo');
  for(const p of c.portas??[]){if(!p.folhas)continue;const d=Math.hypot(h.x-p.x,h.z-p.z),q=p.abrir??(p.npc>0||!p.trancada&&!p.cabine&&p.para&&d<1.45?1:0);p.ab=(p.ab??0)+(q-(p.ab??0))*(1-Math.exp(-dt*9));for(const f of p.folhas)f.fase=p.ab*(p.folha==='elevador'||p.folha==='portaVidro'||p.folha==='portaClara'?.46:.94)}
  // um enfeite com defeito não pode parar o jogo: o erro é anotado uma vez e o resto segue
  for(let i=0,k=Math.ceil(dt*20-.02)||1,q=dt/k;i<k;i++)for(const [n,f] of vidaEmVolta)try{f(q,c)}catch(e){if(!falhou.has(n)){falhou.add(n);console.error(n,e)}}
  const [x,z,a]=mirar(),k=1-Math.exp(-dt*(J.foco?2.2:luta.ligada?5.5:7));camX+=(x-camX)*k;camZ+=(z-camZ)*k;camA+=(a-camA)*(1-Math.exp(-dt*(J.foco?2:5)));
  if(J.vivo){if(!luta.ligada){verSaidas();escolherToque()}relogioPasso+=dt;if(relogioPasso>15){relogioPasso=0;if(!J.travado)J.salvar()}if(!c.dentro||c.clima)som.clima(c.clima??(estaNoite()?'noite':'cidade'))}
  if(!viajando||manual)desenhar();
  if(!manual)conta=performance.now()-inicio;
}

// ---- menus
async function pausa(){
  if(!J.vivo||viajando)return;if(combate.base.fechar()||ui.fecharJanela())return;if(ui.falando||J.travado)return;
  J.travar(true);J.pausado=luta.ligada;const v=await ui.abrir('Pausa',(c,fecha)=>{const g=ui.el('div','lista duas');for(const [id,n,f] of [['volta','Continuar',1],...(luta.ligada?[]:[['mapa','Mapa da cidade']]),['ajustes','Configurações'],['titulo',luta.ligada?'Ir para o menu':'Salvar e ir para o menu']]){const b=ui.el('button','bt'+(f?' forte':''),n);b.onclick=()=>fecha(id);g.append(b)}c.append(g)},{larga:'560px'});
  if(v==='mapa')await verMapa();if(v==='ajustes')await ajustes();if(v==='titulo'){J.salvar();location.reload();return}J.pausado=false;J.travar(false);
}
// onde a moto ficou: na rua ou dentro da garagem (aí o mapa marca a porta dela)
function motoNoMapa(m){const e=estado.moto;if(J.quem!=='rachel'||J.montada||!e)return null;if(e.cena==='garagem')return m.zonas.some(z=>z.id==='c1z1')?{x:64+14.75,z:12}:null;return e.x!==null&&m.zonas.some(z=>z.id===e.cena)?{x:e.x,z:e.z}:null}
const verMapa=()=>{const c=J.cena,fora=!!c.zona,m=cidades.find(m=>m.cidade===(fora?c.cidade:estado.cidade??1));return ui.abrir(m.nome,caixa=>{const t=ui.el('canvas');t.width=1500;t.height=m.zonas.some(z=>z.lin)?730:500;desenharMapa(t,m,{...(fora?{aqui:c.id,x:J.h.x,z:J.h.z}:{}),moto:motoNoMapa(m)});const q=ui.el('div','mapa');q.append(t);caixa.append(q);if(fora)q.scrollLeft=(t.clientWidth-q.clientWidth)*limita(J.h.x/(64*(1+Math.max(...m.zonas.map(z=>z.col)))),0,1)},{larga:'1100px'})};
const ajustes=()=>ui.abrir('Configurações',c=>{
  const g=ui.el('div','lista'),linha=(n,e)=>{const l=ui.el('label');l.append(ui.el('span','',n),e);g.append(l)},faixa=(v,fn)=>{const i=ui.el('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=v;i.oninput=()=>fn(+i.value);return i};
  linha('Música',faixa(estado.som.m,v=>{estado.som.m=v;som.volume(v,estado.som.e);gravar(estado)}));linha('Efeitos',faixa(estado.som.e,v=>{estado.som.e=v;som.volume(estado.som.m,v);som.tocar('clique');gravar(estado)}));
  const escolha=(ops,atual,fn)=>{const d=ui.el('div','grupo');for(const [v,n] of ops){const b=ui.el('button','bt'+(v===atual?' sel':''),n);b.onclick=e=>{e.preventDefault();d.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');som.tocar('clique');fn(v);gravar(estado)};d.append(b)}return d};
  linha('Imagem',escolha([['auto','Automática'],[0,'Máxima'],[1,'Alta'],[2,'Leve'],[3,'Bem leve']],estado.qualidade,v=>{estado.qualidade=v;nivel=v==='auto'?(celular?1:0):v;nitida.zerar();medir()}));
  linha('Câmera',escolha([[1,'Perto'],[0,'Normal'],[2,'Longe']],estado.zoom,v=>{estado.zoom=v}));
  linha('Horário',escolha([[7,'Manhã'],[13,'Tarde'],[18,'Entardecer'],[21,'Noite']],-1,v=>{estado.hora=v;ui.relogio(v,estado.dia)}));
  linha('Mostrar FPS',escolha([[false,'Não'],[true,'Sim']],!!estado.medidor,v=>{estado.medidor=v;mede.ligar(v)}));c.append(g);
},{larga:'640px'});
const creditos=()=>ui.abrir('Créditos',c=>{c.append(ui.el('p','','Project Horizon: Echoes of Tomorrow. Mundo, história e personagens criados pelo dono do jogo. Corpos feitos com o Character Engine; cidade, móveis, carros e sons desenhados em código.'))},{larga:'520px'});

// O menu não usa nada em 3D: aparece na hora, e a cidade vai ficando pronta atrás dele.
let letreiros=null;const pintar=()=>letreiros??=(async()=>{try{await Promise.race([document.fonts?.ready,espera(2500)])}catch{}await quadroLivre();await quadroLivre();R.usarLetras(pintarLetreiros())})();
function adiantar(){pintar();E.trazer([...pessoas.atual().falta(estado.comecou?estado.roupa:'pijama'),...cenaPovo.falta(),...(estado.quem==='makoto'?lar.falta():[]),...(punhos.liberado()?punhos.falta():[])]).catch(console.error);tutorial.adiantar()}
// O que não dá para faltar ao entrar num mapa. Sem Worker, espera tudo: melhor do que engasgar jogando.
async function aprontar(roupa,c,vai=()=>{}){
  await pintar();const cena=c?.(),moldes=cena?viva.moldesDe(cena):[],L=[...pessoas.atual().falta(roupa),...(cena?lar.faltaEm(cena.id):[]),...(E.sozinha?cenaPovo.falta():moldes.length?cenaPovo.falta(moldes):[])];
  await Promise.all([R.pronto(),E.trazer(L,{urgente:true,aviso:vai})]);
}
async function abrir(){
  requestAnimationFrame(quadro);
  for(;;){
    const menu=J.pular?null:ui.menu([...(estado.comecou?[['continuar','Continuar',1],['novo','Novo jogo']]:[['novo','Novo jogo',1]]),['ajustes','Configurações'],['creditos','Créditos']]);adiantar();const v=J.pular??await menu;
    if(v==='ajustes'){await ajustes();continue}if(v==='creditos'){await creditos();continue}
    if(v==='novo'&&estado.comecou){const s=await ui.abrir('Começar de novo?',(c,f)=>{c.append(ui.el('p','','A partida salva neste aparelho será substituída.'));const g=ui.el('div','grupo');for(const [r,n] of [[1,'Começar de novo'],[0,'Voltar']]){const b=ui.el('button','bt'+(r?' forte':''),n);b.onclick=()=>f(r);g.append(b)}c.append(g)},{larga:'420px'});if(!s)continue}
    som.ligar();
    if(v==='novo'){
      const {som:s,qualidade:q,medidor:m}=estado;Object.assign(estado,novo(),{som:s,qualidade:q,medidor:m});
      // A manhã é preparada enquanto o cartão e o narrador estão na tela. O quarto também já fica montado e
      // desenhado por baixo da imagem, então quando ela some não falta mais nada.
      const N=ui.narrar({arte:ARTE.rachel,falas:['Mais um dia começa em Nexus Prime.','Lá fora a cidade já acordou faz tempo. Aqui dentro, a Rachel ainda está no quinto sono.']});
      const pronto=aprontar('pijama',null,v=>N.vai(.05+.75*v));pronto.catch(()=>{});
      await ui.escuro(1,0);J.h=pessoas.atual().h();await Promise.all([ui.fecharMenu(),N.imagem()]);await ui.cartao('CAPÍTULO 1','Uma nova manhã');N.comeca();
      await pronto;N.vai(.82);await quadroLivre();abrirCena('quarto');vestir('pijama');J.semRelogio=true;N.vai(.92);for(let i=0;i<6;i++)await quadroLivre();N.vai(1);
      await N.passou;await N.fim();J.vivo=true;await acordar(J);J.semRelogio=false;
    }else if(tutorial.noMeio()){
      // parou no meio da luta: ela recomeça, sem passar pela casa
      J.h=pessoas.atual().h();const fechou=ui.fecharMenu();await pintar();await R.pronto();J.vivo=true;await tutorial.lutar();await fechou;
    }else{
      // a tela de carregar já está pronta por baixo do menu; o trabalho anda enquanto ele some
      const L2=ui.carregar('Voltando para a cidade'),fechou=ui.fecharMenu();await L2.vai(.08);await quadroLivre();
      let id=estado.cena,c;if(!lugares[id]){id='quarto';estado.x=null}J.h=pessoas.atual().h();await aprontar(estado.roupa,()=>c=montarCena(id),k=>L2.vai(.15+.5*k));if(punhos.liberado())await punhos.preparar(k=>L2.vai(.65+.1*k));abrirCena(id,{},c);const n=c.nasce??[0,0,0];J.h.levar(estado.x??n[0],estado.z??n[1],estado.g??n[2]);mirarJa();J.vivo=true;if(estado.montada&&estado.moto?.cena===id&&J.quem==='rachel')moto.jaMontada();else if(estado.cafe){O.cafe={...estado.cafe,em:null};J.h.segurar(poseXicara)}H.mostrar();await L2.vai(.8);for(let i=0;i<3;i++){quadro(performance.now(),true);await quadroLivre()}await fechou;await L2.fim();ui.mostrarHud(true);J.travar(false);ui.lugar(c.nome,c.parte??'');lar.aoEntrar(c);
    }
    break;
  }
}
// A história passa para outro protagonista, com tela de carregar. Só a história chama isto: o jogador
// não escolhe quem controla. "fica" guarda onde a outra pessoa ficou, para quando a história voltar a ela.
J.passarPara=async(id,{cena,chegada,titulo,etapa,hora,fica,arruma,depois})=>{
  const h=J.h,ela={quem:estado.quem,cafe:null,...fica},p=pessoas.de(id);
  await J.irPara(cena,chegada,{modo:'carregar',titulo,antes:async L=>{
    await E.trazer(p.falta(),{urgente:true,aviso:k=>L.vai(.25+.18*k)});
    pessoas.soltar(h);J.sentada=J.semColisao=false;J.foco=null;O.cafe=null;O.fone=null;O.seguir=null;
    estado.outro=ela;estado.quem=id;estado.etapa=etapa;estado.cafe=null;estado.hora=hora;
    J.h=p.h();pessoas.soltar(J.h);
  },arruma,depois});H.mostrar();J.salvar();adiantar();
};
J.fimDoExpediente=()=>comecoDoMakoto(J);
J.jogarCartas=(t,d)=>jogarCartas(J,t,d);J.pulo=pular;J.quadro=quadro;J.abrirCena=abrirCena;J.vestir=vestir;J.mirarJa=mirarJa;J.levantar=levantar;J.agir=agir;J.carga=C;J.nivel=()=>nivel;
addEventListener('visibilitychange',()=>{som.pausar(document.hidden);if(document.hidden)J.salvar()});addEventListener('pagehide',()=>J.salvar());
// A placa de vídeo do celular pode desligar o desenho (ao trocar de aplicativo, por exemplo). A partida é
// salva e a página recarrega; se o aplicativo não deixar recarregar sozinho, aparece um botão.
let caiu=false;function semImagem(e){e?.preventDefault?.();if(caiu)return;caiu=true;J.salvar();ui.aviso('A imagem reiniciou. Recarregando...');setTimeout(()=>location.reload(),900);
  setTimeout(()=>ui.abrir('A imagem parou',(c,f)=>{const b=ui.el('button','bt forte','Abrir de novo');b.onclick=()=>f(1);c.append(ui.el('p','','A sua partida está salva. Toque para continuar de onde parou.'),b)},{larga:'440px'}).then(()=>location.reload()),4200)}
tela.addEventListener('webglcontextlost',semImagem);setInterval(()=>{if(J.vivo&&R.perdida())semImagem()},2500);
// Se a abertura falhar, isso tem de aparecer na tela, com saída: um menu que não responde não diz nada.
abrir().catch(async e=>{
  console.error(e);const c=ui.abrir('O jogo não conseguiu abrir',(c,f)=>{const b=ui.el('button','bt forte','Tentar de novo');b.onclick=()=>f(1);c.append(ui.el('p','','A sua partida continua salva. O erro foi: '+(e?.message??e)),b)},{larga:'440px'});
  await c;location.reload();
});
