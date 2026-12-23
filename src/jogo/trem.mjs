// O trem: relógio de três em três minutos, chegada flutuando, gente que desce e embarca,
// o banco do vagão onde se escolhe a cidade e a saída do outro lado.
import {TRILHO,BORDA,PORTAS} from '../mundo/metro.mjs';
import {escolherCidade,primeiraVez} from './viagem.mjs';
import {espera} from './interface.mjs';
export const CICLO=180;
// segundos do ciclo: chega até 9, fica parado até 138, some no túnel aos 149 e volta aos 180
const CHEGA=9,FECHA=138,SAI=139.8,FOI=149,LONGE=47;
const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},entre=(a,b)=>a+(b-a)*Math.random(),sorteia=L=>L[Math.floor(Math.random()*L.length)];
export function trem(J){
  const r={base:-(CICLO-8)};let antes=0,c=null,fila=[],prox=2,preso=0;
  r.t=()=>(((J.tempo-r.base)%CICLO)+CICLO)%CICLO;
  r.por=t=>{r.base=J.tempo-t;antes=t};
  // cenas: o relógio espera neste instante até alguém soltar (0 solta)
  r.prende=t=>{preso=t};
  r.falta=()=>{const t=r.t();return t<CHEGA?CHEGA-t:t<SAI?0:CICLO-t+CHEGA};
  r.aberto=()=>{const t=r.t();return t>CHEGA+1.1&&t<FECHA};
  const onde=t=>t<CHEGA?-LONGE*(1-t/CHEGA)**2.6:t<SAI?0:t<FOI?LONGE*((t-SAI)/(FOI-SAI))**2.3:null;
  const abre=t=>t<CHEGA?0:t<FECHA?suave((t-CHEGA-.5)/1.3):1-suave((t-FECHA)/1.3);
  // conta o tempo pelo jogo, então pausar o jogo também pausa a espera
  const depois=(s,fn)=>fila.push({s,fn});
  r.preparar=cena=>{
    c=null;fila=[];preso=0;if(cena.vagao){if(r.t()<20||r.t()>100)r.por(40);cena.atualizar.push(dt=>{r.base+=dt});return}
    if(!cena.trem)return;c=cena;antes=r.t();prox=entre(1,3);
    // setinha: quem vai viajar é levado até a porta aberta mais perto; os outros, à saída
    const sai=cena.portas[0];cena.guia=e=>{if(e!=='trem')return {x:sai.x,z:sai.z};const p=r.porta();return p===null?null:{x:p,z:BORDA}};
    cena.atualizar.push(passo);
  };
  // quem já está esperando quando a gente chega na plataforma
  r.povoar=cena=>{
    if(!cena.trem)return;const L=cena.povo;for(const n of L)n.vida='fora';
    const lugares=vagas(cena),q=r.aberto()?4:6;for(let i=0;i<q;i++){const n=L[i],s=tirar(lugares);if(s)instalar(n,s)}passo(0);
  };
  const vagas=q=>q.vagas??=[...q.assentosDoTrem.map(s=>Object.assign(s,{banco:true,porta:PORTAS.reduce((a,b)=>Math.abs(b-s.x)<Math.abs(a-s.x)?b:a)})),
    ...PORTAS.flatMap((p,i)=>[{x:p-1.12,z:-.38,g:Math.PI+.25,porta:p},{x:p+1.15,z:-.30,g:Math.PI-.35,porta:p},...(i%3?[]:[{x:p+.05,z:.12,g:Math.PI,porta:p}])])];
  // lugar onde alguém controlado pelo jogador já está sentado não serve para mais ninguém
  const meu=s=>s.banco&&J.sentada&&Math.abs(J.h.x-s.x)<.5&&Math.abs(J.h.z-.6-s.z)<.5;
  const tirar=L=>{const f=L.filter(s=>!s.dono&&!s.guardado&&!meu(s));return sorteia(f)};
  // guarda um banco para uma cena: quem estiver ali sai de vista e ninguém mais senta
  r.guardar=(x,sim=true)=>{for(const s of vagas(c)){if(!s.banco||Math.abs(s.x-x)>.5)continue;s.guardado=sim;if(sim&&s.dono){const n=s.dono;livrar(n);n.vida='fora';some(n)}}};
  function instalar(n,s){
    s.dono=n;n.vaga=s;n.vida='espera';n.oculto=false;n.mudo=false;n.vel=0;n.x=s.x;n.z=s.z;n.y=0;
    if(s.banco){n.faz=n.base=n.molde==='robo'?'parado':sorteia(['sentaFone','sentado','sentaFone']);if(n.faz==='parado'){n.z=2.35}else n.y=.01;n.g=n.g0=0}
    else{n.faz=n.base=sorteia(['parado','telefone','parado','telefone']);n.g=n.g0=s.g+entre(-.2,.2)}
  }
  const livrar=n=>{if(n.vaga){n.vaga.dono=null;n.vaga=null}n.faz=n.base='parado';n.gesto=null;n.y=0;n.mudo=true};
  const ir=(n,x,z,o={})=>J.povo.guiar(n,x,z,{passo:n.ritmo??=entre(1.1,1.5),...o});
  const some=n=>{n.oculto=true;n.vel=0};
  // vem do saguão: vai direto para o trem aberto ou procura um lugar para esperar
  async function chegar(n){
    n.vida='chegando';livrar(n);n.x=-6+entre(-1,1);n.z=5.2;n.g=Math.PI;n.oculto=false;await ir(n,n.x,3.35);
    if(r.aberto()&&r.t()<FECHA-14&&Math.random()<.75){const p=sorteia(PORTAS);await ir(n,p+entre(-.25,.25),3.3);return entrar(n,p)}
    const s=tirar(vagas(c));if(!s){await ir(n,n.x,5.3);n.vida='fora';return some(n)}s.dono=n;n.vaga=s;
    if(s.banco){await ir(n,s.x,3.0);await ir(n,s.x,2.30,{g:0})}else{await ir(n,s.porta,3.2);await ir(n,s.porta,.85);await ir(n,s.x,s.z,{g:s.g})}
    instalar(n,s);
  }
  async function embarcar(n){
    if(n.vida!=='espera')return;if(n.falando){depois(2.5,()=>embarcar(n));return}
    const s=n.vaga,p=s.porta;n.vida='indo';livrar(n);if(s.banco){n.z=2.30;await ir(n,s.x,2.85);await ir(n,p+entre(-.2,.2),2.85)}
    await entrar(n,p);
  }
  // atravessa o portão, entra no trem e some lá dentro
  async function entrar(n,p){
    n.vida='indo';const q=p+entre(-.22,.22);await ir(n,q,-1.05,{g:Math.PI});
    if(!r.aberto()||r.t()>FECHA-2.2){n.vida='chegando';const s=tirar(vagas(c).filter(s=>!s.banco));if(!s){await ir(n,p,3.2);await ir(n,-6,3.3);await ir(n,-6,5.3);n.vida='fora';return some(n)}s.dono=n;n.vaga=s;await ir(n,s.x,s.z,{g:s.g});return instalar(n,s)}
    await ir(n,q,TRILHO+.62);await ir(n,q+(Math.random()<.5?-1:1)*.62,TRILHO+.42,{passo:.95});n.vida='dentro';some(n);
  }
  async function descer(n,p){
    livrar(n);n.vida='saindo';n.x=p+(Math.random()<.5?-.5:.5);n.z=TRILHO+.42;n.g=0;n.oculto=false;
    await ir(n,p,TRILHO+.72);await ir(n,p,.6);await ir(n,p+entre(-.4,.4),3.3);const x=-6+entre(-1,1);await ir(n,x,3.5);await ir(n,x,5.3);n.vida='fora';some(n);
  }
  function passo(dt){
    if(!c)return;const h=J.h;let t=r.t();if(preso&&t>=preso&&t<preso+4){r.base+=t-preso;t=preso}
    // ninguém fica preso no portão: o trem espera quem está passando
    if(t>FECHA-.05&&t<FECHA+1.2&&!h.oculto&&h.z<BORDA+.55&&PORTAS.some(p=>Math.abs(h.x-p)<.95)){r.base+=dt+.05;t=r.t()}
    for(const f of [...fila])if((f.s-=dt)<=0){fila.splice(fila.indexOf(f),1);f.fn()}
    const x=onde(t),k=abre(t),T=c.trem,some_=x===null,y=.028+.020*Math.sin(J.tempo*1.9)+(t>=CHEGA&&t<CHEGA+1?.03*Math.sin((t-CHEGA)*Math.PI*2)*(1-(t-CHEGA)):0);
    for(const q of [T.corpo,T.vidro]){q.oculto=some_;q.x=x??0;q.y=y}
    for(const q of T.portas){q.p.oculto=some_;q.p.x=(x??0)+q.x;q.p.y=y;q.p.fase=.735*k}
    const anda=!some_&&(t<CHEGA||t>SAI);T.farol.oculto=!anda;T.farol.x=(x??0)+18.6;for(const [i,q] of T.brilho.entries()){q.oculto=some_;q.x=(x??0)+(i-3.5)*4.6;q.a=.62+.26*Math.sin(J.tempo*(anda?9:2.4)+i*1.3)}
    for(const [i,q] of c.pulsos.entries()){q.oculto=!some_;q.x+=dt*(13+i*2);if(q.x>22)q.x=-22-i*9}
    for(const p of c.portoes){p.folha.fase=.72*k;p.barra.livre=k>.55;p.sai.z0=k>.8?TRILHO-.6:-90;p.sai.z1=k>.8?BORDA-.20:-80}
    const f=r.falta();for(const q of c.relogios)q.a=f>0?Math.max(1,Math.ceil(f)):0;
    // ---- o que acontece em cada momento
    const passou=q=>antes<q&&t>=q&&t-antes<5;
    if(t<antes&&antes>FOI-5||passou(.05)){J.som.tocar('tremChega')}
    if(passou(CHEGA+.5)){J.som.tocar('portaTrem');desembarque();J.historia?.mostrar()}
    if(passou(FECHA-3))J.som.tocar('sino');if(passou(FECHA))J.som.tocar('portaTrem');if(passou(SAI)){J.som.tocar('tremParte');J.historia?.mostrar()}
    if(passou(FOI)){for(const n of c.povo)if(n.vida==='dentro')n.vida='fora'}
    antes=t;
    prox-=dt;if(prox<=0){const vistos=c.povo.filter(n=>!n.oculto),vendo=vistos.length,n=sorteia(c.povo.filter(n=>n.vida==='fora'&&!vistos.some(v=>v.molde===n.molde)));prox=r.aberto()?entre(6,11):entre(3.5,6.5);if(n&&vendo<8&&!(t>FECHA-9&&t<SAI))chegar(n)}
  }
  function desembarque(){
    const fora=c.povo.filter(n=>n.vida==='fora');PORTAS.slice().sort(()=>Math.random()-.5).slice(0,3).forEach((p,i)=>{const n=fora.splice(Math.floor(Math.random()*fora.length),1)[0];if(n)depois(1.0+i*.55,()=>descer(n,p))});
    const L=c.povo.filter(n=>n.vida==='espera');L.sort(()=>Math.random()-.5);L.slice(0,Math.max(2,L.length-1)).forEach((n,i)=>depois(4.2+i*.8+Math.random()*.6,()=>embarcar(n)));
  }
  // para onde a setinha aponta na plataforma
  r.porta=()=>{const h=J.h;return r.aberto()?PORTAS.reduce((a,b)=>Math.abs(b-h.x)<Math.abs(a-h.x)?b:a):null};
  // ---- dentro do vagão: sentar abre o mapa
  r.sentar=async t=>{
    await J.sentar(t);if(!J.sentada)return 'segue';
    const d=await escolherCidade(J);if(!d||!J.sentada)return 'segue';
    J.travar(true);J.ui.mostrarHud(false);J.ui.acao('');J.foco={x:J.h.x,z:J.h.z-.1,y:1.0,alto:3.7};J.som.tocar('tremParte');J.ui.aviso('Próxima parada: '+d.nome,2200);await espera(2400);
    const p=sorteia([-2.9,2.9]);
    await J.irPara(`m${d.cidade}plat`,()=>[p,TRILHO+.55,0],{modo:'carregar',titulo:'Viajando para '+d.nome,antes:()=>{J.sentada=false;J.semColisao=false;J.foco=null;J.pessoas.soltar(J.h);r.por(CHEGA+2.2)},depois:()=>sairDoTrem(d,p)});
    return 'segue';
  };
  async function sairDoTrem(d,p){
    const h=J.h;J.semColisao=true;J.foco={x:p,z:-1.0,y:1.0,alto:5.6};J.focoJa();J.som.tocar('sino');await espera(650);await J.andarAte(p,-.25,{max:5});await J.virarPara(0);J.semColisao=false;
    J.ui.mostrarHud(true);J.ui.lugar(d.nome,J.cena.nome);J.som.tocar('achado');await espera(700);await primeiraVez(J,d);J.foco=null;await J.historia.chegouDeTrem?.(d);J.travar(false);J.salvar();
  }
  return r;
}
