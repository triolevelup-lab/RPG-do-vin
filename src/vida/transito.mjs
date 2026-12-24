// Carros: cada um segue uma linha pela pista, guarda distância, respeita o sinal e
// para na faixa quando alguém quer atravessar.
import {medidasCarro as MC} from '../pecas/carros.mjs';
import {medidasMoto as MM} from '../pecas/motos.mjs';
import {sorte} from '../pecas/obra.mjs';
const MOTO={f:MM.f,t:MM.t,b:0,r:MM.r,w:MM.w,c:MM.c},lim=(v,a)=>Math.max(-a,Math.min(a,v));
const CORES=[[.58,.34,.82],[.90,.90,.98],[.28,.36,.58],[.34,.68,.74],[.84,.34,.44],[.22,.20,.28],[.96,.60,.40],[.62,.64,.76],[.42,.46,.86]];
const CORES_MOTO=[[.86,.30,.40],[.30,.52,.92],[.95,.62,.26],[.24,.22,.30],[.40,.74,.62],[.62,.36,.86]];
const PASSO=.5;
function linha(pts){// pontos a cada meio metro, com direção
  const p=[];let falta=0;for(let i=1;i<pts.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],l=Math.hypot(bx-ax,bz-az);let t=falta;while(t<l){p.push([ax+(bx-ax)*t/l,az+(bz-az)*t/l]);t+=PASSO}falta=t-l}
  return p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];return [q[0],q[1],Math.atan2(b[0]-a[0],b[1]-a[1])]});
}
export function transito(c,m){
  const {MEIO,MEIA,vx,N,S,ox,oz,def}=m,F=1.75,L=c.lim,zO=oz+MEIO-F,zL=oz+MEIO+F,cruz=N||S,X=ox+(vx??0),R=sorte(def.col*17+def.lin*5+def.cidade*71),fora=9;
  // entradas e saídas: o=oeste, l=leste, n=norte, s=sul
  const B=MEIA+2.2,ent={o:[[L.x0-fora,zL],[X-B,zL],'h'],l:[[L.x1+fora,zO],[X+B,zO],'h'],n:[[X-F,L.z0-fora],[X-F,oz+MEIO-B],'v'],s:[[X+F,L.z1+fora],[X+F,oz+MEIO+B],'v']},
    sai={l:[[X+B,zL],[L.x1+fora,zL]],o:[[X-B,zO],[L.x0-fora,zO]],s:[[X-F,oz+MEIO+B],[X-F,L.z1+fora]],n:[[X+F,oz+MEIO-B],[X+F,L.z0-fora]]};
  const lados=['o','l',...(N?['n']:[]),...(S?['s']:[])],oposto={o:'l',l:'o',n:'s',s:'n'},rotas=[];
  for(const e of lados)for(const s of lados){if(e===s)continue;let p;const [a,b,eixo]=ent[e],[d,f]=sai[s];
    if(oposto[e]===s)p=[a,f];else{p=[a,b];const q=eixo==='h'?[d[0],b[1]]:[b[0],d[1]];for(let i=1;i<=10;i++){const u=i/10,v=1-u;p.push([v*v*b[0]+2*v*u*q[0]+u*u*d[0],v*v*b[1]+2*v*u*q[1]+u*u*d[1]])}p.push(f)}
    const pts=linha(p),r={e,s,eixo,pts,X:Float64Array.from(pts,q=>q[0]),Z:Float64Array.from(pts,q=>q[1]),curva:oposto[e]!==s,faixas:[],corta:new Set(),cx0:-1,cx1:-1};
    pts.forEach(([x,z],i)=>{if(cruz&&Math.abs(x-X)<B&&Math.abs(z-oz-MEIO)<B){if(r.cx0<0)r.cx0=i*PASSO;r.cx1=i*PASSO}});
    for(const fx of c.faixas){const i=pts.findIndex(([x,z])=>x>fx.x0-.1&&x<fx.x1+.1&&z>fx.z0-.1&&z<fx.z1+.1);if(i>=0){let j=i;while(j<pts.length&&pts[j][0]>fx.x0-.1&&pts[j][0]<fx.x1+.1&&pts[j][1]>fx.z0-.1&&pts[j][1]<fx.z1+.1)j++;r.faixas.push({fx,s0:i*PASSO,s1:j*PASSO,sinal:cruz&&i*PASSO<r.cx0+1&&i*PASSO>r.cx0-6})}}
    rotas.push(r)}
  for(const a of rotas)for(const b of rotas){if(a===b||a.e===b.e)continue;let k=false;for(let i=Math.floor(a.cx0/PASSO);i<a.cx1/PASSO&&!k;i+=2)for(let j=Math.floor(b.cx0/PASSO);j<b.cx1/PASSO;j+=2)if(Math.hypot(a.pts[i][0]-b.pts[j][0],a.pts[i][1]-b.pts[j][1])<2.4){k=true;break}if(k&&cruz)a.corta.add(b)}
  const t={carros:[],voadores:[],rotas,fase:0,relogio:0,sinal:'h',donos:new Set(),onibus:null};
  // ---- sinais nas esquinas
  const sinais=[];if(cruz)for(const [e,x,z,g] of [['o',X-MEIA-3.35,oz+m.RUA1+.45,-Math.PI/2],['l',X+MEIA+3.35,oz+m.RUA0-.45,Math.PI/2],...(N?[['n',X-MEIA-.45,oz+m.RUA0-3.55,0]]:[]),...(S?[['s',X+MEIA+.45,oz+m.RUA1+3.55,Math.PI]]:[])]){
    c.por('semaforo',{x,z,y:.12,g});c.redondo(x,z,.12,{escuro:0});const s=Math.sin(g),k=Math.cos(g);for(const [i,cor] of [[0,[1,.26,.30]],[1,[1,.80,.30]],[2,[.36,1,.60]]])sinais.push({e,i,cor,q:c.por('lente',{x:x-s*.0+s*.13,z:z+k*.13,y:.12+2.82-i*.24,g,cor})})}
  const verde=e=>!cruz||t.sinal===(e==='o'||e==='l'?'h':'v');
  // ---- frota
  const tipos=['carroSedan','carroMini','carroSuv','carroSedan','carroTaxi','carroVan','carroMini','carroSuv','carroSedan'];
  // Todo veículo nasce com os mesmos campos: as contas de cada quadro leem todos pelo mesmo caminho, sem criar lixo.
  // seno e cosseno são os do giro atual; alcance é até onde alguém pode estar encostado nele.
  const veiculo=(tipo,M,q)=>({tipo,M,moto:false,bus:false,v:0,s:0,r:null,q,rodas:[],portas:null,facho:null,brasa:null,corpo:{x:-999,z:-999,g:0,w:M.w,d:M.c},g:undefined,dg:0,seno:0,cosseno:1,alcance:Math.hypot(M.w/2+.62,M.c/2+.62)+.01,
    parado:0,gira:0,inc:0,pe:0,anda:0,ritmo:1,parou:false,freia:false,abre:0,espera:0,descanso:0,guiado:false,segura:false});
  const novo=(tipo,cor)=>{const M=MC[tipo],k=veiculo(tipo,M,c.por(tipo,{x:-999,z:-999,y:0,g:0,cor}));
    for(let i=0;i<4;i++)k.rodas.push(c.por('roda',{x:-999,z:-999,y:M.r,g:0,sx:M.r/.325*(i%2?.9:-.9)*(i%2?1:-1),sy:M.r/.325,sz:M.r/.325,fase:0}));
    k.facho=c.por('facho',{x:-999,z:-999,y:.03,g:0,sx:tipo==='onibus'?1.5:1.1,sz:1.05,cor:[1,.96,.88],a:.55});k.brasa=c.por('poca',{x:-999,z:-999,y:.03,g:0,sx:1.3,sz:.9,cor:[1,.16,.24],a:.4});return k};
  // Motos: duas rodas, inclinam na curva e quem pilota é um morador de capacete (cidadeViva cuida dele).
  const novaMoto=cor=>{const fora=()=>({x:-999,z:-999,y:0,g:0,a:1,fase:1}),k=veiculo('moto',MOTO,c.por('moto',{...fora(),cor}));k.moto=true;k.rodas.push(c.por('rodaMoto',fora()),c.por('rodaMoto',fora()));
    k.facho=c.por('facho',{x:-999,z:-999,y:.03,g:0,sx:.72,sz:1,cor:[1,.96,.88],a:.5});k.brasa=c.por('poca',{x:-999,z:-999,y:.03,g:0,sx:.7,sz:.6,cor:[1,.16,.24],a:.4});return k};
  for(let i=0;i<(def.motos??2);i++)t.carros.push(novaMoto(CORES_MOTO[(i*3+def.col*2+def.lin+def.cidade*2)%6]));
  const n=def.carros??8;for(let i=0;i<n;i++){const tp=tipos[(i*5+def.col+def.lin*2)%tipos.length];t.carros.push(novo(tp,tp==='carroTaxi'?[1,.80,.26]:CORES[Math.floor(R()*CORES.length)]))}
  if(def.parada!==undefined){t.onibus=novo('onibus',[1,1,1]);t.onibus.bus=true;t.onibus.portas=[3.28,-2.0].map(d=>({d,q:c.por('portaOnibus',{x:-999,z:-999,y:.46,g:0,fase:0})}));t.onibus.abre=0;t.onibus.espera=14}
  for(let i=0;i<3;i++){const v={q:c.por('voador',{x:-999,z:0,y:9,g:0,cor:CORES[(i*4+def.col)%9]}),t:R()*22,v:0};t.voadores.push(v)}
  const frota=t.frota=t.onibus?[...t.carros,t.onibus]:t.carros;// não muda mais: nada de refazer a lista a cada quadro
  const eixo=new Float64Array(4),em=(r,s,o)=>{const X=r.X,Z=r.Z,n=X.length,u=Math.max(0,Math.min(n-1.001,s/PASSO)),i=Math.floor(u),f=u-i,b=i+1<n?i+1:i;eixo[o]=X[i]+(X[b]-X[i])*f;eixo[o+1]=Z[i]+(Z[b]-Z[i])*f};
  const colocar=k=>{
    const M=k.M;em(k.r,k.s+M.f,0);em(k.r,k.s+M.t,2);
    const fx=eixo[0],fz=eixo[1],tx=eixo[2],tz=eixo[3],g=Math.atan2(fx-tx,fz-tz),s=Math.sin(g),co=Math.cos(g),l=M.f-M.t,x=fx-s*M.f,z=fz-co*M.f,q=k.q;k.dg=Math.atan2(Math.sin(g-(k.g??g)),Math.cos(g-(k.g??g)));k.g=g;k.seno=s;k.cosseno=co;
    if(k.moto){
      const dt=t.dt||0,a=1+(k.inc+=(lim(dt?-k.dg/dt*k.v*.085:0,.38)*(1-k.pe)-.06*k.pe-k.inc)*(1-Math.exp(-dt*7))),r=k.anda/M.r;q.x=x;q.z=z;q.g=g;q.a=a;k.corpo.x=x;k.corpo.z=z;k.corpo.g=g;
      for(let i=0;i<2;i++){const w=k.rodas[i],e=i?M.t:M.f;w.x=x+s*e;w.z=z+co*e;w.g=g;w.a=a;w.fase=r}k.facho.x=x+s*.92;k.facho.z=z+co*.92;k.facho.g=g;k.brasa.x=x-s*1.05;k.brasa.z=z-co*1.05;k.brasa.g=g;k.brasa.a=k.freia?.75:.32;return;
    }
    q.x=x;q.z=z;q.g=g;k.corpo.x=x;k.corpo.z=z;k.corpo.g=g;k.gira+=k.dg*2.4;k.gira*=.86;let i=0;
    for(let j=0;j<2;j++)for(let b=-1;b<2;b+=2){const e=j?M.t:M.f,w=k.rodas[i++];w.x=x+s*e+co*b*M.b;w.z=z+co*e-s*b*M.b;w.g=g+(e===M.f?Math.max(-.5,Math.min(.5,k.gira*6)):0);w.fase=k.anda/M.r}
    k.facho.x=x+s*M.c*.48;k.facho.z=z+co*M.c*.48;k.facho.g=g;k.brasa.x=x-s*M.c*.56;k.brasa.z=z-co*M.c*.56;k.brasa.g=g;k.brasa.a=k.freia?.75:.32;
    if(k.portas)for(const p of k.portas){p.q.x=x+s*p.d-co*(1.285);p.q.z=z+co*p.d+s*1.285;p.q.g=g-Math.PI/2;p.q.fase=k.abre*.50}
  };
  t.colocar=colocar;
  const sumir=k=>{k.r=null;for(const q of [k.q,...k.rodas,k.facho,k.brasa,...(k.portas??[]).map(p=>p.q)])q.x=-999;k.corpo.x=-999;t.donos.delete(k)};t.sumir=sumir;
  // círculos que cobrem o corpo do carro
  const bate=(k,x,z,f)=>{if(!k.r)return false;const M=k.M,dx=x-k.corpo.x,dz=z-k.corpo.z,s=k.seno,q=k.cosseno,a=Math.abs(q*dx-s*dz),b=Math.abs(s*dx+q*dz);return a<M.w/2+f&&b<M.c/2+f};
  t.bate=(x,z,f=.3)=>frota.some(k=>bate(k,x,z,f));
  function entrar(k,s0){
    const op=k.bus?rotas.filter(r=>r.e==='o'&&r.s==='l'):rotas,r=op[Math.floor(Math.random()*op.length)],s=s0??0,[x,z]=r.pts[Math.min(r.pts.length-1,Math.floor(s/PASSO))];
    for(const q of frota)if(q!==k&&q.r&&Math.hypot(q.corpo.x-x,q.corpo.z-z)<(q.M.c+k.M.c)/2+3)return false;
    k.r=r;k.s=s;k.v=5;k.g=undefined;k.gira=0;k.inc=k.pe=0;k.parou=false;k.ritmo=.85+.3*Math.random();colocar(k);return true;
  }
  t.entrar=entrar;
  // o ônibus da história precisa da pista livre: ninguém novo entra e quem está atrás sai
  t.abrirCaminho=()=>{const xs=ox+def.parada;for(const k of t.carros)if(k.r&&k.r.e==='o'&&k.corpo.x<L.x0-2)sumir(k)};
  t.estacionar=k=>{const r=rotas.find(r=>r.e==='o'&&r.s==='l');for(const q of t.carros)if(q.r&&Math.abs(q.corpo.z-zL)<1.5&&Math.abs(q.corpo.x-ox-def.parada)<9)sumir(q);k.r=r;k.s=ox+def.parada-(L.x0-fora);k.v=0;k.g=undefined;k.parou=true;k.descanso=7;k.ritmo=1;colocar(k)};
  const jogador={x:0,z:0},TEMPOS=[9,1.8,8,1.8],naPista=[],APAGADA=[.16,.14,.18],perto=[],aPe=[],freando=(v,d)=>Math.min(v,Math.sqrt(Math.max(0,2*4.6*(d-.35))));// a velocidade que ainda para em d metros
  // no cruzamento só entra quem não corta o caminho de quem já está nele
  // nem quem ficaria parado no meio esperando pedestre na saída
  // e quem já esperou um sinal inteiro para virar ganha a vez: os outros seguram
  const caminhoLivre=k=>{const corta=k.r.corta,v=t.vez;for(const o of t.donos)if(o!==k&&corta.has(o.r))return false;if(v&&v!==k&&corta.has(v.r))return false;for(const f of k.r.faixas)if(!f.sinal&&f.fx.corrente&&(f.fx.dentro>0||f.fx.jog)&&f.s0<k.r.cx1+4)return false;return true};
  // na esquina o pedestre também segue o sinal: atravessa quando a pista dele está no vermelho
  for(const r of rotas)for(const f of r.faixas)if(f.sinal)f.fx.corrente=r.eixo;
  // Uma faixa está livre para o pedestre quando nenhum carro está em cima nem chegando sem tempo de parar.
  for(const fx of c.faixas)fx.livre=()=>{if(fx.corrente){const outra=fx.corrente==='h'?2:0;if(t.fase!==outra||t.relogio>TEMPOS[outra]-2.8)return false}else if(fx.folga>0||fx.aberta>3.5)return false;for(const k of frota){if(!k.r)continue;for(const f of k.r.faixas)if(f.fx===fx){const d=f.s0-(k.s+k.M.c/2);if(d<.0&&k.s-k.M.c/2<f.s1+.3)return false;if(d>=0&&fx.corrente&&!f.sinal&&(t.donos.has(k)||k.parado>10&&d<14))return false;if(d>=0&&d<k.v*k.v/9+k.v*.35+.75&&k.v>.25)return false}}return true};
  t.passo=(dt,ctx)=>{
    const {jog,povo=[],raio=0}=ctx;t.dt=dt;jogador.x=jog.x;jogador.z=jog.z;t.relogio+=dt;
    if(cruz){if(t.relogio>TEMPOS[t.fase]){t.relogio=0;t.fase=(t.fase+1)%4;t.sinal=t.fase===0?'h':t.fase===2?'v':'-'}
      for(const s of sinais){const h=s.e==='o'||s.e==='l',meu=h?0:2,est=t.fase===meu?2:t.fase===meu+1?1:0,on=s.i===est;s.q.cor=on?s.cor:APAGADA;s.q.sx=s.q.sy=on?1.12:.9}}
    for(const fx of c.faixas){const p=jog.x>fx.x0-.5&&jog.x<fx.x1+.5&&jog.z>fx.z0-(fx.eixo==='h'?.75:.3)&&jog.z<fx.z1+(fx.eixo==='h'?.75:.3)&&(fx.eixo==='h'||jog.x>fx.x0-.75&&jog.x<fx.x1+.75);fx.jog=p&&!ctx.ausente;if(fx.dentro>0){fx.usada=true;fx.aberta=(fx.aberta??0)+dt}else fx.aberta=0;if(fx.dentro>0);else if(fx.usada&&!fx.espera){fx.usada=false;fx.folga=5}fx.folga=Math.max(0,fx.folga-dt);fx.quer=fx.jog||fx.dentro>0||!fx.corrente&&fx.espera>0&&fx.folga<=0}
    if(t.vez&&(!t.vez.r||!verde(t.vez.r.e)||t.donos.has(t.vez)))t.vez=null;
    naPista.length=0;for(const p of povo)if(!p.oculto&&!p.piloto&&c.naRua(p.x,p.z,-.1))naPista.push(p);
    for(const k of frota){
      if(!k.r){if(k.bus){if(k.guiado)continue;k.espera-=dt;if(k.espera>0)continue}else if(t.segura||Math.random()>dt*.9)continue;entrar(k);continue}
      if(k.guiado)continue;
      const M=k.M,X=k.r.X,Z=k.r.Z,frente=k.s+M.c/2,freio=k.v*k.v/9+3.2;let alvo=(k.bus?6.2:k.moto?8.2:7.4)*k.ritmo;
      // curva
      if(k.r.curva&&frente>k.r.cx0-5&&k.s-M.c/2<k.r.cx1)alvo=Math.min(alvo,3.4);
      // sinal, cruzamento e faixas
      for(const f of k.r.faixas){const d=f.s0-.75-frente;if(d<-.6)continue;if(d>freio+2)continue;
        if(f.sinal){const pode=verde(k.r.e)&&caminhoLivre(k);if(!pode&&(d>k.v*k.v/16||k.v<1)){t.donos.delete(k);if(!t.vez&&d<2&&k.parado>13&&verde(k.r.e))t.vez=k;alvo=freando(alvo,d);continue}}
        if(f.fx.quer&&(d>k.v*k.v/15||k.v<1)){if(f.sinal)t.donos.delete(k);alvo=freando(alvo,d);continue}
        if(f.sinal&&d<1.2)t.donos.add(k)}
      if(t.donos.has(k)&&k.s-M.c/2>k.r.cx1)t.donos.delete(k);
      // quem está na frente: carro, pessoa ou a Rachel
      // Primeiro uma caixa em volta do pedaço de rua que vem pela frente; só quem está nela é olhado ponto a ponto.
      const i0=Math.ceil((frente+.1)/PASSO),ate=Math.min(X.length-1,Math.ceil((frente+freio+1)/PASSO)),rj=M.w/2+.35+raio*.45,rp=M.w/2+.30;let gente=false,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
      for(let i=i0;i<=ate;i++){const x=X[i],z=Z[i];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
      perto.length=aPe.length=0;for(const o of frota){if(o===k||!o.r)continue;const q=o.corpo,a=o.alcance;if(q.x>x0-a&&q.x<x1+a&&q.z>z0-a&&q.z<z1+a)perto.push(o)}
      for(const p of naPista)if(p.x>x0-rp&&p.x<x1+rp&&p.z>z0-rp&&p.z<z1+rp)aPe.push(p);
      const ela=!ctx.ausente&&jog.x>x0-rj&&jog.x<x1+rj&&jog.z>z0-rj&&jog.z<z1+rj;
      if(ela||perto.length||aPe.length)busca:for(let i=i0;i<=ate;i++){const x=X[i],z=Z[i];
        for(const o of perto)if(bate(o,x,z,.62)){alvo=freando(alvo,i*PASSO-frente-.9);break busca}
        if(ela&&Math.hypot(jog.x-x,jog.z-z)<rj){alvo=freando(alvo,i*PASSO-frente-1.1-raio*.6);gente=true;break}
        for(const p of aPe)if(Math.hypot(p.x-x,p.z-z)<rp){alvo=freando(alvo,i*PASSO-frente-1.1);break busca}}
      // ponto de ônibus
      if(k.bus&&!k.parou){const d=ox+def.parada-k.corpo.x;if(d<freio+3)alvo=freando(alvo,Math.max(0,d)+.35);if(d<.25&&k.v<.4){k.parou=true;k.descanso=7;k.v=0;ctx.som?.('onibus',k)}}
      if(k.bus&&k.descanso>0){alvo=0;if(!k.segura)k.descanso-=dt;k.abre+=((k.descanso>1.4?1:0)-k.abre)*(1-Math.exp(-dt*4))}else if(k.bus)k.abre*=Math.exp(-dt*5);
      k.freia=alvo<k.v-.3||k.v<.2;k.v+=Math.max(-9*dt,Math.min(3.2*dt,alvo-k.v));if(k.v<.02)k.v=0;
      k.parado=k.v<.1?k.parado+dt:0;if(gente&&k.parado>2.6&&k.parado<2.6+dt*1.5&&!ctx.jogNaFaixa)ctx.som?.('buzina',k);
      if(k.moto)k.pe+=((k.v<.4?1:0)-k.pe)*(1-Math.exp(-dt*7));
      const ds=k.v*dt;k.s+=ds;k.anda+=ds;if(k.s>(X.length-1)*PASSO-M.c/2-.5){sumir(k);if(k.bus)k.espera=26+20*Math.random();continue}
      colocar(k);
    }
    for(const v of t.voadores){v.t-=dt;if(!v.v){if(v.t<0){v.v=(Math.random()<.5?-1:1)*(9+6*Math.random());v.q.y=7.5+4*Math.random();v.q.z=oz+6+Math.random()*30;v.q.x=v.v>0?L.x0-8:L.x1+8;v.q.g=v.v>0?Math.PI/2:-Math.PI/2}else continue}v.q.x+=v.v*dt;v.q.y+=Math.sin(t.relogio*1.3+v.q.z)*.004;if(v.q.x<L.x0-9||v.q.x>L.x1+9){v.v=0;v.t=6+Math.random()*16;v.q.x=-999}}
  };
  // já começa com a rua em movimento
  t.semear=()=>{for(const k of t.carros)if(Math.random()<.8){const s=4+Math.random()*70;entrar(k,s);if(k.r&&k.r.cx0>0&&k.s+k.M.c/2>k.r.cx0-1&&k.s-k.M.c/2<k.r.cx1)sumir(k);if(k.r&&k.s>k.r.pts.length*PASSO-6)sumir(k)}};
  return t;
}
