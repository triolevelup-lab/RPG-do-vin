// O começo do jogo e tudo que a Rachel comenta quando mexe nas coisas de casa.
import {poseDeJuntas} from '../gente/personagem.mjs';
import {trajes} from '../gente/rachel.mjs';
import {CAMA} from '../mundo/apartamento.mjs';
import {espera} from './interface.mjs';
import {pegarOnibus} from './viagem.mjs';
import {trabalhar} from './trabalho.mjs';
const P=poseDeJuntas,R='Rachel';
// Deitada de lado, de frente para a câmera; a raiz do corpo fica na beira da cama.
const base=[CAMA.x+.10,CAMA.z+.98];
const deita=(em,mais={})=>P({em,raiz:[-.18,-.085,-.80],giro:[0,-34,86],fecha:1,mao:.4,...mais,j:{thighL:[0,-34,-4],thighR:[0,-20,4],shinL:[0,48,0],shinR:[0,34,0],armL:[0,-52,-30],forearmL:[0,-62,0],armR:[0,-46,34],forearmR:[0,-88,0],spine:[0,6,-2],head:[0,8,-6],...mais.j}});
const sentaCama=(em,mais={})=>P({em,raiz:[0,-.125,-.36],giro:[0,2,0],mao:.3,...mais,j:{thighL:[-6,-76,0],thighR:[6,-76,0],shinL:[0,72,0],shinR:[0,72,0],armL:[0,-6,10],forearmL:[0,-24,0],armR:[0,-6,-10],forearmR:[0,-24,0],...mais.j}});
export const sentar=(d=.42,y=-.205)=>[P({em:0}),P({em:.55,raiz:[0,-.10,-.14],giro:[0,16,0],j:{thighL:[-3,-58,0],thighR:[3,-58,0],shinL:[0,60,0],shinR:[0,60,0],armL:[0,-24,6],armR:[0,-24,-6],forearmL:[0,-20,0],forearmR:[0,-20,0]}}),P({em:1.05,raiz:[0,y,-d],giro:[0,-4,0],mao:.35,sorri:.4,j:{thighL:[-5,-80,0],thighR:[5,-80,0],shinL:[0,78,0],shinR:[0,78,0],armL:[0,-20,7],armR:[0,-20,-7],forearmL:[-22,-44,0],forearmR:[22,-44,0],spine:[0,4,0],head:[0,3,0]}}),P({em:1.5,raiz:[0,y,-d],giro:[0,-7,0],mao:.35,sorri:.5,j:{thighL:[-5,-80,0],thighR:[7,-83,0],shinL:[0,76,0],shinR:[0,80,0],armL:[0,-18,9],armR:[0,-18,-9],forearmL:[-26,-46,0],forearmR:[26,-46,0],spine:[0,4,0],head:[0,1,0]}})];
// Banco comprido de mesa: ela chega por trás, passa uma perna, depois a outra, e senta de frente para a mesa.
export const passarPerna=(d=.46,y=-.145)=>[P({em:0}),P({em:.32,raiz:[.05,.0,.05],giro:[0,-5,-5],mao:.45,j:{thighR:[6,-94,0],shinR:[0,96,0],thighL:[-2,2,0],shinL:[0,5,0],armL:[0,-8,30],armR:[0,-14,-30],forearmL:[0,-26,0],forearmR:[0,-30,0],spine:[0,8,5],head:[0,10,0]}}),
  P({em:.66,raiz:[.02,-.045,d*.62],giro:[0,8,-2],mao:.45,j:{thighR:[6,-54,0],shinR:[0,34,0],thighL:[-4,30,0],shinL:[0,16,0],armL:[0,-18,24],armR:[0,-12,-24],forearmL:[0,-34,0],forearmR:[0,-30,0],spine:[0,8,2],head:[0,12,0]}}),
  P({em:1.02,raiz:[-.02,-.03,d-.04],giro:[0,10,4],mao:.4,j:{thighR:[6,-52,0],shinR:[0,56,0],thighL:[-6,-104,0],shinL:[0,108,0],armL:[0,-24,18],armR:[0,-20,-20],forearmL:[0,-40,0],forearmR:[0,-38,0],spine:[0,8,-3],head:[0,10,0]}}),
  ...[1.42,1.9].map((em,i)=>P({em,raiz:[0,y,d],giro:[0,-4+i*2,0],mao:.35,sorri:.4+.1*i,j:{thighL:[-5,-80,0],thighR:[5,-80,0],shinL:[0,78,0],shinR:[0,78,0],armL:[0,-34,8],armR:[0,-34,-8],forearmL:[-30,-50,0],forearmR:[30,-50,0],spine:[0,5,0],head:[0,4,0]}}))];
