// A família do Makoto dentro de casa. Cada um usa o corpo completo do motor (o mesmo de quem a gente
// controla) e tem rotina própria. Uma rotina é uma lista de atos; um ato diz onde ficam as mãos, para
// onde se olha, como o corpo balança e que cara fazer. Tudo passa por amortecimento, então trocar de
// ato no meio vira um movimento só. Uma "camada" é uma reação curta por cima do que a pessoa já fazia.
import {poseDeJuntas} from '../gente/personagem.mjs';
import {maoEm,deEixos} from '../corpo/alcance.mjs';
import {socket} from '../laboratorio/skeleton/rig.mjs';
import {slerp,qmul} from '../laboratorio/core/math/math.mjs';
import {doCorpo} from '../jogo/objetos.mjs';
import {LUGAR} from '../mundo/casaMakoto.mjs';
const P=poseDeJuntas,sen=Math.sin,TAU=Math.PI*2,FORA={x:0,y:-9,z:0,g:0,oculto:true},limita=(v,a,b)=>Math.max(a,Math.min(b,v)),curto=a=>Math.atan2(Math.sin(a),Math.cos(a)),suave=k=>{k=limita(k,0,1);return k*k*(3-2*k)},vale=(v,t)=>typeof v==='function'?v(t):v;
const cruz=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],ponto=(m,[x,y,z])=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]],giroDe=m=>deEixos([m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]);
// do mundo para dentro do corpo
export const noCorpo=(h,[x,y,z])=>{const s=Math.sin(h.giro),c=Math.cos(h.giro),a=x-h.x,b=z-h.z;return [(c*a-s*b)/h.k,(y-h.y)/h.k,(s*a+c*b)/h.k]};
const SINAIS=['sCoracao','sSusto','sRaiva','sGota','sNota','sBrilho','sPontos'];
// Quem fica onde: no máximo duas pessoas por cômodo, para o celular não pesar.
const MORA={mkSala:['pai','velha'],mkCozinha:['mae'],mkNova:['nova']};
const LEVA={pai:{livro:'livro',folha:'folha',xicara:'xicara'},mae:{colher:'colher',faca:'faca'},velha:{pipoca:'pipoca',milho:'milho',controle:'controle'},nova:{lapis:'lapis'}};

// ---- sentar: raiz do corpo sai de "d" metros à frente do assento
const sentado=(em,d,y,m={})=>P({em,raiz:[0,y-.585,-d],giro:[0,m.deita??-3,0],mao:.35,j:{thighL:[m.abreL??-4,m.coxaL??-80,0],thighR:[m.abreR??4,m.coxaR??-80,0],shinL:[0,m.canelaL??78,0],shinR:[0,m.canelaR??78,0],armL:[0,-22,7],armR:[0,-22,-7],forearmL:[-22,-44,0],forearmR:[22,-44,0],spine:[0,4,0]}});
const agacha=(em,d)=>P({em,raiz:[0,-.10,-d*.33],giro:[0,17,0],j:{thighL:[-3,-58,0],thighR:[3,-58,0],shinL:[0,60,0],shinR:[0,60,0],armL:[0,-24,8],armR:[0,-24,-8],forearmL:[0,-24,0],forearmR:[0,-24,0]}});
const COLO={pai:{d:.52,y:.505,deita:-15,coxaL:-73,coxaR:-79,canelaL:66,canelaR:74,abreL:-9,abreR:9},velha:{d:.50,y:.495,deita:-5,coxaL:-80,coxaR:-82,canelaL:72,canelaR:80,abreL:-2,abreR:3},nova:{d:0,y:.555,deita:2,coxaL:-80,coxaR:-80,canelaL:74,canelaR:74}};

