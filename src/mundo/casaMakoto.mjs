// A casa do Makoto, no 15º andar do mesmo prédio da Rachel. Nada aqui repete a casa dela: a entrada
// fica embaixo, à esquerda, e já cai na sala; o corredor é deitado, com as cinco portas lado a lado;
// e cada quarto tem a cara do dono. Madeira, verde e luz quente no lugar do néon.
import {T,clarear,sorte} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import * as L from '../pecas/lar.mjs';
import {comodo} from './interior.mjs';
const C=L.LAR,TAU=Math.PI*2,mad=(cor=C.madeira,ch=.012)=>({cor,tipo:T.madeira,ch});
const casa={piso:T.madeira,pisoCor:[.63,.475,.345],pisoBrilho:.3,parede:[.875,.845,.765],painel:0,topo:[.285,.190,.140],batente:C.escura,vao:[.13,.090,.065],luzCor:[1,.90,.74],luzF:.50,rodape:false};
// onde cada um da família costuma ficar; os movimentos estão em vida/familia.mjs
export const LUGAR={sofa:{x:-1.42,z:-1.30,g:-Math.PI/2+.34},poltrona:{x:4.25,z:-2.55,g:-.30},recebe:{x:-3.72,z:2.05,g:-.32},fogao:{x:-.66,z:-1.37,g:0},tabua:{x:.90,z:-1.37,g:0},estudo:{x:-1.55,z:-1.34,g:0}};

export function mkSala(){
  const c=comodo('mkSala','Casa do Makoto',14.4,9.6,{...casa,alto:7.9,portas:[
    {id:'entrada',lado:'s',em:-4.4,larg:1.5,para:['predio15','casa'],nome:'Sair do apartamento',cor:C.ambar,longe:.62},
    {id:'corredor',lado:'n',em:1.55,larg:1.7,folha:'portaShoji',para:['mkCorredor','sala'],nome:'Corredor dos quartos',cor:C.quente},
    {id:'cozinha',lado:'l',em:-.4,larg:1.5,folha:'portaLar',para:['mkCozinha','sala'],nome:'Cozinha',cor:C.ambar}]}),o=c.obra;
  L.lambri(o,c,{alto:.82,cor:C.madeira});
  // ---- entrada: piso de pedra, degrau de madeira, sapateira, cabides e um jardim que separa da sala
  o.parte({semSombra:true},()=>{o.caixa(-4.45,.0,3.93,3.3,.012,1.75,{cor:[.42,.435,.44],tipo:T.piso,x:3});o.caixa(-4.45,.0,3.02,3.42,.040,.12,mad(C.escura))});o.caixa(-4.4,.013,4.02,1.25,.016,.62,{cor:C.musgo,tipo:T.felpudo,ch:.004});
  K.virar(o,c,-6.94,3.85,1,v=>L.sapateira(o,v,0,0,1.75));o.em([-6.94,.965,3.35],[Math.PI/2,0],()=>L.bonsai(o,0,0,0,.66,1));o.torno(-6.92,.965,4.05,[[0,.06],[.02,.12],[.04,.13]],{cor:C.verde,tipo:T.brilho});o.bola(-6.90,1.01,4.06,.03,.012,.02,{cor:C.ouro,tipo:T.metal,lados:7,voltas:4});L.abajur(o,c,-6.94,.965,4.48,.72,{cor:C.papel});
  for(const [x,g,k,s,t] of [[-5.72,.06,C.preto,C.branco,1.05],[-5.38,-.05,C.preto,C.ambar,.98],[-3.42,.05,C.verde,C.branco,.92],[-3.10,-.08,C.ambar,C.preto,.80]])L.par(o,x,3.26,g+Math.PI,k,s,t);
  L.guardaChuvas(o,c,-5.98,4.42);L.cabideiro(o,c,-2.98,4.30);L.jardim(o,c,-2.05,3.78,1.05,1.85,4);
  // ---- tevê no canto, sofá de lado: quem assiste fica de perfil para a câmera
  L.televisao(o,c,-5.98,-3.42,.80,2.3,1.28,6);L.tapete(o,-3.35,-1.75,3.5,3.0,[.66,.58,.44],C.musgo,{tipo:T.felpudo});
  K.virar(o,c,-1.22,-1.75,3,v=>L.sofa(o,v,0,0,2.9,C.musgo,{d:1.02,almofadas:[[-1.10,C.ambar],[1.12,C.creme]],manta:[.95,[.86,.60,.34]]}));L.mesaRedonda(o,c,-3.25,-1.55,.52,.36,C.madeira);
  L.pilha(o,-3.42,.36,-1.72,3,5);L.tigela(o,-3.05,.36,-1.38,.13,C.verde,[.98,.92,.72]);const r=sorte(4);for(let i=0;i<18;i++)o.bola(-3.05+(r()-.5)*.19,.425+r()*.03,-1.38+(r()-.5)*.19,.022,.019,.022,{cor:[1,.95,.80],lados:6,voltas:4,linha:.3});L.pufe(o,c,-3.45,-.02,[.80,.52,.30],.80);
  L.janela(o,c,-2.35,-4.8,3.3,1.42,.92,{vaos:4,esteira:.30});o.caixa(-2.35,.0,-4.58,3.3,.52,.36,mad(C.madeira));for(let i=0;i<4;i++)o.caixa(-3.57+i*.815,.06,-4.394,.78,.40,.014,mad(clarear(C.madeira,1.16),.006));c.bloco(-2.35,-4.58,3.3,.38);
  L.bonsai(o,-3.55,.52,-4.55,.78,2);K.moita(o,-1.02,.80,-4.55,.62,C.verde,9);o.torno(-1.02,.52,-4.55,[[0,.09],[.14,.13],[.16,.11]],{cor:C.barro,tipo:T.brilho});L.retrato(o,-2.75,.72,-4.60,.36,.26,['makoto','nova','velha']);L.livros(o,-2.35,.52,-4.60,8,12,.22);
  for(const [x,y,w,h,q] of [[-.17,1.72,.46,.34,['pai','mae']],[-.17,1.22,.46,.34,['pai','mae','velha','makoto','nova']]])L.retrato(o,x,y,-4.8,w,h,q);
  c.luz(-3.2,-1.4,2.6,C.quente,.42);L.planta(o,c,-6.65,.35,1.45,0,5);
  // ---- canto de leitura do pai: estante de parede inteira, escada e poltrona
  L.estante(o,c,4.85,-4.58,3.9,2.36,11,{cols:4,linhas:6,portas:1});L.escada(o,6.15,-4.42,2.30);c.bloco(6.15,-3.98,.44,.5);L.tapeteRedondo(o,4.3,-2.35,1.45,C.musgo,[.70,.55,.32]);
  L.poltrona(o,c,LUGAR.poltrona.x,LUGAR.poltrona.z,LUGAR.poltrona.g);L.mesaRedonda(o,c,5.28,-2.10,.30,.50,C.escura);L.pilha(o,5.34,.50,-2.16,3,9);o.cilindro(5.16,.50,-1.98,.040,.085,{cor:C.creme,tipo:T.brilho,lados:12});L.andon(o,c,3.05,-3.45,1.35);
  // ---- mesa baixa com edredom, onde a família se junta
  L.tapete(o,3.95,2.35,4.4,3.0,[.74,.70,.50],C.escura);L.kotatsu(o,c,3.95,2.25,1.55,1.05);for(const [x,z,g,k] of [[2.55,2.25,.1,C.verde],[5.35,2.25,-.1,C.ambar],[3.95,3.62,0,C.creme],[3.95,1.02,.05,C.barro]])L.almofadao(o,x,z,g,k);
  L.planta(o,c,6.65,4.15,1.35,1,7);L.planta(o,c,.35,4.35,1.05,3,3);L.planta(o,c,6.72,-3.9,1.1,0,12);L.andon(o,c,6.72,1.55,1.15);
  c.sentar={x:-1.42,z:-2.25,y:.47,g:-Math.PI/2};
  c.toque(-2.0,-2.3,.85,'Sofá','sentar');c.toque(-5.0,-2.5,1.0,'Televisão','mkTv');c.toque(4.85,-3.95,1.0,'Estante','mkEstante');c.toque(-2.05,2.55,.8,'Jardim','mkJardim');c.toque(-.17,-4.2,.7,'Fotos','mkFotos');c.toque(3.95,3.55,1.0,'Mesa baixa','mkKotatsu');c.toque(-6.45,3.6,.8,'Sapateira','mkSapatos');c.toque(-2.35,-4.1,.8,'Janela','mkJanela');
  c.familia=true;c.nasce=[-4.4,2.6,Math.PI];return c;
}

