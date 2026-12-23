// Todos os letreiros do jogo, escritos uma vez numa folha só, na hora em que abre.
import {T} from './obra.mjs';
const L=(id,texto,cor='#ffffff',op={})=>({id,texto,cor,...op});
export const lista=[
  L('horizon','PROJECT HORIZON','#e9dcff',{sub:'ECHOES OF TOMORROW'}),L('rachel','RACHEL SINCLAIR','#e6d2ff'),
  L('armas1','VEKTOR ARMAS','#ff8a7a',{sub:'LÂMINAS · PLASMA · DEFESA'}),L('armas2','ARSENAL ÉGIDE','#ffb067',{sub:'EQUIPAMENTO TÁTICO'}),L('cafe','CAFÉ LUAR','#ffd59a',{sub:'ABERTO ATÉ TARDE'}),L('moda','ATELIÊ NOVA','#ffb3e2',{sub:'MODA'}),L('mercado','MERCADO 24H','#9affc8'),
  L('livros','LIVRARIA PÁGINA','#ffe2b0'),L('tech','NEXO TECH','#9ad4ff',{sub:'ROBÓTICA E PEÇAS'}),L('lamen','LÁMEN DO PORTO','#ff9d86',{sub:'QUENTE E RÁPIDO'}),L('fliper','ARCADE ÓRBITA','#c79aff',{sub:'JOGUE AGORA'}),L('flores','FLORA','#ffc4dc'),
  L('hotel','HOTEL ZÊNITE','#ffe6b8'),L('clinica','CLÍNICA NEXUS','#9fffe9'),L('banco','BANCO CENTAURO','#c9d6ff'),L('musica','NOTA AZUL','#8fc4ff',{sub:'DISCOS'}),L('predio','RESIDENCIAL ECLIPSE','#e4d0ff'),L('torre','TORRE HORIZON','#d8c4ff'),L('metro','ESTAÇÃO CENTRAL','#bfe0ff'),L('museu','MUSEU DO AMANHÃ','#ffe9c6'),L('aquario','AQUÁRIO','#9be8ff'),L('teatro','TEATRO ÍRIS','#ffc0d8'),
  L('onibus','ÔNIBUS','#ffffff'),L('parada','PARADA','#ffffff'),L('taxi','TÁXI','#2a1d00',{fundo:'#ffd34d'}),L('linha7','NEXUS PRIME — NOVA PRIME','#ffd98a'),L('aberto','ABERTO','#a8ffc9'),L('parque','PARQUE DAS ESTRELAS','#d6ffd9'),L('jardim','JARDIM SUSPENSO','#d6ffd9'),
  L('n1201','1201','#d9ccff'),L('n1202','1202','#d9ccff'),L('n1203','1203','#d9ccff'),L('n1204','1204','#ffe2a8'),L('n1205','1205','#d9ccff'),L('n1206','1206','#d9ccff'),L('andar12','12º ANDAR','#d9ccff'),L('n1501','1501','#d9ccff'),L('n1502','1502','#ffe2a8'),L('n1503','1503','#d9ccff'),L('n1504','1504','#d9ccff'),L('n1505','1505','#d9ccff'),L('andar15','15º ANDAR','#d9ccff'),L('mkMakoto','MAKOTO','#ffffff'),L('naoEntre','NÃO ENTRE','#ffffff'),L('estudando','ESTUDANDO!','#ffffff'),L('mkPais','PAIS','#ffe9c4'),L('mkBanho','BANHEIRO','#d8fff0'),L('bemvindo','BEM-VINDO','#fff3da'),L('elevador','ELEVADOR','#bfe0ff'),
  L('beba','BEBA NÉBULA','#ff9df0',{sub:'SABOR UVA'}),L('voe','VOE NOVA PRIME','#9fe0ff',{sub:'O CÉU É PERTO'}),L('sonhe','SONHE ALTO','#ffd0a0'),L('neo','NEO','#ff8ad8'),L('sync','SYNC','#8ad4ff'),L('orbe','ORBE','#c6a0ff'),L('kaze','KAZE','#ffb38a'),L('sol','SÓL','#ffe28a'),
  L('metroV','METRÔ','#ffffff'),L('proximo','PRÓXIMO TREM','#ffd98a'),L('bilhetes','BILHETES','#d9f0ff'),L('plataforma','PLATAFORMA','#cfe9ff'),L('masc','MASCULINO','#a9d4ff'),L('fem','FEMININO','#ffc2e4'),L('saida','SAÍDA','#b8ffd9'),L('estNexus','NEXUS PRIME','#e6d2ff',{sub:'ESTAÇÃO CENTRAL'}),L('estNova','NOVA PRIME','#bdf6ff',{sub:'ESTAÇÃO DO MAR'}),L('paraNexus','PARA NEXUS PRIME','#ffd98a'),L('paraNova','PARA NOVA PRIME','#ffd98a'),
  L('placaR','RCH 07','#3a2470'),L('garagem','GARAGEM','#ffe9a8'),L('garagemE','GARAGEM ECLIPSE','#cfe4ff',{sub:'MORADORES'}),L('motos','MOTOS','#e6ccff'),L('devagar','DEVAGAR','#ffd98a'),...['A1','A2','A3','A4','A5','A6'].map(t=>L('v'+t,t,'#dfe6ff')),L('lab','LABORATÓRIO','#a8fff0'),L('bytelab','BYTELAB','#bffcff',{sub:'COMPUTAÇÃO E SISTEMAS'}),L('byte','BYTELAB','#c9fbff'),L('refeitorio','REFEITÓRIO','#ffe2b0'),L('recepcao','RECEPÇÃO','#d6fbff'),L('andar9','9º ANDAR','#c9fbff',{sub:'DESENVOLVIMENTO'}),L('funcionarios','FUNCIONÁRIOS','#c9fbff'),L('visitantes','VISITANTES','#e6dcff'),L('nuvem','DATACENTER NUVEM','#a9dcff'),L('pixel','EDIFÍCIO PIXEL','#e2d6ff'),L('hoje','HOJE TEM LASANHA','#ffe2b0',{sub:'SOPA · SALADA · SUCO'}),L('ideias','SALA DE IDEIAS','#d6fbff'),L('padaria','PADARIA BIT','#ffd9a0',{sub:'PÃO QUENTE A CADA HORA'}),L('escola','ESCOLA CELESTE','#cfe6ff'),L('novaprime','NOVA PRIME','#ffe6b0'),L('nexusprime','NEXUS PRIME','#e8ccff'),L('saida','SAÍDA','#a8ffc9'),L('caixa','CAIXA','#ffe2a8'),L('menu','CARDÁPIO','#ffd59a',{sub:'CAFÉ · CHÁ · TORTA'}),L('interditada','ZONA INTERDITADA','#ffb35c'),L('perigo','PERIGO','#ff8a5c'),L('aovivo','AO VIVO','#ffffff'),L('plantao','PLANTÃO','#ffffff')
];
const lugar=new Map();
export function pintarLetreiros(){
  const W=2048,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.textBaseline='middle';g.textAlign='center';
  // números de porta e de vaga são pequenos no jogo: ocupam metade. Mesma altura fica junta, sem sobra entre as linhas.
  const f=t=>`800 ${t}px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",Inter,Roboto,Arial,sans-serif`,letra=(t,e)=>{g.font=f(t);try{g.letterSpacing=e+'px'}catch{}};
  const medir=e=>lista.map(l=>{const k=(/^(n1|vA|placaR)/.test(l.id)?.5:1)*e;letra(64*k,5*k);let w=g.measureText(l.texto).width;if(l.sub){letra(24*k,6*k);w=Math.max(w,g.measureText(l.sub).width)}return {l,k,w:Math.ceil(w+40*k),h:Math.ceil((l.sub?112:84)*k)}}).sort((a,b)=>b.h-a.h||b.w-a.w);
  const arrumar=L=>{// em cada linha, encaixa o maior que ainda cabe. null: não coube na folha
    const pronto=[];let x=8,y=8,alt=0;
    while(L.length){let i=L.findIndex(m=>x+m.w<=W-8);if(i<0){if(x===8)return null;x=8;y+=alt+8;alt=0;continue}const [m]=L.splice(i,1);pronto.push({...m,x,y});x+=m.w+8;alt=Math.max(alt,m.h);if(y+alt>H)return null}
    pintarLetreiros.usado=(y+alt)/H;return pronto;
  };
  // Cada aparelho desenha com as letras que tem. Se elas forem largas demais, todas diminuem um pouco até caber.
  let e=1,arrumados;while(!(arrumados=arrumar(medir(e))))e*=.96;pintarLetreiros.escala=e;
  for(const {l,k,w,h,x,y} of arrumados){
    if(l.fundo){g.fillStyle=l.fundo;g.fillRect(x,y,w,h)}
    letra(64*k,5*k);g.fillStyle=l.cor;g.fillText(l.texto,x+w/2+2*k,y+44*k);
    if(l.sub){letra(24*k,6*k);g.fillText(l.sub,x+w/2+3*k,y+92*k)}
    lugar.set(l.id,{u0:x/W,u1:(x+w)/W,v0:1-(y+h)/H,v1:1-y/H,asp:w/h});
  }
  return c;
}
// Escreve um letreiro centrado em (x,y,z), virado para a frente. alt = altura em metros.
export function escrever(o,id,x,y,z,alt,op={}){
  const l=lugar.get(id)??{u0:0,u1:.01,v0:0,v1:.01,asp:5},w=Math.min(op.max??99,alt*l.asp),h=w/l.asp,p={tipo:T.letreiro,cor:op.cor??[1,1,1],b:op.b??.8,parte:op.parte??0,uv:[[l.u0,l.v0],[l.u1,l.v0],[l.u1,l.v1],[l.u0,l.v1]]};
  if(op.vertical){// em pé, lido de baixo para cima, como letreiro de prédio
    o.facetas([{p:[[x+h/2,y-w/2,z],[x+h/2,y+w/2,z],[x-h/2,y+w/2,z],[x-h/2,y-w/2,z]],uv:p.uv}],{linha:0,...p});return [h,w];
  }
  o.placa([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],h,p);return [w,h];
}
export const proporcao=id=>lugar.get(id)?.asp??5;
