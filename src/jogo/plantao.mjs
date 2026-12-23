// O plantão da tevê: chuvisco, moldura de televisão e o repórter que descobre, ao vivo, que ninguém
// escreveu o nome da organização na ficha dele.
import {espera,quadroLivre} from './interface.mjs';
import {EQUIPE_TV} from '../mundo/estudio.mjs';
import {COS} from '../nucleo/render.mjs';
const sen=Math.sin,suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},$=i=>document.getElementById(i);
// ---- por cima da imagem: chuvisco, linhas, "ao vivo" e a tarja
export function televisor(){
  const e=$('tv'),tela=e.querySelector('canvas'),tarja=e.querySelector('.tarja'),g=tela.getContext('2d'),W=tela.width=168,H=tela.height=72,img=g.createImageData(W,H),D=new Uint32Array(img.data.buffer);let forca=0,liga=false;
  // granulado escuro e macio, com uma faixa que sobe: chuvisco de tevê sem piscar a tela inteira
  function chuvisca(t){if(!liga)return;const f=(t*.03)%H;for(let y=0,i=0;y<H;y++){const k=38+(Math.abs(y-f)<7?26:0);for(let x=0;x<W;x++,i++){const v=k+Math.random()*92|0;D[i]=0xff000000|v+14<<16|v<<8|v}}g.putImageData(img,0,0);setTimeout(()=>requestAnimationFrame(chuvisca),42)}
  const T={
    // v de 0 a 1; devolve quando a mudança acabou
    async chiado(v,ms=260){if(v>0)e.hidden=false;if(v>0&&!liga){liga=true;requestAnimationFrame(chuvisca)}tela.style.transition=`opacity ${ms}ms`;tela.style.opacity=forca=v;await espera(ms+20);if(!forca)liga=false},
    noAr(v){e.classList.toggle('noar',v);if(v)e.hidden=false},
    tarja(t,ms){tarja.querySelector('span').textContent=t;tarja.classList.toggle('vazia',!t);if(t){tarja.classList.remove('entra');void tarja.offsetWidth;tarja.classList.add('entra')}},
    barras(v){e.classList.toggle('barras',v)},
    fim(){liga=false;forca=0;tela.style.transition='none';tela.style.opacity=0;e.className='';e.hidden=true;T.tarja('')}
  };
  return T;
}
// ---- o corpo dele: microfone sempre na mão direita, ficha na esquerda, olhos na câmera
const LENTE=[0,4.6,6],MIC={junto:'head',em:[-.040,-.232,.262],palma:[.10,-.42,-.90],dedos:[.98,.10,.02],polo:[-.80,-.80,.05],fecha:1,v:15},mic={microfone:{mao:'handR',k:1.12}};
const naFicha={junto:'chest',em:[.118,-.128,.292],palma:[-.30,.28,-.90],dedos:[-.80,.55,.18],polo:[.80,-.75,-.05],fecha:.42,v:15},ficha=(em=[.030,-.055,.300],fase=.52,g=0,rola=.10)=>({pose:()=>({junto:'chest',em,g,fase,rola}),k:1.06});
const calmo=n=>({seg:99,D:MIC,E:naFicha,mira:LENTE,baixa:4,rosto:{sorri:.10},corpo:t=>({spine:[1.1*sen(t*.9),0,0],chest:[1.6*sen(t*1.1),-1+.8*sen(t*2.1),0],head:[2.2*sen(t*1.35),1.6*sen(t*2.7),1.4*sen(t*.8)]}),usa:{...mic,ficha:ficha()}});
const mostra=n=>({...calmo(n),E:{junto:'chest',em:t=>[.335+.012*sen(t*3),.095+.016*sen(t*2.2),.150],palma:[-.10,.60,.80],dedos:[.86,.46,-.20],polo:[.85,-.65,-.15],fecha:.06,v:12},corpo:t=>({spine:[5,0,0],chest:[9+1.5*sen(t*1.4),-1,-2],head:[-9+2*sen(t*1.6),1.5*sen(t*2.7),2]}),usa:mic});
const naLeitura={...naFicha,em:[.118,-.045,.300]};
const le=n=>({...calmo(n),E:naLeitura,mira:null,rosto:{fecha:.18},corpo:t=>({chest:[2,3,0],neck:[4,8,0],head:[5+3.5*sen(t*2.4),13,2]}),usa:{...mic,ficha:ficha([.030,.030,.300],.40)}});
// vira a ficha de um lado e do outro: nada escrito
const vira=n=>({...le(n),rosto:{fecha:.05,brava:.25},corpo:t=>({chest:[2,3,0],neck:[4,7,0],head:[4,12,-5+4*suave((t-.55)*3)]}),usa:{...mic,ficha:{k:1.06,pose:t=>({junto:'chest',em:[.030,.035+.018*sen(Math.PI*suave(t*1.7)),.300],g:Math.PI*suave(t*1.7)-Math.PI*suave((t-1.0)*1.7),fase:.40,rola:.10})}}});
const procura=(s,ira)=>n=>({seg:99,D:{junto:'chest',em:[-.125,-.075,.262],palma:[.72,-.10,-.68],dedos:[.62,.10,.76],polo:[-.85,-.70,0],fecha:1,v:13},E:{junto:'chest',em:[.205,-.140,.205],palma:[-.55,-.10,-.82],dedos:[-.60,.10,.40],polo:[.95,-.45,-.10],fecha:.9,v:13},mira:null,rosto:{brava:ira},v:13,
  corpo:t=>({spine:[s*4,2,0],chest:[s*9,3,0],neck:[s*11,-3,0],head:[s*21+1.2*sen(t*19)*ira,-8,s*-4]}),usa:{...mic,ficha:ficha([.190,-.180,.235],.30,.5,-.75)}});
