// O Makoto em casa: o pai recebe na porta, cada um está no seu canto, e o que ele comenta das coisas.
import {SEN,COS} from '../nucleo/render.mjs';
import {maoEm} from '../corpo/alcance.mjs';
import {doCorpo} from './objetos.mjs';
import {LUGAR} from '../mundo/casaMakoto.mjs';
import * as G from '../vida/familia.mjs';
const sorteia=L=>L[Math.floor(Math.random()*L.length)],sen=Math.sin;
// o tempo das cenas é o do jogo: pausar pausa tudo junto
export const pausa=(J,s)=>J.animar(s,()=>{}),fala=(J,n,t)=>J.ui.falar(n.nome,t,{aoFalar:n.h.falar}),quem=(J,id)=>J.familia.lista.find(n=>n.id===id);
// enquadra quem conversa na parte de cima da tela: a caixa de fala ocupa a de baixo
export function enquadrar(J,n,alto=2.8,topo=n.sentada?1.44:1.74){const h=J.h,v=Math.max(topo*COS-n.z*SEN,1.72*COS-h.z*SEN);J.foco={x:(n.x+h.x)/2,z:0,y:(v-alto*.37)/COS,alto:Math.max(alto,Math.abs(n.x-h.x)*1.1)}}
// a câmera olha de cima: numa conversa o queixo dele sobe um pouco, e o rosto aparece
const queixo=(J,v)=>{const h=J.h;if(!h.extra){if(!v)return;h.extra={head:[0,0,0]}}const V=h.extra.head,a=V[1];return J.animar(.35,k=>{V[1]=a+(v-a)*k*k*(3-2*k)}).then(()=>{if(!v&&h.extra?.head===V)h.extra=null})};
const aceno=async J=>{const h=J.h,V=(h.extra??={head:[0,0,0]}).head,a=V[1];await J.animar(.6,k=>{V[1]=a+14*sen(Math.PI*k)});V[1]=a};
// como no teatro: quem conversa lado a lado olha um pouco para o lado da câmera
const meioDeFrente=n=>({get x(){return n.x},get z(){return n.z+.36}});
// a mão direita do Makoto vai até um ponto do mundo, faz um carinho e volta
const alcanca=(J,ponto,seg,vai=()=>[0,0,0])=>{const h=J.h;return J.animar(seg,k=>{const p=G.noCorpo(h,ponto()),d=vai(J.tempo),e=Math.min(1,k*5)*Math.min(1,(1-k)*5);h.firmes=[{osso:'handR',alvo:p.map((v,i)=>v+d[i]),giro:maoEm('R',[1,0,0],[0,-.12,1]),polo:[-.7,-.6,-.1],peso:e*e*(3-2*e)}]}).then(()=>{h.firmes=null})};
const NOMES={mae:'mãe',velha:'irmã mais velha',nova:'irmã mais nova'},ORDEM=['velha','mae','nova'];
const ditas=J=>J.estado.viu.oi??={};
export const faltam=J=>ORDEM.filter(id=>!ditas(J)[id]);
export const textoFamilia=J=>{const L=faltam(J).map(id=>'a '+NOMES[id]);return L.length?'Cumprimente '+(L.length>1?L.slice(0,-1).join(', ')+' e '+L.at(-1):L[0]):''};

// ---- a casa é uma árvore: de qualquer cômodo se sabe por qual porta seguir
const PAI={elevador15:'',predio15:'elevador15',mkSala:'predio15',mkCozinha:'mkSala',mkCorredor:'mkSala',mkQuarto:'mkCorredor',mkNova:'mkCorredor',mkVelha:'mkCorredor',mkPais:'mkCorredor',mkBanho:'mkCorredor',mkBanhoPais:'mkPais',mkBanhoVelha:'mkVelha'},FICA={velha:'mkSala',mae:'mkCozinha',nova:'mkNova'};
export const noPredio=id=>id in PAI;
export function rumo(J,etapa){
  const c=J.cena;let alvo='mkSala';if(c.id===alvo&&etapa!=='familia')return etapa==='sofa'?{x:c.sentar.x-.55,z:c.sentar.z}:null;if(etapa==='familia'){const L=faltam(J),id=L.find(id=>FICA[id]===c.id)??L[0];if(!id)return null;alvo=FICA[id];if(alvo===c.id){const n=quem(J,id);return n?{x:n.x,z:n.z}:null}}
  let a=alvo;while(a&&PAI[a]!==c.id)a=PAI[a];const vai=a||PAI[c.id],p=c.portas.find(p=>p.para?.[0]===vai);return p?{x:p.x,z:p.z}:null;
}