function ator(J,id){
  const p=J.pessoas.de(id),h=p.h(),mao=(lado,osso,s)=>({lado,osso,p:[0,0,0],q:[0,0,0,1],polo:[s*.5,-.8,-.3],w:0,desde:0,ultimo:null});
  const n={id,p,h,nome:p.nome,x:0,z:0,g:0,dJog:99,falando:false,oculto:false,mudo:false,longe:0,t:Math.random()*9,tf:0,D:mao('R','handR',-1),E:mao('L','handL',1),faz:{},camada:null,extra:{},rosto:{fecha:0,sorri:0,brava:0,grito:0},olha:[0,0],mirando:null,rota:null,vez:null,espera:0,caminho:null,sentada:false,tenho:{},sinais:{},sinal_:null,chamou:0,atencao:0,pulo:false};
  n.conversa=(J,n)=>falas[id]?.(J,n);
  Object.defineProperty(n,'falaT',{set:s=>h.falar(s),get:()=>0});
  h.firmes=[];h.extra=n.extra;h.rosto=n.rosto;
  // ---- comandos usados pelas rotinas e pelas cenas
  n.ato=(a,seg)=>{n.faz=vale(a,n)??{};n.tf=0;n.D.desde=n.E.desde=0;return seg??n.faz.seg??3};
  n.toque=(seg,a)=>{n.camada={...a,resta:seg,t:0};n.D.desde=n.E.desde=0;if(a.sinal)n.sinal(a.sinal);return seg};
  n.sinal=(tipo,seg=1.5)=>{n.sinal_={tipo,t:0,seg}};
  n.andar=(L,{g,passo=.46,correr=false}={})=>{n.caminho={L:L.map(q=>q.slice()),g,passo,correr};return ()=>!n.caminho};
  n.vira=g=>{h.yaw=g;return ()=>Math.abs(curto(h.giro-g))<.08};
  n.senta=(ja=false)=>{const m=COLO[id];n.sentada=true;if(ja)h.encenar([sentado(0,m.d,m.y,m),sentado(99,m.d,m.y,m)],{entra:0,segura:true});else h.encenar([P({em:0}),...(m.d?[agacha(.42,m.d)]:[]),sentado(.90,m.d,m.y,m),sentado(99,m.d,m.y,m)],{entra:.12,segura:true});return 1.0};
  n.levanta=()=>{n.sentada=false;h.soltarPose();return .55};
  n.rodar=g=>new Promise(ok=>{n.vez=g;n.espera=0;n.aoFim=ok});
  // ---- cada quadro
  function mover(m,q,dt){
    if(q!==m.ultimo){m.ultimo=q;m.desde=0}m.desde+=dt;
    if(q){
      const t=n.camada&&(q===n.camada.D||q===n.camada.E)?n.camada.t:n.tf,ds=vale(q.dedos,t),N=q.palma&&vale(q.palma,t),dt_=N?(m.lado==='R'?cruz(ds,N):cruz(N,ds)):vale(q.dentro,t);let g=maoEm(m.lado,dt_,ds),a;
      if(q.mundo)a=noCorpo(h,vale(q.mundo,t));else if(q.junto){const M=h.rig.get(q.junto).world;a=ponto(M,vale(q.em,t));g=qmul(giroDe(M),g)}else a=vale(q.em,t);
      const v=Math.min(q.v??11,4+m.desde*26),k=m.w<.04?1:1-Math.exp(-dt*v);
      for(let i=0;i<3;i++){m.p[i]+=(a[i]-m.p[i])*k;m.polo[i]+=((q.polo??[m.lado==='R'?-.5:.5,-.8,-.3])[i]-m.polo[i])*k}m.q=slerp(m.q,g,k);m.w+=(1-m.w)*(1-Math.exp(-dt*7.5));h.pega[m.lado==='R'?0:1]+=((q.fecha??0)-h.pega[m.lado==='R'?0:1])*(1-Math.exp(-dt*12));
    }else{m.w+=(0-m.w)*(1-Math.exp(-dt*6.5));if(m.w<.004)m.w=0;h.pega[m.lado==='R'?0:1]*=Math.exp(-dt*8)}
    return m.w>0?{osso:m.osso,alvo:m.p,giro:m.q,polo:m.polo,peso:suave(m.w)}:null;
  }
  const soma=(o,b,v)=>{const a=o[b]??=[0,0,0];a[0]+=v[0];a[1]+=v[1];a[2]+=v[2]};
  n.passo=dt=>{
    const jog=J.h,A=n.faz;n.t+=dt;n.tf+=dt;let C=n.camada;if(C){C.t+=dt;C.resta-=dt;if(C.resta<=0)C=n.camada=null}
    {const b=n.sentada?doCorpo(h,[0,0,-COLO[id].d]):[h.x,0,h.z];n.x=b[0];n.z=b[2];n.dJog=Math.hypot(n.x-jog.x,n.z-jog.z)}
    // rotina: para enquanto conversa; numa cena ("rodar") continua
    if(n.vez&&(!n.falando||n.aoFim)){
      if(typeof n.espera==='function'){if(n.espera())n.espera=0}else n.espera-=dt;
      let voltas=0;while(typeof n.espera!=='function'&&n.espera<=0&&n.vez&&voltas++<9){const r=n.vez.next();if(r.done){n.vez=null;const ok=n.aoFim;n.aoFim=null;ok?.();break}n.espera=r.value??0}
    }
    // pernas
    let en={x:0,z:0,forca:0};const K=n.caminho;
    if(K&&(!n.falando||n.aoFim)){const [x,z]=K.L[0],dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz);if(d<(K.L.length>1?.16:.07)){K.L.shift();if(!K.L.length){n.caminho=null;if(K.g!==undefined)h.yaw=K.g}}else en={x:dx/d,z:dz/d,forca:K.L.length>1?K.passo:limita(d*1.5,.24,K.passo),correr:K.correr&&(K.L.length>1||d>.5)}}
    if(n.pulo){en.pular=true;n.pulo=false}
    if(n.falando&&!n.sentada&&!A.fixo&&!n.firme&&!n.aoFim)h.yaw=Math.atan2(jog.x-h.x,jog.z-h.z);
    h.passo(en,dt,null,null);
    // mãos
    const F=[mover(n.D,C&&'D' in C?C.D:A.D,dt),mover(n.E,C&&'E' in C?C.E:A.E,dt)].filter(Boolean);h.firmes=F.length?F:null;
    // corpo: o ato balança, a camada soma, a respiração nunca para
    const V={},junta=o=>{for(const b in o)soma(V,b,o[b])};junta(vale(A.corpo,n.tf)??{});if(C)junta(vale(C.corpo,C.t)??{});if(n.sentada){soma(V,'chest',[0,.9*sen(n.t*1.8),0]);soma(V,'head',[1.2*sen(n.t*.7),.8*sen(n.t*1.1+1),0])}
    // olhar: quem conversa olha para a pessoa; senão, para o que está fazendo, com uma espiada em quem chega
    n.atencao-=dt;const mira=C&&'mira' in C?vale(C.mira,C.t):n.falando||n.atencao>0?'ele':vale(A.mira,n.tf);let yaw=0,arf=0;
    if(mira){
      const Q=mira==='ele'?[jog.x,(jog.y??0)+(J.sentada?1.05:1.42),jog.z+(n.firme?.36:0)]:mira,c=noCorpo(h,Q),H=h.rig.get('head').world,M=h.rig.get('chest').world,d=[c[0]-H[12],c[1]-H[13]-.13,c[2]-H[14]],x=M[0]*d[0]+M[1]*d[1]+M[2]*d[2],y=M[4]*d[0]+M[5]*d[1]+M[6]*d[2],z=M[8]*d[0]+M[9]*d[1]+M[10]*d[2];
      yaw=limita(Math.atan2(x,z)*57.3,-72,72);arf=limita(Math.atan2(-y,Math.hypot(x,z))*57.3,-26,n.falando?-8:C?.baixa??A.baixa??11);// conversando, o queixo sobe e a câmera vê o rosto
    }
    const kv=1-Math.exp(-dt*(C?.rapido?16:6.5));n.olha[0]+=(yaw-n.olha[0])*kv;n.olha[1]+=(arf-n.olha[1])*kv;soma(V,'neck',[n.olha[0]*.34,n.olha[1]*.30,0]);soma(V,'head',[n.olha[0]*.66,n.olha[1]*.70,0]);
    const ke=1-Math.exp(-dt*(C?.v??A.v??10));for(const b of new Set([...Object.keys(n.extra),...Object.keys(V)])){const a=n.extra[b]??=[0,0,0],q=V[b]??[0,0,0],k=b==='head'||b==='neck'?1-Math.exp(-dt*22):ke;for(let i=0;i<3;i++)a[i]+=(q[i]-a[i])*k}
    const r=C?.rosto??vale(A.rosto,n.tf)??{};n.rosto.fecha+=((r.fecha??0)-n.rosto.fecha)*(1-Math.exp(-dt*16));n.rosto.sorri+=((r.sorri??0)-n.rosto.sorri)*(1-Math.exp(-dt*12));n.rosto.brava+=((r.brava??0)-n.rosto.brava)*(1-Math.exp(-dt*14));n.rosto.grito=r.grito??0;
    h.posar(dt,.06);n.g=h.g=h.giro;
    // o que está na mão
    for(const q in n.tenho){const c=n.tenho[q],u=C?.usa?.[q]??A.usa?.[q];c.oculto=!u;if(!u)continue;const k=(u.k??1.22)*h.k;
      if(u.pose){const e=vale(u.pose,n.tf);const w=e.mundo??doCorpo(h,e.junto?ponto(h.rig.get(e.junto).world,e.em):e.em);[c.x,c.y,c.z]=w;c.g=h.giro+(e.g??0);c.fase=e.fase??0;c.a=1+(e.rola??0)}
      else{const m=socket(h.rig,u.mao);[c.x,c.y,c.z]=doCorpo(h,ponto(m,u.em??[0,0,0]));c.g=h.giro+Math.atan2(m[8],m[10]);c.fase=Math.asin(limita(-m[9],-1,1));c.a=1+Math.atan2(m[1],m[5])}
      c.sx=c.sy=c.sz=k}
    // sinal em cima da cabeça: salta, fica um pouco e some
    for(const s of SINAIS)n.sinais[s].oculto=true;const S=n.sinal_;
    if(S){S.t+=dt;if(S.t>S.seg)n.sinal_=null;else{const c=n.sinais[S.tipo],a=Math.min(1,S.t/.20),e=1+1.9*(a-1)**3+.9*(a-1)**2,f=Math.min(1,(S.seg-S.t)/.18),H=doCorpo(h,ponto(h.rig.get('head').world,[.16,.36,.02]));c.oculto=false;c.x=H[0]+(S.tipo==='sCoracao'?.03*sen(S.t*5):0);c.y=H[1]+.03*sen(S.t*7)+(S.tipo==='sCoracao'||S.tipo==='sNota'?.09*S.t:0);c.z=H[2];c.g=.10*sen(S.t*9);c.sx=c.sy=c.sz=Math.max(.01,1.32*e*f)}}
  };
  return n;
}