const grita=n=>({seg:99,D:{junto:'chest',em:t=>[-.185,.215+.030*sen(t*21),.330],palma:[.72,-.30,.55],dedos:[.10,.25,.96],polo:[-.95,-.50,-.10],fecha:1,v:24},E:{junto:'chest',em:t=>[.230,.120+.034*sen(t*21+.9),.330],palma:[-.50,-.30,-.80],dedos:[-.30,.70,.55],polo:[.95,-.50,-.10],fecha:.95,v:24},mira:null,rapido:true,v:22,rosto:{brava:1,grito:1},
  corpo:t=>({spine:[0,8,0],chest:[2.5*sen(t*9),7+1.5*sen(t*21),0],neck:[0,-5,0],head:[4*sen(t*10.5),-13+2.5*sen(t*21),2*sen(t*17)]}),usa:{...mic,ficha:{k:1.06,pose:t=>({junto:'chest',em:[.215,.205+.034*sen(t*21+.9),.330],g:-.2,fase:.25+.18*sen(t*21),rola:-.35})}}});
// percebe que a luz vermelha continua acesa
const opa=n=>({...calmo(n),rosto:{sorri:.75},corpo:t=>({chest:[0,-4,0],head:[3*sen(t*14)*Math.exp(-t*2),-5,5]}),v:18});

export function plantao(J){
  const {ui,som}=J,tv=televisor(),f=J.familia;
  f.morador('tv','reporter',{lugar:{x:0,z:-.45,g:0},leva:{microfone:'microfone',ficha:'ficha'}});
  const P={tv};
  // o que a cena precisa, pedido com antecedência enquanto a história ainda está no sofá
  P.falta=()=>[...f.faltaEm('tv'),...J.povo.falta(EQUIPE_TV)];
  P.assistir=async()=>{
    // na tevê a imagem não desliza: corta de uma câmera para outra. "topo" é a altura da beira de cima do quadro.
    const fala=(t,o)=>ui.falar('Repórter',t,{aoFalar:n.h.falar,cru:true,...o}),plano=(topo,alto,x=0)=>{J.foco={x,z:0,y:(topo-alto/2)/COS,alto};J.focoJa()},pausa=s=>J.animar(s,()=>{});
    const perto=()=>plano(2.08,1.42),braco=()=>plano(2.13,1.92),rosto=()=>plano(2.07,1.30),berro=()=>plano(1.95,1.30),leitura=()=>plano(1.95,1.42),aberto=()=>plano(3.05,4.25);
    await J.equipe.trazer(P.falta(),{urgente:true});ui.mostrarHud(false);
    await J.irPara('tv',[0,-1.6,0],{modo:'porta',quieto:true,arruma:(c,h)=>{h.oculto=true;J.semColisao=true;aberto()},depois:()=>{}});
    const n=f.lista[0],time=J.cena.povo,encolhe=(...e)=>{for(const i of e)if(time[i])time[i].gesto='desculpa'};n.mudo=n.firme=true;n.vez=null;n.ato(calmo);
    for(let i=0;i<2;i++)await quadroLivre();
    tv.noAr(true);som.tocar('plantao');await tv.chiado(0,420);await pausa(1.5);
    perto();tv.tarja('Corrompido ataca em Nexus Prime');await pausa(.35);await fala('Interrompemos a programação para um plantão de última hora.');
    n.ato(mostra);braco();await fala('Um corrompido atacou agora há pouco uma parte de Nexus Prime. O lugar está em ruínas.');
    n.ato(calmo);perto();tv.tarja('Equipe da ( NOME AQUI ) já foi enviada');await fala('Uma equipe já foi mandada para lá, para conter a criatura.');
    n.ato(le);leitura();await fala('Eles são os agentes da maior organização de defesa do planeta, a...');
    som.tocar('papel');n.ato(vira);await fala('A...');await pausa(.8);
    // procura ajuda de um lado e do outro; a equipe só encolhe os ombros
    rosto();n.ato(procura(1,.7));await pausa(1.05);n.ato(procura(-1,.9));await pausa(1.0);
    aberto();encolhe(0,1);n.ato(procura(1,1));await pausa(.75);encolhe(2);await pausa(.75);
    berro();n.ato(grita);n.sinal('sRaiva',6);som.tocar('bronca');await fala('Cadê o nome da organização, seus palermas?!');
    // a luz vermelha continua acesa
    n.ato(opa);n.sinal('sGota',1.4);await pausa(1.0);tv.barras(true);som.tocar('foraDoAr');await espera(1250);
  };
  P.fim=()=>{tv.fim();J.pessoas.largar('reporter');f.esquecer('reporter')};
  return P;
}