// ================= chegada: o pai abre os braços do jeito dele =================
export async function chegarEmCasa(J){
  const n=quem(J,'pai'),h=J.h;if(!n)return;J.travar(true);n.falando=n.mudo=true;enquadrar(J,n,4.2);n.ato(G.esperando);queixo(J,-9);
  await pausa(J,.7);await J.diz('Cheguei.');
  n.toque(2.4,{...G.acenaPai,sinal:'sBrilho'});await fala(J,n,'Olha só quem voltou. Bem-vindo, filho.');
  // os dois ficam lado a lado, meio de frente para a câmera
  const Z=2.28,anda=J.andarAte(-4.77,Z,{perto:.05,max:4});await n.rodar(function*(){n.ato({mira:'ele',rosto:{sorri:.5}});yield n.andar([[-4.16,Z]],{g:-.78,passo:.40});yield n.vira(-.78)}());n.firme=true;await anda;h.livre=false;await J.virarPara(.78);h.olhar=meioDeFrente(n);enquadrar(J,n);
  // tapinha no ombro
  n.ato({mira:'ele',rosto:{sorri:.7},D:{mundo:()=>doCorpo(h,[.158,1.338+.024*Math.abs(sen(J.tempo*9)),.030]),palma:[.05,-.96,-.08],dedos:[-.62,-.20,.76],polo:[-.30,-1,-.25],fecha:.1,v:16},corpo:()=>({spine:[0,3,0]})});await pausa(J,.45);J.som.tocar('passoMacio');
  await fala(J,n,'Viagem boa? Comeu direito? Dormiu?');await aceno(J);await J.diz('Boa. Comi. Mais ou menos.');
  n.ato({...G.ajeitaOculos});await fala(J,n,'Hum. Pelas minhas contas, você devia ter chegado há três minutos.');n.ato(G.esperando);await J.diz('Você contou?');
  n.toque(3.4,{...G.surpresoPai,sinal:'sGota'});await fala(J,n,'N-não. Eu só passei perto da porta. Quatro vezes.');
  n.ato(G.esperando);n.toque(6,G.sorrisoPai);await fala(J,n,'A sua mãe está na cozinha, a mais velha tomou conta da televisão e a mais nova estuda no quarto dela. Vá dar um oi.');
  await aceno(J);h.olhar=null;queixo(J,0);n.firme=false;J.foco=null;J.historia.ir('familia');J.travar(false);J.ui.lugar('Casa do Makoto','Residencial Eclipse, 15º andar');
  // e volta para a poltrona, onde o livro ficou esperando
  const P=LUGAR.poltrona,d=.52,px=P.x+sen(P.g)*d,pz=P.z+Math.cos(P.g)*d;n.falando=false;
  n.rodar(function*(){n.ato({});yield .3;yield n.andar([[-3.5,1.30],[.6,.95],[2.75,-.75],[px,pz]],{g:P.g,passo:.50});yield n.vira(P.g);yield n.senta();}()).then(()=>{if(J.familia.lista.includes(n)){n.mudo=false;J.familia.voltar(n)}});
}

