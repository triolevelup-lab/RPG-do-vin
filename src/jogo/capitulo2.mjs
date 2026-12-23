// O corte para o Makoto: o dia da Rachel acaba e, na mesma noite, a outra cidade aparece.
// Ele está sentado no banco de vidro da plataforma, mexendo no celular, esperando o trem.
import {poseDeJuntas} from '../gente/personagem.mjs';
import {espera} from './interface.mjs';
import {CICLO} from './trem.mjs';
const LUGAR={x:-.45,z:1.62,y:.43},FRENTE=.60,P=poseDeJuntas;
// Sentado com o celular entre as duas mãos. a e b são os polegares; "olha" ergue ou baixa o rosto.
const sentado=(em,{a=0,b=0,lado=0,olha=0,pende=0,mao=.7,...mais}={})=>P({em,raiz:[0,LUGAR.y-.585,-FRENTE],giro:[0,-2,0],mao,...mais,j:{thighL:[6,-80,0],thighR:[-6,-80,0],shinL:[0,77,0],shinR:[0,79,0],armL:[-6,-32,-3],armR:[6,-32,3],forearmL:[-44,-72+a,0],forearmR:[44,-72+b,0],spine:[0,6,0],head:[lado,11+olha,pende],...mais.j}});
// digita, para, lê, digita de novo: um minuto e meio de movimento pequeno, que recomeça se precisar
const digitando=Array.from({length:260},(_,i)=>{const lendo=i%23>15,k=lendo?0:1;return sentado(i*.24,{a:k*(i%2?-5:1.5),b:k*(i%2?1.5:-5),lado:2.5*Math.sin(i*.21),olha:lendo?-3:1.5*Math.sin(i*.9),pende:2*Math.sin(i*.13)})});
const ergue=(lado,olha=-12)=>[sentado(0),sentado(.55,{lado,olha,j:{spine:[lado*.18,4,0]}}),sentado(30,{lado,olha,j:{spine:[lado*.18,4,0]}})];
export async function comecoDoMakoto(J){
  await J.passarPara('makoto',{cena:'m2plat',chegada:[LUGAR.x,LUGAR.z+FRENTE,0],titulo:'Enquanto isso, em Nova Prime...',etapa:'trem',hora:Math.max(J.estado.hora,20.3),fica:{etapa:'livre',cena:'bytelabAndar',x:8.25,z:-4.30,g:0},
    arruma:(c,h)=>{
      J.trem.guardar(0);J.trem.por(CICLO-30);J.trem.prende(CICLO-13);
      J.semColisao=true;h.livre=false;h.encenar(digitando,{entra:0,segura:true});J.objetos.fone={};J.ui.mostrarHud(false);J.foco={x:LUGAR.x+.12,z:LUGAR.z+.25,y:.30,alto:2.9};
    },depois:()=>esperandoOTrem(J)});
}
async function esperandoOTrem(J){
  // a câmera olha um pouco para baixo dele: a caixa de fala ocupa o terço de baixo da tela
  const {h,ui,som,objetos:O,trem}=J,mira=(x,z,y,alto)=>{J.foco={x,z,y,alto}};
  // um toque de tela de vez em quando, bem baixinho
  let digita=true;(async()=>{while(digita){som.tocar('tecla');await espera(160+Math.random()*420)}})();
  await espera(1700);await J.diz('Último trem para Nexus Prime. Hora de voltar para casa.');
  mira(LUGAR.x+.30,LUGAR.z+.1,.33,3.7);digita=false;h.encenar(ergue(-14),{entra:.35,segura:true});await espera(500);
  await J.diz('Dizem que lá as luzes nunca apagam. Na minha casa, com certeza, não apagam.');
  // o vento do túnel chega antes do trem
  trem.prende(0);if(trem.falta()>11)trem.por(CICLO-1.4);
  h.encenar(ergue(-42,-14),{entra:.3,segura:true});mira(.1,.35,-.12,5.4);await espera(1100);
  await J.diz('O vento mudou. Ele não se vê, mas se sente.');
  while(!trem.aberto())await espera(90);
  // guarda o celular no bolso e levanta
  h.encenar([sentado(0,{lado:-20,olha:-10}),sentado(.35,{olha:-2,j:{armR:[14,-14,-4],forearmR:[36,-52,0]}}),sentado(.75,{olha:4,mao:.5,j:{armR:[4,16,-10],forearmR:[10,-48,0],armL:[0,-20,8],forearmL:[-22,-44,0]}}),sentado(1.15,{olha:-10,j:{armR:[0,-18,-9],forearmR:[24,-44,0],armL:[0,-20,8],forearmL:[-22,-44,0]}})],{entra:.15,sai:.6,segura:true});
  await espera(620);O.fone=null;som.tocar('clique');await espera(420);await h.soltarPose();
  J.semColisao=false;h.livre=true;await J.diz('Hora de ir.');
  trem.guardar(0,false);J.foco=null;ui.mostrarHud(true);J.historia.mostrar();som.tocar('achado');ui.aviso('Agora você está com o Makoto. Entre no trem pela porta aberta.',4600);J.travar(false);
}