export function mkCozinha(){
  const c=comodo('mkCozinha','Cozinha',9.8,6.9,{...casa,piso:T.piso,pisoTam:5,pisoCor:[.70,.645,.545],pisoBrilho:.40,luzCor:[1,.88,.70],luzF:.42,portas:[{id:'sala',lado:'o',em:1.15,larg:1.5,folha:'portaLar',para:['mkSala','cozinha'],nome:'Sala de estar',cor:C.ambar}]}),o=c.obra,z=-3.12;
  L.lambri(o,c,{alto:0});L.azulejos(o,-4.55,3.42,.92,-3.438,.62,C.verde);L.bancada(o,c,-4.55,3.42,z);
  // pia embaixo da janela, com ervas no parapeito
  L.janela(o,c,-2.55,-3.45,2.3,1.02,1.28,{vaos:3,esteira:.22});for(const [x,s] of [[-3.35,3],[-2.95,8],[-1.95,5]]){o.torno(x,1.29,-3.28,[[0,.05],[.09,.07],[.10,.055]],{cor:C.barro,tipo:T.brilho,lados:10});K.moita(o,x,1.47,-3.28,.36,[.36,.62,.30],s,{lados:9,voltas:5})}
  o.caixa(-2.55,.905,z+.02,.80,.018,.44,{cor:[.52,.53,.56],tipo:T.metal});o.caixa(-2.55,.915,z+.04,.70,.010,.34,{cor:[.30,.31,.34],tipo:T.metal});o.tubo([[-2.55,.91,z-.19],[-2.55,1.20,z-.19],[-2.55,1.25,z-.10],[-2.55,1.18,z-.02]],.016,{cor:C.preto,tipo:T.metal,lados:8});L.tigela(o,-3.30,.915,z+.05,.13,C.creme);for(let i=0;i<4;i++)L.tigela(o,-3.72,.915+i*.03,z,.10,[C.branco,C.verde,C.branco,C.ambar][i]);
  // prateleiras abertas com potes
  L.potes(o,-1.05,1.05,1.62,-3.33,5);L.potes(o,-1.05,1.05,2.08,-3.33,11);L.potes(o,1.45,3.35,1.62,-3.33,17);K.led(o,[-1.05,1.60,-3.24],[1.05,1.60,-3.24],C.quente,.010);K.led(o,[1.45,1.60,-3.24],[3.35,1.60,-3.24],C.quente,.010);c.luz(1.0,-2.6,3.2,C.quente,.36);
  // panela de arroz, chaleira, torradeira, pães
  o.macia(.15,.915,z,.36,.26,.34,.10,{cor:C.branco,tipo:T.brilho});o.caixa(.15,1.00,z+.172,.12,.06,.012,{cor:[.40,.95,.80],tipo:T.neon,b:.4});o.torno(-.70,.915,z,[[0,.10],[.08,.12],[.16,.07],[.18,.02]],{cor:C.verde,tipo:T.brilho,lados:16});o.tubo([[-.80,.98,z],[-.70,1.17,z],[-.60,.98,z]],.012,{cor:C.preto,lados:6});o.macia(1.05,.915,z,.36,.20,.22,.05,{cor:C.ambar,tipo:T.brilho,n:2});for(const a of [-.07,.07])o.caixa(1.05+a,1.10,z,.05,.09,.13,{cor:[.86,.64,.36],ch:.015});L.livros(o,2.05,.915,z-.12,7,23,.26);o.torno(2.85,.915,z,[[0,.09],[.05,.15],[.09,.18]],{cor:C.madeira,tipo:T.madeira});for(const [a,b,k] of [[-.06,.03,[.92,.32,.24]],[.07,0,[.98,.72,.26]],[0,-.07,[.62,.78,.30]],[.01,.07,[.92,.32,.24]]])o.bola(2.85+a,1.01,z+b,.06,.056,.06,{cor:k,tipo:T.brilho,lados:9,voltas:6});
  L.geladeira(o,c,4.18,-3.02);
  // ilha: a mãe cozinha de frente para a mesa
  o.caixa(.12,.08,-.72,3.1,.79,.78,mad(C.madeira,.016));o.caixa(.12,0,-.74,3.0,.09,.66,{cor:C.escura});o.caixa(.12,.87,-.72,3.24,.050,.92,{cor:[.215,.22,.225],tipo:T.marmore,ch:.014,b:.6});L.ripas(o,.12,.12,-.315,3.0,.70,clarear(C.madeira,1.1),30);c.bloco(.12,-.72,3.2,.88);c.luz(.12,.30,2.6,C.quente,.20);
  o.caixa(-.62,.921,-.91,1.04,.006,.46,{cor:[.06,.06,.07],tipo:T.vidro});for(const [a,k] of [[-.24,.17],[.26,.12]])o.torno(-.62+a,.928,-.93,[[0,k],[.002,k],[.002,k*.86],[0,k*.86]],{cor:[1,.40,.22],tipo:T.neon,b:.7,lados:22,fecha:false,linha:0});
  L.panela(o,-.36,.930,-.93,.11,.09,C.preto,true);L.panela(o,-.86,.930,-.93,.145,.135,C.ambar);L.caldo(o,-.86,1.022,-.93,.145);
  // tábua com os legumes da mãe
  o.caixa(.92,.921,-.99,.56,.024,.32,mad(C.clara,.008));L.legumes(o,.92,.945,-.99);
  L.tigela(o,1.52,.92,-.70,.13,C.verde,[.40,.62,.26]);for(const [a,b,k] of [[1.36,-.50,[.92,.30,.22]],[1.46,-.46,[.92,.30,.22]],[1.60,-.48,[.95,.62,.20]]])o.bola(a,.965,b,.046,.044,.046,{cor:k,tipo:T.brilho,lados:9,voltas:6});L.lanterna(o,c,-1.75,1.98,-.72,.92,{f:.38});L.lanterna(o,c,2.0,1.98,-.72,.92,{f:.38});
  // mesa grande com cinco lugares, um de cada cor
  L.tapete(o,.45,1.98,3.9,2.3,[.74,.70,.50],C.musgo);o.caixa(.45,.70,1.95,2.75,.055,1.10,mad(C.clara,.016));for(const s of [-1,1])for(const e of [-1,1])o.caixa(.45+s*1.22,0,1.95+e*.40,.09,.70,.09,mad(C.clara));c.bloco(.45,1.95,2.75,1.10);
  for(const [x,q,k] of [[-.40,1.62,C.preto],[.98,1.62,C.ambar],[-.40,2.28,C.verde],[.98,2.28,[.70,.84,.60]]]){o.caixa(x,.757,q,.42,.006,.30,{cor:k,tipo:T.tecido,linha:.4});o.cilindro(x,.763,q,.125,.012,{cor:C.branco,tipo:T.brilho,lados:18});L.tigela(o,x,.772,q,.075,C.creme,[.98,.97,.92]);for(const s of [0,1])o.tubo([[x+.16+s*.018,.768,q-.11],[x+.165+s*.012,.768,q+.11]],.0045,{cor:C.escura,lados:4,linha:.4})}
  o.caixa(1.62,.757,1.95,.30,.006,.42,{cor:C.rosa,tipo:T.tecido,linha:.4});o.cilindro(1.62,.763,1.95,.125,.012,{cor:C.branco,tipo:T.brilho,lados:18});o.torno(.28,.755,1.95,[[0,.06],[.08,.09],[.19,.045]],{cor:C.verde,tipo:T.brilho});for(let i=0;i<9;i++){const g=i*2.4;o.bola(.28+Math.sin(g)*.09,1.02+.05*(i%3),1.95+Math.cos(g)*.09,.048,.044,.048,{cor:i%2?C.ambar:[1,.94,.72],lados:7,voltas:5,linha:.5})}
  for(const [x,q,g,k] of [[-.40,1.10,0,C.preto],[.98,1.10,0,C.ambar],[-.40,2.80,Math.PI,C.verde],[.98,2.80,Math.PI,[.70,.84,.60]],[2.15,1.95,-Math.PI/2,C.rosa]])L.cadeira(o,c,x,q,g,k);
  L.planta(o,c,-4.45,2.95,1.25,0,3);L.planta(o,c,4.45,2.95,1.3,1,7);L.andon(o,c,4.40,.55,1.2);
  c.toque(4.05,-2.2,.8,'Geladeira','mkGeladeira');c.toque(-2.55,-2.4,.8,'Pia','mkPia');c.toque(.15,-2.4,.7,'Panela de arroz','mkArroz');c.toque(-1.35,2.0,.8,'Mesa','mkMesa');
  c.familia=true;c.nasce=[-3.6,1.15,Math.PI/2];return c;
}

