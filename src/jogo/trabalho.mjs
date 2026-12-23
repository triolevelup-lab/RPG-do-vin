// O expediente na Bytelab: ela gira a cadeira, senta, vira para o computador e trabalha.
// O trabalho é o jogo 2D das 20 cartas. Quando acaba, já é noite.
import {poseDeJuntas} from '../gente/personagem.mjs';
import {maoEm} from '../corpo/alcance.mjs';
import {espera} from './interface.mjs';
import {poseXicara} from './cafe.mjs';
import {minijogo,pixelar} from './minijogo.mjs';
const P=poseDeJuntas,D=.56,Y=-.150,PI=Math.PI,suave=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Sentada na cadeira de rodinhas: a raiz fica D à frente do quadril.
const nela=(em,{j={},...mais}={})=>P({em,raiz:[0,Y,-D],giro:[0,-3,0],mao:.4,...mais,j:{thighL:[-7,-64,0],thighR:[7,-64,0],shinL:[0,62,0],shinR:[0,62,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-16,9],armR:[0,-16,-9],forearmL:[-24,-46,0],forearmR:[24,-46,0],spine:[0,3,0],...j}});
// Girando: encolhe as pernas, segura nos braços da cadeira e olha para onde vai.
const gira=(em,v,mais={})=>nela(em,{sorri:.6,...mais,j:{thighL:[-5,-80,0],thighR:[5,-80,0],shinL:[0,96,0],shinR:[0,92,0],footL:[0,20,0],footR:[0,16,0],armL:[0,8,22],armR:[0,8,-22],forearmL:[-8,-58,0],forearmR:[8,-58,0],head:[24*v,2,-5*v],spine:[6*v,2,-4*v]}});
const descendo=[P({em:0}),P({em:.42,raiz:[0,-.07,-.18],giro:[0,20,0],j:{thighL:[-3,-50,0],thighR:[3,-50,0],shinL:[0,56,0],shinR:[0,56,0],armL:[0,16,16],armR:[0,16,-16],forearmL:[0,-22,0],forearmR:[0,-22,0],head:[0,-6,0]}}),nela(.95,{giro:[0,4,0],j:{head:[0,4,0]}}),nela(1.2,{sorri:.4})];
// Digitando: a coluna inclina para a mesa e as mãos vão para o teclado (o alcance dos braços é calculado).
const digita=(em,c=[0,0,0])=>nela(em,{giro:[0,3,0],j:{thighL:[-5,-68,0],thighR:[5,-68,0],shinL:[0,66,0],shinR:[0,70,0],spine:[0,7,0],chest:[0,3,0],head:[c[0],3+c[1],c[2]]}});
const teclado=(L,peso,t)=>['L','R'].map((A,i)=>{const s=i?-1:1,b=Math.max(0,Math.sin(t*(i?15:13)+i*2)),x=s*(.085+.028*Math.sin(t*3.1+i));return {osso:'hand'+A,alvo:[x,.725+.018*b,L],giro:maoEm(A,[-s*.95,.12,.25],[s*-.10,-.30,.95]),polo:[s*.75,-.55,-.30],peso}});