// ---- mãos em lugares do próprio corpo, usadas por todos
const COSTAS={fecha:.1},bochecha=s=>({junto:'head',em:[s*.092,.030,.062],palma:[-s*.86,.10,-.44],dedos:[-s*.08,.98,-.16],polo:[s*.55,-.8,.30],...COSTAS});
const cruzado={D:{junto:'chest',em:[.118,-.062,.142],palma:[-.10,.10,-1],dedos:[.96,.24,-.08],polo:[-.75,-.55,.25],fecha:.45},E:{junto:'chest',em:[-.112,-.092,.150],palma:[.10,.15,-1],dedos:[-.97,.12,-.05],polo:[.75,-.55,.25],fecha:.45}};
export const cintura={em:[.172,.905,.020],palma:[-.93,-.06,-.34],dedos:[-.20,-.46,.86],polo:[1,.12,-.35],fecha:.35},cinturaD={em:[-.172,.905,.020],palma:[.93,-.06,-.34],dedos:[.20,-.46,.86],polo:[-1,.12,-.35],fecha:.35};
export const abana=(s,f=7)=>({junto:'chest',em:t=>[s*(.31+.045*sen(t*f)),.335,.115],palma:[0,.05,1],dedos:t=>[s*.30*sen(t*f),1,0],polo:[s*.8,-.55,-.05],v:20});

// ================= PAI: calmo, certinho com horário, leitor =================
const OCULOS={junto:'head',em:t=>[-.040,.030+.010*suave((t-.35)*5),.186],palma:[.30,-.10,-.95],dedos:[.42,.90,-.12],polo:[-.7,-.75,.15],fecha:.25};
export const ajeitaOculos={D:OCULOS,rosto:{fecha:1,sorri:.12},corpo:t=>({head:[0,5*suave(t*3),0]}),mira:null};
const LIVRO={junto:'chest',em:[.045,-.030,.285]},pagina=t=>.25*sen(t*.9);
const lendo=n=>({seg:7+4*Math.random(),
  E:{junto:'chest',em:[.050,-.118,.268],palma:[0,.52,-.85],dedos:[-.55,.70,.43],polo:[.7,-.75,.1],fecha:.35},
  D:{junto:'head',em:[-.094,.018,.048],palma:[.90,.16,-.34],dedos:[.12,.96,-.22],polo:[-.5,-.85,.05],fecha:.42},
  corpo:t=>({chest:[0,2,3.5],head:[2.6*sen(t*1.15)-(t%5<.25?3:0),0,8]}),baixa:8,rosto:{fecha:.26},mira:()=>doCorpo(n.h,ponto(n.h.rig.get('chest').world,[.045+.05*sen(n.tf*1.15),-.02,.285])),
  usa:{livro:{pose:{...LIVRO,g:Math.PI,fase:-.60},k:1.28}}});