export function mkCorredor(){
  const P=[-6.2,-3.1,0,3.1,6.2],c=comodo('mkCorredor','Corredor dos quartos',15.8,4.5,{...casa,alto:6.4,parede:[.395,.505,.430],pisoCor:[.47,.335,.245],luzF:.40,portas:[
    {id:'makoto',lado:'n',em:P[0],folha:'portaMakoto',para:['mkQuarto','corredor'],nome:'Meu quarto',cor:C.verde},{id:'nova',lado:'n',em:P[1],folha:'portaNova',para:['mkNova','corredor'],nome:'Quarto da irmã mais nova',cor:C.ambar},
    {id:'banho',lado:'n',em:P[2],folha:'portaBanho',para:['mkBanho','corredor'],nome:'Banheiro do corredor',cor:[.70,1,.90]},{id:'velha',lado:'n',em:P[3],folha:'portaDaVelha',para:['mkVelha','corredor'],nome:'Quarto da irmã mais velha',cor:[.40,1,.50]},
    {id:'pais',lado:'n',em:P[4],folha:'portaPais',para:['mkPais','corredor'],nome:'Quarto dos pais',cor:C.quente},{id:'sala',lado:'s',em:1.55,larg:1.7,para:['mkSala','corredor'],nome:'Sala de estar',cor:C.ambar}]}),o=c.obra,z=-2.25;
  L.lambri(o,c,{alto:.92,cor:C.madeira,pilares:3.1});L.tapete(o,0,.35,14.6,1.45,[.600,.470,.290],C.escura);for(let i=0;i<14;i++)o.em([-6.5+i,.0255,.35],Math.PI/4,()=>o.caixa(0,0,0,.34,.002,.34,{cor:i%2?C.musgo:C.barro,tipo:T.tecido,linha:0}));
  for(const x of [-4.65,-1.55,1.55,4.65]){o.caixa(x,1.98,z+.16,.03,.05,.22,mad(C.escura,.004));L.lanterna(o,c,x,1.62,z+.24,.72,{teto:false,r:2.4,f:.42})}
  // fotos da família entre as portas e a régua que mede quem cresceu
  L.retrato(o,-5.02,1.36,z,.34,.26,['nova','makoto']);L.retrato(o,-4.28,1.32,z,.30,.34,['mae','nova']);L.retrato(o,1.18,1.34,z,.30,.36,['velha']);L.retrato(o,1.94,1.36,z,.36,.27,['velha','makoto','nova']);L.retrato(o,4.28,1.34,z,.32,.36,['pai','makoto']);L.retrato(o,5.02,1.36,z,.36,.27,['pai','mae']);
  o.caixa(-1.14,.98,z+.02,.12,.98,.022,mad(C.clara,.004));for(let i=0;i<20;i++)o.caixa(-1.17+(i%5?.0:.012),1.0+i*.048,z+.034,i%5?.030:.055,.005,.003,{cor:C.escura,linha:0});for(const [y,k] of [[1.18,C.ambar],[1.34,C.ambar],[1.42,C.verde],[1.60,[.36,.80,.44]],[1.74,C.verde]])o.caixa(-1.095,y,z+.036,.045,.018,.004,{cor:k,linha:0});
  // pontas: banco com almofada de um lado, aparador do outro
  o.caixa(-7.45,.0,.55,.44,.40,1.35,mad(C.madeira));o.macia(-7.45,.40,.55,.42,.08,1.30,.03,{cor:C.verde,tipo:T.tecido});c.bloco(-7.45,.55,.46,1.35);L.planta(o,c,-7.45,1.80,1.05,0,4);L.planta(o,c,7.42,1.80,1.1,3,6);
  o.caixa(7.50,.0,.30,.40,.78,1.25,mad(C.madeira));o.caixa(7.50,.78,.30,.44,.04,1.30,mad(C.escura));c.bloco(7.50,.30,.42,1.25);L.abajur(o,c,7.50,.82,.0,1,{cor:C.papel});L.bonsai(o,7.50,.82,.62,.62,5);
  for(let x=-6;x<7;x+=3)c.luz(x,.3,2.3,[1,.86,.66],.24);
  c.toque(-1.14,-1.65,.55,'Régua de altura','mkRegua');c.toque(1.55,-1.65,.6,'Fotos','mkRetratos');c.nasce=[1.55,1.3,Math.PI];return c;
}

