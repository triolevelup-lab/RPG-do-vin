// O café: a Luna prepara, entrega a xícara na mão e quem pediu sai bebendo por aí.
import {poseDeJuntas} from '../gente/personagem.mjs';
import {espera} from './interface.mjs';
export const cafes=[
  {id:'canela',nome:'O de sempre: café com canela',pede:'Saindo um café com canela, do jeitinho que você gosta!',gosto:'Canela, espuma e o dia começa direito.'},
  {id:'expresso',nome:'Expresso',pede:'Um expresso bem forte. Alguém dormiu pouco?',gosto:'Forte. Acordei até o cabelo.'},
  {id:'capuccino',nome:'Capuccino',pede:'Capuccino com bastante espuma. Já vai!',gosto:'Fiquei com bigode de espuma, não fiquei?'},
  {id:'lua',nome:'Café Luar, com leite e mel',pede:'O da casa! Leite, mel e um segredinho.',gosto:'Docinho. Qual será o segredo?'}
];
const P=poseDeJuntas;
// braço da xícara: na frente do peito e na boca. A cabeça acompanha o gole.
export const poseXicara={...P({j:{armR:[42,3,-1],forearmR:[7,-110,0]}}),gole:P({j:{armR:[-5,-98,20],forearmR:[55,-50,0],head:[0,-10,0]}}).j,pega:[1,0]};
const estica=P({em:.55,j:{armR:[-25,-84,40],forearmR:[36,-28,0],armL:[0,6,6],forearmL:[0,-22,0],spine:[0,13,0],head:[0,2,0]}});
const mistura=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export async function servir(J,n,cafe){
  // As duas ficam de perfil para a câmera, na ponta do balcão: assim dá para ver a xícara mudar de mão.
  const {h,som,povo,objetos:O}=J,lx=.80,lz=-2.20,ex=lx+1.0,ez=lz+.29;
  n.cena=true;J.foco={x:.3,z:-1.9,y:.8,alto:4.4};
  const eu=J.andarAte(ex+.05,ez+.25,{perto:.12,max:3.5}).then(()=>J.andarAte(ex,ez,{perto:.04,max:1.2})).then(()=>J.virarPara(-Math.PI/2));
  // vai até a máquina e tira o café
  await povo.guiar(n,-1.22,-2.92,{g:0});n.gesto='prepara';som.tocar('cafe');
  const v=setInterval(()=>O.fumaca(-1.2+(Math.random()-.5)*.3,1.56,-2.4),170);await espera(1700);clearInterval(v);som.tocar('louca');
  O.cafe={tipo:cafe.id,resta:1,em:povo.maoDe(n)};n.gesto=null;const naLuna=()=>O.naMao(n,povo.maoDe(n));let segue=naLuna;O.seguir=()=>segue();
  n.tempo=0;n.gesto='entrega';await espera(260);n.tempo=undefined;await povo.guiar(n,lx,-2.95,{anim:'leva'});await eu;J.foco={x:lx+.52,z:lz+.1,y:.80,alto:3.1};await povo.guiar(n,lx,lz,{anim:'leva',g:Math.PI/2});n.tempo=0;n.gesto='entrega';await espera(120);
  // o braço dela estica; o de quem pediu também, e a xícara muda de mão
  h.encenar([P({em:0}),estica,{...estica,em:9}],{entra:.18,sai:.40,segura:true});h.pega=[.2,0];
  await J.animar(.75,k=>{n.tempo=k});await espera(160);
  const minha=()=>O.naMao(h);let k=0;segue=()=>mistura(naLuna(),minha(),k);h.pega=[1,0];
  await J.animar(.28,q=>{k=q});segue=minha;som.tocar('louca');n.falaT=.6;
  h.segurar(poseXicara);const volta=h.soltarPose();await J.animar(.55,k=>{n.tempo=1-k});n.tempo=undefined;n.gesto=null;await volta;
  O.seguir=null;O.cafe.em=null;h.pega=[0,0];J.estado.cafe={tipo:cafe.id,resta:1};
}
// A Luna volta para trás do balcão sem atravessar nada.
export const voltarAoBalcao=async(J,n)=>{await J.povo.guiar(n,.30,-2.95);await J.povo.guiar(n,-2.4,-3.05,{g:0});n.cena=false};
// Beber: apertar e segurar toma tudo; um toque é um golinho.
export function beber(J){
  const b=document.getElementById('bBeber'),O=J.objetos;let preso=false,resto=0,nivel=1,goles=0;const anel=b.querySelector('u');
  const aperta=e=>{e?.preventDefault();if(!O.cafe||J.travado)return;preso=true;resto=Math.max(resto,.62);b.classList.add('preso')},solta=()=>{preso=false;b.classList.remove('preso')};
  b.addEventListener('pointerdown',e=>{b.setPointerCapture?.(e.pointerId);aperta(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,solta);
  addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat)aperta(e)});addEventListener('keyup',e=>{if(e.code==='KeyC')solta()});addEventListener('blur',solta);
  const q={aperta,solta,passo(dt){
    const h=J.h,X=O.cafe,mostra=!!X&&!X.em&&!J.travado&&!J.ui.ocupada&&!J.montada;if(b.hidden===mostra)b.hidden=!mostra;
    if(!X){h.gole=Math.max(0,h.gole-dt*4);return}
    if(!mostra&&!q.tudo){preso=false;resto=0}
    const quer=(preso||resto>0||q.tudo)&&!h.noAr?1:0;resto-=dt;h.gole+=(quer-h.gole)*(1-Math.exp(-dt*7));
    if(h.gole>.86){if(goles<=0){goles=.55;J.som.tocar('gole')}goles-=dt;X.resta=Math.max(0,X.resta-dt*.21);if(J.estado.cafe)J.estado.cafe.resta=X.resta}
    if(Math.abs(nivel-X.resta)>.01){nivel=X.resta;anel.style.setProperty('--n',nivel)}
    if(X.resta<=0&&h.gole>.5){X.resta=0;q.tudo=false;resto=0;preso=false;acabou()}
  }};
  async function acabou(){
    const X=O.cafe,h=J.h;await espera(420);if(O.cafe!==X)return;const p=O.maoDe(h);O.cafe=null;J.estado.cafe=null;h.segurar(null);for(let i=0;i<5;i++)O.fumaca(p[0]+(Math.random()-.5)*.1,p[1],p[2]+(Math.random()-.5)*.1);J.som.tocar('achado');b.hidden=true;
    J.ui.aviso(J.quem==='makoto'?'Café terminado. Quente até o fim.':(cafes.find(c=>c.id===X.tipo)?.gosto??'Uma delícia.'),2600);q.fim?.();
  }
  // antes de pilotar: termina o que falta de uma vez
  q.terminar=()=>new Promise(ok=>{if(!O.cafe)return ok();q.tudo=true;q.fim=()=>{q.fim=null;ok()}});
  return q;
}
// A Luna conhece a Rachel: o de sempre, por conta da casa. O Makoto é vizinho, mas aparece pouco.
export async function conversaLuna(J,n){
  const d=t=>J.ui.falar(n.nome,t,{aoFalar:s=>n.falaT=s+.4}),ela=J.quem!=='makoto';
  if(J.h.z<-2.6&&J.h.x<.4)return d(ela?'Rachel! Aqui atrás é só para quem trabalha. Dá a volta no balcão que eu te atendo.':'Ei, aqui atrás é só para quem trabalha. Dá a volta no balcão que eu te atendo.');
  if(J.objetos.cafe)return d(ela?'Ei, termina esse primeiro! O café não vai fugir.':'Aproveite enquanto está quente.');
  await d(ela?'Oi, Rachel! O de sempre?':'Olha, o vizinho do quinze! Faz tempo, hein? O primeiro é por conta da casa.');
  for(let volta=0;;volta++){
    const i=await J.ui.falar(n.nome,volta?'E o café, vai querer qual?':'Hoje tem estes. Qual vai ser?',{opcoes:[...cafes.map(c=>c.nome),'Conversar','Agora não']});
    if(i===cafes.length){await d('Dizem que em Nova Prime o mar anda brilhando mais forte.');await d('Para lá você vai de ônibus ou de trem. A estação fica descendo a rua daqui.');continue}
    const c=cafes[i];if(!c)break;
    await d(c.pede);await servir(J,n,c);n.g0=Math.PI/2;
    if(ela){await J.diz('Obrigada, Luna! Você salvou a minha manhã.');await d('Por minha conta, como sempre. Cuidado que está quente!')}
    else{await J.diz('Obrigado. O cheiro é muito bom.');await d('Volte quando quiser!')}
    J.foco=null;await J.historia?.pegouCafe();voltarAoBalcao(J,n);J.ui.aviso('Segure o botão da xícara para tomar tudo. Toque para beber aos poucos.',5200);return;
  }
  await d(ela?'Até daqui a pouco. Você sempre volta.':'Tudo bem. A porta fica aberta até tarde.');
}