const virando=n=>({...lendo(n),seg:1.5,
  D:{junto:'chest',em:t=>{const k=suave((t-.25)/.8);return [-.125+.25*k,.015+.055*sen(Math.PI*k),.225-.03*sen(Math.PI*k)]},palma:[.45,.25,.85],dedos:[.62,.62,.40],polo:[-.8,-.6,0],fecha:.2,v:16},
  usa:{livro:{pose:{...LIVRO,g:Math.PI,fase:-.60},k:1.28},folha:{pose:t=>{const k=suave((t-.25)/.8);return {...LIVRO,g:Math.PI+.22+(Math.PI-.44)*k,fase:-.60*Math.cos(Math.PI*k),rola:.60*sen(Math.PI*k)}},k:1.28}}});
const rindoLivro=n=>({...lendo(n),seg:2.0,D:{junto:'head',em:[-.015,-.022,.178],palma:[.05,.18,-.98],dedos:[.90,.40,0],polo:[-.7,-.7,.2],fecha:.55},corpo:t=>({chest:[0,2+2.6*Math.abs(sen(t*11)),0],head:[0,-4+2*sen(t*11),3]}),rosto:{fecha:1,sorri:.9}});
const espreguica=n=>({seg:2.6,D:{junto:'chest',em:t=>[-.17-.05*suave(t*1.6),.10+.42*suave(t*1.5),.06],palma:[.4,.8,.2],dedos:[-.35,.85,-.35],polo:[-1,.1,0]},E:{junto:'chest',em:t=>[.17+.05*suave(t*1.6),.10+.42*suave(t*1.5),.06],palma:[-.4,.8,.2],dedos:[.35,.85,-.35],polo:[1,.1,0]},corpo:t=>({chest:[0,-9*suave(t*1.4),3*sen(t*2)],head:[0,-13*suave(t*1.4),4*sen(t*2)]}),rosto:{fecha:1,sorri:.5},usa:{livro:{pose:{em:[.02,.605,.10],g:Math.PI,fase:-1.42},k:1.28}}});
const chaDoPai=n=>({seg:3.6,E:lendo(n).E,D:{junto:'head',em:t=>{const k=suave((t-.5)*1.7)*(1-suave((t-2.7)*1.8));return [-.20+.165*k,-.20+.185*k,.20-.012*k]},dentro:t=>{const k=suave((t-.8)*1.7)*(1-suave((t-2.5)*1.8));return [.05,1,-.10+.62*k]},dedos:[.92,.05,-.28],polo:[-.8,-.6,.1],fecha:1},corpo:t=>({head:[0,-7*suave((t-.8)*2)*(1-suave((t-2.5)*2)),0]}),mira:null,rosto:{fecha:.75,sorri:.25},usa:{livro:lendo(n).usa.livro,xicara:{pose:()=>{const m=socket(n.h.rig,'handR'),a=ponto(m,[0,0,0]);return {em:[a[0]+.015,a[1]-.045,a[2]+.045],fase:-.55*suave((n.tf-.9)*1.7)*(1-suave((n.tf-2.4)*1.8)),g:.5}},k:1.7}}});
function*pai(n){for(;;){yield n.ato(lendo);yield n.ato(virando);yield n.ato(lendo);yield n.toque(1.5,ajeitaOculos);yield n.ato(lendo,5);const k=Math.random();if(k<.34){n.sinal('sNota');yield n.ato(rindoLivro)}else if(k<.67)yield n.ato(chaDoPai);else yield n.ato(espreguica);yield n.ato(virando)}}
// de pé, mãos nos bolsos: o jeito dele esperar alguém chegar
export const esperando={mira:'ele',corpo:t=>({chest:[0,0,1.2*sen(t*.9)]}),rosto:{sorri:.15}};
export const acenaPai={D:abana(-1,8),rosto:{fecha:0,sorri:.75},mira:'ele'};
export const surpresoPai={rosto:{},mira:'ele',D:{junto:'head',em:t=>[-.150,.075,.045],palma:[.30,.10,-.95],dedos:[.25,.95,-.1],polo:[-.9,-.4,-.2],fecha:.2},corpo:t=>({chest:[0,-6,0],spine:[0,-3,0],head:[0,-3,4+2*sen(t*9)]}),v:16};
export const sorrisoPai={rosto:{fecha:1,sorri:.85},corpo:t=>({head:[0,4,4]}),mira:'ele'};

// ================= MÃE: calma e segura; cozinha como quem comanda =================
const TREMPE=[-.86,1.045,-.96],TABUA=[.90,.945,-1.00];
const mexendo=n=>({seg:6+3*Math.random(),v:12,fixo:true,
  D:{mundo:t=>[TREMPE[0]+.050*Math.cos(t*4.4),TREMPE[1]+.128+.008*sen(t*8.8),TREMPE[2]-.030+.036*sen(t*4.4)],dentro:t=>[-.16-.14*Math.cos(t*4.4),.97,-.22-.12*sen(t*4.4)],dedos:[.55,0,.84],polo:[-.9,-.42,-.25],fecha:1,v:26},E:cintura,
  corpo:t=>({spine:[1.6*sen(t*4.4),3,2.2*sen(t*2.2)],chest:[2.2*sen(t*4.4+.6),1,-2.6*sen(t*2.2)],head:[0,0,3*sen(t*2.2)]}),mira:[TREMPE[0],1.05,TREMPE[2]],baixa:7,rosto:{sorri:.22,fecha:.22},usa:{colher:{mao:'handR'}}});
const provando=n=>({seg:3.0,
  D:{junto:'head',em:t=>{const k=suave(t*1.5)*(1-suave((t-2.1)*2));return [-.30+.03*k,-.16+.20*k,.30-.055*k]},dentro:[-.88,.10,.46],dedos:[.38,.55,.74],polo:[-.9,-.45,-.1],fecha:1,v:12},E:{junto:'head',em:[-.02,-.125,.215],palma:[0,1,-.1],dedos:[-.75,.1,.6],polo:[.8,-.6,0]},
  corpo:t=>({head:[-6,t<1?4:-3-3*Math.abs(sen((t-1)*5))*(t>1.5?1:0),-4]}),mira:null,rosto:{fecha:1,sorri:.45},usa:{colher:{mao:'handR'}}});
