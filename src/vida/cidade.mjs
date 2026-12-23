// A cabeça das pessoas e o que some na frente da Rachel.
// Cada morador escolhe um destino (loja, banco, passeio, outra zona), anda até lá pela
// calçada, atravessa na faixa, faz o que tinha para fazer e escolhe de novo.
import {SEN,COS} from '../nucleo/render.mjs';
import {daRua} from '../gente/npcs.mjs';
import {SENTADOS} from '../gente/movimentos.mjs';
import {sairDoPredio} from '../jogo/viagem.mjs';
const sorteio=L=>L[Math.floor(Math.random()*L.length)],entre=(a,b)=>a+(b-a)*Math.random();
const enxerga=(c,a,b)=>{const d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.45);for(let i=0;i<=n;i++){const u=i/Math.max(1,n);if(c.naRua(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,-.15))return false}return true};
export function cidadeViva(J,povo){
  let c=null,ctx=null,gente=[],rapido=0;const v={};
  // ---- caminhos: liga os pontos que se enxergam sem pisar na rua
  function ligar(c){
    const N=c.nos,ve=(a,b,d)=>{const n=Math.ceil(d/.45);for(let i=0;i<=n;i++){const u=i/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;if(c.naRua(x,z,-.15)||!c.colisor.livre(x,z,.26))return false}return true};
    const junta=(i,j,fx)=>{const d=Math.hypot(N[i].x-N[j].x,N[i].z-N[j].z);N[i].liga.push([j,d,fx]);N[j].liga.push([i,d,fx])};
    for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const d=Math.hypot(N[i].x-N[j].x,N[i].z-N[j].z);if(d<(N[i].passeio||N[j].passeio?11:8.2)&&ve(N[i],N[j],d))junta(i,j)}
    for(const f of c.faixas)junta(f.na,f.nb,f);
    // o maior grupo ligado é por onde se anda
    const g=N.map(()=>-1);let k=0;const tam=[];N.forEach((_,i)=>{if(g[i]>=0)return;const p=[i];g[i]=k;let n=0;while(p.length){const a=p.pop();n++;for(const [b] of N[a].liga)if(g[b]<0){g[b]=k;p.push(b)}}tam[k++]=n});const m=tam.indexOf(Math.max(...tam));N.forEach((n,i)=>n.bom=g[i]===m);
    c.assentos.forEach(s=>{const f={x:s.x+Math.sin(s.g)*.62,z:s.z+Math.cos(s.g)*.62};let q=-1,d0=12;N.forEach((n,i)=>{if(!n.bom||n.fora)return;const d=Math.hypot(n.x-f.x,n.z-f.z);if(d<d0&&ve(n,f,d)){d0=d;q=i}});s.no=q;s.frente=f});c.assentos=c.assentos.filter(s=>s.no>=0);
  }
  function caminho(de,ate){// o mais curto; faixa pesa um pouco mais
    const N=c.nos,D=N.map(()=>1e9),A=N.map(()=>-1),F=new Set([de]);D[de]=0;
    while(F.size){let a=-1;for(const i of F)if(a<0||D[i]<D[a])a=i;F.delete(a);if(a===ate)break;for(const [b,d] of N[a].liga){const e=D[a]+d+(c.nos[b].porta?3:0);if(e<D[b]){D[b]=e;A[b]=a;F.add(b)}}}
    if(D[ate]>=1e9)return null;const r=[];for(let i=ate;i!==de&&i>=0;i=A[i])r.unshift(i);return r;
  }
  const perto=(x,z)=>{let q=0,d0=1e9;c.nos.forEach((n,i)=>{if(!n.bom||n.fora)return;const d=(n.x-x)**2+(n.z-z)**2;if(d<d0&&(d<.3||enxerga(c,n,{x,z}))){d0=d;q=i}});return q};
  const faixaEntre=(a,b)=>c.nos[a].liga.find(l=>l[0]===b)?.[2];
  function seguir(n){// próximo ponto da rota, ou o que ia fazer no fim
    if(!n.rota.length){n.alvo=null;n.faixa=null;const f=n.fim;n.fim=null;f?.(n);return}
    const i=n.rota.shift(),p=c.nos[i],fx=faixaEntre(n.em,i);n.faixa=fx??null;n.naFaixa=false;n.contou=false;const s=fx||p.porta?.12:.42;n.alvo={x:p.x+((n.s%7)/6-.5)*2*s,z:p.z+((n.s%5)/4-.5)*2*s};n.em=i;
  }
  function ir(n,ate,fim,de2){const r=caminho(n.em,ate);if(!r)return false;const e=c.nos[n.em];if(Math.hypot(e.x-n.x,e.z-n.z)>.75){if(!de2&&!enxerga(c,e,n)){n.em=perto(n.x,n.z);return ir(n,ate,fim,1)}r.unshift(n.em)}n.faz='rota';n.base='anda';n.rota=r;n.fim=fim;seguir(n);return true}
  const reto=(n,x,z,fim)=>{n.faz='rota';n.base='anda';n.rota=[];n.fim=fim;n.faixa=null;n.alvo={x,z}};
  const abre=(p,t=1.4)=>{p.npc=Math.max(p.npc??0,t)};
  const noite=()=>J.estado.hora<6||J.estado.hora>21.5;
  function chegarDeFora(n){const f=c.nos.map((q,i)=>[q,i]).filter(([q])=>q.fora&&q.bom&&(c.viz[q.fora]||1));if(!f.length)return;const [q,i]=sorteio(f);n.oculto=false;n.x=q.x;n.z=q.z;n.em=i;n.vel=1;const d=c.nos.map((q,i)=>[q,i]).filter(([q])=>q.bom&&!q.fora&&!q.porta);ir(n,sorteio(d)[1],pensar)}
  function pensar(n){
    if(n.rotina)return rotina(n);
    const N=c.nos.map((q,i)=>[q,i]).filter(([q])=>q.bom),r=Math.random(),n0=noite();
    if(r<(n0?.40:.24)){const f=sorteio(N.filter(([q])=>q.fora));if(f&&ir(n,f[1],n=>{n.oculto=true;n.volta=entre(2,n0?30:9)}))return}
    if(r<.46){const L=N.filter(([q])=>q.porta&&q.abre&&(q.abre.para||!q.abre.loja)),m=L.find(([q])=>q.abre.escada),p=m&&Math.random()<.5?m:sorteio(L);if(p&&ir(n,p[1],n=>{const q=p[0].abre,some=n=>{n.oculto=true;n.sai=q;n.volta=entre(10,30)};if(q.escada){const [a,b]=q.escada,d=entre(-.5,.5);return reto(n,a[0],a[1]+d,n=>reto(n,b[0],b[1]+d,some))}abre(q,2.2);reto(n,q.x,q.z-.15,some)}))return}
    if(r<.64){const a=sorteio(c.assentos.filter(s=>!s.dono));if(a){a.dono=n;if(a.banco)a.banco.cheio=true;if(ir(n,a.no,n=>reto(n,a.frente.x,a.frente.z,n=>{if(J.sentada&&J.lugar===a.banco){solta(a);return pensar(n)}n.faz=n.base='sentado';n.x=a.x;n.z=a.z;n.y=.12+a.y-SENTADO;n.g=n.g0=a.g;n.vel=0;n.assento=a;n.fica=entre(14,40)})))return;solta(a)}}
    const p=sorteio(N.filter(([q])=>q.passeio||!q.fora&&!q.porta));if(!ir(n,p[1],n=>{if(Math.random()<.45){povo.descansar(n,entre(2.5,7),Math.random()<.5?'telefone':'parado');n.alvo=null;n.pensa=n.pausa}else pensar(n)}))n.pensa=2;
  }
  const solta=a=>{a.dono=null;if(a.banco)a.banco.cheio=c.assentos.some(s=>s.banco===a.banco&&s.dono)};
  function levantar(n){const a=n.assento;n.assento=null;solta(a);n.x=a.frente.x;n.z=a.frente.z;n.em=a.no;n.faz='rota';n.base='anda';pensar(n)}
  // Moradores com nome têm horário: manhã num lugar, tarde em outro.
  const vez=n=>{const h=J.estado.hora;let q=n.rotina.at(-1);for(const r of n.rotina)if(h>=r[0])q=r;return q};
  function rotina(n){const q=vez(n),x=c.zona.col*64+q[1][0],z=c.zona.lin*44+q[1][1];n.lugarDe=q;const i=perto(x,z);const fim=n=>reto(n,x,z,n=>{n.faz=n.base=q[2];n.g0=n.zona0??0;n.vel=0;n.em=i});if(n.em===i)fim(n);else if(!ir(n,i,fim))fim(n)}
  // Duas pessoas que se cruzam às vezes param para conversar.
  function encontros(){
    const L=gente.filter(n=>n.faz==='rota'&&n.alvo&&!n.naFaixa&&!n.faixa&&!n.oculto&&!n.rotina&&!(n.papo>0)&&!c.naRua(n.x,n.z,.3)&&!n.assentoMarcado);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],d=Math.hypot(a.x-b.x,a.z-b.z);if(d>.7&&d<1.5&&Math.random()<.22&&a.faz==='rota'&&b.faz==='rota'){const par={x:(a.x+b.x)/2,z:(a.z+b.z)/2,t:2,vez:0};[a,b].forEach((n,k)=>{n.par=par;n.lado=k;n.faz='conversa';n.vel=0;n.fica=entre(7,14);n.papo=40;n.base='parado'})}}
  }
  // Moldes que podem aparecer num mapa, para eles chegarem antes de todo mundo.
  v.moldesDe=c=>[...(c.gentes??[]).flatMap(g=>g.molde??daRua),...(c.zona?[...(c.zona.moldes??daRua),'robo','motoqueiro']:[])];
  v.entrar=nova=>{
    // "dia" marca quem só fica no expediente: depois das 19h30 sobra pouca gente no trabalho
    const expediente=J.estado.hora>=7&&J.estado.hora<19.5;
    c=nova;gente=(c.gentes??[]).filter(g=>expediente||!g.dia).map(g=>povo.nascer(g));ctx={jog:J.h,faixas:[],proximo:seguir,chao:c.chaoEm??null};
    if(c.zona){
      ligar(c);const n0=noite(),h=J.estado.hora;
      gente=gente.filter((g,i)=>g.fixo||g.rotina||!n0||i%2);
      const quantos=(c.zona.gente??13)*(n0?.55:h<7?.7:1);
      // cada zona usa só alguns moldes: ruas diferentes, gente diferente e menos desenhos por quadro
      // e quem sai na rua é sempre do molde que menos apareceu, contando quem já tem lugar fixo
      const M=c.zona.moldes??daRua.slice(0,7),uso=new Map(M.map(m=>[m,gente.filter(g=>g.molde===m).length]));
      const menos=()=>{const q=Math.min(...uso.values()),m=sorteio(M.filter(m=>uso.get(m)===q));uso.set(m,q+1);return m};
      for(let i=0;i<quantos;i++){const n=povo.nascer({s:Math.floor(Math.random()*9973),molde:Math.random()<.09?'robo':menos(),faz:'rota',x:0,z:0});gente.push(n)}
      for(const k of c.transito.carros)if(k.moto)gente.push(povo.nascer({s:Math.floor(Math.random()*9973),molde:'motoqueiro',piloto:k,mudo:true,oculto:true}));
      const N=c.nos.map((q,i)=>[q,i]).filter(([q])=>q.bom&&!q.fora&&!q.porta);
      for(const n of gente){n.vizinhos=gente;
        if(n.rotina){const q=vez(n);n.x=c.zona.col*64+q[1][0];n.z=c.zona.lin*44+q[1][1];n.faz=n.base=n.anim=q[2];n.g0=n.g=0;n.lugarDe=q;n.em=perto(n.x,n.z)}
        else if(n.faz==='rota'){const [q,i]=sorteio(N);n.em=i;n.x=q.x+entre(-.4,.4);n.z=q.z+entre(-.4,.4);n.g=entre(-3,3);n.pensa=entre(0,1.5);n.rota=[];n.passo=entre(1.0,1.55);
          if(Math.random()<.28){const a=sorteio(c.assentos.filter(s=>!s.dono));if(a){a.dono=n;if(a.banco)a.banco.cheio=true;n.faz=n.base=n.anim='sentado';n.x=a.x;n.z=a.z;n.y=.12+a.y-SENTADO;n.g=n.g0=a.g;n.assento=a;n.pensa=undefined;n.fica=entre(6,40)}}}
        else if(n.faz==='sentado'&&n.y0!==undefined)n.y=n.y0}
      c.transito.semear();ctx.malha=c;
    }else for(const n of gente){n.vizinhos=gente;if(n.y0!==undefined)n.y=n.y0;if(n.vaivem){let i=0;n.alvo={x:n.vaivem[0][0],z:n.vaivem[0][1]};n.aoChegar=()=>{i=(i+1)%n.vaivem.length;n.alvo={x:n.vaivem[i][0],z:n.vaivem[i][1]};povo.descansar(n,1.5+Math.random()*3,Math.random()<.4?'telefone':null)}}}
    povo.povoar(c,gente);v.ausente=false;v.contexto={jog:J.h,povo:gente,ausente:false,noite:0,som:(t,k)=>{const d=Math.hypot(k.corpo.x-J.h.x,k.corpo.z-J.h.z);if(d<16)J.som.tocar(t==='buzina'?'buzina':'freio')}};
    for(const f of c.solidos)if(f.casa!==undefined)f.some=tapa(f)?1:0;for(const p of c.portas??[]){const f=c.solidos.find(f=>f.vol&&p.x>f.vol[0][0]&&p.x<f.vol[0][1]&&p.z<=f.vol[0][3]&&p.z>f.vol[0][2]);if(f)f.porta=p}for(const a of c.arvores??[])a.some=cobre(a)?.6:0;
  };
  const SENTADO=.42;// altura do assento na pose gravada
  v.passo=dt=>{
    if(!c)return;const h=J.h,m=c.colisor.moveis;m.length=0;
    for(const n of gente){if(n.oculto||n.piloto)continue;if(!SENTADOS.has(n.base))m.push({x:n.x,z:n.z,r:.20})}
    if(c.transito)for(const k of [...c.transito.carros,...(c.transito.onibus?[c.transito.onibus]:[])])if(k.r&&Math.abs(k.corpo.x-h.x)<9)m.push(k.corpo);
    povo.passo(dt,ctx);
    for(const p of c.portas??[])if(p.npc>0)p.npc-=dt;
    if(!c.zona)return;
    v.contexto.ausente=v.ausente;v.contexto.raio=J.montada?1:0;c.transito.passo(dt,v.contexto);povo.pilotar(dt);
    for(const n of gente){
      if(n.falando||n.piloto)continue;n.papo=(n.papo??0)-dt;
      if(n.oculto){n.volta-=dt;if(n.volta<0){if(n.sai){const p=n.sai,i=c.nos.findIndex(q=>q.abre===p),fim=n=>{n.em=i;pensar(n)};n.sai=null;n.oculto=false;n.vel=0;if(p.escada){const [a,b]=p.escada,d=entre(-.5,.5);n.x=b[0];n.z=b[1]+d;n.g=-Math.PI/2;reto(n,a[0]-.5,a[1]+d,fim)}else{abre(p,2.2);n.x=p.x;n.z=p.z-.15;n.g=0;reto(n,p.x,p.z+.9,fim)}}else chegarDeFora(n)}continue}
      if(n.pensa!==undefined){n.pensa-=dt;if(n.pensa<=0){n.pensa=undefined;pensar(n)}continue}
      if(n.assento){n.fica-=dt;if(n.fica<0)levantar(n);continue}
      if(n.faz==='conversa'&&n.fica!==undefined){n.fica-=dt;if(n.fica<0){n.fica=undefined;n.faz='rota';n.base='anda'}continue}
      if(n.rotina&&n.faz!=='rota'&&vez(n)!==n.lugarDe)rotina(n);
    }
    rapido-=dt;if(rapido<0){rapido=.6;encontros()}
    // o que tapa a Rachel some devagar
    const k=1-Math.exp(-dt*9);for(const f of c.solidos)if(f.casa!==undefined){const a=tapa(f)?1:0;f.some+=(a-f.some)*k;if(Math.abs(a-f.some)<.012)f.some=a;if(f.porta)for(const q of f.porta.folhas)q.some=f.some}
    for(const a of c.arvores){const q=cobre(a)?.62:0;a.some+=(q-a.some)*k;if(Math.abs(q-a.some)<.012)a.some=q}
  };
  // Um prédio tapa quando a Rachel está atrás dele e a altura alcança os pés dela na tela.
  function tapa(f){const h=J.h,V=f.vol??[[f.caixa.x0,f.caixa.x1,f.caixa.z0,f.caixa.z1,f.caixa.y1]];for(const [x0,x1,z0,z1,a] of V)if(h.x>x0-.7&&h.x<x1+.7&&h.z<z0+.4&&(a*COS-z0*SEN)>-h.z*SEN+.05)return true;return false}
  function cobre(a){const h=J.h,[l,y0,y1]=a.cobre,k=a.sy??1,dz=a.z-h.z;if(dz<-.1||Math.abs(a.x-h.x)>l*(a.sx??1)+.25)return false;const b=dz*SEN,t=y1*k*COS,p=y0*k*COS;return t-b>.1&&p-b<1.45*COS}
  // Passou do limite da zona? Diz para qual zona ir, no mesmo ponto da cidade.
  v.borda=h=>{
    if(!c?.zona)return null;const L=c.lim,V=c.viz,e=.02;let q=null;
    if(h.x<L.x0-e)q=V.o?[V.o.id,h.x-.12,h.z]:null;else if(h.x>L.x1+e)q=V.l?[V.l.id,h.x+.12,h.z]:null;else if(h.z<L.z0-e)q=V.n?[V.n.id,h.x,h.z-.12]:null;else if(h.z>L.z1+e)q=V.s?[V.s.id,h.x,h.z+.12]:null;
    if(!q){h.x=Math.max(L.x0,Math.min(L.x1,h.x));h.z=Math.max(L.z0,Math.min(L.z1,h.z))}return q;
  };
  v.sairDoPredio=()=>sairDoPredio(J);v.gente=()=>gente;v.pensar=pensar;return v;
}