export function mkQuarto(){
  const c=comodo('mkQuarto','Quarto do Makoto',8.8,6.2,{...casa,parede:[.815,.845,.790],pisoCor:[.56,.425,.315],portas:[{id:'corredor',lado:'s',em:-2.2,para:['mkCorredor','makoto'],nome:'Corredor',cor:C.verde}]}),o=c.obra,z=-3.1;
  L.lambri(o,c,{alto:0});o.caixa(0,.98,z+.004,8.8,.14,.020,{cor:C.verde,linha:0});o.caixa(0,1.16,z+.004,8.8,.045,.020,{cor:[.20,.36,.26],linha:0});
  // mesa de quem observa: caderno, tela com mapa de dados e o mural com os fios
  L.escrivaninha(o,c,-2.35,-2.72,1.9,{cor:C.madeira});o.caixa(-2.35,.75,-2.86,.26,.014,.18,{cor:C.preto,tipo:T.metal});o.caixa(-2.35,.76,-2.88,.05,.14,.04,{cor:C.preto,tipo:T.metal});o.caixa(-2.35,.88,-2.86,1.06,.46,.035,{cor:C.preto,tipo:T.brilho,ch:.010});o.placa([-2.85,.90,-2.838],[-1.85,.90,-2.838],.42,{tipo:T.tela,x:2,s:4,cor:[.40,1,.55]});c.luz(-2.35,-2.1,1.9,[.50,1,.66],.60);
  o.caixa(-2.40,.752,-2.55,.42,.016,.14,{cor:C.preto,tipo:T.brilho,ch:.005});o.caixa(-1.86,.752,-2.56,.24,.014,.30,{cor:C.creme,ch:.004});o.caixa(-1.86,.766,-2.56,.012,.004,.30,{cor:C.escura,linha:0});o.tubo([[-1.80,.776,-2.48],[-1.70,.776,-2.62]],.006,{cor:C.verde,lados:5});L.abajur(o,c,-3.12,.75,-2.80,.80,{pe:C.verde,f:.34});L.quadroDeAvisos(o,-2.35,1.86,z,1.55,.78,6);
  L.poltrona(o,c,-2.35,-1.72,2.75,C.verde);L.estante(o,c,-3.92,-2.88,.80,2.10,21,{cols:1,linhas:5,cor:C.escura});
  // janela com telescópio e cama baixa
  L.janela(o,c,.52,z,2.0,1.36,.78,{vaos:2,esteira:.24});L.telescopio(o,c,.62,-2.18,-.35);
  L.cama(o,c,2.92,-1.86,1.45,2.20,{alto:.24,colcha:C.verde,listra:[.24,.42,.30],dobra:C.branco,travesseiros:[C.branco],lencol:C.branco,madeira:C.escura});L.criado(o,c,1.85,-2.82,C.escura);o.caixa(1.83,.48,-2.80,.13,.10,.06,{cor:C.preto,tipo:T.brilho,ch:.01});K.fita(o,1.83,.505,-2.768,.09,.045,.003,[.40,1,.55]);L.pilha(o,4.05,0,-2.70,5,3);
  L.cartaz(o,2.40,1.80,z,.58,.80,'lua',[.42,.74,.52]);L.cartaz(o,3.16,1.86,z,.54,.66,'alvo',C.verde,{moldura:C.clara});L.vinil(o,3.82,1.98,z,.16,C.ambar);
  // o canto de baixo: tapete, pufe, skate, mochila e o tênis de sempre
  L.tapeteRedondo(o,.55,.85,1.40,[.40,.60,.44],C.creme);L.pufe(o,c,-.55,1.05,C.musgo);L.mesaRedonda(o,c,.75,.75,.36,.32,C.clara);L.pilha(o,.70,.32,.70,2,7);o.caixa(.92,.32,.86,.10,.10,.045,{cor:C.preto,tipo:T.brilho,ch:.01});
  L.skate(o,4.10,.30,.10,[-.35,-1.15,0],C.verde);L.mochila(o,3.95,1.05,-.6);L.par(o,-3.15,2.55,.35,[.93,.95,.93],[.20,.50,.32],1);L.planta(o,c,-3.95,1.0,1.15,1,5);L.planta(o,c,3.95,2.55,1.2,0,9);
  c.toque(-2.35,-1.25,.8,'Computador','mkComputador');c.toque(-2.1,-2.2,.55,'Mural','mkMural');c.toque(.62,-1.55,.7,'Telescópio','mkTelescopio');c.toque(2.55,-.45,.9,'Cama','mkCama');c.toque(3.75,.65,.7,'Skate','mkSkate');c.nasce=[-1.2,1.2,0];return c;
}