const temperando=n=>({...mexendo(n),seg:2.4,E:{mundo:t=>[TREMPE[0]+.17+.012*sen(t*21),TREMPE[1]+.185+.016*sen(t*21),TREMPE[2]-.05],palma:[-.25,-.85,.2],dedos:[-.55,-.62,.45],polo:[1,.05,-.3],fecha:.62,v:24}});
const cortando=n=>({seg:5+2*Math.random(),v:14,fixo:true,
  D:{mundo:t=>{const u=(t*.36)%1,p=t%2.9>2.45?0:1;return [TABUA[0]-.10+.13*u,TABUA[1]+.085+.052*p*Math.abs(sen(t*10.5)),TABUA[2]-.150]},dentro:t=>[.10,-.10+.26*Math.abs(sen(t*10.5)),1],dedos:[.10,-1,.05],polo:[-.95,-.2,-.3],fecha:1,v:30},
  E:{mundo:t=>{const u=(t*.36)%1;return [TABUA[0]+.035+.10*u,TABUA[1]+.062,TABUA[2]-.030]},palma:[-.35,-.92,.1],dedos:[-.72,-.30,.62],polo:[.95,-.2,-.2],fecha:.42,v:14},
  corpo:t=>({spine:[0,5,0],chest:[1.2*sen(t*10.5),2,0],head:[0,0,2*sen(t*1.3)]}),mira:[TABUA[0],.95,TABUA[2]],baixa:8,rosto:{sorri:.12,fecha:.24},usa:{faca:{mao:'handR'}}});
const testa=n=>({seg:1.7,E:{junto:'head',em:t=>[.075-.13*suave((t-.35)*1.4),.155,.150],palma:[-.10,.10,1],dedos:[-.93,.32,.05],polo:[.9,-.1,.25],fecha:.5},D:{mundo:[TABUA[0]-.16,TABUA[1]+.05,TABUA[2]-.16],dentro:[.1,0,1],dedos:[.1,-1,0],polo:[-.9,-.3,-.3],fecha:1},corpo:t=>({head:[0,-5,-4]}),rosto:{fecha:.8,sorri:.3},mira:null,usa:{faca:{mao:'handR'}}});
const lavando=n=>({seg:3.2,D:{em:t=>[-.045+.02*sen(t*9),.985+.018*sen(t*9),.330],palma:[.75,.62,0],dedos:[.45,-.25,.85],polo:[-.8,-.5,-.2],v:24},E:{em:t=>[.045-.02*sen(t*9),.985-.018*sen(t*9),.330],palma:[-.75,-.62,0],dedos:[-.45,-.25,.85],polo:[.8,-.5,-.2],v:24},corpo:t=>({spine:[0,8,0],head:[0,10,0]}),mira:null,rosto:{sorri:.2}});
const pensando={D:{junto:'head',em:[-.030,-.090,.150],palma:[.35,.55,-.75],dedos:[.72,.62,.20],polo:[-.6,-.8,.1],fecha:.55},E:{junto:'chest',em:[-.085,-.170,.170],palma:[.1,.9,-.4],dedos:[-.95,.1,.1],polo:[.8,-.6,.1],fecha:.4},mira:t=>[1.2*sen(t*.6)-.5,1.9,-2.0]};
export const riMae={E:{junto:'head',em:[.012,-.050,.182],palma:[-.10,.15,-.98],dedos:[-.90,.42,0],polo:[.7,-.7,.2],fecha:.35},rosto:{fecha:1,sorri:1},mira:null,corpo:t=>({chest:[0,2+2.4*Math.abs(sen(t*11)),0],head:[0,-3+1.6*sen(t*11),-5]})};
function*mae(n){
  const F=LUGAR.fogao,B=LUGAR.tabua;for(;;){
    yield n.ato(mexendo);yield n.ato(provando);n.sinal(Math.random()<.5?'sBrilho':'sNota');yield n.ato(mexendo,3);yield n.ato(temperando);yield n.ato(mexendo,4);
    n.ato({});yield n.andar([[B.x,B.z]],{g:0});yield n.ato(cortando);yield n.ato(testa);yield n.ato(cortando,4);
    if(Math.random()<.6){n.ato({});yield n.andar([[B.x-.2,-2.05],[-2.55,-2.42]],{g:Math.PI});yield n.vira(Math.PI);n.J.som.tocar('agua');yield n.ato(lavando);n.ato({});yield n.andar([[-1.9,-1.95],[F.x,F.z]],{g:0})}
    else{yield n.ato(pensando,2.4);n.sinal('sBrilho');n.ato({});yield n.andar([[F.x,F.z]],{g:0})}
  }
}

// ================= IRMÃ MAIS VELHA: finge que não liga; a tevê entrega =================
const TELA=[-5.9,1.20,-1.15],tedio_={...cruzado,mira:TELA,corpo:t=>({chest:[0,-2,0],head:[0,2,3*sen(t*.5)],shinL:[0,-9+9*sen(t*5.2),0],footL:[0,-6*sen(t*5.2),0]})};
export const tedio=tedio_;
const BALDE=n=>doCorpo(n.h,[.02,.665,-.255]);
const pipoca=n=>({seg:5.4,mira:TELA,
  E:{mundo:()=>{const b=BALDE(n);return doCorpo(n.h,[.135,.735,-.255])},palma:[-.95,.25,0],dedos:[-.12,-.18,.95],polo:[.8,-.6,-.2],fecha:.35},
  D:{em:t=>{const u=(t%1.8)/1.8,k=suave(u*3.2)*(1-suave((u-.62)*3.6)),H=n.h.rig.get('head').world,b=ponto(H,[-.018,-.045,.176]),a=[-.010,.795,-.235];return a.map((v,i)=>v+(b[i]-v)*k+(i===2?.10*sen(Math.PI*k):0))},palma:t=>{const u=(t%1.8)/1.8,k=suave(u*3.2)*(1-suave((u-.62)*3.6));return [.15,-.9+1.1*k,-.2-.7*k]},dedos:t=>{const u=(t%1.8)/1.8,k=suave(u*3.2)*(1-suave((u-.62)*3.6));return [.45,-.55+1.15*k,.6-.5*k]},polo:[-.85,-.5,.1],fecha:.55,v:18},
  corpo:t=>{const u=(t%1.8)/1.8;return {chest:[0,1,0],head:[0,u>.5&&u<.9?2.5*sen(u*60):0,0],shinL:[0,-8+8*sen(t*4),0]}},rosto:{sorri:.08},
  usa:{pipoca:{pose:()=>({em:[.02,.640,-.255]}),k:1.15},milho:{mao:'handR',em:[.01,-.075,.02],k:1.25}}});