// ================= os três "oi" =================
const oi={
  async mae(J,n){
    enquadrar(J,n,2.9);n.toque(1.8,{E:G.abana(1,8),rosto:{sorri:.9},sinal:'sBrilho'});await fala(J,n,'Makoto! Chegou na melhor hora.');
    await J.diz('Senti o cheiro lá do elevador.');
    n.toque(3.2,{D:G.cinturaD,E:G.cintura,rosto:{fecha:1,sorri:.9},corpo:t=>({chest:[0,-4,0],head:[0,-6,5]}),mira:null});await fala(J,n,'Claro que sentiu. Fui eu que fiz.');
    n.toque(4.5,{E:{junto:'chest',em:t=>[.16+.02*sen(t*8),.10,.30],palma:[-.35,.4,.85],dedos:[-.12,.95,.28],polo:[.9,-.5,-.1],fecha:.72},corpo:()=>({spine:[0,5,0],head:[0,2,-6]})});await fala(J,n,'Agora a verdade: você passou esses dias só no macarrão instantâneo, não foi?');
    await J.diz('...Teve arroz também.');
    n.toque(2.6,{...G.riMae,sinal:'sNota'});await fala(J,n,'Eu sabia. Hoje você repete o prato. Duas vezes.');await aceno(J);
  },
  async velha(J,n){
    enquadrar(J,n,2.6);n.ato(G.tedio);n.toque(2.6,G.hmph);await fala(J,n,'Hmph...! Até que enfim.');await J.diz('Oi para você também.');
    n.ato(G.canal(n),99);await fala(J,n,'Não pense que eu estava esperando. Eu só não achei o controle para desligar.');
    await J.diz('Ele está na sua mão.');
    n.ato(G.tedio);n.toque(1.5,{...G.assusta,sinal:'sSusto'});await pausa(J,.6);n.toque(3,{...G.brava,sinal:'sRaiva'});await fala(J,n,'E-esse é outro controle! E sai da frente da tevê!');
    n.toque(4.5,{...G.vergonha,sinal:'sPontos'});await fala(J,n,'...Tem pipoca. Se você quiser. Tanto faz.');await aceno(J);
  },
  async nova(J,n){
    const h=J.h;enquadrar(J,n,3.6);n.toque(1.3,{...G.assusta,sinal:'sSusto'});await pausa(J,.35);await fala(J,n,'Makoto?!');
    // larga o lápis, dá a volta na mesa e vem correndo
    const M=LUGAR.estudo,dx=M.x+1.25-h.x,dz=M.z+1.5-h.z,q=Math.hypot(dx,dz)||1,x=h.x+dx/q*.80,z=h.z+dz/q*.80;J.foco={x:h.x-.4,z:0,y:(1.72*COS-Math.min(h.z,z)*SEN-1.25)/COS,alto:3.3};
    const perto=()=>{const a=h.x-n.h.x,b=h.z-n.h.z;return Math.atan2(a,b)};
    await n.rodar(function*(){n.ato({rosto:{sorri:1}});yield n.levanta();yield n.andar([[M.x+1.22,M.z+.02],[M.x+1.25,M.z+1.25],[x,z]],{passo:1,correr:true});yield n.vira(perto());n.toque(2.1,{...G.festeja,sinal:'sCoracao'});yield .12;n.pulo=true;yield .72;n.pulo=true;yield .5}());
    await J.virarPara(perto()+Math.PI);h.olhar=n;n.ato({rosto:{sorri:.8},corpo:t=>({chest:[0,0,2.5*sen(t*5)],head:[0,-4,4*sen(t*5)]})});await fala(J,n,'Você voltou! Você voltou!');
    // carinho na cabeça
    await J.andarAte(n.h.x+sen(n.h.giro)*.44,n.h.z+Math.cos(n.h.giro)*.44,{perto:.05,max:1.2});h.livre=false;await J.virarPara(n.h.giro+Math.PI);n.ato({rosto:{fecha:1,sorri:1},mira:null,corpo:t=>({head:[0,4,5*sen(t*6)]})});
    const topo=()=>doCorpo(n.h,[0,1.700,.135]),mexe=t=>[.035*sen(t*7),.006*Math.abs(sen(t*7)),0],mao=alcanca(J,topo,2.6,mexe);await pausa(J,.5);await J.diz('Voltei. Você cresceu dois centímetros.');await mao;
    // um passo para trás, e cada um com o seu espaço
    await n.rodar(function*(){n.ato({rosto:{sorri:.8},mira:'ele'});yield n.andar([[h.x-.78,h.z-.10]],{g:.52,passo:.45});yield n.vira(.52)}());n.firme=true;h.olhar=meioDeFrente(n);await J.virarPara(-.80);
    n.ato({E:G.cintura,D:{junto:'chest',em:t=>[-.10,.11+.015*sen(t*9),.26],palma:[.3,.1,.95],dedos:[-.05,1,.05],polo:[-.8,-.6,0],fecha:.72},rosto:{sorri:.6},mira:'ele',corpo:()=>({chest:[0,-4,0]})});await fala(J,n,'Dois e meio! Eu medi na régua do corredor.');
    n.ato({...G.maosJuntas,mira:'ele'});await fala(J,n,'Eu anotei tudo o que você perdeu. São catorze tópicos, em ordem de importância.');await J.diz('E qual é o primeiro?');
    n.ato(G.timida);n.sinal('sCoracao',2.4);await fala(J,n,'O primeiro é... que eu senti saudade.');await J.diz('Eu também.');
    n.ato({...G.determinada,mira:'ele'});await fala(J,n,'Pronto! Agora eu volto a estudar. A prova é amanhã e eu vou tirar dez!');h.olhar=null;n.firme=false;
    n.falando=false;n.mudo=true;n.rodar(function*(){n.ato({});yield n.andar([[M.x+1.25,M.z+1.35],[M.x+1.22,M.z+.02],[M.x,M.z]],{g:0,passo:.60});yield n.vira(0);yield n.senta();}()).then(()=>{if(J.familia.lista.includes(n)){n.mudo=false;J.familia.voltar(n)}});
  }
};
// conversas depois do primeiro oi: uma de cada vez, sem repetir a última
const papo={
  pai:[
    async(J,n)=>{await fala(J,n,'Página duzentos e doze. O detetive ainda não percebeu que foi o jardineiro.');await J.diz('Foi o irmão do jardineiro.');n.toque(2.4,{...G.surpresoPai,sinal:'sGota'});await fala(J,n,'...Você já leu este livro.')},
    async(J,n)=>{n.toque(3.2,G.ajeitaOculos);await fala(J,n,'Livro bom faz a gente perder a hora. Eu nunca perco a hora. É um problema.')},
    async(J,n)=>{await fala(J,n,'Os seus óculos estão tortos.');await J.diz('Os seus também.');n.toque(2.6,G.ajeitaOculos);await fala(J,n,'...Agora não estão mais.')},
    async(J,n)=>{n.toque(3.4,G.sorrisoPai);await fala(J,n,'A casa fica mais quieta quando você viaja. Eu achava que ia gostar disso.')}],
  mae:[
    async(J,n)=>{await fala(J,n,'Segredo do molho: fogo baixo, e ninguém perguntando se já está pronto.');await J.diz('Já está pronto?');n.toque(2,{E:G.cintura,rosto:{},corpo:()=>({head:[0,2,-7]}),sinal:'sRaiva'});await fala(J,n,'Makoto.')},
    async(J,n)=>{n.toque(4,{E:G.cintura});await fala(J,n,'Quando eu chamar, a mais velha vai dizer que não está com fome. Não acredite.')},
    async(J,n)=>{await fala(J,n,'Já lavou as mãos?');await J.diz('...Agora mesmo.');n.toque(2.6,G.riMae);await fala(J,n,'A pia fica logo atrás de mim. Só estou dizendo.')},
    async(J,n)=>{n.toque(3.4,{D:G.cinturaD,E:G.cintura,rosto:{fecha:1,sorri:.8},mira:null,corpo:()=>({head:[0,-5,4]})});await fala(J,n,'Cinco pratos na mesa outra vez. Assim está certo.')}],
  velha:[
    async(J,n)=>{await fala(J,n,'Silêncio, é a melhor parte. ...Do jornal. Eu estou vendo o jornal.');await J.diz('O homem do jornal está voando.');n.toque(3,{...G.hmph,sinal:'sGota'});await fala(J,n,'É a previsão do tempo!')},
    async(J,n)=>{await fala(J,n,'Se a pequena perguntar, não fui eu que deixei o lanche na mesa dela.');n.toque(3,{...G.vergonha,sinal:'sPontos'});await fala(J,n,'...Ela gostou?')},
    async(J,n)=>{n.toque(3.4,G.hmph);await fala(J,n,'O seu quarto está do jeito que você deixou. Eu não entrei lá. Nem tirei o pó. Duas vezes.')},
    async(J,n)=>{n.toque(2.4,{...G.brava,sinal:'sRaiva'});await fala(J,n,'Quem mexeu nos meus discos? A minha bagunça estava em ordem!');await J.diz('Não fui eu.')}],
  nova:[
    async(J,n)=>{await fala(J,n,'Sabia que o vento não faz barulho? O que faz barulho é o que está no caminho dele.');await J.diz('Sabia.');n.toque(2.6,{...G.acenaNova,D:null,rosto:{fecha:1,sorri:1},sinal:'sBrilho'});await fala(J,n,'Claro que sabia. Foi você que me contou!')},
    async(J,n)=>{n.toque(3.2,G.determinada);await fala(J,n,'Este problema tem três soluções. Eu quero achar a quarta.')},
    async(J,n)=>{n.toque(3.4,{...G.timida,sinal:'sCoracao'});await fala(J,n,'O urso mandou dizer que também estava com saudade.')},
    async(J,n)=>{await fala(J,n,'Tópico sete da lista: a mais velha chorou vendo desenho. Não conta que eu contei.');await J.diz('O quê? Eu não ouvi nada.')}]
};
const ultima={};
async function conversar(J,n){
  const V=ditas(J),E=J.estado;queixo(J,-8);
  try{
    if(E.quem==='makoto'&&oi[n.id]&&!V[n.id]){await oi[n.id](J,n);V[n.id]=1;await pausa(J,.2);J.foco=null;
      if(E.etapa==='familia'){if(faltam(J).length){J.historia.mostrar();J.som.tocar('achado');J.salvar()}else await emCasa(J)}}
    else if(E.quem==='makoto'&&E.etapa==='sofa'&&n.id==='velha'){enquadrar(J,n,2.6);n.ato(G.tedio);n.toque(3,G.hmph);await fala(J,n,'Vai sentar ou vai ficar em pé aí?')}
    else{enquadrar(J,n,n.sentada?2.6:2.8);if(n.id==='velha')n.ato(G.tedio);let i;do i=Math.floor(Math.random()*papo[n.id].length);while(i===ultima[n.id]);ultima[n.id]=i;await papo[n.id][i](J,n)}
  }finally{J.foco=null;J.h.olhar=null;queixo(J,0)}
}
async function emCasa(J){
  J.travar(true);await pausa(J,.5);await J.diz('Panela no fogo, tevê ligada, lápis correndo no papel.');await J.diz('Agora sim. Estou em casa. Vou sentar um pouco no sofá.');J.estado.viu.familia=true;J.historia.ir('sofa');J.travar(false);J.tutorial.adiantar();
}
export function ligarCasa(J){
  for(const id of ['pai','mae','velha','nova'])J.familia.fala(id,conversar);
  // o que acontece sozinho ao entrar num cômodo
  J.familia.aoEntrar=async c=>{const E=J.estado;if(E.quem!=='makoto')return;if(c.id==='mkSala'&&E.etapa==='casa')return chegarEmCasa(J);if(c.id==='mkNova'&&E.etapa==='familia'&&!ditas(J).nova){const n=quem(J,'nova');J.travar(true);await J.conversar(n);J.travar(false)}};
}