export async function sentarNaMesa(J){
  const {h,som}=J,c=J.cena,cad=c.cadeiraDela,x=cad.x,z0=cad.z0??=cad.z,X=J.objetos.cafe;J.travar(true);som.tocar('clique');
  // de lado para a câmera: assim dá para ver a cadeira girar
  await J.andarAte(x-.95,z0+.42,{max:4,perto:.12});J.semColisao=true;
  if(X){X.em=[x-.62,.665,z0-.66];h.segurar(null);som.tocar('louca')}// o café espera em cima da mesa
  await J.andarAte(x-.47,z0+.26,{max:2,perto:.04});h.livre=false;await J.virarPara(PI/2);J.foco={x:x-.05,z:z0+.12,y:.72,alto:3.5};
  const encosto=g=>{const a=g+PI,r=.262,X=cad.x+Math.sin(a)*r-h.x,Z=cad.z+Math.cos(a)*r-h.z;return [-Z,.83,X]};// no espaço dela, que olha para +X
  const mao=(g,p)=>{h.firmes=[{osso:'handR',alvo:encosto(g),giro:maoEm('R',[.8,.2,.4],[.2,-.35,.95]),polo:[-.8,-.5,-.2],peso:p}]};
  const empurra=em=>P({em,giro:[4,9,0],mao:.6,j:{head:[6,10,0],spine:[2,5,0],armL:[0,8,8],forearmL:[0,-20,0],armR:[0,-30,-4],forearmR:[0,-24,0]}});
  h.encenar([P({em:0,mao:.5}),empurra(.3),empurra(30)],{entra:.2,sai:.25,segura:true});await J.animar(.34,k=>mao(PI,k));som.tocar('cadeira');
  await J.animar(.95,k=>{const g=PI+PI/2*k;cad.g=g;cad.base.g=.3+k*.4;mao(PI+PI/2*Math.min(k,.55),1-suave(.30,.55,k))});h.firmes=null;h.soltarPose();
  // de costas para a cadeira, senta
  h.livre=true;await J.andarAte(x-D,z0,{max:1.2,perto:.03});h.livre=false;await J.virarPara(-PI/2);await h.encenar(descendo,{entra:.10,segura:true});som.tocar('sentou');
  // e dá a volta junto com a cadeira, passando de frente para a gente, até o computador
  h.encenar([nela(0,{sorri:.4}),gira(.26,1),gira(1.35,1),nela(1.80,{j:{head:[-6,2,0]}}),nela(30)],{entra:.12,segura:true});await espera(170);som.tocar('cadeira');
  await J.animar(1.65,k=>{const g=-PI/2+PI*1.5*k;cad.g=g;cad.base.g=.7+k*1.1;h.por(x+Math.sin(g)*D,cad.z+Math.cos(g)*D,g)});
  // chega perto da mesa e põe as mãos no teclado
  h.encenar([nela(0),digita(.5),digita(1.4,[5,2,1]),digita(2.4,[-7,0,-2]),digita(3.4,[3,3,0]),digita(4.4,[-3,1,1]),digita(60)],{entra:.12,segura:true});J.foco={x:x+.05,z:z0-.45,y:.80,alto:3.1};
  await J.animar(.55,k=>{cad.z=cad.base.z=z0-.20*k;h.por(x,cad.z-D,PI);h.firmes=teclado(-.02-(1-k)*.10,k,0)});
}
// Mãos que digitam sozinhas enquanto ela trabalha.
const teclando=J=>{let t=0,v=true,som=0;const f=dt=>{if(!v)return;t+=dt;som-=dt;J.h.firmes=teclado(-.02,1,t);if(som<0&&!J.parado){som=.10+.10*Math.random();J.som.tocar('tecla')}};J.cena.atualizar.push(f);return ()=>{v=false;const L=J.cena.atualizar,i=L.indexOf(f);if(i>=0)L.splice(i,1)}};
// Recua, gira para fora da mesa e levanta.
export async function sairDaMesa(J){
  const {h,som}=J,cad=J.cena.cadeiraDela,x=cad.x,z0=cad.z0;h.encenar([digita(0),nela(.4),nela(30)],{entra:.2,segura:true});
  await J.animar(.5,k=>{cad.z=cad.base.z=z0-.20*(1-k);h.por(x,cad.z-D,PI);h.firmes=teclado(-.02,1-k,0)});h.firmes=null;som.tocar('cadeira');h.encenar([nela(0),gira(.25,-1),nela(1.1),nela(30)],{entra:.12,segura:true});
  await J.animar(1.05,k=>{const g=PI+PI/2*k;cad.g=g;h.por(x+Math.sin(g)*D,cad.z+Math.cos(g)*D,g)});await h.soltarPose();J.foco=null;J.semColisao=false;J.animar(.8,k=>{cad.g=PI*1.5-PI/2*k});
  const X=J.objetos.cafe;if(X){X.em=null;h.segurar(poseXicara);som.tocar('louca')}
}
// O jogo em si: fotografa a personagem de lado, transforma em pixels e abre a tela 2D.
export async function jogarCartas(J,titulo,dica){
  const {ui,som}=J;await ui.escuro(1,300);const L=ui.carregar(titulo,false,dica);ui.escuro(0,10);await L.vai(.12);
  const f=await J.fotosDeLado(192,208,1.90,k=>L.vai(.12+.6*k));const todas=pixelar(Object.values(f).flat(),4);const quadros={};let i=0;for(const [n,l] of Object.entries(f))quadros[n]=l.map(()=>todas[i++]);
  await L.vai(.9);await espera(700);som.clima('jogo');J.parado=true;const fim=minijogo({ui,som,quadros});await L.fim();const n=await fim;J.parado=false;J.estado.cartas+=n;return n;
}
export async function trabalhar(J){
  const {h,ui,som,estado}=J,historia=estado.etapa==='mesa'&&J.quem==='rachel';
  await sentarNaMesa(J);const para=teclando(J);if(historia)await J.diz('Certo. Vinte cartas de dados soltas no sistema. Vamos pegar uma por uma.');else await espera(900);
  ui.mostrarHud(false);await jogarCartas(J,J.nome()+' está trabalhando...','Pegue as 20 cartas que estão voando. Se cair, você volta para o último chão.');
  if(historia){estado.hora=20.2;estado.viu.trabalho=true}
  som.clima(J.cena.clima??'loja');J.focoJa();J.quadro(performance.now(),true);await ui.escuro(0,10);
  if(historia){// o dia passou: a janela está escura e ela se espreguiça
    para();h.firmes=null;ui.relogio(estado.hora,estado.dia);ui.mostrarHud(true);
    h.encenar([nela(0),nela(.5,{fecha:1,giro:[0,-8,0],j:{armL:[0,-28,118],forearmL:[0,-34,30],armR:[0,-28,-118],forearmR:[0,-34,-30],head:[0,-14,4],spine:[0,-6,0]}}),nela(1.5,{fecha:1,giro:[0,-9,0],j:{armL:[0,-30,126],forearmL:[0,-26,20],armR:[0,-30,-126],forearmR:[0,-26,-20],head:[0,-16,-5],spine:[0,-7,3]}}),nela(2.1,{sorri:.6}),nela(60,{sorri:.6})],{entra:.2,segura:true});await espera(1900);
    await J.diz('Vinte de vinte! Acabou por hoje.');await J.diz('Nossa... já é de noite. Nem vi o tempo passar.');
    await J.fimDoExpediente();return 'segue';
  }
  para();ui.mostrarHud(true);await J.diz('Sistema limpo de novo. Sou boa nisso.');await sairDaMesa(J);
}