const torcendo=n=>({seg:3.2,mira:TELA,v:16,D:{junto:'chest',em:t=>[-.085,.045+.028*sen(t*15),.235],palma:[.9,.1,-.3],dedos:[.15,.95,.2],polo:[-.8,-.6,0],fecha:1,v:26},E:{junto:'chest',em:t=>[.085,.045+.028*sen(t*15+.5),.235],palma:[-.9,.1,-.3],dedos:[-.15,.95,.2],polo:[.8,-.6,0],fecha:1,v:26},corpo:t=>({spine:[0,9,0],chest:[0,8+1.5*sen(t*15),0],head:[0,-7,0],shinL:[0,14,0],shinR:[0,14,0]}),rosto:{sorri:.6}});
const rindo=n=>({seg:2.3,mira:TELA,D:{junto:'head',em:[-.004,-.040,.182],palma:[.05,.18,-.98],dedos:[.93,.34,0],polo:[-.75,-.65,.15],fecha:.4},E:{junto:'chest',em:[-.02,-.205,.155],palma:[-.1,.1,-1],dedos:[-.95,.15,0],polo:[.8,-.6,0]},corpo:t=>({chest:[0,4+3.4*Math.abs(sen(t*12)),0],head:[0,3+2*sen(t*12),4]}),rosto:{fecha:1,sorri:1}});
export const canal=n=>({seg:2.2,mira:TELA,D:{junto:'chest',em:t=>[-.110,.055,.345+.018*Math.max(0,sen(t*9))],palma:[1,.05,-.15],dedos:[.16,.06,1],polo:[-.75,-.65,0],fecha:.85,v:18},E:cruzado.E,corpo:t=>({chest:[0,2,0],head:[0,0,-5]}),usa:{controle:{mao:'handR'}}});
export const hmph={...cruzado,mira:null,rapido:true,rosto:{fecha:1,brava:.55},corpo:t=>({neck:[14*suave(t*5),-5*suave(t*5),0],head:[24*suave(t*5),-12*suave(t*5),5],chest:[5*suave(t*5),-3,0]}),v:14};
export const vergonha={D:{junto:'head',em:[-.040,.052,.158],palma:[.42,.05,-.90],dedos:[.30,.95,0],polo:[-.7,-.7,.2],fecha:.12},E:cruzado.E,mira:null,rosto:{sorri:.1},corpo:t=>({head:[16,8,-5],chest:[4,3,0]}),v:12};
export const assusta={mira:'ele',rapido:true,v:18,D:{junto:'chest',em:[-.150,.055,.215],palma:[.1,.1,1],dedos:[-.12,.98,.12],polo:[-.9,-.4,0],fecha:.12,v:18},E:{junto:'chest',em:[.150,.055,.215],palma:[-.1,.1,1],dedos:[.12,.98,.12],polo:[.9,-.4,0],fecha:.12,v:18},corpo:()=>({spine:[0,-4,0],chest:[0,-7,0],head:[0,-5,0]})};
export const brava={mira:'ele',rapido:true,v:18,D:{junto:'chest',em:t=>[-.120,.075+.016*sen(t*17),.330],palma:[.85,-.35,-.1],dedos:[.10,.12,1],polo:[-.8,-.6,0],fecha:.72,v:20},E:cruzado.E,rosto:{brava:1,grito:.5},corpo:t=>({spine:[0,7,0],chest:[0,5,0],head:[0,1,3*sen(t*13)]})};
function*velha(n){
  let k=0;for(;;){
    k++;yield n.ato(tedio,3.6+2*Math.random());
    if(k%4===1)yield n.ato(pipoca);else if(k%4===2){// a explosão do desenho animado passa na tevê a cada três cortes
      let e=0;while(Math.floor(n.J.tempo/3.4+6)%3!==2&&e++<60)yield .15;n.sinal('sSusto');yield n.ato(torcendo);n.sinal('sGota');yield n.toque(1.6,{...hmph,sinal:'sGota'})}
    else if(k%4===3){yield n.ato(canal);yield n.ato(pipoca,3.6)}else{yield n.ato(rindo);yield n.toque(1.4,hmph)}
  }
}