// ================= o que ele comenta =================
export function coisasDeCasa(J,{lavarMaos}){
  const som=n=>J.som.tocar(n),diz=(...L)=>async()=>{for(const t of [].concat(sorteia(L)))await J.diz(t)};
  return {
    async mkTv(){som('tv');const n=quem(J,'velha');await J.diz('Um desenho animado. O herói corre contra o vento. Eu correria a favor.');if(!n)return;n.toque(3.4,{...G.hmph,sinal:'sGota'});await fala(J,n,'É... é um documentário! Sobre capas!')},
    mkEstante:diz('Em ordem de tamanho, de cor e de assunto. Não sei como ele consegue as três ao mesmo tempo.','Falta um livro na terceira fileira. Está na mão dele.'),mkJardim:diz('A areia está penteada. Alguém passou por aqui hoje de manhã.','Um pedaço de quietude na entrada de casa. Foi ideia da mãe.'),
    mkFotos:diz('Nós cinco. A mais velha disse que não queria aparecer. É a que mais sorri.'),mkKotatsu:diz('A mesa com cobertor. Quem senta aqui no inverno não levanta mais.','Chá frio, tangerina e um lugar para cada um.'),mkSapatos:diz('Os sapatos dizem quem está em casa. Hoje está todo mundo.'),
    mkJanela:diz('Lá embaixo a cidade não para. Aqui de cima, ela não faz barulho.','Quinze andares. O vento chega limpo aqui.'),mkGeladeira:diz('Cada prateleira tem um dono. A da mais velha tem um bilhete: "não mexa".','Bilhete na porta: "Leite, ovos, paciência". Letra da mãe.'),
    async mkPia(){await lavarMaos(J);await J.diz('Mãos lavadas. Ela sempre pergunta.')},mkArroz:diz('O arroz está quase pronto. Dá para saber pelo vapor.'),mkMesa:diz('Cinco lugares, cinco cores. O meu é o verde.'),
    mkRegua:diz('As nossas alturas, ano por ano. A mais nova confere toda semana.'),mkRetratos:diz('A parede das fotos. Em todas elas alguém piscou.'),
    mkComputador:diz('Previsão do vento para amanhã: fraco, do mar para a cidade.','Sem mensagens novas. Melhor assim.'),mkMural:diz('Anotações, mapas, bilhetes. Quando eu olho tudo junto, alguma coisa aparece.'),mkTelescopio:diz('Quando as luzes da cidade deixam, dá para ver os anéis de Saturno.'),
    mkCama:diz('Arrumada. Foi a mãe, com certeza. Eu deixei de outro jeito.','A minha cama. Depois de uma viagem, ela parece maior.'),mkSkate:diz('Com vento a favor, ele quase anda por conta própria.'),
    mkQuadro:diz('Contas, setas e uma carinha feliz no fim. A letra dela não mudou nada.'),mkCamaNova:diz('Os bichos estão em fila, por tamanho. Deve ser de família.'),mkUrso:diz('O urso gigante. Eu ganhei num parque, e ela nunca mais largou.'),mkTrofeus:diz('Matemática, ciências, soletração. Ela não faz barulho, mas ganha tudo.'),
    async mkTeclado(){som('achado');await J.diz('O teclado está ligado. Ela toca de madrugada e acha que ninguém escuta.')},mkCamaVelha:diz('A placa na porta diz "não entre". Tecnicamente, eu já entrei.'),mkDiscos:diz('Ela organiza os discos por humor. O de hoje se chama "não fale comigo".'),mkGuitarra:diz('Se eu encostar, ela vai saber. Ela sempre sabe.'),
    mkCamaPais:diz('Dois travesseiros, dois livros. O dele tem marcador. O dela tem a ponta dobrada.'),mkArmarioPais:diz('De um lado, os casacos pretos da mãe. Do outro, as camisetas pretas do pai.'),mkPoltronaPais:diz('O pai lê aqui quando a sala está barulhenta. Quase todo dia.'),
    mkEspelho:diz('O meu cabelo nunca fica como eu deixo. Já desisti.'),mkOfuro:diz('Água quente até o ombro. Fica para mais tarde.'),mkEspelhoVelha:diz('Vinte frascos, e nenhum é sabonete. Eu conferi.'),async mkPiaBanho(){await lavarMaos(J)},mkMaquina:diz('Uma meia perdida gira lá dentro. A outra nunca mais foi vista.')
  };
}