export function mkNova(){
  const c=comodo('mkNova','Quarto da irmã mais nova',8.0,6.0,{...casa,parede:[.965,.905,.800],pisoCor:[.76,.60,.44],luzCor:[1,.90,.76],portas:[{id:'corredor',lado:'s',em:1.7,para:['mkCorredor','nova'],nome:'Corredor',cor:C.ambar}]}),o=c.obra,z=-3.0;
  L.lambri(o,c,{alto:.70,cor:[.955,.930,.875],viga:[.90,.70,.42],claro:1.04});for(let i=0;i<7;i++)L.estrela(o,-3.5+i*1.17,2.28+.08*(i%2),z+.012,.055+.02*(i%3),i%2?C.ambar:[.96,.74,.40]);
  // varal de luzinhas
  {const P=[];for(let i=0;i<=24;i++)P.push([-3.8+i*.32,2.12-.13*Math.sin((i%8)/8*Math.PI),z+.05]);o.tubo(P,.005,{cor:C.escura,lados:4,linha:.3});P.forEach(([a,b,q],i)=>{if(i%2)o.bola(a,b-.035,q,.024,.030,.024,{cor:i%4===1?C.ambar:[1,.94,.74],tipo:T.noturna,b:1,lados:8,voltas:5,linha:.4})});c.luz(0,-2.3,3.6,C.quente,.34)}
  // estante baixa de livros e troféus atrás da mesa
  L.estante(o,c,-2.05,-2.78,3.2,1.18,33,{cols:3,linhas:3,cor:C.clara});const trof=(x,k,h)=>{o.caixa(x,1.23,-2.74,.13,.05,.11,mad(C.escura,.006));o.torno(x,1.28,-2.74,[[0,.035],[.05*h,.016],[.09*h,.016],[.13*h,.060],[.22*h,.072]],{cor:k,tipo:T.metal,lados:14});for(const s of [-1,1])o.tubo([[x+s*.062,1.28+.20*h,-2.74],[x+s*.108,1.28+.18*h,-2.74],[x+s*.058,1.28+.13*h,-2.74]],.008,{cor:k,tipo:T.metal,lados:5})};trof(-3.35,C.ouro,1.15);trof(-3.02,[.78,.78,.82],.95);trof(-.72,C.ouro,1);L.bicho(o,-2.62,1.23,-2.74,.62,{cor:[.96,.90,.84],jeito:'coelho',laco:C.ambar});L.bonsai(o,-1.18,1.23,-2.74,.50,1);
  // a mesa fica de frente para a câmera: dá para ver ela estudar
  const m=LUGAR.estudo;L.tapete(o,m.x,-.70,2.7,2.1,[.80,.62,.36],[.90,.82,.68],{tipo:T.felpudo});L.escrivaninha(o,c,m.x,m.z+.62,1.80,{frente:true,cor:C.clara,gaveta:-1});L.cadeira(o,null,m.x,m.z-.08,0,C.ambar);L.estrela(o,m.x,.50,m.z+.62+.295,.13,C.ambar);
  L.pilha(o,m.x-.62,.75,m.z+.60,5,4);o.cilindro(m.x+.72,.75,m.z+.50,.045,.11,{cor:C.rosa,tipo:T.brilho,lados:12});for(let i=0;i<4;i++)o.tubo([[m.x+.70+i*.012,.80,m.z+.49+.01*(i%2)],[m.x+.66+i*.035,.96+.02*(i%2),m.z+.47+.02*(i%2)]],.006,{cor:[C.ambar,C.verde,C.azul,[.9,.3,.3]][i],lados:5});L.abajur(o,c,m.x+.50,.75,m.z+.72,.62,{pe:C.ambar,cor:[1,.88,.64],r:1.9,f:.26});
  // quadro branco com contas e a lista de metas
  o.caixa(.70,1.12,z+.02,1.45,.88,.030,{cor:C.clara,tipo:T.madeira,ch:.01});L.plano(o,[[.02,1.16],[1.38,1.16],[1.38,1.96],[.02,1.96]],z+.036,[.97,.975,.98],{tipo:T.brilho});const risco=(P,k,w=.007)=>o.tubo(P.map(([a,b])=>[a,b,z+.040]),w,{cor:k,lados:3,linha:0}),AZ=[.20,.34,.70],VM=[.86,.28,.30];
  risco([[.10,1.42],[.10,1.86]],AZ);risco([[.06,1.46],[.62,1.46]],AZ);risco(Array.from({length:13},(_,i)=>[.10+i*.038,1.48+.0022*i*i]),VM,.009);risco([[.70,1.86],[.86,1.86]],AZ);risco([[.70,1.80],[.92,1.80]],AZ);for(let i=0;i<4;i++){const y=1.66-i*.115;risco([[.76,y-.02],[.81,y-.02],[.81,y+.03],[.76,y+.03],[.76,y-.02]],[.2,.2,.24],.005);risco([[.87,y],[1.22-.05*(i%2),y]],[.2,.2,.24],.008);if(i<3)risco([[.765,y+.01],[.785,y-.01],[.83,y+.045]],C.verde,.009)}L.coracao(o,1.28,1.84,z+.040,.05,VM);
  // cama com dossel e a turma de pelúcia
  L.cama(o,c,2.86,-1.86,1.35,2.10,{alto:.30,colcha:[.985,.76,.44],dobra:[1,.95,.86],travesseiros:[[1,.90,.80]],lencol:C.branco,madeira:[.95,.92,.86],estofado:[.985,.84,.60],encosto:.98});
  for(const e of [-1,1]){const A=[0,1].map(k=>Array.from({length:12},(_,i)=>{const u=i/11;return [2.86+e*(.10+u*.66),.10+2.22*k,z+.16+.05*Math.sin(u*17)+.10*u*(1-k)]}));o.fatias(e>0?A:A.reverse(),{tipo:T.tecido,cor:[.96,.86,.70],volta:false,fecha:false,linha:.5})}
  o.tubo([[2.10,2.33,z+.14],[3.62,2.33,z+.14]],.020,{cor:C.ouro,tipo:T.metal,lados:7});L.estrela(o,2.86,2.02,z+.30,.12,C.ambar);
  L.bicho(o,2.42,.60,-2.18,.72,{cor:[.82,.60,.40],laco:[.90,.36,.36],g:.3});L.bicho(o,3.28,.60,-2.20,.64,{cor:[.93,.93,.96],jeito:'coelho',laco:C.rosa,g:-.35});K.gatoPelucia(o,2.92,.60,-1.92,.72);
  L.criado(o,c,1.88,-2.72,[.95,.92,.86]);o.bola(1.88,.62,-2.72,.13,.13,.13,{cor:[1,.80,.42],tipo:T.noturna,b:1,lados:14,voltas:9});c.luz(1.88,-2.3,2.0,C.quente,.40);
  // urso gigante, tapete de estrela e a mochila pronta para amanhã
  L.bicho(o,-3.25,0,1.35,2.35,{cor:[.86,.66,.46],laco:C.ambar,g:.45});c.redondo(-3.25,1.35,.42);L.tapeteRedondo(o,.35,1.15,1.15,[.90,.82,.70],[.90,.66,.32]);L.estrela(o,0,0,0,.0001,C.ambar);o.em([.35,.027,1.15],[0,-Math.PI/2],()=>L.estrela(o,0,0,0,.72,C.ambar,{tipo:T.felpudo}));L.mochila(o,3.55,.75,-.5,[.20,.19,.22]);L.par(o,3.10,2.45,-.25,C.preto,C.branco,.82,0,.09);L.planta(o,c,-3.60,-1.35,.85,2,6);L.planta(o,c,3.60,2.50,.95,1,8);L.pufe(o,c,-1.75,1.75,[1,.80,.52],.78);
  c.toque(.70,-2.35,.7,'Quadro','mkQuadro');c.toque(2.0,-.75,.8,'Cama','mkCamaNova');c.toque(-2.85,1.95,.75,'Urso gigante','mkUrso');c.toque(-3.1,-2.2,.6,'Troféus','mkTrofeus');c.familia=true;c.nasce=[1.7,1.9,Math.PI];return c;
}