// ================= IRMÃ MAIS NOVA: estudiosa, doce e determinada =================
const M=LUGAR.estudo,FOLHA=[M.x-.02,.775,M.z+.435];
const linha=t=>{const u=(t*.42)%1;return [FOLHA[0]-.085+.16*Math.min(1,u*1.12)-(u>.89?.16*(u-.89)/.11:0),FOLHA[1]+.062+(u>.89?.02:.004*sen(t*31)),FOLHA[2]+.02-.045+.022*(Math.floor(t*.42)%4)+.006*sen(t*24)]};
const caderno={mundo:[FOLHA[0]+.150,FOLHA[1]+.018,FOLHA[2]-.005],palma:[-.15,-1,0],dedos:[-.62,-.05,.78],polo:[.95,-.3,-.2],fecha:.12};
const escrevendo=n=>({seg:6+3*Math.random(),D:{mundo:linha,dentro:[-.42,.72,.42],dedos:[.38,-.62,.68],polo:[-.95,-.35,-.1],fecha:.72,v:30},E:caderno,baixa:4,corpo:t=>({spine:[0,5,0],chest:[0,2,-2],head:[0,-3,5+2*sen(t*.8)],shinL:[0,16*sen(t*3),0],shinR:[0,-16*sen(t*3),0]}),mira:()=>[linha(n.tf)[0],.78,FOLHA[2]],rosto:{sorri:.10,fecha:.24},usa:{lapis:{mao:'handR',k:1.3}}});
const duvida=n=>({seg:2.8,D:{junto:'head',em:[-.058,-.072,.158],dentro:[-.35,.55,.62],dedos:[.62,.62,-.35],polo:[-.8,-.6,.1],fecha:.72},E:caderno,corpo:t=>({chest:[0,1,-3],head:[0,-3,-9],shinL:[0,8*sen(t*2),0],shinR:[0,-8*sen(t*2),0]}),mira:t=>[M.x+.9*sen(t*.9)+.4,2.3,M.z+1.1],usa:{lapis:{mao:'handR',k:1.3}}});
const ideia=n=>({seg:1.2,D:{junto:'chest',em:[-.20,.34,.12],palma:[.2,.1,1],dedos:[.05,1,.05],polo:[-.8,-.6,0],fecha:.6},E:caderno,corpo:t=>({spine:[0,-3,0],chest:[0,-5,0],head:[0,-6,0]}),mira:[M.x,1.5,M.z+2],rosto:{sorri:1},usa:{lapis:{mao:'handR',k:1.3}},v:18});
const maosNoRosto=n=>({seg:2.6,D:bochecha(-1),E:bochecha(1),corpo:t=>({chest:[0,2,3*sen(t*3.4)],head:[0,2,7*sen(t*3.4)],spine:[0,3,0],shinL:[0,18*sen(t*5),0],shinR:[0,-18*sen(t*5),0]}),rosto:{fecha:1,sorri:.85},mira:null});
const bracosAoAlto=(f=11)=>({D:{junto:'chest',em:t=>[-.275+.03*sen(t*f),.480+.02*sen(t*f),.05],palma:[.2,.1,1],dedos:[-.18,1,0],polo:[-1,-.2,0],fecha:.8,v:20},E:{junto:'chest',em:t=>[.275-.03*sen(t*f),.480+.02*sen(t*f),.05],palma:[-.2,.1,1],dedos:[.18,1,0],polo:[1,-.2,0],fecha:.8,v:20}});
export const festeja={...bracosAoAlto(),corpo:t=>({head:[0,-6,5*sen(t*9)]}),rosto:{fecha:1,sorri:1},mira:null,v:16};
export const acenaNova={D:abana(-1,12),rosto:{sorri:1},mira:'ele',corpo:t=>({head:[0,0,5*sen(t*6)],chest:[0,0,2*sen(t*6)]})};
export const timida={D:{junto:'head',em:[-.040,-.058,.165],palma:[.55,.15,-.80],dedos:[.45,.88,0],polo:[-.7,-.75,.15],fecha:.5},E:{junto:'head',em:[.040,-.058,.165],palma:[-.55,.15,-.80],dedos:[-.45,.88,0],polo:[.7,-.75,.15],fecha:.5},corpo:t=>({head:[0,6,6*sen(t*3)],chest:[3*sen(t*3),2,0]}),rosto:{sorri:.5},mira:'ele'};
const URSO=[-3.25,1.35],abracaUrso=n=>({seg:4.2,D:{junto:'chest',em:t=>[-.185,-.060+.012*sen(t*3),.315],palma:[.85,.05,-.45],dedos:[.35,.12,.93],polo:[-1,-.15,.1]},E:{junto:'chest',em:t=>[.185,-.020+.012*sen(t*3),.315],palma:[-.85,.05,-.45],dedos:[-.35,.12,.93],polo:[1,-.15,.1]},corpo:t=>({spine:[0,10,0],chest:[4*sen(t*3),8,4*sen(t*3)],head:[-14,6,9+4*sen(t*3)]}),rosto:{fecha:1,sorri:.9},mira:null});
function*nova(n){
  for(let k=0;;k++){
    yield n.ato(escrevendo);n.sinal('sPontos');yield n.ato(duvida);n.sinal('sBrilho');yield n.ato(ideia);yield n.ato(escrevendo,5);
    if(k%2){yield n.ato(maosNoRosto);continue}
    // terminou uma página: levanta, comemora com um pulinho, abraça o urso e volta para a mesa
    n.ato({});yield n.levanta();yield n.andar([[M.x+1.22,M.z+.02],[M.x+1.25,M.z+1.35]],{g:0});n.toque(1.5,{...festeja,sinal:'sCoracao'});yield .15;n.pulo=true;yield .75;n.pulo=true;yield .85;
    yield n.andar([[-1.55,.55],[-2.74,1.22]],{g:-1.35,passo:.55});yield n.vira(-1.35);n.sinal('sCoracao',2.2);yield n.ato(abracaUrso);n.ato({});
    yield n.andar([[-1.5,.55],[M.x+1.25,M.z+1.35],[M.x+1.22,M.z+.02],[M.x,M.z]],{g:0,passo:.55});yield n.vira(0);yield n.senta();
  }
}
export const maosJuntas={D:{junto:'chest',em:t=>[-.022,.035+.01*sen(t*5),.185],palma:[1,.1,-.1],dedos:[.05,.98,.18],polo:[-.8,-.6,0]},E:{junto:'chest',em:t=>[.022,.035+.01*sen(t*5),.185],palma:[-1,.1,-.1],dedos:[-.05,.98,.18],polo:[.8,-.6,0]},rosto:{sorri:.8},corpo:t=>({chest:[0,0,2.5*sen(t*3.4)],head:[0,0,5*sen(t*3.4)]})};
export const determinada={D:{junto:'chest',em:t=>[-.150,.110+.018*Math.abs(sen(t*8)),.215],palma:[.35,.10,-.95],dedos:[.05,1,.05],polo:[-.9,-.5,0],fecha:1,v:18},E:cintura,rosto:{sorri:.7},corpo:()=>({spine:[0,-2,0],chest:[0,-4,0],head:[0,-3,0]}),v:16};
const ROTINA={pai,mae,velha,nova},falas={};

