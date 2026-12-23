// Sair do prédio e viajar de ônibus: as duas chegadas do jogo.
import {cidades} from '../mundo/lugares.mjs';
import {desenharMapa} from './mapa.mjs';
import {espera} from './interface.mjs';
const R='Rachel';
const quando=async(fn,max=12000)=>{const t=performance.now();while(!fn()){if(performance.now()-t>max)return false;await espera(50)}return true};
// Primeira visão da rua: a câmera desce pela fachada até a porta.
export async function sairDoPredio(J){
  const c=J.cena,h=J.h,p=c.portas.find(p=>p.id==='predio');J.travar(true);J.semColisao=true;h.levar(p.x,p.z-.35,0);h.oculto=true;J.foco={x:p.x,z:p.z+1.2,y:7.4,alto:17};J.focoJa();
  await espera(1100);J.foco={x:p.x,z:p.z+1.9,y:1.2,alto:11};await espera(700);p.abrir=1;J.som.tocar('porta');await espera(420);h.oculto=false;await J.andarAte(p.x,p.z+1.7);p.abrir=undefined;J.semColisao=false;J.foco=null;
  if(!J.estado.viu.rua&&J.quem==='rachel'){J.estado.viu.rua=true;J.ui.mostrarHud(true);J.ui.lugar(c.nome,c.parte);await espera(500);await J.ui.falar(R,'Bom dia, Nexus Prime.',{aoFalar:h.falar});await J.ui.falar(R,'O Café Luar fica logo ali, do outro lado da rua. Já dá para sentir o cheirinho.',{aoFalar:h.falar})}
  J.travar(false);
}
// Tela de destino: mostra em que cidade ela está e para onde o ônibus vai.
export const escolherCidade=J=>J.ui.abrir('Para onde vamos?',(caixa,fecha)=>{
  const {ui,estado,cena}=J,g=ui.el('div','cidades'),aqui=cena.cidade;caixa.append(g);
  for(const m of cidades){const eu=m.cidade===aqui,b=ui.el(eu?'div':'button','cidade '+(eu?'aqui':'vai')),t=ui.el('canvas'),d=ui.el('div');t.width=640;t.height=400;desenharMapa(t,m,eu?{aqui:cena.id,x:J.h.x,z:J.h.z,nomes:false}:{nomes:false});d.append(ui.el('b','',m.nome),ui.el('small','',m.legenda[J.quem]??m.legenda),ui.el('small','',`${m.zonas.length} zonas`));b.append(t,ui.el('em','',eu?'Você está aqui':'Viajar'),d);g.append(b);if(!eu)b.onclick=()=>{J.som.tocar('clique');fecha(m)}}
},{larga:'820px'});
export async function pegarOnibus(J){
  const c=J.cena,h=J.h,t=c.transito,k=t.onibus,x0=c.zona.col*64+c.zona.parada,zb=c.lim.z0+26.1;
  const destino=await escolherCidade(J);if(!destino)return;
  J.ui.mostrarHud(false);J.travar(true);J.foco={x:x0+1,z:zb-1.2,y:.8,alto:Math.max(11,0)};t.segura=true;t.abrirCaminho();await J.andarAte(x0+3.28,zb+1.3,{max:5});await J.virarPara(Math.PI);
  if(!k.r){k.espera=0}else if(k.parou&&!(k.descanso>0)){t.sumir(k);k.espera=0}
  k.segura=true;if(!await quando(()=>k.r&&k.parou&&k.descanso>0&&k.abre>.8,13000))t.estacionar(k);
  await quando(()=>k.abre>.8,3000);J.som.tocar('sino');await espera(250);
  // sobe o degrau e some lá dentro
  J.semColisao=true;const chao=c.chaoEm,za=k.corpo.z+1.3;c.chaoEm=(x,z)=>z<za+.45?Math.min(.5,.12+(za+.45-z)*1.4):.12;await J.andarAte(k.corpo.x+3.28,za-.55,{max:4,perto:.16});h.oculto=true;c.chaoEm=chao;J.semColisao=false;v(J).ausente=true;
  k.segura=false;k.descanso=1.3;J.som.tocar('porta');await espera(1000);J.som.tocar('motor');await espera(1500);
  await J.irPara(destino.inicio,[destino.zonas.find(z=>z.id===destino.inicio).col*64+18,destino.zonas.find(z=>z.id===destino.inicio).lin*44+27,0],{modo:'carregar',titulo:'Viajando para '+destino.nome,depois:()=>chegar(J,destino)});
  return 'segue';
}
const v=J=>J.viva;
async function chegar(J,destino){
  const c=J.cena,h=J.h,t=c.transito,k=t.onibus,x0=c.zona.col*64+c.zona.parada;h.oculto=true;v(J).ausente=true;J.travar(true);J.foco={x:x0+1,z:c.lim.z0+25.2,y:.8,alto:11.5};J.focoJa();t.segura=true;t.abrirCaminho();k.parou=false;t.sumir(k);k.espera=0;k.segura=true;
  await espera(300);J.som.tocar('motor');if(!await quando(()=>k.r&&k.parou&&k.abre>.85,14000))t.estacionar(k);await quando(()=>k.abre>.85,3000);
  const za=k.corpo.z+1.3,xp=k.corpo.x+3.28,chao=c.chaoEm;c.chaoEm=(x,z)=>z<za+.45?Math.min(.5,.12+(za+.45-z)*1.4):.12;J.semColisao=true;h.levar(xp,za-.5,0);h.chao=.5;for(let i=0;i<8;i++)h.posar(1/40);h.oculto=false;await espera(200);
  await J.andarAte(xp,za+1.35,{max:4});c.chaoEm=chao;J.semColisao=false;v(J).ausente=false;k.segura=false;k.descanso=1.8;await J.virarPara(0);J.ui.mostrarHud(true);J.ui.lugar(destino.nome,c.nome);J.som.tocar('achado');
  await espera(1500);J.som.tocar('motor');t.segura=false;await primeiraVez(J,destino);await J.historia.chegouNaCidade(destino);
  J.foco=null;J.travar(false);J.salvar();
}
// O que cada um diz ao chegar numa cidade pela primeira vez, de ônibus ou de trem.
export async function primeiraVez(J,destino){
  const viu=J.estado.viu,chave=(J.quem==='makoto'?'makoto':'')+'cidade'+destino.cidade;if(viu[chave])return;viu[chave]=true;
  await J.diz(J.quem==='makoto'?(destino.cidade===2?'Nova Prime de novo. O vento do mar é o mesmo.':'Nexus Prime. Fazia tempo que eu não respirava este ar.'):destino.cidade===2?'Então isto é Nova Prime. Dá para sentir o cheiro do mar daqui.':'De volta a Nexus Prime. Casa é casa.');
}