// Banquinho de balcão: senta de lado e gira de frente para o balcão junto com o assento.
export const giraNoBanco=(d=.46,y=-.075)=>[P({em:0}),P({em:.30,raiz:[.04,-.03,d*.45],giro:[-38,6,0],j:{thighR:[4,-46,0],shinR:[0,52,0],thighL:[-3,4,0],shinL:[0,10,0],armL:[0,-10,18],armR:[0,-18,-18],forearmL:[0,-24,0],forearmR:[0,-24,0],spine:[0,8,0]}}),
  P({em:.66,raiz:[0,y+.03,d-.02],giro:[-62,2,0],mao:.35,j:{thighL:[-6,-74,0],thighR:[6,-84,0],shinL:[0,58,0],shinR:[0,84,0],armL:[0,-14,16],armR:[0,-14,-16],forearmL:[0,-34,0],forearmR:[0,-34,0],spine:[0,6,0],head:[24,2,0]}}),
  ...[1.25,1.7].map((em,i)=>P({em,raiz:[0,y,d],giro:[0,-4+i*2,0],mao:.35,sorri:.4+.1*i,j:{thighL:[-6,-80,0],thighR:[6,-80,0],shinL:[0,74,0],shinR:[0,74,0],armL:[0,-34,8],armR:[0,-34,-8],forearmL:[-30,-50,0],forearmR:[30,-50,0],spine:[0,5,0],head:[0,4,0]}}))];