export function familia(J){
  const f={lista:[]},todos=new Map();let c=null,vapor=[];
  const de=id=>{if(!todos.has(id)){const n=ator(J,id);n.J=J;todos.set(id,n)}return todos.get(id)};
  // gente de fora da família que usa o mesmo corpo numa cena só (o repórter no estúdio)
  const FORA_DAQUI={};f.morador=(cena,id,{lugar,leva})=>{MORA[cena]=[id];LEVA[id]=leva;FORA_DAQUI[id]=lugar};f.esquecer=id=>todos.delete(id);
  f.de=de;f.fala=(id,fn)=>{falas[id]=fn};f.aoEntrar=null;f.onde=id=>MORA[id]??[];
  // o que ainda precisa vir da oficina: a família toda, ou só quem mora naquele cômodo
  f.falta=(L=['pai','velha','mae','nova'])=>L.flatMap(id=>J.pessoas.de(id).falta());f.faltaEm=id=>f.falta(f.onde(id));
  // antes da cena ir para a placa: pede as coisas de mão e os sinais, todos escondidos
  f.preparar=nova=>{f.lista=[];c=nova;for(const id of f.onde(c.id)){const n=de(id);n.tenho={};n.sinais={};for(const [q,t] of Object.entries(LEVA[id]))n.tenho[q]=c.por(t,{...FORA,fase:0,a:1});for(const s of SINAIS)n.sinais[s]=c.por(s,{...FORA})}
    vapor=c.id==='mkCozinha'?Array.from({length:9},(_,i)=>[i/9,c.por('vapor',{...FORA,cor:[1,1,1],a:0})]):[]};
  f.entrar=()=>{
    for(const id of f.onde(c.id)){
      const n=de(id),h=n.h;c.gente.push(...n.p.gente());f.lista.push(n);
      Object.assign(n,{falando:false,vez:null,aoFim:null,espera:0,caminho:null,camada:null,sinal_:null,sentada:false,mudo:false,oculto:false,viu:false,faz:{},atencao:0,olha:[0,0]});for(const b in n.extra)n.extra[b]=[0,0,0];n.D.w=n.E.w=0;h.encena=null;h.w=0;h.firmes=null;h.pega=[0,0];h.oculto=false;h.livre=true;
      const L=FORA_DAQUI[id]??LUGAR[id==='pai'?(J.estado.etapa==='casa'?'recebe':'poltrona'):id==='velha'?'sofa':id==='mae'?'fogao':'estudo'],m=COLO[id],chega=id==='pai'&&J.estado.etapa==='casa';n.firme=false;n.longe=id==='mae'?2.1:id==='nova'?1.8:id==='velha'?1.85:1.6;
      const d=m&&!chega?m.d:0;h.levar(L.x+Math.sin(L.g)*d,L.z+Math.cos(L.g)*d,L.g);if(m&&!chega)n.senta(true);
      if(chega){n.ato(esperando)}else n.vez=ROTINA[id]?.(n)??null;
      for(let i=0;i<14;i++)n.passo(1/28);
    }
  };
  // de volta à rotina depois de uma cena
  f.voltar=n=>{n.camada=null;n.vez=ROTINA[n.id](n);n.espera=0};
  f.passo=dt=>{
    if(!f.lista.length)return;const M=c.colisor?.moveis;
    for(const n of f.lista){
      n.passo(dt);if(M){const d=n.disco??={x:0,z:0,r:.22};d.x=n.h.x;d.z=n.h.z;d.r=n.sentada?.19:.22;M.push(d)}
      // quem chega perto é notado, cada um do seu jeito
      const perto=n.dJog<2.5&&!J.travado;if(perto&&!n.viu&&n.vez&&!n.aoFim){n.viu=true;notou(n)}if(n.dJog>4.2)n.viu=false;
      if(n.id==='velha')frenteDaTv(n,dt);
    }
    // vapor da panela: sobe, abre e some
    for(const [f0,q] of vapor){const u=(J.tempo*.42+f0)%1,s=.085+.17*u;q.oculto=false;q.x=TREMPE[0]+.055*sen(f0*40)+.05*sen(J.tempo*1.4+f0*9)*u;q.y=1.09+.62*u;q.z=TREMPE[2]+.03;q.sx=q.sy=s;q.a=.30*sen(Math.PI*u**.7)}
  };
  function notou(n){
    n.atencao=2.4;if(n.id==='pai')n.toque(1.5,{...sorrisoPai,rosto:{sorri:.6}});else if(n.id==='mae')n.toque(1.6,{E:abana(1,8),rosto:{sorri:.8},mira:'ele'});
    else if(n.id==='velha'){n.atencao=1;setTimeout(()=>{if(!n.falando&&f.lista.includes(n))n.toque(1.7,hmph)},900)}else if(!n.caminho)n.toque(1.8,{...acenaNova,sinal:'sBrilho'});
  }
  // parar entre o sofá e a tevê irrita a dona do controle
  let parado=0;function frenteDaTv(n,dt){
    const h=J.h,x=h.x,z=h.z,dentro=x>-5.2&&x<-2.05&&Math.abs(z-(-1.30-(-1.42-x)*.46))<.42;parado=dentro&&!J.travado?parado+dt:0;
    if(parado>1.3){parado=-6;n.toque(2.2,{D:{junto:'chest',em:t=>[-.16+.13*sen(t*9),.06,.30],palma:[.8,-.2,.5],dedos:t=>[.55*sen(t*9),.25,.9],polo:[-.8,-.6,0],v:24},E:cintura,mira:'ele',rosto:{brava:1},sinal:'sRaiva',corpo:t=>({spine:[0,6,0],chest:[0,4,0]})});J.ui.aviso('“Você é de vidro? Sai da frente da tevê!”',2400)}
  }
  return f;
}
