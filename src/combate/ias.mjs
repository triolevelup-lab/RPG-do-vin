// A cabeça de quem não está sendo controlado: os dois aliados, os corrompidos comuns e os dois chefes.
// Todos usam os mesmos golpes que o jogador vê; aqui só se decide para onde ir, quem acertar e quando.
import {ARMAS} from './arsenal.mjs';
import {atirar,precisaDe,INVESTIR} from './poderes.mjs';
import {limita,curto} from './lutador.mjs';
const R=Math.random,PARADO={x:0,z:0,forca:0};
// Se o caminho reto está fechado, tenta desviar para um dos lados.
function rumo(L,f,x,z,forca,correr){
  const c=f.cabeca,g=Math.atan2(x-f.x,z-f.z),d=Math.hypot(x-f.x,z-f.z);if(d<.12){f.entrada=PARADO;return true}
  const livre=a=>{for(const s of [.45,.95])if(s<d&&!L.colisor.livre(f.x+Math.sin(a)*s,f.z+Math.cos(a)*s,.24))return false;return true};
  let a=g;if(!livre(g)){c.lado??=R()<.5?1:-1;let achou=false;for(const q of [.5,-.5,1,-1,1.5,-1.5,2.1,-2.1])if(livre(g+q*c.lado)){a=g+q*c.lado;achou=true;break}if(!achou)c.lado=-c.lado}else if(R()<.01)c.lado=null;
  f.entrada={x:Math.sin(a),z:Math.cos(a),forca:d<.6?Math.min(forca,.45):forca,correr};return false;
}
// Anda numa direção sem lugar marcado (recuar, abrir espaço): se há parede, vai pelo lado que tem rua.
function solto(L,f,g,forca,correr){
  const q0=f.cabeca.lado??1,livre=a=>L.colisor.livre(f.x+Math.sin(a)*.6,f.z+Math.cos(a)*.6,.24)&&L.colisor.livre(f.x+Math.sin(a)*1.1,f.z+Math.cos(a)*1.1,.24);
  for(const q of [0,.7,-.7,1.4,-1.4]){const a=g+q*q0;if(livre(a)){f.entrada={x:Math.sin(a),z:Math.cos(a),forca,correr};return true}}
  return false;
}
// Quem quer andar e não sai do lugar (encostou em alguém ou numa quina) dá meio segundo de lado e tenta de novo.
function destrava(f,dt){
  const c=f.cabeca,e=f.entrada;if(!c)return;if(c.desvia>0){c.desvia-=dt;f.entrada={x:Math.sin(c.desviaG),z:Math.cos(c.desviaG),forca:.8};return}
  if(!(e.forca>.3)||f.acao||f.preso>0||c.px===undefined||Math.hypot(f.x-c.px,f.z-c.pz)>.16){c.px=f.x;c.pz=f.z;c.parado=0;return}
  if((c.parado+=dt)>.42){c.parado=0;c.desvia=.38;c.desviaG=Math.atan2(e.x,e.z)+(R()<.5?1:-1)*(1.1+R()*.8);c.lado=null}
}
// Quem está dentro de um aviso no chão precisa sair dele, pelo lado mais curto.
export function perigo(L,f,folga=.25){
  for(const p of L.perigos){
    if(p.de.lado===f.lado||p.t>=p.dura)continue;const dx=f.x-p.x,dz=f.z-p.z;
    if(p.tipo==='roda'){const d=Math.hypot(dx,dz);if(d<p.r+folga)return {x:d>.05?dx/d:1,z:d>.05?dz/d:0,p}}
    else{const s=Math.sin(p.g),c=Math.cos(p.g),l=dx*c-dz*s,a=dx*s+dz*c;if(a>-.2&&a<p.comp+.4&&Math.abs(l)<p.larg/2+f.raio+folga){const q=l>=0?1:-1;return {x:c*q,z:-s*q,p}}}
  }
  return null;
}
const perto=(L,f,r)=>{let n=0;for(const o of L.lutadores)if(L.vale(f,o)&&f.distancia(o)<r)n++;return n};
const emTorno=(L,f,a,r)=>{let n=0;for(const o of L.lutadores)if(L.vale(f,o)&&Math.hypot(o.x-a.x,o.z-a.z)<r)n++;return n};