export async function acordar(J){
  const {h,ui,som}=J,cob=J.cena.coberta;cob.x=CAMA.x+.44;cob.sx=cob.sy=1;J.travar(true);ui.mostrarHud(false);h.levar(base[0],base[1],0);h.piso=.44;
  const dormindo=[deita(0),deita(2.2,{j:{spine:[0,9,-2]}}),deita(4.4),deita(6.6,{j:{spine:[0,9,-2]}}),deita(60)];
  h.encenar(dormindo,{entra:0,segura:true});J.foco={x:CAMA.x+.7,z:CAMA.z+.4,alto:4.3};J.focoJa();
  for(let i=0;i<40;i++)h.posar(1/30);
  await ui.escuro(0,900);await espera(1500);som.tocar('despertar');await espera(1100);
  h.encenar([deita(0),deita(.5,{fecha:.35}),deita(.8,{fecha:.9}),deita(1.3,{fecha:.25,j:{head:[0,2,-4]}}),deita(30,{fecha:.3,j:{head:[0,2,-4]}})],{entra:.2,segura:true});
  await ui.falar(R,'Hmm... já é de manhã?',{aoFalar:h.falar});
  h.encenar([deita(0,{fecha:.3}),deita(.6,{fecha:1,giro:[0,-20,88],j:{head:[0,16,-10],thighL:[0,-50,-4],shinL:[0,64,0]}}),deita(30,{fecha:1,giro:[0,-20,88],j:{head:[0,16,-10],thighL:[0,-50,-4],shinL:[0,64,0]}})],{entra:.3,segura:true});
  await ui.falar(R,'*bocejo* Mais cinco minutinhos... não.',{aoFalar:h.falar});
  // levanta: puxa a coberta para o pé da cama e só então tira as pernas de baixo dela
  J.animar(.85,k=>{const e=1-(1-k)**2.6;cob.x=CAMA.x+.44+.30*e;cob.sx=1-.62*e;cob.sy=1-.25*k});J.animar(1.6,k=>{h.piso=.44*(1-Math.max(0,k*1.45-.45))});
  h.encenar([deita(0,{fecha:.6}),deita(.45,{fecha:.6,giro:[0,-26,80],j:{armL:[0,-30,-6],forearmL:[0,-34,0],spine:[0,12,-2],head:[0,14,-6]}}),P({em:1.10,raiz:[-.10,.02,-.62],giro:[-8,-12,34],fecha:.5,j:{thighL:[-20,-62,0],thighR:[-14,-56,0],shinL:[0,56,0],shinR:[0,50,0],armL:[0,-10,26],forearmL:[0,-30,0],armR:[0,8,-34],forearmR:[0,-14,0],head:[6,6,-10]}}),sentaCama(1.70,{fecha:.4,j:{head:[0,16,0],spine:[0,9,0]}}),sentaCama(40,{fecha:.35,j:{head:[0,14,0],spine:[0,8,0]}})],{entra:.15,segura:true});
  J.foco={x:base[0]+.3,z:base[1]-.2,alto:4.5};await espera(1850);
  await ui.falar(R,'Preciso levantar. O dia não vai começar sozinho.',{aoFalar:h.falar});
  // espreguiça
  h.encenar([sentaCama(0,{fecha:.35,j:{head:[0,14,0]}}),sentaCama(.7,{fecha:1,giro:[0,-8,0],j:{armL:[0,-28,118],forearmL:[0,-34,30],armR:[0,-28,-118],forearmR:[0,-34,-30],head:[0,-16,4],spine:[0,-8,0]}}),sentaCama(1.7,{fecha:1,giro:[0,-10,0],j:{armL:[0,-30,126],forearmL:[0,-26,20],armR:[0,-30,-126],forearmR:[0,-26,-20],head:[0,-18,-5],spine:[0,-9,3]}}),sentaCama(2.3,{sorri:.4}),sentaCama(2.5,{sorri:.4})],{entra:.15,segura:true});
  await espera(2350);
  await ui.falar(R,'Vamos lá, Rachel.',{aoFalar:h.falar});
  h.encenar([sentaCama(0),P({em:.35,raiz:[0,-.12,-.20],giro:[0,26,0],j:{thighL:[-4,-78,0],thighR:[4,-78,0],shinL:[0,66,0],shinR:[0,66,0],armL:[0,-30,6],armR:[0,-30,-6],forearmL:[0,-22,0],forearmR:[0,-22,0]}}),P({em:.85,j:{armL:[0,2,5],armR:[0,2,-5],forearmL:[0,-12,0],forearmR:[0,-12,0]}})],{entra:.1,sai:.35});
  await espera(1250);h.piso=0;J.foco=null;await J.andarAte(base[0]+1.0,base[1]+.45);await J.virarPara(0);
  await ui.falar(R,'Ahh... hora de começar o dia.',{aoFalar:h.falar});
  J.estado.comecou=true;J.historia.ir('vestir',false);J.travar(false);ui.mostrarHud(true);ui.lugar('Quarto da Rachel','Residencial Eclipse, 12º andar');J.salvar();
  setTimeout(()=>ui.aviso('Melhor trocar o pijama no guarda-roupa antes de sair.',4200),1500);
}
const sorteia=L=>L[Math.floor(Math.random()*L.length)];
const dizer=(J,L)=>async()=>{for(const t of [].concat(typeof L==='function'?L(J):sorteia(L)))await J.ui.falar(R,t,{aoFalar:J.h.falar})};
// Elevador: entra, vira, a porta fecha e o jogo carrega a rua. Subir é o caminho inverso.
const cabine=J=>J.cena.portas.find(p=>p.cabine);
export async function descer(J){
  const {h,ui,som}=J;if(J.estado.roupa==='pijama'){await ui.falar(R,'De pijama no elevador? Não, não, não. Primeiro o guarda-roupa.',{aoFalar:h.falar});return}
  await entrarNaCabine(J);await J.irPara('c1z1','predio',{modo:'carregar',titulo:'Descendo para a rua',depois:()=>J.viva.sairDoPredio()});return 'segue';
}
// De frente para a porta do elevador: ela abre, a pessoa entra, vira e a porta fecha.
async function entrarNaCabine(J){
  const {h,som}=J,p=cabine(J);J.travar(true);som.tocar('elevador');await espera(500);p.abrir=1;await espera(650);J.semColisao=true;await J.andarAte(p.x,p.z+.7);await J.andarAte(p.x,p.z-.85);h.livre=false;await J.virarPara(0);p.abrir=0;await espera(850);J.semColisao=false;
}
// Chega em outro andar já dentro da cabine e sai andando.
const viajar=(J,id,titulo)=>J.irPara(id,c=>{const p=c.portas.find(p=>p.cabine);return [p.x,p.z-.85,0]},{modo:'carregar',titulo,depois:async()=>{const p=cabine(J);J.semColisao=true;J.som.tocar('elevador');await espera(450);p.abrir=1;await espera(600);await J.andarAte(p.x,p.z+1.3);p.abrir=0;J.semColisao=false;J.travar(false)}});
export async function subir(J){
  if(J.quem!=='rachel'){// quem não mora aqui lê a placa e volta para a calçada
    const h=J.h;J.travar(true);await J.diz('Residencial Eclipse. Não conheço ninguém que more aqui.');if(J.cena.zona)await J.andarAte(h.x,h.z+1.1,{max:2});J.travar(false);return;
  }
  await viajar(J,'elevador','Subindo para o 12º andar');return 'segue';
}
// O elevador da Bytelab liga o saguão ao andar dela.
export async function elevadorByte(J){
  if(J.quem!=='rachel'){await J.diz('O elevador só abre com crachá.');return}
  const sobe=J.cena.id==='bytelabElevador';await entrarNaCabine(J);await viajar(J,sobe?'bytelabAndar':'bytelabElevador',sobe?'Subindo para o 9º andar':'Descendo para o saguão');return 'segue';
}
// Lavar as mãos: braços à frente, esfregando debaixo da água.
const esfrega=(em,k)=>P({em,giro:[0,9,0],mao:.7,j:{armL:[0,-36,8],armR:[0,-36,-8],forearmL:[-40,-34+k,0],forearmR:[40,-34-k,0],spine:[0,8,0],head:[0,15,0]}});
async function lavarMaos(J){J.som.tocar('agua');await J.h.encenar([P({em:0}),esfrega(.4,9),esfrega(.62,-9),esfrega(.84,9),esfrega(1.06,-9),esfrega(1.28,9),esfrega(1.5,-9),esfrega(1.75,0),P({em:2.1})],{entra:.15,sai:.25});J.som.tocar('achado');J.ui.aviso('Mãos limpinhas.')}
export function acoes(J){
  const diz=(...L)=>dizer(J,L),som=n=>J.som.tocar(n);
  return {
    async guardaRoupa(){const v=await J.escolherRoupa();if(v)await J.ui.falar(R,{horizonte:'Minha jaqueta de sempre. Agora sim, pareço eu.',neon:'Linhas de luz e tênis novo. Quem apagar a rua, eu ilumino.',moletom:'Confortável. Quentinho. Perfeito.',pijama:'De volta ao pijama. Ninguém precisa saber.'}[v],{aoFalar:J.h.falar});await J.historia.trocouRoupa()},
    espelho:async()=>{await J.retratoGrande();const L={horizonte:['Jaqueta no lugar, cabelo... quase no lugar. Está ótimo.','Olhos dourados, cabelo indomável. Bom dia para mim.'],neon:['Uau. Eu até brilho no escuro.'],moletom:['Um dia de moletom é um bom dia.'],pijama:['Esse cabelo acordou antes de mim.','Bom dia, espelho. Nem uma palavra sobre o cabelo.']};await J.ui.falar(R,sorteia(L[J.estado.roupa]),{aoFalar:J.h.falar});J.fecharRetrato()},
    computador:diz('Vinte e sete abas abertas. Cada uma é uma promessa.','Nenhum projeto para hoje. Estranho... e ótimo.'),cama:diz('Se eu deitar agora, só levanto amanhã.','Minha cama é a melhor invenção desta cidade.'),janela:diz('A cidade nunca para. Olha só esses carros lá no alto.'),
    pia:async()=>{som('agua');await dizer(J,['Água gelada. Agora acordei de verdade.','Rosto lavado, dia novo.'])()},chuveiro:async()=>{som('agua');await dizer(J,['Mais tarde eu tomo um banho bem demorado.'])()},banheira:diz('Banheira, vela, música. Fica para hoje à noite.'),
    espelhoVisita:diz('O banheiro das visitas é mais chique que o meu. Culpa minha.','Dois espelhos. O dobro de cabelo para arrumar.'),hidro:async()=>{som('agua');await dizer(J,['Quase nunca tenho visita... então a hidromassagem é toda minha.'])()},
    cinema:diz('Som ligado, tela enorme, zero filmes escolhidos. Clássico.','Hoje passa aquele do planeta com anéis. De novo.'),tv:async()=>{som('tv');await dizer(J,['Novela, novela, notícia, novela. Prefiro a janela.','"O trânsito flui bem em Nexus Prime esta manhã." Boa notícia para quem vai a pé.'])()},
    geladeira:diz('Meia pizza, três sucos e uma planta. Por que tem uma planta aqui?','Preciso passar no mercado.'),cafeteira:async()=>{som('cafe');await dizer(J,['Café pronto. O mundo pode começar.'])()},fogao:diz('Da última vez o alarme do prédio inteiro tocou. Melhor comer fora.'),
    aquario:diz('Oi, Netuno. Oi, Saturno. Oi... você eu ainda não batizei.','Eles nadam o dia todo e nunca se atrasam para nada.'),estante:diz('Livros de papel. Pesam, ocupam espaço e eu adoro.'),
    telefone:()=>J.telefone(),camaVelha:diz('Minha cama antiga. Desmontei para consertar... há oito meses.'),caixas:diz('"Coisas importantes." A letra é minha, mas não faço ideia do que tem dentro.'),tvVelha:diz('Era da minha avó. Só pega um canal, e ninguém sabe qual é.'),
    trancada:diz('Trancada. Melhor não incomodar os vizinhos.','Dá para ouvir música do outro lado.','Ninguém atende.'),
    descer:()=>descer(J),subir:()=>subir(J),elevadorByte:()=>elevadorByte(J),trabalhar:()=>trabalhar(J),onibus:()=>pegarOnibus(J),sentar:t=>J.sentar(t),lavarMaos:()=>lavarMaos(J),sentarNoTrem:t=>J.trem.sentar(t)
  };
}
export {trajes};
