// A garagem do Residencial Eclipse: vagas numeradas, colunas, carregadores, oficina e o
// canto das motos, onde a moto da Rachel espera por ela.
import {T,clarear,misturar} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {comodo} from './interior.mjs';
import {parados,motoParada} from './estacionados.mjs';
const C=K.COR,TINTA=[.90,.88,.97],AMARELO=[1,.80,.34],PRETO=[.075,.066,.115],ROXO=[.72,.44,1],AZUL=[.42,.72,1],CONCRETO=[.56,.54,.66];
const fala=(...L)=>async J=>{for(const t of [].concat(L[Math.floor(Math.random()*L.length)]))await J.diz(t)};
const pneu=(o,x,y,z,r=.31,h=.19)=>{o.torno(x,y,z,[[0,r*.94],[h*.25,r],[h*.75,r],[h,r*.94],[h,r*.60],[h*.2,r*.55]],{cor:[.17,.16,.22],tipo:T.fosco,lados:20,fecha:false});o.torno(x,y+h+.002,z,[[0,r*.82],[.002,r*.74]],{cor:[.40,.38,.50],lados:20,fecha:false,linha:0})};
export function garagem(){
  const W=26,D=14.4,c=comodo('garagem','Garagem Eclipse',W,D,{led:AZUL,alto:7.4,piso:T.asfalto,pisoCor:[.385,.365,.49],parede:CONCRETO,tipoParede:T.fosco,luzCor:[.86,.88,1],luzF:.34,portas:[{id:'rua',lado:'s',em:0,larg:5.4,folha:'nada',para:['c1z1','garagem'],nome:'Rua',cor:AZUL,moto:true,longe:1.9},{id:'elevador',lado:'n',em:-11.5,larg:1.7,folha:'elevador',placa:'elevador',cor:AZUL}]}),o=c.obra;
  c.passo='passo';c.clima='casa';
  const Z0=-D/2,liso={semSombra:true,semLinha:true},tinta=(x0,z0,x1,z1,cor=TINTA)=>o.chao(x0,z0,x1,z1,.008,{cor,tipo:T.faixa}),V0=-10.1,VL=2.9,N=6;
  // ---- pintura do chão: vagas, pista e setas para a saída
  o.parte(liso,()=>{
    for(let i=0;i<=N;i++)tinta(V0+i*VL-.05,Z0+.2,V0+i*VL+.05,-2.3);tinta(V0,-2.36,V0+N*VL,-2.26);
    for(const s of [-1,1]){for(let i=0;i<=3;i++){const x=s*(3.6+i*VL);tinta(x-.05,2.5,x+.05,D/2-.15)}tinta(Math.min(s*3.6,s*12.3),2.44,Math.max(s*3.6,s*12.3),2.54)}
    const seta=(x,z,g)=>o.em([x,.009,z],g,()=>o.facetas([{p:[[-.09,0,-.9],[-.09,0,.25],[.09,0,.25],[.09,0,-.9]]},{p:[[-.34,0,.2],[0,0,.78],[.34,0,.2]]}],{cor:TINTA,tipo:T.faixa,linha:0}));
    seta(-6.4,.1,Math.PI/2);seta(6.4,.1,-Math.PI/2);seta(-1.3,3.6,0);seta(1.3,4.0,Math.PI);tinta(-.05,2.4,.05,5.8,AMARELO);
    // canto das motos: chão grafite com listras lilás; sem risca no meio, porque a vaga dela é a mais larga
    o.chao(7.7,Z0+.15,W/2-.12,-1.7,.007,{cor:[.20,.17,.31],tipo:T.piso,x:9,b:.6});for(const i of [0,1,3,4])tinta(7.85+i*1.22-.03,Z0+.3,7.85+i*1.22+.03,-3.6,[.80,.66,1]);for(const [a,b] of [[7.72,-1.72]])tinta(a,b-.05,W/2-.1,b+.05,[.80,.66,1]);
    // a cabine do porteiro fica num trecho zebrado, onde ninguém estaciona
    for(let i=0;i<5;i++){const x=3.76+i*.52;o.facetas([{p:[[x,.008,3.72],[x+.20,.008,3.72],[x+.52,.008,2.66],[x+.32,.008,2.66]]}],{cor:[.86,.69,.36],tipo:T.faixa,linha:0})}
    for(let i=0;i<9;i++)o.chao(-12.7+i*.27,-1.9,-12.57+i*.27,-1.55,.008,{cor:i%2?PRETO:AMARELO,tipo:T.faixa});
    for(let i=0;i<4;i++)o.chao(-12.4+i*.60,Z0+.2,-12.14+i*.60,Z0+1.5,.008,{cor:[.44,.70,.98],tipo:T.faixa});
  });
  // ---- parede do fundo: faixa pintada, canos, números das vagas e bate-rodas
  o.caixa(1.55,0,Z0+.012,W-3.2,.86,.03,{cor:[.36,.27,.56],tipo:T.brilho,sem:'n'});o.caixa(1.55,.86,Z0+.014,W-3.2,.07,.034,{cor:AMARELO,tipo:T.brilho,sem:'n'});
  for(const [y,r,k] of [[2.44,.055,[.70,.70,.82]],[2.28,.035,[.86,.42,.44]],[2.58,.04,[.46,.62,.88]]])o.tubo([[-10.4,y,Z0+.09],[W/2-.1,y,Z0+.09]],r,{cor:k,tipo:T.metal,lados:7});for(let x=-9.6;x<13;x+=2.9)o.caixa(x,2.2,Z0+.07,.05,.46,.14,{cor:C.grafite,tipo:T.metal});
  for(let i=0;i<N;i++){const x=V0+(i+.5)*VL;o.caixa(x,1.32,Z0+.03,.62,.42,.03,{cor:PRETO,tipo:T.brilho,ch:.02});escrever(o,'v'+'A'+(i+1),x,1.53,Z0+.052,.27);o.caixa(x,0,Z0+.72,1.7,.11,.16,{cor:i%2?AMARELO:[.86,.84,.92],ch:.03});c.luz(x,-4.6,2.5,[.80,.84,1],.42)}
  // ---- colunas de concreto com listras e uma linha de luz
  for(const x of [V0+2*VL,V0+4*VL]){o.caixa(x,0,-2.75,.46,2.7,.46,{cor:CONCRETO,tipo:T.fosco,ch:.03});for(let q=0;q<4;q++)o.caixa(x,.10+q*.22,-2.75,.475,.11,.475,{cor:q%2?PRETO:AMARELO,linha:0,ch:.03});o.caixa(x,1.15,-2.515,.05,1.3,.02,{cor:AZUL,tipo:T.neon,b:.8});c.bloco(x,-2.75,.46,.46);c.luz(x,-2.2,1.5,AZUL,.6)}
  // ---- carros dos moradores
  parados(c,[['carroSedan',V0+.5*VL,-4.75,0,[.30,.36,.60]],['carroMini',V0+1.5*VL,-4.9,Math.PI,[1,.64,.74]],['carroSuv',V0+2.5*VL,-4.75,0,[.90,.90,.97]],['carroVan',V0+4.5*VL,-4.6,Math.PI,[.34,.68,.74]],['carroSedan',V0+5.5*VL,-4.75,Math.PI,[.84,.34,.44]],['carroSuv',-7.95,4.9,Math.PI,[.24,.22,.31]],['carroMini',-5.05,5.1,0,[.96,.72,.36]],['carroSedan',10.9,4.8,0,[.60,.46,.86]]],0);
  for(const [x,g] of [[V0+VL,0],[V0+5*VL,0]]){c.por('carregador',{x,y:0,z:Z0+.36,g});c.bloco(x,Z0+.36,.46,.32);c.luz(x,Z0+.9,1.3,[.42,1,.72],.6)}
  const carro=(x,z,r,...f)=>c.toque(x,z,r,'Olhar o carro',fala(...f),{icone:'mao'});
  carro(V0+1.5*VL,-3.1,1.0,'Um minicarro rosa. Deve ser da vizinha do quinto andar.','Cabe uma pessoa, uma bolsa e meia opinião.');carro(V0+2.5*VL,-2.4,.9,'Esse carro nunca sai daqui. Acho que ele mora no prédio também.');carro(V0+4.5*VL,-2.0,.9,'A van do pessoal da mudança. De novo.');
  // ---- canto das motos: a dela fica no meio, a mais bonita
  o.caixa(10.3,1.44,Z0+.03,3.1,.70,.03,{cor:PRETO,tipo:T.brilho,ch:.02});escrever(o,'motos',10.3,1.80,Z0+.052,.46);for(const y of [1.48,2.08])K.fita(o,10.3,y,Z0+.05,2.94,.025,.02,ROXO);
  const ZM=-4.55;motoParada(c,8.46,ZM,0,{cor:[.86,.30,.40],y:0});motoParada(c,12.12,ZM+.1,0,{tipo:'scooter',cor:[.94,.92,1],y:0});motoParada(c,-12.35,1.5,Math.PI/2,{tipo:'scooter',cor:[.42,.80,.72],y:0});motoParada(c,-12.3,3.0,Math.PI/2,{cor:[.24,.23,.31],y:0});
  c.vagaDela={x:10.30,z:ZM,g:0};c.luz(10.3,ZM+.2,2.3,[.86,.66,1],1.15);c.luz(8.5,ZM,1.7,ROXO,.5);c.luz(12.1,ZM,1.7,ROXO,.5);
  o.parte(liso,()=>{o.torno(10.3,.010,ZM,[[0,1.12],[.004,1.05]],{cor:ROXO,tipo:T.neon,b:.55,lados:40,fecha:false,linha:0})});
  const outra=(x,z,...f)=>c.toque(x,z,.95,'Olhar a moto',fala(...f),{icone:'moto'});
  outra(8.46,ZM+1.1,'Vermelha. Bonita, mas a minha é roxa e preta.');outra(12.12,ZM+1.1,'Uma lambreta branca. Fofa. Só que não é a minha.');outra(-11.4,1.5,'Lambreta verde-água. A minha faz bem mais barulho.');outra(-11.3,3.0,'Preta demais. A minha tem roxo, dourado e um gatinho no chaveiro.');
  // ---- oficina no canto leste: bancada, ferramentas, pneus
  o.caixa(W/2-.42,0,.6,.66,.88,2.6,{cor:[.30,.27,.42],tipo:T.brilho,ch:.02});o.caixa(W/2-.42,.88,.6,.74,.06,2.7,{cor:C.madeira,tipo:T.madeira,ch:.012});for(let i=0;i<3;i++)o.caixa(W/2-.42,.10+i*.25,1.905,.56,.21,.02,{cor:[.80,.30,.38],tipo:T.brilho,ch:.01}),o.caixa(W/2-.42,.25+i*.25,1.925,.26,.022,.02,{cor:C.metal,tipo:T.metal,sem:''});
  o.tubo([[W/2-.60,.955,.62],[W/2-.50,.955,.34]],.018,{cor:C.metal,tipo:T.metal,lados:6});o.torno(W/2-.485,.945,.30,[[0,.050],[.02,.050]],{cor:C.metal,tipo:T.metal,lados:6});
  o.caixa(W/2-.38,.94,1.2,.34,.22,.52,{cor:[.86,.32,.38],tipo:T.brilho,ch:.02});o.tubo([[W/2-.38,1.16,1.02],[W/2-.38,1.24,1.2],[W/2-.38,1.16,1.38]],.014,{cor:C.metal,tipo:T.metal,lados:6});for(const [z,k] of [[.15,[1,.76,.34]],[-.1,[.42,.74,.9]],[-.35,[.62,.42,.92]]])o.cilindro(W/2-.36,.94,z,.075,.20,{cor:k,tipo:T.brilho,lados:12});c.bloco(W/2-.42,.6,.74,2.7);c.luz(W/2-1.1,.6,1.8,C.quente,.9);
  for(let i=0;i<3;i++)pneu(o,W/2-1.14+.02*(i%2),i*.19,-1.0);pneu(o,W/2-1.72,0,-.86);c.redondo(W/2-1.14,-1.0,.33);c.redondo(W/2-1.72,-.86,.30);c.bloco(W/2-.4,-1.0,.8,.5);c.toque(W/2-1.2,.6,.95,'Bancada',fala('Ferramentas de todo mundo e de ninguém.','Foi aqui que eu troquei a corrente da minha moto. Levou o domingo inteiro.'));
  // ---- cabine do porteiro perto da saída: balcão baixo, monitor e cadeira
  o.caixa(4.75,0,5.75,1.7,.86,.52,{cor:[.30,.24,.46],tipo:T.brilho,ch:.03});o.caixa(4.75,.86,5.75,1.84,.05,.62,{cor:C.marmoreE,tipo:T.marmore,ch:.012});K.fita(o,4.75,.80,5.47,1.6,.025,.02,ROXO);o.caixa(5.1,.91,5.82,.20,.02,.16,{cor:C.preto});o.caixa(5.1,.93,5.84,.03,.12,.03,{cor:C.preto});o.caixa(5.1,1.02,5.84,.56,.36,.04,{cor:C.preto,tipo:T.brilho,ch:.01});o.placa([4.85,1.05,5.863],[5.35,1.05,5.863],.30,{tipo:T.tela,x:2,s:4,cor:AZUL});o.cilindro(4.3,.91,5.7,.045,.10,{cor:[.94,.92,1],lados:12});c.bloco(4.75,5.75,1.8,.6);c.luz(4.75,5.2,1.8,C.quente,.7);
  for(const [x,z] of [[-3.5,3.0],[3.5,3.0],[-3.5,6.4],[3.5,6.4]]){o.torno(x,0,z,[[0,.10],[.60,.085],[.68,.05]],{cor:AMARELO,tipo:T.brilho,lados:12});o.torno(x,.28,z,[[0,.098],[.15,.093]],{cor:PRETO,lados:12,fecha:false});c.redondo(x,z,.12,{escuro:.4})}
  // extintor, espelho convexo e lixeira
  o.cilindro(-10.32,.42,Z0+.14,.085,.46,{cor:[.88,.26,.30],tipo:T.brilho,lados:12,ch:.02});o.caixa(-10.32,1.0,Z0+.05,.24,.30,.02,{cor:[.88,.26,.30],tipo:T.brilho});o.caixa(-10.33,1.05,Z0+.062,.07,.14,.01,{cor:TINTA});o.caixa(-10.305,1.20,Z0+.062,.10,.025,.01,{cor:TINTA});K.vaso(o,c,-12.5,-1.0,1.1,0,4);c.luz(-11.5,Z0+1.1,2.0,AZUL,.5);
  c.toque(-11.5,Z0+.95,.95,'Subir para casa',J=>J.fazer.subir(),{icone:'porta'});
  c.gentes=[{molde:'otto',s:64,nome:'Seu Tião',x:4.75,z:6.45,g:Math.PI,faz:'parado',fixo:true,longe:2.0,conversa:async(J,n)=>{const d=t=>J.ui.falar(n.nome,t,{aoFalar:s=>n.falaT=s+.4});
    if(J.quem==='rachel'&&J.estado.moto.cena==='garagem'){await d('Bom dia, dona Rachel! Sua moto dormiu bem.');await d('Está no canto das motos, lá no fundo, à direita. Dei até uma polida no tanque.')}else if(J.quem==='rachel')await d('Moto na rua, garagem triste. Volte com cuidado, viu?');else await d('Boa noite. A garagem é só para moradores, mas pode olhar.')}},
    {molde:'caio',s:29,x:-8.4,z:-.9,faz:'vai',passo:.95,vaivem:[[-8.4,-1.2],[5.2,-.9]],falas:['Eu juro que estacionei aqui. Ou foi no andar de baixo?','Espera. Este prédio só tem um andar de garagem.']}];
  c.guia=()=>null;// aqui não tem setinha: a graça é procurar
  c.nasce=[0,D/2-2,Math.PI];return c;
}