// ---------------------------------------------------------------- aliados
// Luta com quem o jogador está enfrentando ou com quem está batendo no grupo; cada um na distância de que gosta.
const ESTILO={
  crane:{perto:1.05,longe:4.6,foge:0,passo:[3,4],descansa:[.55,1.0],poder:[5.5,8]},
  reika:{perto:1.0,longe:0,foge:0,passo:[3,4],descansa:[.4,.8],poder:[5,7.5]},
  kasumi:{perto:1.2,longe:6.4,foge:2.7,passo:[2,4],descansa:[.35,.7],poder:[5.5,8]}
};
function aliado(L,f,dt){
  const E=ESTILO[f.id],eu=L.eu,c=f.cabeca??={alvoT:0,descansa:.6+R(),golpes:0,poder:3+R()*3,fuga:0,longe:true,modoT:0,trava:0,lado:null};
  c.alvoT-=dt;c.descansa-=dt;c.poder-=dt;c.modoT-=dt;c.fuga-=dt;f.entrada=PARADO;
  if(f.caido||f.morto)return;
  // 1. sai da frente do que vem vindo; quem tem defesa, usa
  const P=perigo(L,f);
  if(P&&!f.absorve&&f.fantasma<=0){
    const defesa=f.id==='reika'?'fantasma':f.id==='crane'?'absorver':null,i=defesa?f.poderes.indexOf(defesa):-1;
    if(i>=0&&!(f.recarga[defesa]>0)&&f.livre()&&P.p.t>P.p.dura*.25&&R()<dt*3){if(L.poder(f,i)==='foi')return}
    if(!solto(L,f,Math.atan2(P.x,P.z),.95,true))f.entrada={x:P.x,z:P.z,forca:.95,correr:true};return;
  }
  // 2. quem enfrentar
  const ruim=!L.vale(f,f.alvo);
  if(ruim||c.alvoT<=0){
    let m=null,p0=1e9;for(const o of L.lutadores){if(!L.vale(f,o))continue;let p=f.distancia(o);if(o===eu?.alvo)p-=1.4;if(o.alvo===f)p-=1.6;if(o.alvo===eu&&o.acao)p-=1.0;
      for(const a of L.herois)if(a!==f&&a!==eu&&a.alvo===o)p+=1.8;if(o===f.alvo)p-=.8;if(p<p0){p0=p;m=o}}
    f.alvo=m;c.alvoT=1.6+R()*1.8;
  }
  const a=f.alvo;
  if(!a){// ninguém por perto: fica junto de quem lidera, sem andar em cima
    const i=L.herois.indexOf(f),g=eu.h.giro+Math.PI+(i%2?.8:-.8),x=eu.x+Math.sin(g)*1.7,z=eu.z+Math.cos(g)*1.7;if(Math.hypot(x-f.x,z-f.z)>.9)rumo(L,f,x,z,Math.hypot(x-f.x,z-f.z)>4?.95:.6,Math.hypot(x-f.x,z-f.z)>4);return;
  }
  const d=f.distancia(a);
  if(!f.livre()){// no meio de um combo: continua enquanto fizer sentido
    if(f.acao?.tipo==='golpe'&&c.golpes>0&&f.quer<=0&&d<2.4&&f.acao.t>f.acao.golpes[f.acao.i].corte[0]){c.golpes--;f.golpear()}return;
  }
  // 3. poder, quando a situação pede
  if(c.poder<=0&&c.descansa<.3){const i=escolher(L,f,a,d);if(i>=0&&L.poder(f,i)==='foi'){c.poder=E.poder[0]+R()*(E.poder[1]-E.poder[0]);c.descansa=.5;return}c.poder=.6}
  // 4. de perto ou de longe
  const arma=f.armas.longe,temLonge=arma&&ARMAS[arma].longe&&!f.copias.longe?.fora;
  if(c.modoT<=0){c.modoT=3+R()*3.5;c.longe=!!E.longe&&!!arma&&(f.id==='kasumi'?R()<.78:R()<.55)}
  if(E.foge&&d<E.foge&&c.longe&&c.fuga<-1.6){c.fuga=.75;c.foge=f.para(a)+Math.PI+(R()-.5)*1.3}
  if(c.fuga>0){if(!solto(L,f,c.foge,.95,true))c.fuga=0;return}
  if(c.longe&&temLonge&&d>2.2){
    const bom=E.longe;if(d>bom+2.4){rumo(L,f,a.x,a.z,.95,true);return}
    if(c.descansa<=0){if(atirar(L,f)){c.golpes=0;c.descansa=E.descansa[0]+R()*(E.descansa[1]-E.descansa[0])+(arma==='arco'?.1:.35);if(R()<.34)c.modoT=Math.min(c.modoT,.2)}return}
    if(d<bom-1.4||L.herois.some(o=>o!==f&&Math.hypot(o.x-f.x,o.z-f.z)<1.0)){const g=f.para(a)+Math.PI+(c.lado??=R()<.5?1:-1)*.9;if(!solto(L,f,g,.6)){c.longe=false;c.modoT=1.6}}
    return;
  }
  if(d>E.perto+a.raio+.35){rumo(L,f,a.x,a.z,d>2.6?.95:.7,d>2.6);return}
  if(c.descansa<=0){c.golpes=E.passo[0]+Math.floor(R()*(E.passo[1]-E.passo[0]+1))-1;c.descansa=E.descansa[0]+R()*(E.descansa[1]-E.descansa[0])+1.1;f.golpear()}
}
function escolher(L,f,a,d){
  const pode=id=>{const i=f.poderes.indexOf(id);return i>=0&&!(f.recarga[id]>0)&&!precisaDe(f,id)?i:-1},grupo=emTorno(L,f,a,2.6);let i;
  if(f.id==='crane'){if(perto(L,f,3.2)>=2&&(i=pode('pisao'))>=0)return i;if(d>2&&d<8.5&&!f.copias.longe?.fora&&(i=pode('carregado'))>=0)return i;if(d<6&&(i=pode('arranque'))>=0)return i;if(a.chefe&&d<3&&(i=pode('pisao'))>=0)return i;if(f.vida<f.vidaMax*.5&&d<2.6&&(i=pode('absorver'))>=0)return i}
  if(f.id==='reika'){if(f.vida<f.vidaMax*.55&&perto(L,f,2.2)&&(i=pode('fantasma'))>=0)return i;if(d<4&&(i=pode('maoFantasma'))>=0)return i;if(grupo>=2&&(i=pode('afundar'))>=0)return i;if(d<6.5&&(i=pode('travessia'))>=0)return i}
  if(f.id==='kasumi'){if((i=pode('foco'))>=0&&R()<.6)return i;if((grupo>=2||a.chefe)&&(i=pode('chuva'))>=0)return i;if(d>3&&(i=pode('perfurante'))>=0)return i;if(d<6&&(i=pode('relampago'))>=0)return i}
  return -1;
}

