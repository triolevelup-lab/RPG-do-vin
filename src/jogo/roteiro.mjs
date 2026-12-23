// A história em etapas: o que fazer agora, para onde a setinha aponta e o que muda a cada passo.
// Ordem: acordar > vestir > cafe > moto > empresa > mesa > trem > casa > familia > sofa > luta > livre
import {cidades} from '../mundo/lugares.mjs';
import {rumo,noPredio,textoFamilia} from './casa.mjs';
const texto={
  vestir:'Troque o pijama no guarda-roupa do quarto',cafe:'Vá ao Café Luar tomar um café',moto:'Pegue a sua moto na garagem do prédio',
  empresa:'Vá de moto até a Bytelab',mesa:'Suba de elevador e vá até a sua mesa',trem:'Pegue o trem para Nexus Prime',casa:'Vá para casa: Residencial Eclipse, 15º andar'
},DELE=['trem','casa','familia','sofa','luta'];// etapas do Makoto; as outras são da Rachel
// destino de cada etapa: mapa e porta (ou ponto). Só vale para quem está na história daquela etapa.
const destino={trem:['c2z1','metro'],casa:['c1z1','predio'],familia:['c1z1','predio'],sofa:['c1z1','predio'],cafe:['c1z1','cafe'],moto:['c1z1','garagem'],empresa:['c1z6','bytelab'],mesa:['bytelabAndar','mesa']};
export function roteiro(J){
  const r={},E=J.estado;
  // longe de casa, ir para casa quer dizer pegar o trem
  const etapa=()=>E.etapa!=='trem'&&DELE.includes(E.etapa)&&(J.cena?.cidade??E.cidade)===2?'trem':E.etapa,minha=()=>DELE.includes(E.etapa)===(E.quem==='makoto');
  r.texto=()=>{
    if(!minha())return '';const e=etapa(),c=J.cena;
    if(e==='moto'&&c?.id==='garagem'&&E.moto?.cena==='garagem')return 'Procure a sua moto: ela é roxa e preta';
    if(e==='trem')return c?.vagao?'Sente-se para escolher a cidade':c?.trem?(J.trem.aberto()?'O trem chegou: embarque para Nexus Prime':'Espere o trem para Nexus Prime'):texto.trem;
    if(e==='casa'&&noPredio(c?.id))return c.id==='mkSala'?'':'Entre em casa: apartamento 1502';if(e==='familia')return textoFamilia(J);
    if(e==='sofa')return !noPredio(c?.id)?texto.casa:c.id==='mkSala'?'Sente-se no sofá com a irmã mais velha':'Volte para a sala: a irmã mais velha está no sofá';
    return texto[e]??'';
  };
  // a noite espera por ele: o relógio anda devagar até ele estar em casa
  r.devagar=()=>E.quem==='makoto'&&DELE.includes(E.etapa);
  r.mostrar=()=>J.ui.objetivo(r.texto());
  r.ir=(etapa,avisa=true)=>{E.etapa=etapa;r.mostrar();if(avisa&&r.texto())J.som.tocar('achado');J.salvar()};
  // ---- setinha
  const zonaDe=id=>{for(const m of cidades){const z=m.zonas.find(z=>z.id===id);if(z)return [m,z]}return null};
  function proxima(de,ate){// primeira zona do caminho mais curto entre duas zonas da mesma cidade
    const a=zonaDe(de),b=zonaDe(ate);if(!a||!b||a[0]!==b[0])return null;const m=a[0],veio=new Map([[a[1],null]]),fila=[a[1]];
    while(fila.length){const z=fila.shift();if(z===b[1])break;for(const [l,v] of Object.entries(m.vizinhos(z)))if(v&&!veio.has(v)&&(l==='o'||l==='l'||(l==='n'?z.via?.norte:z.via?.sul))){veio.set(v,[z,l]);fila.push(v)}}
    let z=b[1];if(!veio.has(z))return null;while(veio.get(z)&&veio.get(z)[0]!==a[1])z=veio.get(z)[0];return veio.get(z)?.[1]??null;
  }
  r.alvo=()=>{
    const c=J.cena,h=J.h;if(!c||!minha())return null;const e=etapa(),d=destino[e];if(!d)return null;
    if(noPredio(c.id)&&DELE.includes(e))return rumo(J,e);if(c.guia)return c.guia(e);
    if(c.id===d[0]){const p=c.portas?.find(p=>p.id===d[1]);return p?{x:p.x,z:p.z}:c[d[1]]??null}
    if(c.loja){const p=c.portas.find(p=>p.id==='rua');return p?{x:p.x,z:p.z+.5}:null}
    if(!c.zona)return null;const l=proxima(c.id,d[0]);if(!l)return null;const L=c.lim,vx=L.x0+(c.zona.via?.x??32);
    if(l==='l')return {x:L.x1+.6,z:h.z};if(l==='o')return {x:L.x0-.6,z:h.z};
    const x=Math.abs(h.x-vx)<5?h.x:vx+Math.sign(h.x-vx||1)*4.4;return {x,z:l==='s'?L.z1+.6:L.z0-.6};
  };
  // ---- passos
  r.trocouRoupa=async()=>{if(E.etapa!=='vestir'||E.roupa==='pijama')return;await J.diz('Prontinha. Agora o que eu mais quero é um café... Vou até a cafeteria.');r.ir('cafe')};
  r.pegouCafe=async()=>{if(E.etapa!=='cafe'||E.quem!=='rachel')return;await J.diz('Agora é pegar a minha moto na garagem do prédio e ir para o trabalho.');r.ir('moto')};
  r.montou=async()=>{if(E.etapa==='moto'||E.etapa==='cafe'){await J.diz('Bom dia, minha linda. Vamos trabalhar?');r.ir('empresa')}};
  // o Makoto desce em Nexus Prime, de trem ou de ônibus: agora é ir para casa
  r.chegouNaCidade=async d=>{if(E.etapa!=='trem'||E.quem!=='makoto'||d.cidade!==1)return;await J.diz('Já é tarde. Vou direto para casa.');r.ir('casa')};
  r.chegouNaEmpresa=()=>{if(['cafe','moto','empresa'].includes(E.etapa))r.ir('mesa')};
  return r;
}