export function mkVelha(){
  const NE=[.36,1,.46],c=comodo('mkVelha','Quarto da irmã mais velha',8.8,6.2,{...casa,parede:[.300,.330,.330],topo:[.115,.120,.125],batente:[.120,.125,.130],pisoCor:[.42,.365,.33],luzCor:[.86,1,.90],luzF:.42,led:NE,ledF:.55,portas:[{id:'corredor',lado:'s',em:-1.5,para:['mkCorredor','velha'],nome:'Corredor',cor:NE},{id:'banho',lado:'l',em:.55,folha:'portaLar',para:['mkBanhoVelha','quarto'],nome:'Banheiro',cor:[.80,1,.90]}]}),o=c.obra,z=-3.1;
  // o risco branco que atravessa a parede, os discos e a guitarra
  o.caixa(0,1.02,z+.010,8.8,.05,.014,{cor:C.branco,linha:0});o.caixa(0,1.10,z+.010,8.8,.022,.014,{cor:NE,tipo:T.neon,b:.4,linha:0});for(let i=0;i<8;i++)L.vinil(o,-3.92+(i%4)*.40,2.16-Math.floor(i/4)*.42,z,.165,[C.verde,C.ambar,C.branco,[.86,.30,.28],[.42,.60,.86],C.verde,[.86,.66,.92],C.ambar][i]);
  // teclado, banqueta e caixas de som
  L.tapete(o,-2.6,-1.55,2.9,1.7,[.17,.175,.18],NE.map(v=>v*.6),{tipo:T.felpudo});L.teclado(o,c,-2.6,-2.42);o.cilindro(-2.6,.0,-1.62,.16,.03,{cor:C.preto,tipo:T.metal,lados:14});o.cilindro(-2.6,.03,-1.62,.026,.40,{cor:C.metal,tipo:T.metal,lados:8});o.cilindro(-2.6,.43,-1.62,.20,.075,{cor:C.branco,tipo:T.tecido,lados:18,ch:.02});c.redondo(-2.6,-1.62,.20);L.caixaDeSom(o,c,-3.72,-2.72,.98,NE);L.caixaDeSom(o,c,-1.48,-2.72,.98,NE);L.guitarra(o,-1.02,1.62,z+.05,[0,0,-.16],[.90,.92,.90]);
  // espectro de som aceso na parede
  o.caixa(.42,1.34,z+.02,1.50,.80,.035,{cor:C.preto,tipo:T.brilho,ch:.01});o.placa([-.30,1.37,z+.040],[1.14,1.37,z+.040],.74,{tipo:T.tela,x:1,s:5,cor:NE});c.luz(.42,-2.3,2.4,NE,.75);
  // cama preta e branca; atrás do travesseiro mora um coelho que ela jura que não existe
  L.cama(o,c,2.35,-1.86,1.55,2.20,{alto:.28,colcha:[.150,.155,.165],dobra:C.branco,travesseiros:[C.branco,NE.map(v=>v*.72)],lencol:C.branco,madeira:[.120,.125,.130],estofado:[.200,.210,.215],encosto:1.0});L.bicho(o,2.92,.50,-2.86,.62,{cor:[1,.84,.86],jeito:'coelho',laco:C.branco,g:-.15});
  L.criado(o,c,3.62,-2.80,[.150,.155,.165]);o.tubo([[3.62,.48,-2.80],[3.62,.78,-2.80]],.014,{cor:C.metal,tipo:T.metal,lados:7});{const Q=[];for(let i=0;i<=12;i++){const g=Math.PI*i/12;Q.push([3.62+Math.cos(g)*.105,.74+Math.sin(g)*.115,-2.80])}o.tubo(Q,.014,{cor:C.branco,tipo:T.brilho,lados:6});for(const s of [-1,1]){o.macia(3.62+s*.105,.62,-2.80,.050,.13,.11,.022,{cor:C.preto,tipo:T.brilho,n:2});o.caixa(3.62+s*.132,.655,-2.80,.006,.06,.06,{cor:NE,tipo:T.neon,b:.8,linha:0})}}
  L.cartaz(o,2.02,1.92,z,.56,.76,'raio',NE.map(v=>v*.85),{fundo:[.09,.10,.10]});L.cartaz(o,2.72,1.92,z,.56,.76,'nota',C.branco,{fundo:[.16,.34,.20]});L.cartaz(o,3.60,1.86,z,.60,.60,'onda',NE.map(v=>v*.8),{fundo:[.09,.10,.10]});
  // o canto dela: pufe, revistas, roupa pelo chão e a penteadeira
  L.tapeteRedondo(o,1.1,1.15,1.20,[.88,.89,.88],[.20,.21,.21]);L.pufe(o,c,.95,1.00,[.18,.19,.195],.95);L.pilha(o,1.72,.02,1.35,4,8);o.macia(-.35,.0,.75,.52,.10,.40,.045,{cor:C.branco,tipo:T.tecido,n:3,fn:p=>[p[0]+.05*Math.sin(p[2]*13),p[1]+.03*Math.sin(p[0]*15+p[2]*9),p[2]]});o.macia(-.02,.0,1.05,.34,.07,.30,.03,{cor:NE.map(v=>v*.62),tipo:T.tecido,n:3,fn:p=>[p[0]+.04*Math.sin(p[2]*17),p[1]+.02*Math.sin(p[0]*19),p[2]]});
  K.virar(o,c,-4.02,-.15,1,v=>{o.caixa(0,.68,0,1.35,.05,.48,{cor:C.branco,tipo:T.brilho,ch:.012});for(const s of [-1,1])o.caixa(s*.60,0,0,.05,.68,.42,{cor:C.preto,tipo:T.metal});v.bloco(0,0,1.35,.50);o.caixa(0,.80,-.20,.86,.74,.035,{cor:C.preto,tipo:T.brilho,ch:.012});for(let i=0;i<5;i++)for(const s of [-1,1])o.bola(s*.40,.88+i*.145,-.165,.026,.026,.018,{cor:C.branco,tipo:T.noturna,b:1,lados:8,voltas:5,linha:.4});for(const [a,h,k] of [[-.45,.13,NE.map(v=>v*.7)],[-.34,.09,C.branco],[.40,.15,C.preto],[.50,.08,C.rosa]])o.cilindro(a,.73,.05,.030,h,{cor:k,tipo:T.brilho,lados:10})});c.luz(-3.5,-.15,1.9,[1,.95,.86],.70);
  L.par(o,-.55,2.45,-.4,C.preto,[.30,.62,.36],.94);L.planta(o,c,-3.95,2.55,1.05,1,5);L.planta(o,c,3.95,2.55,1.1,3,9);
  c.toque(-2.6,-1.95,.6,'Teclado','mkTeclado');c.toque(2.35,-.45,.9,'Cama','mkCamaVelha');c.toque(-3.3,-2.0,.6,'Discos','mkDiscos');c.toque(-1.0,-2.2,.55,'Guitarra','mkGuitarra');c.nasce=[-1.5,1.9,Math.PI];return c;
}