// ---------------------------------------------------------------- corrompidos comuns
// Rodeiam, esperam a vez e atacam no máximo dois ao mesmo tempo, vindo de lados diferentes.
const VEZES=2;
const naVez=L=>L.corrompidos.filter(o=>o.vivo&&!o.chefe&&(o.cabeca?.modo==='ataca'||o.acao?.tipo==='golpe')).length;
function escolherHeroi(L,f){
  let m=null,p0=1e9;for(const o of L.herois){if(!L.vale(f,o)||o.fantasma>.4)continue;let p=f.distancia(o)+(o===L.eu?-.7:0);for(const q of L.corrompidos)if(q!==f&&q.vivo&&q.alvo===o)p+=1.7;if(f.quemBateu===o&&f.feridoHa<3)p-=1.6;if(p<p0){p0=p;m=o}}
  return m;
}
function comum(L,f,dt){
  const c=f.cabeca??={modo:'espera',alvoT:0,recarga:.8+R()*1.6,t:0,lado:null,volta:R()<.5?1:-1,vai:false,apanhou:0};
  c.alvoT-=dt;c.recarga-=dt;c.t-=dt;f.entrada=PARADO;if(f.morto)return;
  // Quem só apanha perde a paciência: por um tempo não balança mais e parte para cima.
  if(f.acao?.tipo==='dor'&&c.ultima!==f.acao){c.ultima=f.acao;if(++c.apanhou>=4){c.apanhou=0;f.firmeza=f.equilibrio=6;c.raiva=2.6;c.recarga=0;L.fx.raiva(f);L.som('rugido')}}
  if(c.raiva>0&&(c.raiva-=dt)<=0)f.firmeza=f.equilibrio=f.numeros.firmeza;
  if(!f.livre()||f.preso>0){if(f.preso>0&&f.livre()&&L.vale(f,f.alvo)&&f.distancia(f.alvo)<1.3&&c.recarga<=0){INVESTIR.golpe(L,f,'garra',f.alvo);c.recarga=2}return}
  if(!L.vale(f,f.alvo)||f.alvo.fantasma>.4&&R()<dt*2||c.alvoT<=0){f.alvo=escolherHeroi(L,f);c.alvoT=3+R()*3}
  const a=f.alvo;if(!a){if(c.t<=0){c.t=1+R()*1.5;c.g=R()*6.28}f.entrada={x:Math.sin(c.g??0),z:Math.cos(c.g??0),forca:.3};return}
  const d=f.distancia(a);
  // percebe a força se juntando e abre distância
  if(a.carga>.5&&d<3.6&&f.tipo!=='cano'&&!(c.raiva>0)&&c.esquiva!==a.acao){c.esquiva=a.acao;if(R()<.35){c.modo='foge';c.t=.7;c.g=f.para(a)+Math.PI+(R()-.5)}}
  if(c.modo==='foge'){if(c.t>0){f.entrada={x:Math.sin(c.g),z:Math.cos(c.g),forca:.95,correr:true};return}c.modo='espera'}
  if(c.modo==='espera'){
    if(c.recarga<=0&&(naVez(L)<VEZES||c.raiva>0)){c.modo='ataca';c.t=4}
    else{// ronda: anda um arco em volta do alvo, para, encara, anda de novo
      const longe=2.7+(f.linha%2)*.5;if(d>longe+1.6){rumo(L,f,a.x,a.z,f.corre,d>6);return}
      if(c.t<=0){c.vai=!c.vai;c.t=c.vai?.9+R()*.9:.5+R()*.9;if(R()<.3)c.volta*=-1;c.g=Math.atan2(f.x-a.x,f.z-a.z)+c.volta*(.6+R()*.5)}
      if(c.vai){rumo(L,f,a.x+Math.sin(c.g)*longe,a.z+Math.cos(c.g)*longe,f.anda)}return;
    }
  }
  if(c.modo==='ataca'){
    if(c.t<=0){c.modo='espera';c.recarga=.6+R();return}
    const fim=()=>{c.modo='espera';c.recarga=(1.7+R()*1.7)*(c.raiva>0?.4:1);c.t=0};
    if(f.tipo==='bote'&&d>2.2&&d<4.3&&R()<dt*3.4){INVESTIR.golpe(L,f,'bote',a);fim();return}
    const alc=f.tipo==='cano'?1.35:1.0;if(d>alc+a.raio+.12){rumo(L,f,a.x,a.z,f.corre,d>2.4||c.raiva>0);return}
    INVESTIR.golpe(L,f,f.tipo==='cano'?'canada':R()<.5?'garra':'garraE',a);fim();
  }
}

