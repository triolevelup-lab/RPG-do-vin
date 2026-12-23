// Prédios: térreo com vitrine ou portaria, andares, sacadas, letreiros e telhado.
// Cada prédio é uma parte só, para sumir inteiro quando a Rachel passa por trás.
// Fica no chão apenas o contorno baixo do terreno. Origem: meio da fachada, z cresce para a rua.
import {T,clarear,misturar,sorte} from './obra.mjs';
import {escrever} from './letreiros.mjs';
const TAU=Math.PI*2,PRETO=[.085,.078,.13],GRAF=[.19,.17,.28],METAL=[.60,.60,.73],BRANCO=[.93,.93,.99],QUENTE=[1,.82,.56],FOLHA=[.32,.58,.42],MAD=[.54,.37,.30];
export const TERREO=3.5,ANDAR=3.2;
const led=(o,x,y,z,w,h,d,cor,b=.55)=>o.caixa(x,y,z,w,h,d,{cor,tipo:T.neon,b,sem:''});
const moita=(o,x,y,z,r,s=3)=>o.bola(x,y+r*.7,z,r,r*.8,r,{cor:p=>clarear(FOLHA,.80+.4*Math.max(0,p[1]-y)/r),tipo:T.folha,s,lados:9,voltas:6,vento:.12});
// o que aparece dentro da vitrine
const mostra={
  armas(o,x,w){for(let i=0,n=Math.floor(w/.42);i<n;i++){const X=x-w/2+(i+.5)*w/n,c=[[1,.36,.42],[.42,.80,1],[.80,.52,1]][i%3];o.em([X,1.0,-.40],[0,0,.30],()=>{o.caixa(0,.18,0,.045,.95,.03,{cor:c,tipo:T.neon,b:.8,sem:''});o.caixa(0,.12,0,.20,.05,.06,{cor:METAL,tipo:T.metal,sem:''});o.cilindro(0,-.12,0,.028,.24,{cor:PRETO,lados:7})})}},
  cafe(o,x,w){for(let i=0,n=Math.floor(w/.34);i<n;i++){const X=x-w/2+(i+.5)*w/n;o.cilindro(X,.62,-.30,.11,.02,{cor:BRANCO,lados:10});if(i%2)o.cilindro(X,.64,-.30,.09,.09,{cor:[[.92,.62,.72],[.56,.36,.28],[.96,.84,.58]][i%3],lados:10,topo:{cor:BRANCO}});else o.torno(X,.64,-.30,[[0,.04],[.09,.065]],{cor:BRANCO,tipo:T.brilho,lados:9})}for(let i=0;i<Math.floor(w/.7);i++)o.torno(x-w/2+.4+i*.7,2.02,-.30,[[0,.15],[.12,.06],[.16,.02]],{cor:QUENTE,tipo:T.noturna,b:.7,lados:10})},
  moda(o,x,w){for(let i=0,n=Math.max(1,Math.floor(w/.8));i<n;i++){const X=x-w/2+(i+.5)*w/n,c=[[.94,.56,.74],[.58,.44,.92],[.96,.92,1]][i%3];o.torno(X,.62,-.34,[[0,.20],[.32,.17],[.50,.11],[.74,.145],[.86,.10],[.90,.035],[.98,.035]],{cor:c,tipo:T.tecido,lados:11,sz:.7});o.bola(X,1.70,-.34,.09,.11,.09,{cor:[.90,.88,.94],lados:9,voltas:6})}},
  mercado(o,x,w){const r=sorte(3);for(let j=0;j<3;j++){o.caixa(x,.62+j*.48,-.40,w*.96,.03,.26,{cor:BRANCO,sem:''});for(let i=0,n=Math.floor(w/.16);i<n;i++)o.caixa(x-w/2+(i+.6)*w/(n+.2),.65+j*.48,-.36,.115,.14+.16*r(),.14,{cor:[[.96,.48,.46],[.46,.82,.60],[.98,.80,.42],[.48,.68,.98],[.92,.62,.94]][Math.floor(r()*5)]})}},
  livros(o,x,w){const r=sorte(9);for(let j=0;j<3;j++){o.caixa(x,.62+j*.48,-.40,w*.96,.03,.26,{cor:MAD,tipo:T.madeira,sem:''});for(let i=0,n=Math.floor(w/.085);i<n;i++)o.caixa(x-w/2+(i+.6)*w/(n+.2),.65+j*.48,-.36,.065,.22+.12*r(),.15,{cor:[[.72,.36,.42],[.36,.46,.70],[.88,.74,.48],[.46,.62,.52],[.60,.42,.72]][Math.floor(r()*5)],linha:.5})}},
  tech(o,x,w){for(let i=0,n=Math.max(1,Math.floor(w/.7));i<n;i++){const X=x-w/2+(i+.5)*w/n;if(i%2){o.placa([X-.28,.80,-.44],[X+.28,.80,-.44],.70,{tipo:T.tela,x:3,s:i,cor:[.46,.84,1]})}else{o.bola(X,1.25,-.34,.17,.13,.17,{cor:BRANCO,tipo:T.brilho,lados:12});o.bola(X,1.26,-.19,.06,.05,.03,{cor:[.42,.86,1],tipo:T.neon,b:.9,lados:8,voltas:5});for(const s of [-1,1])o.torno(X+s*.24,1.30,-.34,[[0,.09],[.02,.09]],{cor:PRETO,lados:9})}}},
  flores(o,x,w){for(let i=0,n=Math.floor(w/.40);i<n;i++){const X=x-w/2+(i+.5)*w/n,c=[[1,.62,.80],[.80,.62,1],[1,.88,.56],[1,.98,1]][i%4];o.torno(X,.60,-.30,[[0,.09],[.22,.13]],{cor:[.80,.70,.86],tipo:T.brilho,lados:9});for(let k=0;k<6;k++){const g=k*TAU/6;o.bola(X+Math.sin(g)*.10,1.02+.07*(k%2),-.30+Math.cos(g)*.08,.065,.055,.065,{cor:c,lados:7,voltas:5})}o.bola(X,.92,-.30,.13,.10,.12,{cor:FOLHA,lados:8,voltas:5})}},
  fliper(o,x,w){for(let i=0,n=Math.max(1,Math.floor(w/.66));i<n;i++){const X=x-w/2+(i+.5)*w/n;o.caixa(X,.45,-.36,.52,1.45,.34,{cor:[[.40,.26,.74],[.20,.34,.70],[.74,.26,.54]][i%3],tipo:T.brilho,ch:.03});o.placa([X-.20,1.14,-.185],[X+.20,1.14,-.185],.38,{tipo:T.tela,x:i%2?5:0,s:i*3,cor:[.80,.56,1]});led(o,X,1.66,-.18,.42,.12,.02,[1,.62,.92],.8)}},
  lamen(o,x,w){for(let i=0,n=Math.floor(w/.5);i<n;i++){const X=x-w/2+(i+.5)*w/n;o.torno(X,.62,-.30,[[0,.07],[.10,.17],[.13,.17]],{cor:[.86,.28,.30],tipo:T.brilho,lados:12,topo:{cor:[.96,.80,.52]}});o.bola(X+.05,.755,-.28,.05,.03,.05,{cor:BRANCO,lados:7,voltas:4});o.torno(X,1.72,-.26,[[0,.03],[.05,.11],[.20,.13],[.33,.10],[.37,.03]],{cor:[1,.38,.32],tipo:T.noturna,b:.6,lados:10})}},
  caixas(o,x,w){const r=sorte(5);for(let i=0,n=Math.floor(w/.5);i<n;i++)o.caixa(x-w/2+(i+.5)*w/n,.62,-.34,.34,.3+.6*r(),.24,{cor:misturar([.60,.54,.78],[.86,.72,.62],r()),ch:.02})},
  nada(){}
};
function terreoLoja(o,w,D,p,neon){
  const {cor2,mostra:que='caixas',dx=0,luz=QUENTE,porta=1.5}=p,E=.32;
  o.caixa(0,0,-D/2-.30,w,TERREO,D-.60,{cor:cor2,tipo:T.fosco,sem:'b'});
  for(const s of [-1,1])o.caixa(s*(w/2-E/2),0,-.31,E,TERREO,.62,{cor:clarear(cor2,1.15),tipo:T.brilho,sem:'bn'});
  o.caixa(0,2.42,-.29,w,TERREO-2.42,.62,{cor:cor2,tipo:T.brilho,sem:'n',ch:.02});
  const e=-w/2+E,d=w/2-E,a=dx-porta/2-.10,b=dx+porta/2+.10;
  for(const [i,j] of [[e,a],[b,d]]){const l=j-i,m=(i+j)/2;if(l<.35)continue;
    o.caixa(m,0,-.30,l,.45,.58,{cor:clarear(cor2,.75),tipo:T.brilho,ch:.015});led(o,m,.44,.0,l,.022,.015,neon,.6);
    o.placa([i,.45,-.585],[j,.45,-.585],1.97,{cor:clarear(luz,.60),tipo:T.noturna,b:.55});o.caixa(m,2.36,-.30,l,.05,.5,{cor:[.86,.80,.70],tipo:T.noturna,b:.9,sem:'t'});mostra[que](o,m,l-.12);
    const n=Math.max(1,Math.round(l/1.7));for(let k=0;k<=n;k++)o.caixa(i+k*l/n,.45,-.02,.05,1.97,.05,{cor:GRAF,tipo:T.metal});
  }
  for(const s of [-1,1])o.caixa(dx+s*(porta/2+.05),0,-.25,.10,2.42,.5,{cor:GRAF,tipo:T.metal});o.caixa(dx,0,-.592,porta,2.42,.012,{cor:clarear(luz,.55),tipo:T.noturna,b:.5});o.caixa(dx,.0,-.3,porta,.015,.6,{cor:clarear(cor2,1.5)});led(o,dx,2.39,-.02,porta,.035,.03,neon,.8);
  if(p.placa){const alt=p.placaAlt??.62;o.caixa(0,2.62,.045,Math.min(w*.92,p.placaL??5.6),.78,.07,{cor:PRETO,tipo:T.brilho,ch:.02,sem:''});escrever(o,p.placa,0,3.01,.088,alt,{max:Math.min(w*.84,5.2)});led(o,0,2.60,.05,Math.min(w*.92,p.placaL??5.6),.025,.07,neon,.7)}
  if(p.toldo){const c=p.toldo,n=Math.round(w/.42);for(let i=0;i<n;i++){const x0=-w/2+i*w/n,x1=x0+w/n;if((x0+x1)/2>a&&(x0+x1)/2<b&&0)continue;o.facetas([{p:[[x0,2.24,.92],[x1,2.24,.92],[x1,2.58,.04],[x0,2.58,.04]]},{p:[[x0,2.08,.92],[x1,2.08,.92],[x1,2.24,.92],[x0,2.24,.92]]}],{cor:i%2?BRANCO:c,linha:.6})}
  }else{o.caixa(0,2.44,.40,w*.97,.09,.84,{cor:GRAF,tipo:T.metal,ch:.02,sem:''});led(o,0,2.455,.825,w*.95,.03,.02,neon,.7);o.caixa(0,2.425,.40,w*.8,.02,.25,{cor:[1,.95,.86],tipo:T.noturna,b:.5,sem:'t'})}
}
function terreoPortaria(o,w,D,p,neon){
  const {cor2,dx=0,porta=1.9}=p;
  o.caixa(0,0,-D/2-.30,w,TERREO,D-.60,{cor:cor2,tipo:T.fosco,sem:'b'});o.caixa(0,2.55,-.29,w,TERREO-2.55,.62,{cor:cor2,tipo:T.brilho,sem:'n',ch:.02});
  const a=dx-porta/2-.12,b=dx+porta/2+.12;
  for(const [i,j] of [[-w/2,a],[b,w/2]]){const l=j-i,m=(i+j)/2;if(l<.3)continue;o.caixa(m,0,-.30,l,2.55,.60,{cor:clarear(cor2,1.12),tipo:T.marmore,sem:'bn'});const n=Math.floor(l/1.9);for(let k=0;k<n;k++){const X=i+(k+.5)*l/n;o.caixa(X,.55,.012,.95,1.55,.03,{cor:GRAF,tipo:T.metal});o.placa([X-.42,.60,.03],[X+.42,.60,.03],1.45,{cor:BRANCO,tipo:T.janela,s:(k*37+Math.round(Math.abs(X)*11)+(p.s??1)*29)&255,uv:[[0,0],[1,0],[1,1],[0,1]]});o.caixa(X,1.56,.034,.84,.03,.01,{cor:GRAF});o.caixa(X,.60,.034,.03,.96,.01,{cor:GRAF});o.caixa(X,.47,.06,1.08,.07,.12,{cor:clarear(cor2,1.55),tipo:T.brilho,ch:.01})}led(o,m,.06,.006,l,.03,.02,neon,.5)}
  for(const s of [-1,1]){o.caixa(dx+s*(porta/2+.06),0,-.25,.12,2.55,.52,{cor:METAL,tipo:T.metal});led(o,dx+s*(porta/2+.17),.35,.03,.04,1.8,.03,neon,.8)}
  o.caixa(dx,0,-.592,porta,2.55,.012,{cor:[.74,.62,.52],tipo:T.noturna,b:.5});o.caixa(dx,0,-.3,porta,.015,.6,{cor:clarear(cor2,1.5)});
  o.caixa(dx,2.62,.75,porta+1.5,.14,1.7,{cor:GRAF,tipo:T.metal,ch:.04,sem:''});led(o,dx,2.64,1.605,porta+1.4,.05,.02,neon,.9);o.caixa(dx,2.60,.75,porta+.6,.03,.5,{cor:[1,.94,.84],tipo:T.noturna,b:.8,sem:'t'});
  o.chao(dx-porta/2-.2,.05,dx+porta/2+.2,1.75,.012,{cor:[.44,.20,.38],tipo:T.tecido});
  if(p.placa){escrever(o,p.placa,dx,3.13,.045,.60,{max:Math.min(w*.86,6.6)})}
}
function terreoGaragem(o,w,D,p,neon){const {cor2}=p;o.caixa(0,0,-D/2,w,TERREO,D,{cor:cor2,tipo:T.brilho,sem:'b'});const n=Math.max(1,Math.floor(w/3.6));for(let k=0;k<n;k++){const X=-w/2+(k+.5)*w/n;o.caixa(X,0,.02,2.9,2.5,.06,{cor:GRAF});for(let i=0;i<9;i++)o.caixa(X,.06+i*.265,.055,2.7,.23,.05,{cor:clarear(METAL,.92),tipo:T.metal,ch:.01});led(o,X,2.56,.06,2.9,.05,.05,neon,.8);for(const s of [-1,1])for(let i=0;i<4;i++)o.caixa(X+s*1.42,.1+i*.3,.09,.10,.15,.03,{cor:i%2?PRETO:[1,.80,.30]})}if(p.placa)escrever(o,p.placa,0,3.0,.03,.44,{max:w*.8})}
// Entrada da garagem: vão largo e fundo, com arcos de luz, portão enrolado em cima e colunas listradas.
function terreoEntrada(o,w,D,p,neon){
  const {cor2,porta:l=5.4,dx=0}=p,F=3.5,h=2.62,a=dx-l/2,b=dx+l/2,CH=[.23,.215,.31];
  o.caixa(0,0,-D/2-F/2,w,TERREO,D-F,{cor:cor2,tipo:T.fosco,sem:'b'});
  for(const [i,j] of [[-w/2,a],[b,w/2]]){const m=(i+j)/2,k=j-i;o.caixa(m,0,-F/2,k,TERREO,F,{cor:cor2,tipo:T.brilho,sem:'bn'});if(k>1.4){o.caixa(m,.55,.015,k-.7,1.5,.03,{cor:GRAF,tipo:T.metal});for(let q=0;q<6;q++)o.caixa(m,.66+q*.23,.04,k-.86,.10,.03,{cor:clarear(METAL,.8),tipo:T.metal,sem:''})}led(o,m,.06,.006,k,.03,.02,neon,.5)}
  o.caixa(dx,h,-F/2,l,TERREO-h,F,{cor:cor2,tipo:T.brilho,sem:'n'});
  o.chao(a,-F,b,.02,.014,{cor:CH,tipo:T.asfalto});o.placa([a,0,-F+.02],[b,0,-F+.02],h,{cor:[.17,.16,.30],tipo:T.noturna,b:.35});
  for(let k=0;k<4;k++){const z=-.55-k*.88;for(const s of [-1,1])led(o,dx+s*(l/2-.03),.12,z,.05,h-.2,.07,neon,.85-.1*k);led(o,dx,h-.07,z,l,.05,.07,neon,.7)}
  // no piso, setas de luz chamando para dentro e a parede do fundo listrada
  for(const s of [-1,1])led(o,dx+s*(l/2-.22),.016,-F/2,.07,.010,F-.3,neon,.8);
  for(let k=0;k<3;k++)for(const s of [-1,1])o.facetas([{p:s<0?[[-.62,0,.30],[0,0,-.16],[0,0,-.36],[-.62,0,.10]]:[[0,0,-.16],[.62,0,.30],[.62,0,.10],[0,0,-.36]]}].map(q=>({p:q.p.map(([X,,Z])=>[dx+X,.020,-.55-k*.98+Z])})),{cor:neon,tipo:T.neon,b:.85-.12*k,linha:0});
  for(let q=0,n=Math.round(l/.45);q<n;q++)o.caixa(a+(q+.5)*l/n,.02,-F+.05,l/n,.30,.03,{cor:q%2?[.10,.09,.14]:[1,.80,.30],tipo:T.fosco,linha:0});led(o,dx,.34,-F+.07,l,.05,.03,neon,.8);
  o.em([a,h-.17,-.42],[0,0,-Math.PI/2],()=>o.torno(0,0,0,[[0,.23],[l,.23]],{cor:METAL,tipo:T.metal,lados:12}));for(let q=0;q<2;q++)o.caixa(dx,h-.40-q*.02,-.24+q*.06,l,.10,.05,{cor:clarear(METAL,.9),tipo:T.metal,sem:''});
  for(const s of [-1,1]){const X=dx+s*(l/2+.13);o.caixa(X,0,.05,.26,h,.24,{cor:GRAF,tipo:T.metal,ch:.02});for(let q=0;q<5;q++)o.caixa(X,.08+q*.30,.178,.24,.15,.012,{cor:q%2?[.10,.09,.14]:[1,.80,.30],tipo:T.fosco,linha:0});led(o,X,1.72,.178,.06,.82,.02,neon,.9);o.torno(X,0,.42,[[0,.10],[.62,.085],[.70,.05]],{cor:[1,.80,.30],tipo:T.brilho,lados:12});o.torno(X,.30,.42,[[0,.098],[.14,.094]],{cor:[.10,.09,.14],lados:12,fecha:false})}
  o.caixa(dx,h,.05,l+.52,.24,.24,{cor:GRAF,tipo:T.metal,ch:.02,sem:''});led(o,dx,h+.02,.176,l+.3,.05,.02,neon,.9);
  if(p.placa)escrever(o,p.placa,dx,3.18,.05,.62,{max:Math.min(w*.8,6)});
}
// Sede da Bytelab: saguão de vidro alto entre colunas brancas, marquise larga e o nome aceso em cima dela.
function terreoEmpresa(o,w,D,p,neon){
  const {porta:l=3.0,dx=0,cor2}=p,BR=[.90,.91,.98],h=TERREO-.30,F=.60;
  o.caixa(0,0,-D/2-F/2,w,TERREO,D-F,{cor:cor2,tipo:T.fosco,sem:'b'});
  const a=dx-l/2-.16,b=dx+l/2+.16;
  for(const [i,j] of [[-w/2+.5,a],[b,w/2-.5]]){const k=j-i,m=(i+j)/2,n=Math.max(1,Math.round(k/2.1));
    // vidro com o saguão aceso atrás: balcão, plantas e gente em sombra
    o.placa([i,.16,-F+.02],[j,.16,-F+.02],h-.16,{cor:[.27,.37,.60],tipo:T.noturna,x:1,b:.42});
    for(let q=0;q<n;q++){const X=i+(q+.5)*k/n;if(q%2)o.torno(X,.16,-F+.16,[[0,.16],[.36,.21]],{cor:BR,tipo:T.brilho,lados:12}),moita(o,X,.50,-F+.17,.30,q+3);else o.caixa(X,.16,-F+.14,k/n*.62,.62,.16,{cor:[.34,.44,.72],tipo:T.brilho,ch:.02}),o.placa([X-.42,1.12,-F+.06],[X+.42,1.12,-F+.06],.56,{tipo:T.tela,x:q%4?5:2,s:q*3+1,cor:neon})}
    for(let q=0;q<=n;q++)o.caixa(i+q*k/n,.10,-.10,.07,h-.10,.12,{cor:GRAF,tipo:T.metal});o.caixa(m,1.98,-.10,k,.06,.10,{cor:GRAF,tipo:T.metal});o.caixa(m,.0,-F/2,k,.16,F,{cor:clarear(BR,.86),tipo:T.marmore,sem:'bn'});led(o,m,.13,.01,k,.03,.02,neon,.8)}
  // colunas brancas arredondadas na frente do vidro
  for(const X of [-w/2+.32,a-.02,b+.02,w/2-.32])o.caixa(X,0,-.16,.46,TERREO,.74,{cor:BR,tipo:T.brilho,ch:.06});
  for(const s of [-1,1])led(o,dx+s*(l/2+.02),.10,.02,.05,h-.2,.05,neon,.95);
  o.caixa(dx,0,-F+.01,l,h,.012,{cor:[.30,.39,.62],tipo:T.noturna,x:1,b:.45});o.caixa(dx,0,-F/2,l,.155,F,{cor:clarear(BR,.86),tipo:T.marmore,sem:'bn'});
  o.caixa(0,h,-.20,w,TERREO-h,.90,{cor:BR,tipo:T.brilho,sem:'n',ch:.03});
  // marquise e o nome
  const M=l+4.6;o.caixa(dx,2.72,1.02,M,.16,2.1,{cor:BR,tipo:T.brilho,ch:.05,sem:''});for(let i=0;i<4;i++)o.caixa(dx-M/2+.25+(i+.5)*(M-.5)/4,2.875,.86,(M-.5)/4-.12,.02,1.42,{cor:[.42,.58,.92],tipo:T.vidro,sem:'n'});
  // o nome em pé na beira da marquise: é ele que se vê da rua
  o.caixa(dx,2.88,1.93,5.5,.98,.10,{cor:[.075,.10,.22],tipo:T.brilho,ch:.04,sem:''});escrever(o,'byte',dx,3.37,1.99,.90,{max:5.1,b:1});led(o,dx,2.92,1.985,5.3,.03,.02,neon,.9);led(o,dx,2.76,2.08,M-.1,.07,.03,neon,1);o.caixa(dx,2.695,1.0,M-.8,.03,.5,{cor:[.90,.97,1],tipo:T.noturna,b:.9,sem:'t'});for(const s of [-1,1])o.caixa(dx+s*(M/2-.30),0,1.78,.16,2.74,.16,{cor:clarear(GRAF,1.1),tipo:T.metal,ch:.03});
  o.chao(dx-l/2-.1,.05,dx+l/2+.1,2.2,.012,{cor:[.17,.24,.46],tipo:T.tecido});
}
// A torre: vidro azul entre lâminas brancas e um canto que se desmancha em cubos, como pixels.
function torreByte(o,w,D,H0,andares,neon,s){
  const BR=[.90,.91,.98],AZ=[.24,.33,.62],y=TERREO,h=andares*ANDAR,l=w*.60,x=-w*.10,vidro=(X,Y,Z,a,b,c,f=2,k=AZ,q=0)=>o.caixa(X,Y,Z,a,b,c,{cor:k,tipo:T.fachada,x:f|(q<<4),s:(s*17+q*31)&255,b:.5,sem:'b',topo:{cor:[.40,.40,.56],tipo:T.fosco}});
  // embasamento largo de um andar, com o nome sobre a porta
  vidro(0,y,-D/2-.05,w,ANDAR,D-.1,1,[.36,.44,.70],1);for(const q of [0,1])o.caixa(0,y+q*ANDAR-.10,-D/2+.02,w+.22,.24,D+.12,{cor:BR,tipo:T.brilho,ch:.04,sem:''});led(o,0,y+ANDAR-.13,.10,w,.04,.03,neon,.9);
  o.caixa(0,y+.52,.10,7.6,2.10,.16,{cor:[.075,.10,.22],tipo:T.brilho,ch:.05,sem:''});escrever(o,'bytelab',0,y+1.60,.20,1.86,{max:7.0,b:1});for(const q of [.56,2.56])led(o,0,y+q,.185,7.3,.035,.02,neon,.9);
  // corpo principal recuado, com lâminas verticais
  const Y=y+ANDAR,h2=h-ANDAR,z=-1.2;vidro(x,Y,z-(D-1.2)/2,l,h2,D-1.2,2,AZ,2);
  const n=6;for(let i=0;i<=n;i++)o.caixa(x-l/2+i*l/n,Y,z+.10,i%n?.12:.34,h2+.3,.34,{cor:BR,tipo:T.brilho,ch:.02});for(let f=1;f*2<andares;f++)o.caixa(x,Y+f*2*ANDAR-.09,z+.05,l,.18,.18,{cor:clarear(BR,.95),tipo:T.brilho});
  for(const e of [-1,1])led(o,x+e*(l/2+.02),Y+.2,z+.29,.06,h2-.2,.04,neon,.9);
  // ala direita mais baixa, com jardim no terraço
  const m=w*.30,X=w/2-m/2-.2,a=Math.max(1,andares-4);vidro(X,Y,-D/2-.5,m,a*ANDAR,D-1.4,3,[.62,.66,.86],3);o.caixa(X,Y+a*ANDAR-.06,-D/2-.5,m+.2,.24,D-1.2,{cor:BR,tipo:T.brilho,ch:.03,sem:''});for(let i=0;i<4;i++)moita(o,X-m/2+.7+i*(m-1.2)/3,Y+a*ANDAR+.16,-.75,.38,i+5);
  // pixels: cubos que saem do canto da torre e vão rareando
  const r=sorte(41),P=1.02;for(let i=0;i<5;i++)for(let j=0;j<9;j++){const longe=i*.21+Math.abs(j-3.2)*.085;if(r()<longe)continue;const c=r(),k=.82-.10*i+.12*r(),cx=x+l/2+.55+i*P,cy=Y+.7+j*P,cz=z+.05-(i%2)*.35-.25*r();o.caixa(cx,cy,cz,k,k,k,{cor:c<.42?BR:c<.74?AZ:[.46,.88,.96],tipo:c<.74?T.brilho:T.noturna,b:.5,ch:.04,sem:''});if(c>.42&&c<.60)led(o,cx,cy+k-.05,cz+k/2+.005,k*.86,.04,.01,neon,.9)}
  o.caixa(x,Y+h2,z-(D-1.2)/2,l+.24,.30,D-1.0,{cor:BR,tipo:T.brilho,ch:.04,sem:''});
}
const sacadas=(o,w,y,n,andares,neon,s)=>{const r=sorte(s);for(let f=1;f<andares;f++)for(let i=0;i<n;i++){if(r()<.18)continue;const l=w/n*.74,X=-w/2+(i+.5)*w/n,Y=y+f*ANDAR+.10;o.caixa(X,Y,.42,l,.12,.86,{cor:clarear(METAL,1.2),ch:.015,sem:''});o.caixa(X,Y+.12,.82,l,.66,.03,{cor:[.40,.50,.74],tipo:T.vidro,sem:''});for(const q of [-1,1])o.caixa(X+q*l/2,Y+.12,.42,.03,.66,.82,{cor:[.40,.50,.74],tipo:T.vidro,sem:''});o.caixa(X,Y+.78,.82,l+.04,.04,.06,{cor:GRAF,tipo:T.metal,sem:''});if(r()<.6)moita(o,X-l*.3,Y+.12,.62,.20,f*7+i);if(r()<.4)led(o,X,Y+.02,.865,l,.03,.01,neon,.5)}};
const telhados={
  ar(o,w,D,y,r){for(let i=0;i<Math.min(4,w/2.4);i++){const X=-w/2+1.2+i*2.3,Z=-D*(.3+.4*r());o.caixa(X,y,Z,1.15,.75,.95,{cor:[.72,.72,.82],ch:.04});o.torno(X,y+.75,Z,[[0,.36],[.06,.36]],{cor:GRAF,lados:14});o.torno(X,y+.80,Z,[[0,.10],[.03,.10]],{cor:METAL,tipo:T.metal,lados:8})}o.tubo([[-w*.3,y+.3,-D*.8],[w*.3,y+.3,-D*.8],[w*.3,y+.0,-D*.5]],.13,{cor:METAL,tipo:T.metal,lados:7})},
  jardim(o,w,D,y,r){o.caixa(0,y,-D/2,w*.86,.10,D*.78,{cor:[.40,.62,.44],tipo:T.grama});for(let i=0;i<w*D/14;i++)moita(o,(r()-.5)*w*.74,y+.08,-D/2+(r()-.5)*D*.62,.30+.30*r(),i);o.caixa(0,y+.1,-D/2,1.0,.03,D*.7,{cor:[.74,.70,.80]})},
  solar(o,w,D,y){const n=Math.floor(w/1.9),m=Math.floor(D/2.2);for(let i=0;i<n;i++)for(let j=0;j<m;j++)o.em([-w/2+(i+.5)*w/n,y+.45,-(j+.5)*D/m],[0,.42,0],()=>{o.caixa(0,0,0,1.55,.05,1.25,{cor:[.16,.22,.52],tipo:T.vidro,ch:.01,sem:''});for(const k of [-.26,.26])o.caixa(k*1.5,.052,0,.02,.006,1.2,{cor:METAL,linha:0})})},
  heli(o,w,D,y,r,neon){o.torno(0,y,-D/2,[[0,Math.min(w,D)*.40],[.25,Math.min(w,D)*.42],[.30,Math.min(w,D)*.40]],{cor:GRAF,lados:26});o.torno(0,y+.302,-D/2,[[0,Math.min(w,D)*.34],[.01,Math.min(w,D)*.34]],{cor:[.34,.32,.46],lados:26});led(o,-.5,y+.32,-D/2,.22,.02,1.8,[1,.9,.6]);led(o,.5,y+.32,-D/2,.22,.02,1.8,[1,.9,.6]);led(o,0,y+.32,-D/2,1.0,.02,.22,[1,.9,.6])},
  antena(o,w,D,y,r,neon){o.cilindro(0,y,-D/2,.9,.6,{cor:GRAF,lados:14});o.tubo([[0,y,-D/2],[0,y+5,-D/2]],u=>.16-.13*u,{cor:METAL,tipo:T.metal,lados:7});for(const k of [1.6,2.8,4])o.torno(0,y+k,-D/2,[[0,.42-.07*k],[.05,.42-.07*k]],{cor:neon,tipo:T.neon,b:.9,lados:14});o.bola(0,y+5.05,-D/2,.10,.10,.10,{cor:[1,.3,.4],tipo:T.neon,b:1,lados:8})},
  nada(){}
};
export function erguer(o,c,p){
  const {x,z,w,d:D=11,andares=2,cor=[.50,.46,.66],neon=[.70,.46,1],jeito='reto',fac=0,terreo='loja',s=1,topo='ar',y:Y0=.12}=p,H=TERREO+andares*ANDAR,r=sorte(s);
  p.cor2??=misturar(clarear(cor,.62),[.16,.13,.28],.35);const x0=x-w/2,x1=x+w/2;
  o.em([x,Y0,z],0,()=>{
    o.parte({},()=>{const laje={cor:clarear(p.cor2,1.1),topo:{cor:misturar(p.cor2,[.36,.32,.48],.5),tipo:T.marmore}};
      if(terreo==='entrada'){// a laje para nas paredes: no vão aparecem o asfalto, as setas e as fitas de luz da entrada
        const v=(p.porta??5.4)/2,X=p.dx??0,F=3.5;for(const [i,j] of [[-w/2+.02,X-v],[X+v,w/2-.02]])o.caixa((i+j)/2,-.02,-D/2,j-i,.16,D-.04,laje),led(o,(i+j)/2,.115,-.01,j-i-.03,.03,.02,neon,.35);o.caixa(X,-.02,-(D+F)/2,v*2,.16,D-F-.04,laje);
      }else{o.caixa(0,-.02,-D/2,w-.04,.16,D-.04,laje);led(o,0,.115,-.01,w-.1,.03,.02,neon,.35)}});
    const vol=[[x0,x1,z-D,z,H+Y0]];
    const corpo=(X,y,Z,l,h,f,k,op={})=>o.caixa(X,y,Z,l,h,f,{cor:k,tipo:T.fachada,x:(op.fac??fac)|((op.n??Math.floor(s*7)%3)<<4),s:s*17&255,b:.5,sem:'b',topo:{cor:misturar(k,[.40,.38,.52],.6),tipo:T.fosco}});
    const beiral=(X,y,Z,l,f,k=p.cor2,h=.24)=>o.caixa(X,y,Z,l+.16,h,f+.16,{cor:clarear(k,1.25),tipo:T.fosco,ch:.03,sem:''});
    o.parte({some:0,casa:1,vol,id:p.id},()=>{
      ({loja:terreoLoja,portaria:terreoPortaria,garagem:terreoGaragem,entrada:terreoEntrada,empresa:terreoEmpresa})[terreo](o,w,D,p,neon);
      const y=TERREO,h=andares*ANDAR;let yt=H,wt=w,Dt=D,zt=0;
      if(jeito==='byte')return torreByte(o,w,D,H,andares,neon,s);
      if(andares>0){
        if(jeito==='reto'){corpo(0,y,-D/2,w,h,D,cor);for(const q of [-1,1])o.caixa(q*(w/2-.13),y,.02,.26,h,.16,{cor:clarear(cor,1.16)});for(let f=1;f<andares;f++)o.caixa(0,y+f*ANDAR-.09,.03,w,.16,.12,{cor:clarear(cor,1.12)})}
        else if(jeito==='degrau'){const a=Math.max(1,Math.ceil(andares*.4));corpo(0,y,-D/2,w,a*ANDAR,D,cor);beiral(0,y+a*ANDAR,-D/2,w,D);for(let i=0;i<w/1.4;i++)moita(o,-w/2+.7+i*1.4,y+a*ANDAR+.2,-.55,.34,i);wt=w*.78;Dt=D-2.2;zt=-2.2;if(andares>a){corpo(0,y+a*ANDAR,-2.2-Dt/2,wt,(andares-a)*ANDAR,Dt,clarear(cor,1.1),{fac:p.fac2??2});led(o,-wt/2+.05,y+a*ANDAR+.2,-2.17,.06,(andares-a)*ANDAR-.4,.04,neon,.8);led(o,wt/2-.05,y+a*ANDAR+.2,-2.17,.06,(andares-a)*ANDAR-.4,.04,neon,.8)}else{yt=y+a*ANDAR;wt=w;Dt=D;zt=0}}
        else if(jeito==='curvo'){const R=Math.min(2.4,w*.28,D*.4),P=[];for(let i=0;i<=6;i++){const g=i/6*Math.PI/2;P.push([w/2-R+R*Math.sin(g),-R+R*Math.cos(g)])}P.push([w/2,-D],[-w/2,-D]);for(let i=0;i<=6;i++){const g=i/6*Math.PI/2;P.push([-w/2+R-R*Math.cos(g),-R+R*Math.sin(g)])}
          o.prisma(P,y,h,{cor,tipo:T.fachada,x:fac|(1<<4),s:s*17&255,b:.5,topo:{cor:misturar(cor,[.4,.38,.52],.6),tipo:T.fosco}});for(let f=0;f<=andares;f++){const q=P.map(([a,b])=>[a*(1+.12/w*2),b>-.01?b+.10:b>-D+.01?b+.06:b]);o.prisma(q,y+f*ANDAR-.10,.20,{cor:clarear(BRANCO,.94),tipo:T.brilho});if(f<andares&&f%2===0)0}led(o,0,y+.14,.115,w-2*R,.03,.02,neon,.7)}
        else if(jeito==='dupla'){const l=w*.58,m=Math.max(1,andares-1),q=s%2?1:-1;corpo(q*(w/2-l/2),y,-D/2,l,h,D,cor);corpo(-q*(l/2),y,-D/2-.5,w-l,m*ANDAR,D-1.0,p.cor3??misturar(cor,[.86,.82,.96],.55),{fac:p.fac2??3});beiral(-q*(l/2),y+m*ANDAR,-D/2-.5,w-l,D-1.0);led(o,q*(w/2-l)+q*.03,y,.04,.07,h,.05,neon,.9);wt=l;zt=0;}
        if(p.sacada)sacadas(o,w,y,p.sacada,andares,neon,s);
        if(p.vertical){const h2=Math.min(h-.5,p.vertL??4.6),q=p.vertLado??1;o.caixa(q*(w/2-.62),y+.35,.36,.72,h2,.14,{cor:PRETO,tipo:T.brilho,ch:.03,sem:''});escrever(o,p.vertical,q*(w/2-.62),y+.35+h2/2,.44,.56,{vertical:true,max:h2-.4});for(const k of [-1,1])led(o,q*(w/2-.62)+k*.37,y+.35,.36,.03,h2,.10,neon,.8);for(const k of [.6,h2-.1])o.caixa(q*(w/2-.62),y+k,.15,.10,.08,.3,{cor:GRAF,tipo:T.metal})}
        if(p.tela!==undefined){const l=p.telaL??Math.min(w*.62,5),al=p.telaA??2.5,X=p.telaX??0;o.caixa(X,y+.35,.14,l+.24,al+.24,.16,{cor:PRETO,tipo:T.metal,ch:.03,sem:''});o.placa([X-l/2,y+.47,.232],[X+l/2,y+.47,.232],al,{tipo:T.tela,x:p.tela,s:s*5&255,cor:neon});if(p.anuncio)escrever(o,p.anuncio,X,y+.47+al*.22,.25,.62,{max:l*.8})}
      }
      beiral(p.jeito==='dupla'?(s%2?1:-1)*(w/2-wt/2):0,yt,zt-Dt/2,wt,Dt);const tx=p.jeito==='dupla'?(s%2?1:-1)*(w/2-wt/2):0;
      o.em([tx,yt+.24,zt],0,()=>telhados[topo](o,wt-.5,Dt-.6,0,r,neon));
      if(topo!=='nada'&&andares<2)led(o,tx,yt+.10,zt+.085,wt,.05,.02,neon,.6);
    });
  });
  // colisão: o vão da porta fica aberto para entrar
  const dx=p.dx??0,l=terreo==='garagem'||terreo==='entrada'?0:(p.porta??(terreo==='portaria'?1.9:1.5));
  if(terreo==='entrada'){// passa a pé e de moto
    const v=p.porta??5.4,F=1.9;c.bloco((x0+x+dx-v/2)/2,z-F/2,x+dx-v/2-x0,F);c.bloco((x1+x+dx+v/2)/2,z-F/2,x1-x-dx-v/2,F);c.bloco(x,z-F-(D-F)/2,w,D-F);for(const s of [-1,1])c.redondo(x+dx+s*(v/2+.13),z+.42,.10,{escuro:0});
    const q={id:p.id,x:x+dx,z:z-.2,folhas:[],para:p.para,chega:[x+dx,z+1.7,0],nome:p.nome,larg:v,moto:true};(c.portas??=[]).push(q);c.saida(x+dx-v/2,z-F,x+dx+v/2,z-.55,p.para,{porta:q,moto:true});
    for(const s of [-1,1])c.luz(x+dx+s*v*.25,z-.4,3.2,neon,.9);
  }else
  if(l&&p.para){c.bloco((x0+x+dx-l/2)/2,z-.31,x+dx-l/2-x0,.62);c.bloco((x1+x+dx+l/2)/2,z-.31,x1-x-dx-l/2,.62);c.bloco(x,z-.62-(D-.62)/2,w,D-.62)}else c.bloco(x,z-D/2,w,D);
  // porta de correr e luz da vitrine
  if(l){const q={id:p.id,x:x+dx,z:z-.2,folha:terreo==='empresa'?'portaClara':'portaVidro',folhas:[],para:p.para,trancada:!p.para,chega:[x+dx,z+.75,0],nome:p.nome,larg:l,loja:terreo==='loja'};q.folhas.push(c.por(q.folha,{x:x+dx,y:Y0,z:z-.42,g:0,sx:l,sy:terreo==='portaria'?1.17:terreo==='empresa'?1.42:1.11,sz:1,fase:0,porta:q}));(c.portas??=[]).push(q);
    if(p.para)c.saida(x+dx-l/2+.1,z-.62,x+dx+l/2-.1,z-.12,p.para,{porta:q,acao:p.acao});else if(p.toque!==false)c.toque(x+dx,z+.35,.8,p.nome??'Porta',J=>J.diz(p.fechada??'Fechado agora. Talvez mais tarde.'),{icone:'porta'});
    if(p.para)c.toque(x+dx,z+.25,.9,p.verbo??'Entrar',(J)=>p.acao?p.acao():J.irPara(...p.para,{modo:'porta'}).then(()=>'segue'),{icone:'porta'});}
  const lc=terreo==='loja'?misturar(p.luz??QUENTE,neon,.3):neon;for(let i=0,n=Math.max(1,Math.round(w/3.4));i<n;i++)c.luz(x0+(i+.5)*w/n,z+1.1,3.0,lc,terreo==='garagem'?.35:terreo==='empresa'?.26:.72,{sz:.9});
  return {H,x0,x1};
}
