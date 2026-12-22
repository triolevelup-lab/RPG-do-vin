// O apartamento da Rachel, cômodo por cômodo. Cada função monta um mapa inteiro.
import {T,clarear,sorte} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {comodo} from './interior.mjs';
const C=K.COR;
export const CAMA={x:-2.95,z:-1.35,y:.53};
export function quarto(){
  const c=comodo('quarto','Quarto da Rachel',8.8,6.2,{led:C.neon,piso:T.madeira,pisoCor:[.40,.31,.37],parede:[.775,.755,.860],painel:14,portas:[
    {id:'banheiro',lado:'l',em:-1.0,para:['banheiro','quarto'],nome:'Banheiro',cor:C.azul},{id:'corredor',lado:'s',em:1.0,para:['corredor1','quarto'],nome:'Corredor'}]}),o=c.obra;
  K.janelaCidade(o,c,-1.45,-3.1,2.75,1.72,.62,{cortina:[.36,.27,.52]});
  K.cama(o,c,CAMA.x,CAMA.z,2.5,1.45);K.criado(o,c,-4.05,-.20,.60);K.abajur(o,c,-4.08,.50,-.22);o.caixa(-3.88,.50,-.10,.10,.012,.17,{cor:C.preto,tipo:T.brilho});
  K.gatoPelucia(o,-3.30,.46,-1.92,.80);
  K.tapete(o,-2.1,.85,3.5,1.75,[.215,.165,.300]);
  // telão com o nome dela
  o.caixa(1.95,1.52,-3.06,1.30,.62,.05,{cor:C.preto,tipo:T.brilho,ch:.012});escrever(o,'rachel',1.95,1.91,-3.030,.17,{max:1.12});o.placa([1.39,1.58,-3.032],[2.51,1.58,-3.032],.18,{tipo:T.tela,x:1,s:3,cor:C.neon});
  K.escrivaninha(o,c,1.95,-2.72,1.60);K.guardaRoupa(o,c,3.52,-2.78,1.66);K.espelhoAlto(o,c,.62,-3.0,.80,1.85);
  for(const [y,s] of [[1.45,3],[1.92,8]]){o.caixa(-3.75,y,-2.98,.95,.035,.22,{cor:C.grafite,tipo:T.madeira,ch:.008});K.led(o,[-4.22,y-.006,-2.88],[-3.28,y-.006,-2.88],C.neon,.008);K.livros(o,-4.15,y+.035,-2.99,s===3?8:5,s)}
  o.bola(-3.48,2.06,-2.98,.09,.09,.09,{cor:C.azul,tipo:T.noturna,b:.7});o.torno(-3.5,1.485,-2.98,[[0,.04],[.05,.07],[.13,.03]],{cor:C.lilas,tipo:T.brilho});
  K.vaso(o,c,3.95,2.60,1.1,0,3);K.vaso(o,c,-3.95,2.60,1.0,3,8);
  o.macia(2.95,0,1.45,.95,.42,.90,.20,{cor:[.55,.42,.75],tipo:T.tecido,fn:p=>[p[0],p[1]-(p[1]>.3?.10*Math.exp(-((p[0]-2.95)**2+(p[2]-1.5)**2)*9):0),p[2]]});c.redondo(2.95,1.45,.40);
  K.tapete(o,2.95,1.45,1.8,1.5,[.42,.36,.58]);K.cadeiraGamer(o,c,1.85,-1.90,2.75);
  c.toque(3.52,-2.05,.90,'Guarda-roupa','guardaRoupa');c.toque(.62,-2.45,.75,'Espelho','espelho');
  c.toque(1.95,-1.5,.80,'Computador','computador');c.toque(-2.7,-.25,.95,'Cama','cama');c.toque(-1.1,-2.6,.6,'Janela','janela');
  c.coberta=c.por('coberta',{x:CAMA.x+.74,z:CAMA.z+.02,y:.42,g:0,sx:.38,sy:.8,sz:1});c.nasce=[-1.2,.35,0];return c;
}
export function banheiro(){
  const c=comodo('banheiro','Banheiro',5.0,4.2,{led:C.azul,piso:T.piso,pisoTam:0,pisoCor:[.36,.36,.50],pisoBrilho:.6,parede:[.40,.39,.54],painel:6,luzCor:[.80,.86,1],portas:[{id:'quarto',lado:'o',em:-.35,para:['quarto','banheiro'],nome:'Quarto',cor:C.neon}]}),o=c.obra;
  o.parte({},()=>{
    K.pia(o,c,-.55,-1.78,1.35,{led:C.azul});K.espelhoPia(o,c,-.55,1.15,-2.08,1.15,.85,C.azul);
    for(const [x,cor] of [[-1.02,C.lilas],[-.10,C.rosa],[-.02,C.azul]])o.cilindro(x,.87,-1.92,.026,.13,{cor,tipo:T.brilho,lados:9});
    K.vasoSanitario(o,c,-1.75,-1.70);K.toalhas(o,-1.80,1.75,-2.09);
    K.banheira(o,c,1.55,1.10,1.65,1.15,C.branco,{led:C.neon});
    // box de vidro com chuveiro
    o.caixa(1.55,0,-1.40,1.65,.07,1.25,{cor:[.24,.23,.34],tipo:T.marmore,ch:.01});o.tubo([[1.55,.9,-2.05],[1.55,2.12,-2.05],[1.55,2.18,-1.95],[1.55,2.16,-1.62]],.018,{cor:C.metal,tipo:T.metal,lados:8});o.cilindro(1.55,2.10,-1.58,.15,.03,{cor:C.metal,tipo:T.metal,lados:16});K.led(o,[.80,2.2,-2.06],[2.35,2.2,-2.06],C.azul);
    for(const y of [1.0,1.25])o.caixa(2.1,y,-2.02,.34,.02,.12,{cor:C.metal,tipo:T.metal});o.cilindro(2.02,1.02,-2.02,.03,.14,{cor:C.lilas,tipo:T.brilho});o.cilindro(2.16,1.27,-2.02,.03,.12,{cor:C.rosa,tipo:T.brilho});
    K.tapete(o,-.55,-1.05,1.0,.60,[.62,.54,.80]);K.tapete(o,.35,1.15,.62,.95,[.62,.54,.80]);K.vaso(o,c,-2.05,1.65,.8,1,4);K.vaso(o,c,.45,-1.85,.55,2,9);
  });
  c.bloco(1.55,-1.40,1.68,1.28);c.por('vidroBox',{x:1.55,z:-.76,sx:1.65,sy:2.0,a:1,some:.68});
  c.toque(-.55,-1.1,.8,'Pia','pia');c.toque(1.0,-.60,.8,'Chuveiro','chuveiro');c.toque(.55,1.1,.75,'Banheira','banheira');return c;
}
export function corredor1(){
  const c=comodo('corredor1','Corredor',4.4,15,{led:C.neon,alto:7.8,piso:T.madeira,pisoCor:[.42,.33,.39],luzF:.35,portas:[
    {id:'quarto',lado:'n',em:0,para:['quarto','corredor'],nome:'Quarto da Rachel',cor:C.neon},{id:'visita',lado:'o',em:-3.4,para:['banheiroVisita','corredor'],nome:'Banheiro de visita',cor:C.azul},{id:'cinema',lado:'l',em:-1.0,para:['cinema','corredor'],nome:'Sala de cinema',cor:C.rosa},{id:'cozinha',lado:'o',em:3.6,para:['cozinha','corredor'],nome:'Cozinha',cor:C.quente},{id:'segue',lado:'s',em:0,larg:3.6,para:['corredor2','norte'],nome:'',segue:true}]}),o=c.obra;
  o.parte({},()=>{K.tapete(o,0,.3,1.7,13.2,[.285,.225,.40],{tipo:T.tecido,borda:C.lilas});
    for(const [x,j,s] of [[-1.42,0,2],[1.42,5,7]])K.quadro(o,x,1.35,-7.5,.72,.80,j,C.neon,s);
    for(const [z,s] of [[-5.6,2],[1.4,5],[5.6,8]])K.vaso(o,c,1.85,z,1,s%4,s);K.vaso(o,c,-1.85,-.4,1.05,0,3);
    o.caixa(-1.92,.70,-5.6,.42,.05,1.2,{cor:C.grafite,tipo:T.madeira,ch:.01});o.caixa(-1.92,0,-5.6,.30,.70,.9,{cor:clarear(C.grafite,1.2),tipo:T.brilho,ch:.02});K.abajur(o,c,-1.92,.75,-5.9,C.lilas);o.torno(-1.92,.75,-5.25,[[0,.05],[.08,.09],[.18,.05],[.24,.06]],{cor:C.ouro,tipo:T.brilho});c.bloco(-1.92,-5.6,.44,1.2);
    for(let z=-6;z<7;z+=3){for(const s of [-1,1])K.fita(o,s*2.17,.02,z,.02,.02,1.6,C.neon);c.luz(0,z,2.1,[1,.84,.80],.35)}});
  return c;
}
export function banheiroVisita(){
  const c=comodo('banheiroVisita','Banheiro de visita',8.4,6.0,{led:C.quente,piso:T.marmore,pisoCor:[.72,.68,.76],pisoBrilho:.4,parede:[.74,.70,.78],painel:21,luzCor:[1,.90,.76],portas:[{id:'corredor',lado:'l',em:.6,para:['corredor1','visita'],nome:'Corredor',cor:C.neon}]}),o=c.obra;
  o.parte({},()=>{
    K.pia(o,c,-.2,-2.68,2.6,{cubas:2,corpo:[.36,.26,.30],tampo:C.marmore,torneira:C.ouro,led:C.quente});for(const x of [-.85,.45])K.espelhoPia(o,c,x,1.12,-2.98,1.0,1.0,C.quente,true);
    for(const x of [-1.65,1.25])K.pendente(o,c,x,1.75,-2.7,C.quente,.10);
    // banheira redonda num tablado com degrau
    o.prisma([[-4.15,-2.95],[-2.05,-2.95],[-2.05,-.9],[-2.5,-.45],[-4.15,-.45]],0,.16,{cor:C.marmoreE,tipo:T.marmore,b:.6});K.fita(o,-3.2,.02,-.44,1.6,.03,.02,C.quente);
    o.em([0,.16,0],0,()=>K.banheira(o,c,-3.15,-1.72,1.85,1.7,C.branco,{torneira:C.ouro,agua:[.55,.84,.95],led:C.quente}));c.bloco(-3.1,-1.7,2.15,2.5,{escuro:0});
    K.painelRipado(o,-3.1,-2.98,2.0,2.5,[.45,.31,.28]);const r=sorte(8);for(let i=0;i<26;i++)o.bola(-3.95+r()*1.7,1.5+r()*.85,-2.90,.11,.09,.07,{cor:clarear(C.verde,.8+.6*r()),tipo:T.folha,lados:7,voltas:5,s:i,linha:.4});
    K.vasoSanitario(o,c,2.35,-2.48);o.caixa(1.78,0,-2.45,.06,1.35,1.1,{cor:[.70,.62,.66],tipo:T.marmore,ch:.01});c.bloco(1.78,-2.45,.08,1.1);K.toalhas(o,3.35,1.65,-2.99,[.93,.80,.62]);
    K.tapete(o,-.2,-1.75,2.3,.85,[.52,.42,.66]);K.tapete(o,-1.55,.3,1.1,.8,[.52,.42,.66]);
    // banco e flores
    o.macia(-2.9,.12,1.75,1.7,.34,.62,.12,{cor:[.62,.50,.72],tipo:T.tecido});for(const s of [-1,1])o.caixa(-2.9+s*.7,0,1.75,.06,.14,.4,{cor:C.ouro,tipo:T.metal});c.bloco(-2.9,1.75,1.7,.62);
    K.vaso(o,c,-3.80,2.55,1.25,0,6);K.vaso(o,c,3.75,2.50,1.2,3,2);K.vaso(o,c,3.72,-2.35,1.0,2,11);
    o.cilindro(1.1,0,1.7,.34,.62,{cor:C.marmore,tipo:T.marmore,lados:20,ch:.02});o.torno(1.1,.62,1.7,[[0,.05],[.05,.10],[.20,.07],[.26,.09]],{cor:C.ouro,tipo:T.brilho});for(let i=0;i<9;i++){const g=i*2.4;o.bola(1.1+Math.sin(g)*.10*(i%3)*.8,.93+.05*(i%2),1.7+Math.cos(g)*.10*(i%3)*.8,.055,.045,.055,{cor:i%2?[1,.72,.84]:[.95,.90,1],lados:7,voltas:5,linha:.5})}c.redondo(1.1,1.7,.36);
  });
  c.toque(-.2,-1.9,.95,'Espelho','espelhoVisita');c.toque(-1.8,-1.1,.8,'Hidromassagem','hidro');return c;
}
export function cinema(){
  const c=comodo('cinema','Sala de cinema',8.6,6.8,{led:C.rosa,piso:T.felpudo,pisoCor:[.20,.15,.28],parede:[.215,.180,.310],painel:9,luzF:.12,luzCor:[.8,.6,1],portas:[{id:'corredor',lado:'o',em:1.4,para:['corredor1','cinema'],nome:'Corredor',cor:C.neon}]}),o=c.obra;
  K.televisao(o,c,0,.62,-3.38,5.2,1.86,{aura:C.neon,s:2});
  for(const s of [-1,1]){o.caixa(s*3.25,0,-3.1,.34,1.35,.36,{cor:C.preto,tipo:T.brilho,ch:.02});for(const y of [.35,.70,1.05])o.em([s*3.25,y,-2.915],[0,Math.PI/2,0],()=>o.cilindro(0,0,0,.11,.02,{cor:[.30,.27,.40],tipo:T.metal,lados:14}));c.bloco(s*3.25,-3.1,.36,.4)}
  o.caixa(0,.0,-3.15,3.4,.34,.42,{cor:C.preto,tipo:T.brilho,ch:.02});K.fita(o,0,.05,-2.93,3.2,.02,.02,C.rosa);c.bloco(0,-3.15,3.4,.44);
  K.virar(o,c,.25,1.05,2,v=>K.sofa(o,v,0,0,3.9,[.42,.24,.46],{d:1.15,led:C.rosa,almofadas:[[-1.35,C.lilas],[1.45,[.95,.62,.78]]]}));
  K.mesaCentro(o,c,.25,-.75,1.3,.6);o.torno(.05,.35,-.75,[[0,.09],[.16,.13]],{cor:[.95,.92,1],tipo:T.fosco,lados:12});const r=sorte(4);for(let i=0;i<16;i++)o.bola(.05+(r()-.5)*.17,.52+r()*.04,-.75+(r()-.5)*.17,.026,.022,.026,{cor:[1,.95,.80],lados:6,voltas:4,linha:.3});o.cilindro(.45,.35,-.70,.04,.14,{cor:C.rosa,tipo:T.brilho,lados:10});
  for(let i=0;i<46;i++)K.fita(o,-4.1+r()*8.2,.004,-3+r()*6.1,.022,.005,.022,i%3?C.neon:C.azul);
  c.luz(0,-1.4,4.4,[.55,.40,1],.6);c.sentar={x:.25,z:.92,y:.47,g:Math.PI};
  c.toque(.25,-.05,1.3,'Sofá','sentar');c.toque(0,-2.3,1.0,'Tela','cinema');return c;
}
export function cozinha(){
  const c=comodo('cozinha','Cozinha',9.2,6.6,{led:C.quente,piso:T.piso,pisoTam:4,pisoCor:[.50,.46,.56],pisoBrilho:.5,parede:[.70,.665,.735],painel:12,luzCor:[1,.86,.70],portas:[{id:'corredor',lado:'l',em:1.2,para:['corredor1','cozinha'],nome:'Corredor',cor:C.neon}]}),o=c.obra;
  o.parte({},()=>{
    K.geladeira(o,c,-3.95,-2.90);K.armarios(o,c,-3.42,-.85,-2.95);K.armarios(o,c,.25,3.2,-2.95);
    // fogão e coifa
    o.caixa(-.30,.02,-2.94,1.08,.86,.62,{cor:C.preto,tipo:T.metal,ch:.012});o.caixa(-.30,.885,-2.94,1.06,.022,.62,{cor:[.07,.06,.10],tipo:T.vidro});for(const [a,b] of [[-.25,-.14],[.25,-.14],[-.25,.16],[.25,.16]])o.cilindro(-.30+a,.905,-2.94+b,.10,.004,{cor:[1,.42,.30],tipo:T.neon,b:.25,lados:18,linha:0});
    o.placa([-.70,.22,-2.624],[.10,.22,-2.624],.42,{tipo:T.vidro,cor:[.3,.25,.35],uv:[[0,0],[.8,0],[.8,.4],[0,.4]]});o.prisma([[-.85,-3.25],[.25,-3.25],[.25,-2.75],[-.85,-2.75]],1.62,.10,{cor:C.metal,tipo:T.metal});o.caixa(-.30,1.70,-3.05,.42,1.0,.36,{cor:C.metal,tipo:T.metal,ch:.012});K.led(o,[-.75,1.61,-2.8],[.15,1.61,-2.8],C.quente,.012);c.bloco(-.30,-2.94,1.1,.64);
    o.torno(-.55,.905,-2.80,[[0,.11],[.02,.13],[.13,.13]],{cor:[.70,.30,.36],tipo:T.brilho,lados:16});o.torno(-.55,1.03,-2.80,[[0,.135],[.03,.09],[.05,.02],[.07,.02]],{cor:[.70,.30,.36],tipo:T.brilho,lados:16});
    // pia, cafeteira, frutas
    o.caixa(1.35,.895,-2.92,.66,.02,.42,{cor:[.42,.42,.50],tipo:T.metal});o.tubo([[1.35,.90,-3.12],[1.35,1.22,-3.12],[1.35,1.28,-3.02],[1.35,1.22,-2.92]],.016,{cor:C.metal,tipo:T.metal,lados:8});
    o.caixa(2.55,.91,-2.98,.26,.34,.30,{cor:C.preto,tipo:T.brilho,ch:.02});K.fita(o,2.55,1.16,-2.825,.16,.012,.01,C.azul);o.cilindro(2.55,.93,-2.80,.035,.07,{cor:C.branco,tipo:T.brilho,lados:10});
    o.torno(-1.6,.91,-2.9,[[0,.07],[.03,.15],[.08,.19]],{cor:C.branco,tipo:T.brilho,lados:16});for(const [a,b,k] of [[-.06,.03,[.95,.42,.32]],[.07,.0,[.98,.74,.30]],[0,-.07,[.60,.82,.36]],[.01,.08,[.90,.36,.40]]])o.bola(-1.6+a,1.0,-2.9+b,.06,.06,.06,{cor:k,tipo:T.brilho,lados:9,voltas:6});K.livros(o,-2.75,.905,-3.05,5,14);
    // mesa de jantar
    o.caixa(-.6,.72,.70,2.6,.06,1.15,{cor:C.preto,tipo:T.marmore,ch:.02,b:.7});for(const s of [-1,1])o.caixa(-.6+s*.95,0,.70,.09,.72,.75,{cor:C.preto,tipo:T.metal,ch:.012});c.bloco(-.6,.70,2.6,1.15);
    for(const [x,z] of [[-1.35,.52],[.15,.52],[-1.35,.95],[.15,.95]]){o.cilindro(x,.782,z,.15,.012,{cor:[.93,.92,.97],tipo:T.brilho,lados:18});o.cilindro(x,.794,z,.09,.006,{cor:[.80,.76,.88],tipo:T.brilho,lados:16})}
    o.torno(-.6,.78,.70,[[0,.06],[.10,.09],[.20,.05]],{cor:C.lilas,tipo:T.brilho});for(let i=0;i<9;i++){const g=i*2.4;o.bola(-.6+Math.sin(g)*.09,1.06+.05*(i%3),.70+Math.cos(g)*.09,.05,.045,.05,{cor:i%2?[1,.75,.86]:[.86,.72,1],lados:7,voltas:5,linha:.5})}
    for(const x of [-1.4,-.6,.2])K.pendente(o,c,x,1.75,.55,C.quente,.13);
    K.vaso(o,c,-4.15,2.75,1.3,0,3);K.vaso(o,c,4.15,2.75,1.0,1,7);K.vaso(o,c,3.95,-2.75,1.15,0,12);K.quadro(o,3.85,1.35,-3.28,.62,.62,3,C.quente,5);
  });
  for(const [x,z,g] of [[-1.35,-.18,0],[.15,-.18,0],[-1.35,1.58,Math.PI],[.15,1.58,Math.PI],[-2.25,.7,Math.PI/2],[1.05,.7,-Math.PI/2]])K.cadeira(o,c,x,z,g,[.33,.25,.42]);
  c.toque(-3.95,-2.1,.8,'Geladeira','geladeira');c.toque(2.4,-2.2,.75,'Cafeteira','cafeteira');c.toque(-.3,-2.2,.7,'Fogão','fogao');return c;
}
export function corredor2(){
  const c=comodo('corredor2','Corredor',4.4,11,{led:C.neon,alto:7.8,piso:T.madeira,pisoCor:[.42,.33,.39],luzF:.32,portas:[{id:'norte',lado:'n',em:0,larg:3.6,para:['corredor1','segue'],nome:'',segue:true,folha:'nada'},{id:'sala',lado:'l',em:-1.2,larg:1.5,para:['sala','corredor'],nome:'Sala de estar',cor:C.azul},{id:'velho',lado:'o',em:2.6,para:['quartoVelho','corredor'],nome:'Quarto antigo',cor:[.75,.60,.45]}]}),o=c.obra;
  o.parte({},()=>{K.tapete(o,0,-.4,1.7,9.8,[.285,.225,.40],{tipo:T.tecido,borda:C.lilas});K.vaso(o,c,-1.85,-2.4,1.05,0,9);K.vaso(o,c,1.85,1.6,1.05,3,4);K.vaso(o,c,1.80,4.9,1.3,0,14);
    o.caixa(0,.0,5.15,1.5,.72,.36,{cor:C.grafite,tipo:T.brilho,ch:.02});K.abajur(o,c,-.45,.72,5.15,C.lilas);c.bloco(0,5.15,1.5,.4);K.livros(o,.05,.72,5.15,7,21);K.gatoPelucia(o,.58,.72,5.18,.55);
    for(let z=-4;z<5;z+=2.8){for(const s of [-1,1])K.fita(o,s*2.17,.02,z,.02,.02,1.5,C.neon);c.luz(0,z,2.1,[1,.84,.80],.35)}});
  return c;
}
export function sala(){
  const c=comodo('sala','Sala de estar',15,10.5,{led:C.neon,alto:8.2,piso:T.piso,pisoTam:8,pisoCor:[.70,.655,.700],pisoBrilho:.5,parede:[.80,.775,.860],painel:16,luzCor:[1,.90,.84],luzF:.30,portas:[{id:'corredor',lado:'o',em:.9,larg:1.5,para:['corredor2','sala'],nome:'Corredor',cor:C.neon},{id:'saida',lado:'n',em:6.2,larg:1.25,para:['predio','casa'],nome:'Sair do apartamento',cor:[.62,1,.78],placa:'saida'}]}),o=c.obra;
  const creme=[.840,.805,.850],marinho=[.27,.30,.52];
  K.janelaCidade(o,c,-2.75,-5.25,5.7,2.05,.30,{cortina:[.80,.77,.90],vaos:4});K.painelRipado(o,2.75,-5.25,4.3,2.62,[.42,.29,.27]);K.televisao(o,c,2.75,.86,-5.14,3.0,1.36,{aura:C.neon,s:5});
  o.caixa(2.75,.22,-4.92,3.9,.36,.44,{cor:C.preto,tipo:T.brilho,ch:.02});K.fita(o,2.75,.20,-4.70,3.7,.02,.02,C.quente);c.bloco(2.75,-4.92,3.9,.48);K.livros(o,1.02,.58,-4.95,6,4);o.torno(4.15,.58,-4.92,[[0,.06],[.10,.10],[.26,.04],[.32,.06]],{cor:C.ouro,tipo:T.brilho});K.gatoPelucia(o,1.75,.58,-4.90,.55);
  // canto da janela: sofá grande virado para a sala, com a cidade atrás
  K.tapete(o,-2.75,-2.55,5.2,3.4,[.50,.46,.62],{borda:[.72,.66,.84]});
  K.sofa(o,c,-2.75,-3.75,4.2,creme,{d:1.12,led:C.neon,almofadas:[[-1.55,marinho],[1.55,marinho],[1.05,C.lilas]]});K.mesaCentro(o,c,-2.75,-1.95,1.8,.85);o.caixa(-2.35,.352,-1.90,.30,.03,.22,{cor:C.roxo,ch:.006});o.caixa(-2.34,.382,-1.91,.26,.025,.19,{cor:C.creme,ch:.006});o.torno(-3.1,.35,-1.95,[[0,.07],[.05,.12]],{cor:C.branco,tipo:T.brilho});
  K.virar(o,c,-5.55,-2.0,1,v=>K.sofa(o,v,0,0,1.25,marinho,{d:1.0}));K.luminariaArco(o,c,-6.35,-3.6,1);
  // canto da tevê: poltrona dupla de frente para a tela
  K.tapete(o,2.75,-2.35,4.2,2.9,[.34,.30,.50],{borda:C.lilas});K.virar(o,c,2.75,-1.55,2,v=>K.sofa(o,v,0,0,2.5,[.46,.36,.62],{d:1.0,led:C.neon,almofadas:[[-.7,creme],[.75,marinho]]}));
  // mesinha com o telefone
  o.cilindro(.02,0,-3.75,.05,.50,{cor:C.metal,tipo:T.metal});o.cilindro(.02,.0,-3.75,.22,.03,{cor:C.preto,tipo:T.brilho});o.cilindro(.02,.50,-3.75,.32,.035,{cor:C.preto,tipo:T.marmore,b:.6,lados:22});c.redondo(.02,-3.75,.30);
  o.em([.02,.54,-3.72],[0,-.35,0],()=>{o.caixa(0,0,0,.20,.36,.025,{cor:C.preto,tipo:T.brilho,ch:.01,sem:''});o.placa([-.085,.03,.014],[.085,.03,.014],.30,{tipo:T.tela,x:3,s:9,cor:C.neon})});c.luz(.02,-3.35,1.3,C.neon,.75);
  // estante, plantas, aquário e mesa de jantar
  K.estante(o,c,-6.60,-4.95,1.5,2.15,5);K.vaso(o,c,-7.05,-.95,1.35,0,2);K.vaso(o,c,.35,-4.75,1.25,1,6);K.vaso(o,c,7.0,-2.6,1.35,0,8);K.vaso(o,c,-7.0,4.6,1.4,3,3);K.vaso(o,c,7.0,4.55,1.25,2,13);K.vaso(o,c,5.15,-4.85,.9,3,17);
  o.caixa(-3.6,.0,2.95,2.9,.66,.60,{cor:C.grafite,tipo:T.brilho,ch:.02});for(const y of [.66,1.32])o.caixa(-3.6,y,2.95,2.8,.05,.54,{cor:C.preto,tipo:T.metal,ch:.01});o.caixa(-3.6,.70,2.92,2.7,.62,.40,{cor:[.20,.52,.85],tipo:T.agua});c.bloco(-3.6,2.95,2.9,.62);c.luz(-3.6,3.3,2.6,[.35,.70,1],.9);
  const r=sorte(9);for(let i=0;i<9;i++){const x=-4.7+r()*2.2,y=.84+r()*.38,k=[[1,.60,.30],[.96,.86,.40],[.95,.45,.70]][i%3];o.bola(x,y,3.15,.062,.036,.014,{cor:k,tipo:T.neon,b:.1,lados:8,voltas:5});o.facetas([{p:[[x-.055,y,3.15],[x-.115,y-.036,3.15],[x-.115,y+.036,3.15]].reverse()}],{cor:k,tipo:T.neon,b:.1,linha:0})}
  for(let i=0;i<7;i++){const x=-4.75+i*.38;o.tubo([[x,.70,3.14],[x+.03,.80,3.145],[x-.02,.90+.05*(i%3),3.14]],u=>.022*(1-u*.8),{cor:[.30,.75,.55],lados:5,linha:.4,tipo:T.neon,b:.05})}
  K.tapete(o,3.9,3.1,3.6,2.4,[.42,.36,.58],{tipo:T.tecido,borda:C.lilas});o.caixa(3.9,.72,3.1,2.0,.05,.95,{cor:C.madeiraC,tipo:T.madeira,ch:.015});for(const s of [-1,1])o.caixa(3.9+s*.8,0,3.1,.07,.72,.6,{cor:C.preto,tipo:T.metal});c.bloco(3.9,3.1,2.0,.95);o.torno(3.9,.77,3.1,[[0,.05],[.08,.08],[.18,.04]],{cor:C.azul,tipo:T.brilho});for(let i=0;i<7;i++){const g=i*2.4;o.bola(3.9+Math.sin(g)*.07,1.02+.04*(i%3),3.1+Math.cos(g)*.07,.045,.04,.045,{cor:i%2?[1,.75,.86]:[.86,.72,1],lados:7,voltas:5,linha:.5})}
  for(const [x,z,g] of [[3.35,2.30,0],[4.45,2.30,0],[3.35,3.92,Math.PI],[4.45,3.92,Math.PI]])K.cadeira(o,c,x,z,g,[.62,.52,.78]);
  K.quadro(o,5.12,1.45,-5.2,.46,.80,5,C.neon,7);
  c.sentar={x:-2.75,z:-3.62,y:.50,g:0};
  c.toque(-2.75,-2.85,1.5,'Sofá','sentar');c.toque(2.75,-4.0,1.2,'Televisão','tv');c.toque(.02,-3.1,.70,'Telefone','telefone');c.toque(-3.6,3.75,1.2,'Aquário','aquario');c.toque(-6.60,-4.2,.8,'Estante','estante');return c;
}
export function quartoVelho(){
  const c=comodo('quartoVelho','Quarto antigo',7.0,5.8,{piso:T.madeira,pisoCor:[.40,.33,.31],parede:[.56,.52,.55],painel:0,luzF:.30,luzCor:[1,.80,.62],portas:[{id:'corredor',lado:'l',em:.7,para:['corredor2','velho'],nome:'Corredor',cor:[.75,.60,.45]}]}),o=c.obra,m=[.48,.34,.25];
  o.parte({},()=>{K.janelaCidade(o,c,.4,-2.9,1.35,1.10,.95,{moldura:[.42,.34,.30],vaos:2});
    // cama desmontada: cabeceira, laterais, estrado e colchão encostados na parede
    o.em([-2.55,0,-2.62],[0,-.16,0],()=>{o.caixa(0,0,0,1.55,1.05,.07,{cor:m,tipo:T.madeira,ch:.012,sem:''});for(let i=0;i<4;i++)o.caixa(-.5+i*.33,.22,.045,.06,.60,.03,{cor:clarear(m,1.25),tipo:T.madeira});for(const s of [-1,1])o.caixa(s*.74,0,0,.09,1.18,.09,{cor:clarear(m,.85),tipo:T.madeira,ch:.012})});
    o.em([-2.95,0,-2.28],[0,-.20,.05],()=>o.macia(0,.02,0,1.05,1.75,.20,.07,{cor:[.80,.76,.74],tipo:T.tecido,semFundo:false}));for(let i=0;i<3;i++)o.em([-2.3+i*.11,0,-2.15+i*.05],[.0,-.28,-.10-.03*i],()=>o.caixa(0,0,0,.09,1.9,.035,{cor:clarear(m,.95+.12*i),tipo:T.madeira,sem:''}));
    for(let i=0;i<6;i++)o.em([-2.75+i*.02,.02+i*.032,-.95+i*.015],.12+.05*Math.sin(i*4),()=>o.caixa(0,0,0,1.35,.028,.09,{cor:clarear(m,.9+.08*(i%3)),tipo:T.madeira,sem:''}));c.bloco(-2.65,-2.35,1.7,.85);c.bloco(-2.75,-.92,1.35,.2);
    // caixas, lençol sobre a poltrona, estante torta e tevê antiga
    K.caixaPapelao(o,c,2.75,0,-2.45,1.15,.1);K.caixaPapelao(o,null,2.70,.44,-2.48,.9,-.2,[.72,.56,.41]);K.caixaPapelao(o,c,2.05,0,-2.50,.9,.3,[.60,.45,.33]);K.caixaPapelao(o,c,-2.9,0,2.15,1.2,.35);K.caixaPapelao(o,null,-2.88,.46,2.15,.8,.0,[.74,.58,.42]);K.caixaPapelao(o,c,-2.2,0,2.4,.85,-.3);
    o.macia(-.55,.0,1.55,1.25,.95,1.05,.22,{cor:[.90,.88,.90],tipo:T.tecido,n:4,fn:p=>{const k=Math.max(0,1-p[1]/.95),a=Math.atan2(p[0]+.55,p[2]-1.55);return [p[0]+(p[0]+.55)*k*(.16+.06*Math.sin(a*9)),p[1]-(p[2]>1.6?.32*Math.max(0,p[1]-.4):0),p[2]+(p[2]-1.55)*k*(.16+.06*Math.sin(a*9))]}});c.bloco(-.55,1.55,1.3,1.1);
    o.caixa(-.75,.0,-2.62,.95,.52,.45,{cor:clarear(m,.8),tipo:T.madeira,ch:.01});o.caixa(-.75,.52,-2.60,.72,.58,.46,{cor:[.34,.29,.30],tipo:T.madeira,ch:.03});o.macia(-.82,.58,-2.37,.48,.44,.05,.022,{cor:[.18,.22,.24],tipo:T.brilho,n:2,semFundo:false});for(const y of [.95,.85])o.cilindro(-.48,y,-2.36,.025,.02,{cor:C.metal,tipo:T.metal});for(const s of [-1,1])o.tubo([[-.75,1.10,-2.6],[-.75+s*.25,1.48,-2.65]],.008,{cor:C.metal,tipo:T.metal,lados:4});c.bloco(-.75,-2.62,.95,.48);
    o.em([1.62,0,-2.7],[0,-.10,.10],()=>{o.tubo([[0,0,0],[0,1.35,0]],.018,{cor:clarear(m,1.3),lados:6});o.torno(0,0,0,[[0,.13],[.26,.05]],{cor:[.82,.68,.42],tipo:T.felpudo,lados:9})});
    o.tubo([[.4,2.7,.2],[.4,2.05,.2]],.008,{cor:C.preto,lados:4});o.bola(.4,1.98,.2,.06,.08,.06,{cor:C.quente,tipo:T.noturna,b:1});c.luz(.4,.4,3.2,C.quente,.8);
    const r=sorte(31);for(let i=0;i<9;i++)o.em([-2+r()*4.5,.003,-1+r()*3.2],r()*6,()=>o.caixa(0,0,0,.14,.003,.10,{cor:[.86,.83,.78],linha:.3}));
    // rachadura na parede e teias
    for(const [p,k] of [[[[1.55,2.45],[1.66,2.20],[1.60,2.02],[1.74,1.80],[1.70,1.62]],.010],[[[1.66,2.20],[1.80,2.10],[1.86,1.96]],.007]])o.tubo(p.map(([x,y])=>[x,y,-2.892]),k,{cor:[.26,.22,.26],lados:4,linha:0});
  });
  c.toque(-2.4,-1.6,.9,'Cama desmontada','camaVelha');c.toque(2.3,-1.85,.85,'Caixas','caixas');c.toque(-.75,-1.95,.8,'TV antiga','tvVelha');c.poeira=true;return c;
}
