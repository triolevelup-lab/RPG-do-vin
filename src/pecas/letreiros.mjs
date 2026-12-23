// Todos os letreiros do jogo, escritos uma vez numa folha só, na hora em que abre.
import {T} from './obra.mjs';
const L=(id,texto,cor='#ffffff',op={})=>({id,texto,cor,...op});
export const lista=[
  L('horizon','PROJECT HORIZON','#e9dcff',{sub:'ECHOES OF TOMORROW'}),L('rachel','RACHEL SINCLAIR','#e6d2ff'),
  L('armas1','VEKTOR ARMAS','#ff8a7a',{sub:'LÂMINAS · PLASMA · DEFESA'}),L('armas2','ARSENAL ÉGIDE','#ffb067',{sub:'EQUIPAMENTO TÁTICO'}),L('cafe','CAFÉ LUAR','#ffd59a',{sub:'ABERTO ATÉ TARDE'}),L('moda','ATELIÊ NOVA','#ffb3e2',{sub:'MODA'}),L('mercado','MERCADO 24H','#9affc8'),
  L('livros','LIVRARIA PÁGINA','#ffe2b0'),L('tech','NEXO TECH','#9ad4ff',{sub:'ROBÓTICA E PEÇAS'}),L('lamen','LÁMEN DO PORTO','#ff9d86',{sub:'QUENTE E RÁPIDO'}),L('fliper','ARCADE ÓRBITA','#c79aff',{sub:'JOGUE AGORA'}),L('flores','FLORA','#ffc4dc'),
  L('hotel','HOTEL ZÊNITE','#ffe6b8'),L('clinica','CLÍNICA NEXUS','#9fffe9'),L('banco','BANCO CENTAURO','#c9d6ff'),L('musica','NOTA AZUL','#8fc4ff',{sub:'DISCOS'}),L('predio','RESIDENCIAL ECLIPSE','#e4d0ff'),L('torre','TORRE HORIZON','#d8c4ff'),L('metro','ESTAÇÃO CENTRAL','#bfe0ff'),L('museu','MUSEU DO AMANHÃ','#ffe9c6'),L('aquario','AQUÁRIO','#9be8ff'),L('teatro','TEATRO ÍRIS','#ffc0d8'),
  L('onibus','ÔNIBUS','#ffffff'),L('parada','PARADA','#ffffff'),L('taxi','TÁXI','#2a1d00',{fundo:'#ffd34d'}),L('linha7','NEXUS PRIME — NOVA PRIME','#ffd98a'),L('aberto','ABERTO','#a8ffc9'),L('parque','PARQUE DAS ESTRELAS','#d6ffd9'),L('jardim','JARDIM SUSPENSO','#d6ffd9'),
  L('n1201','1201','#d9ccff'),L('n1202','1202','#d9ccff'),L('n1203','1203','#d9ccff'),L('n1204','1204','#ffe2a8'),L('n1205','1205','#d9ccff'),L('n1206','1206','#d9ccff'),L('andar12','12º ANDAR','#d9ccff'),L('elevador','ELEVADOR','#bfe0ff'),
  L('beba','BEBA NÉBULA','#ff9df0',{sub:'SABOR UVA'}),L('voe','VOE NOVA PRIME','#9fe0ff',{sub:'O CÉU É PERTO'}),L('sonhe','SONHE ALTO','#ffd0a0'),L('neo','NEO','#ff8ad8'),L('sync','SYNC','#8ad4ff'),L('orbe','ORBE','#c6a0ff'),L('kaze','KAZE','#ffb38a'),L('sol','SÓL','#ffe28a'),
  L('placaR','RCH 07','#3a2470'),L('garagem','GARAGEM','#ffe9a8'),L('garagemE','GARAGEM ECLIPSE','#cfe4ff',{sub:'MORADORES'}),L('motos','MOTOS','#e6ccff'),L('devagar','DEVAGAR','#ffd98a'),...['A1','A2','A3','A4','A5','A6'].map(t=>L('v'+t,t,'#dfe6ff')),L('lab','LABORATÓRIO','#a8fff0'),L('escola','ESCOLA CELESTE','#cfe6ff'),L('novaprime','NOVA PRIME','#ffe6b0'),L('nexusprime','NEXUS PRIME','#e8ccff'),L('saida','SAÍDA','#a8ffc9'),L('caixa','CAIXA','#ffe2a8'),L('menu','CARDÁPIO','#ffd59a',{sub:'CAFÉ · CHÁ · TORTA'})
];
const lugar=new Map();
export function pintarLetreiros(){
  const W=2048,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let x=8,y=8,alt=0;
  g.textBaseline='middle';g.textAlign='center';
  for(const l of lista){
    const T1=64,f=t=>`800 ${t}px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",Inter,Roboto,Arial,sans-serif`;g.font=f(T1);try{g.letterSpacing='5px'}catch{}
    const w=Math.ceil(g.measureText(l.texto).width)+40,h=l.sub?112:84;if(x+w>W-8){x=8;y+=alt+8;alt=0}
    if(l.fundo){g.fillStyle=l.fundo;g.fillRect(x,y,w,h)}
    g.fillStyle=l.cor;g.fillText(l.texto,x+w/2+2,y+44);
    if(l.sub){g.font=f(24);try{g.letterSpacing='6px'}catch{}g.fillText(l.sub,x+w/2+3,y+92)}
    lugar.set(l.id,{u0:x/W,u1:(x+w)/W,v0:1-(y+h)/H,v1:1-y/H,asp:w/h});x+=w+8;alt=Math.max(alt,h);
  }
  if(y+alt>H)throw Error('LETREIROS_NAO_CABEM');
  return c;
}
// Escreve um letreiro centrado em (x,y,z), virado para a frente. alt = altura em metros.
export function escrever(o,id,x,y,z,alt,op={}){
  const l=lugar.get(id)??{u0:0,u1:.01,v0:0,v1:.01,asp:5},w=Math.min(op.max??99,alt*l.asp),h=w/l.asp,p={tipo:T.letreiro,cor:op.cor??[1,1,1],b:op.b??.8,uv:[[l.u0,l.v0],[l.u1,l.v0],[l.u1,l.v1],[l.u0,l.v1]]};
  if(op.vertical){// em pé, lido de baixo para cima, como letreiro de prédio
    o.facetas([{p:[[x+h/2,y-w/2,z],[x+h/2,y+w/2,z],[x-h/2,y+w/2,z],[x-h/2,y-w/2,z]],uv:p.uv}],{linha:0,...p});return [h,w];
  }
  o.placa([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],h,p);return [w,h];
}
export const proporcao=id=>lugar.get(id)?.asp??5;