// ---------------------------------------------------------------- os dois chefes
// Ele controla a distância com o fuzil e fecha com a machadinha; ela some, aparece e atira andando.
// Enquanto um ataca de verdade, o outro se reposiciona.
const outro=(L,f)=>L.corrompidos.find(o=>o.chefe&&o!==f&&o.vivo);
function chefe(L,f,dt){
  const A=f.tipo==='chefeA',c=f.cabeca??={t:0,recarga:1.2+(A?0:1),alvoT:0,volta:1,sozinho:false,ultimo:'',vai:false,arma:'longe'};
  c.t-=dt;c.recarga-=dt;c.alvoT-=dt;f.entrada=PARADO;if(f.morto)return;
  if(!c.furia&&f.vida<f.vidaMax*.5&&f.livre()){c.furia=true;f.ritmo=1.16;f.carga=.8;f.auraCor=A?[1,.14,.12]:[.66,.16,1];f.firmeza*=1.3;c.recarga=.4;L.fx.furia(f);L.som('furia');L.tremer(.2);L.avisar('furia',f)}
  if(!f.livre()){if(f.acao?.nome==='machado'&&f.quer<=0&&L.vale(f,f.alvo)&&f.distancia(f.alvo)<2.6&&f.acao.t>f.acao.golpes[f.acao.i].corte[0]&&f.acao.i<3)f.quer=.3;return}
  if(f.preso>0)return;
  if(!L.vale(f,f.alvo)||f.alvo.fantasma>.4||c.alvoT<=0){f.alvo=escolherHeroi(L,f)??f.alvo;c.alvoT=4+R()*3}
  const a=f.alvo;if(!L.vale(f,a))return;const d=f.distancia(a),par=outro(L,f),ocupado=par?.acao&&par.acao.tipo!=='dor';
  if(c.recarga<=0&&!(ocupado&&R()<.6)){
    const fim=t=>{c.recarga=(t+R()*.9)*(c.furia?.72:1)*(par?1:.8);c.t=0};
    if(A){
      if(d<2.2){f.empunharInimigo('perto');INVESTIR.machado(L,f,a);return fim(1.7)}
      if(d<6.2&&c.ultimo!=='investida'&&R()<.55){f.empunharInimigo('perto');c.ultimo='investida';INVESTIR.investida(L,f,a);return fim(1.6)}
      f.empunharInimigo('longe');c.ultimo='rajada';INVESTIR.tiros(L,f,'rajada',a,{k:.55,abre:.10});return fim(1.5);
    }
    if(d<7&&c.ultimo!=='ceifa'&&R()<.62){f.empunharInimigo('perto');c.ultimo='ceifa';INVESTIR.ceifa(L,f,a);return fim(1.5)}
    f.empunharInimigo('longe');c.ultimo='disparos';INVESTIR.tiros(L,f,'disparos',a,{k:.95,abre:.05,cor:[.86,.36,1],comprida:1.1});return fim(1.2);
  }
  // reposiciona: nem colado nem longe demais, sempre andando para um lado
  const bom=A?4.6:5.4;if(c.t<=0){c.t=.9+R()*1.1;c.vai=!c.vai||R()<.5;if(R()<.35)c.volta*=-1;c.g=Math.atan2(f.x-a.x,f.z-a.z)+c.volta*(.5+R()*.5)}
  if(d>bom+2.5)rumo(L,f,a.x,a.z,.95,true);else if(c.vai)rumo(L,f,a.x+Math.sin(c.g)*bom,a.z+Math.cos(c.g)*bom,d<2.4?.95:.55,d<2.4);
}
export function pensar(L,f,dt){decide(L,f,dt);destrava(f,dt)}
function decide(L,f,dt){
  if(f.lado==='heroi')return aliado(L,f,dt);
  if(!f.naLuta){f.entrada=PARADO;return}
  if(f.tonto>0||f.morto){f.entrada=PARADO;return}
  return f.chefe?chefe(L,f,dt):comum(L,f,dt);
}