export function mkPais(){
  const c=comodo('mkPais','Quarto dos pais',9.2,6.4,{...casa,parede:[.830,.800,.735],pisoCor:[.55,.405,.295],portas:[{id:'corredor',lado:'s',em:2.3,para:['mkCorredor','pais'],nome:'Corredor',cor:C.quente},{id:'banho',lado:'o',em:.5,folha:'portaLar',para:['mkBanhoPais','quarto'],nome:'Banheiro',cor:[.85,.95,1]}]}),o=c.obra,z=-3.2,x=.15;
  L.lambri(o,c,{alto:0});K.painelRipado(o,x,z,3.7,1.72,C.escura,34);o.caixa(x,1.72,z+.07,3.8,.06,.14,mad(C.escura));K.led(o,[x-1.8,1.80,z+.10],[x+1.8,1.80,z+.10],C.quente,.012);c.luz(x,-2.4,3.0,C.quente,.75);
  L.cama(o,c,x,-1.92,2.0,2.25,{alto:.28,colcha:[.250,.275,.350],dobra:C.creme,travesseiros:[C.branco,C.branco],lencol:C.branco,madeira:C.escura,estofado:[.80,.74,.62],encosto:1.05});for(const [a,k] of [[-.36,C.ambar],[.36,[.250,.275,.350]]])o.em([x+a,.58,-2.55],[0,-.35,0],()=>o.macia(0,0,0,.42,.34,.13,.06,{cor:k,tipo:T.tecido}));
  // o lado dele: livros e óculos. O lado dela: flores e as luvas
  L.criado(o,c,x-1.35,-2.86,C.madeira);L.pilha(o,x-1.42,.48,-2.88,3,14);L.abajur(o,c,x-1.22,.48,-2.94,.85);for(const s of [-1,1])o.caixa(x-1.42+s*.045,.592,-2.84,.07,.006,.035,{cor:C.preto,linha:.3});
  L.criado(o,c,x+1.35,-2.86,C.madeira);L.abajur(o,c,x+1.22,.48,-2.94,.85);o.torno(x+1.45,.48,-2.84,[[0,.035],[.07,.05],[.13,.03]],{cor:C.branco,tipo:T.brilho,lados:12});for(let i=0;i<6;i++){const g=i*2.4;o.bola(x+1.45+Math.sin(g)*.05,.68+.03*(i%3),-2.84+Math.cos(g)*.05,.030,.027,.030,{cor:i%2?C.ambar:[1,.92,.60],lados:7,voltas:5,linha:.4})}
  L.retrato(o,x,2.14,z,.62,.46,['pai','mae'],{cor:C.ouro,fundo:[.96,.84,.72]});
  L.janela(o,c,-3.15,z,1.9,1.62,.55,{vaos:2,esteira:.30});
  L.guardaRoupa(o,c,3.42,-2.90,2.2,2.24,{portas:3,espelho:1,cor:C.madeira});
  // cantinho de leitura dela e dele, com o casaco dela pendurado
  L.tapeteRedondo(o,-2.55,1.15,1.35,[.74,.66,.52],C.escura);L.poltrona(o,c,-3.0,1.05,.75,[.42,.40,.36]);L.mesaRedonda(o,c,-2.05,1.55,.28,.48,C.escura);o.cilindro(-2.08,.48,1.52,.038,.085,{cor:C.verde,tipo:T.brilho,lados:12});L.andon(o,c,-3.95,2.05,1.35);
  L.cabideiro(o,c,3.95,.35);L.tapete(o,x,.0,2.9,1.1,[.86,.80,.66],C.escura,{tipo:T.felpudo});
  o.caixa(3.65,.0,1.75,.50,.44,1.05,mad(C.madeira));o.macia(3.65,.44,1.75,.50,.07,1.05,.03,{cor:C.creme,tipo:T.tecido});c.bloco(3.65,1.75,.52,1.05);for(const s of [-1,1]){o.tubo([[-.55+s*.13,.075,2.62],[-.55-s*.02,.075,2.62]],.018,{cor:C.metal,tipo:T.metal,lados:6});o.em([-.55+s*.14,.075,2.62],[0,0,Math.PI/2],()=>o.cilindro(0,-.05,0,.07,.10,{cor:C.preto,tipo:T.brilho,lados:10}))}L.planta(o,c,-4.15,-1.05,1.25,0,3);L.planta(o,c,4.15,2.70,1.05,1,10);
  c.toque(x,-.35,1.0,'Cama','mkCamaPais');c.toque(3.3,-2.1,.8,'Guarda-roupa','mkArmarioPais');c.toque(-3.15,-2.4,.8,'Janela','mkJanela');c.toque(-2.35,.65,.7,'Poltrona','mkPoltronaPais');c.nasce=[2.3,1.9,Math.PI];return c;
}

// ---- banheiros: dos pais, da irmã mais velha e o do corredor
export function mkBanhoPais(){
  const c=comodo('mkBanhoPais','Banheiro dos pais',5.6,4.4,{...casa,piso:T.marmore,pisoCor:[.70,.665,.605],pisoBrilho:.5,parede:[.800,.775,.715],luzCor:[1,.93,.80],portas:[{id:'quarto',lado:'l',em:.25,folha:'portaLar',para:['mkPais','banho'],nome:'Quarto dos pais',cor:C.quente}]}),o=c.obra,z=-2.2;
  L.lambri(o,c,{alto:0});K.pia(o,c,-.55,z+.32,2.0,{cubas:2,corpo:C.madeira,tampo:[.92,.90,.86],torneira:C.ouro,led:C.quente});for(const x of [-1.05,-.05])K.espelhoPia(o,c,x,1.10,z,.78,.92,C.quente,true);
  L.ofuro(o,c,-1.65,1.05,1.75,1.25);L.chuveiro(o,c,1.75,-1.48,1.75,1.35,[.62,.58,.50]);K.vasoSanitario(o,c,-2.35,-1.72);L.toalha(o,.72,1.62,z,[C.creme,[.250,.275,.350]],.52);L.tapete(o,-.55,-1.12,1.7,.62,[.86,.80,.66],null,{tipo:T.felpudo});L.tapete(o,-.35,1.15,.62,.95,[.86,.80,.66],null,{tipo:T.felpudo});
  for(const [a,h,k] of [[-1.45,.14,C.ambar],[-.62,.17,C.preto],[-.52,.11,C.branco],[.33,.13,C.verde]])o.cilindro(a,.87,z+.20,.028,h,{cor:k,tipo:T.brilho,lados:9});L.planta(o,c,.65,1.75,1.05,1,4);L.planta(o,c,-2.45,-.55,.75,2,9);
  c.toque(-.55,-1.3,.8,'Espelho','mkEspelho');c.toque(-.55,1.05,.8,'Banheira','mkOfuro');c.nasce=[1.9,.25,-Math.PI/2];return c;
}
export function mkBanhoVelha(){
  const NE=[.36,1,.46],c=comodo('mkBanhoVelha','Banheiro da irmã mais velha',4.9,4.2,{...casa,piso:T.piso,pisoTam:2,pisoCor:[.34,.355,.36],pisoBrilho:.6,parede:[.86,.88,.87],topo:[.115,.120,.125],batente:[.120,.125,.130],luzCor:[.90,1,.95],led:NE,ledF:.5,portas:[{id:'quarto',lado:'o',em:.55,folha:'portaLar',para:['mkVelha','banho'],nome:'Quarto da irmã mais velha',cor:NE}]}),o=c.obra,z=-2.1;
  for(let i=0;i<24;i++)o.caixa(-2.45+(i+.5)*4.9/24,0,z+.008,4.9/24,.82,.010,{cor:i%2?[.15,.155,.165]:[.90,.92,.91],linha:0});K.pia(o,c,-.55,z+.32,1.35,{corpo:[.150,.155,.165],tampo:C.branco,led:NE});K.espelhoPia(o,c,-.55,1.08,z,1.0,1.0,NE,true);L.chuveiro(o,c,1.55,-1.42,1.55,1.32,[.30,.58,.38]);K.vasoSanitario(o,c,-1.80,-1.62,[.93,.94,.94]);
  for(const [a,h,k] of [[-1.05,.16,NE.map(v=>v*.7)],[-.96,.12,C.branco],[-.10,.18,C.preto],[-.01,.12,C.rosa],[.07,.10,C.ambar]])o.cilindro(a,.87,z+.20,.027,h,{cor:k,tipo:T.brilho,lados:9});L.toalha(o,-1.72,1.70,z,[C.preto,NE.map(v=>v*.75)],.52);L.tapete(o,-.55,-1.10,1.1,.60,[.92,.93,.92],C.preto,{tipo:T.felpudo});
  L.caixaDeSom(o,c,2.10,1.55,.62,NE);o.caixa(-1.95,0,1.35,.55,.60,.45,{cor:C.branco,tipo:T.fosco,ch:.03});c.bloco(-1.95,1.35,.55,.45);o.macia(-1.95,.54,1.35,.48,.16,.38,.06,{cor:[.24,.25,.26],tipo:T.tecido});L.planta(o,c,1.35,1.70,.85,2,6);
  c.toque(-.55,-1.2,.8,'Espelho','mkEspelhoVelha');c.nasce=[-1.4,.55,Math.PI/2];return c;
}
export function mkBanho(){
  const c=comodo('mkBanho','Banheiro do corredor',5.6,4.4,{...casa,piso:T.piso,pisoTam:3,pisoCor:[.60,.70,.64],pisoBrilho:.55,parede:[.90,.90,.845],luzCor:[.96,1,.90],portas:[{id:'corredor',lado:'s',em:-1.4,para:['mkCorredor','banho'],nome:'Corredor',cor:[.70,1,.90]}]}),o=c.obra,z=-2.2;
  L.azulejos(o,-2.8,2.8,.0,z+.010,.98,[.46,.68,.56]);o.caixa(0,.98,z+.02,5.6,.05,.04,mad(C.clara,.006));L.lambri(o,c,{alto:0,viga:C.clara});K.pia(o,c,-.95,z+.32,1.75,{cubas:2,corpo:C.clara,tampo:C.branco,torneira:C.preto,led:[.70,1,.90]});K.espelhoPia(o,c,-.95,1.12,z,1.6,.82,[.80,1,.92]);
  // copo de escovas: uma verde, uma dourada
  o.cilindro(-.95,.87,z+.20,.036,.09,{cor:C.branco,tipo:T.brilho,lados:12});for(const [a,k] of [[-.014,C.verde],[.016,C.ambar]])o.tubo([[-.95+a,.90,z+.20],[-.95+a*2.4,1.05,z+.20]],.006,{cor:k,lados:5});
  L.ofuro(o,c,1.55,-1.20,1.75,1.25);o.torno(.42,0,-.95,[[0,.15],[.22,.17]],{cor:C.clara,tipo:T.madeira,lados:16});c.redondo(.42,-.95,.17);L.maquina(o,c,2.35,.95);L.maquina(o,null,2.35,.95);o.macia(2.35,.88,.95,.46,.16,.36,.07,{cor:C.creme,tipo:T.tecido});K.vasoSanitario(o,c,-2.35,-1.72);L.toalha(o,1.65,1.66,z,[C.verde,C.ambar],.80);L.tapete(o,-.95,-1.10,1.5,.60,[.96,.92,.80],null,{tipo:T.felpudo});L.tapete(o,1.45,-.15,1.1,.60,[.96,.92,.80],null,{tipo:T.felpudo});
  const p=[-2.35,.42];o.bola(1.95,.55,-1.05,.05,.045,.05,{cor:[.98,.84,.28],tipo:T.brilho,lados:9,voltas:6});L.planta(o,c,...p,.95,0,7);
  c.toque(-.95,-1.3,.8,'Pia','mkPiaBanho');c.toque(1.3,-.35,.8,'Banheira','mkOfuro');c.toque(1.75,1.05,.7,'Máquina de lavar','mkMaquina');c.nasce=[-1.4,1.1,Math.PI];return c;
}
