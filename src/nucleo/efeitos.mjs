// O pincel dos efeitos 2D do combate: folhas chatas com formas desenhadas por conta, sem imagem nenhuma.
// Tudo vai numa lista só e sai em dois desenhos: o que cobre (fumaça, corpo colorido, pedra) e o que soma luz.
// A câmera nunca gira, então cada folha já nasce virada para ela aqui mesmo, com quatro cantos no mundo.
import {programa,textura,VOLTAS} from './gl.mjs';
const LADO=1024,CASAS=8,CASA=LADO/CASAS,MARGEM=5,PASSO=28;

// ---------------------------------------------------------------- formas
// Cada forma é uma conta em u,v (-1 a 1, v para cima): [máscara, miolo, gasto]. Máscara .5 é a beira;
// o miolo escolhe entre a cor do corpo e a do centro; o gasto é a ordem em que a forma se desfaz.
const TAB=new Float32Array(65536);for(let i=0,s=1234567;i<65536;i++){s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);TAB[i]=((s^s>>>14)>>>0)/4294967296}
const no=(x,y)=>TAB[(x&255)+((y&255)<<8)],suave=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,passo=(a,b,x)=>suave(lim((x-a)/(b-a)));
export function nevoa(x,y){const i=Math.floor(x),j=Math.floor(y),u=suave(x-i),v=suave(y-j);return mix(mix(no(i,j),no(i+1,j),u),mix(no(i,j+1),no(i+1,j+1),u),v)}
const fbm=(x,y)=>nevoa(x,y)*.5+nevoa(x*2.1+7,y*2.1+3)*.28+nevoa(x*4.3+1,y*4.3+9)*.15+nevoa(x*8.7,y*8.7)*.07;
const hip=Math.hypot,TAU=Math.PI*2;
const seg=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=lim(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return hip(x-ax-dx*t,y-ay-dy*t)};
const cone=(x,y,ax,ay,bx,by,ra,rb)=>{const dx=bx-ax,dy=by-ay,t=lim(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return hip(x-ax-dx*t,y-ay-dy*t)-ra-(rb-ra)*t};
const junta=(a,b,k)=>{const h=lim(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)};// une duas formas sem quina
const beira=(d,l=.5)=>lim(.5-d*l*4);// distância assinada (negativa dentro) vira máscara
// Nuvem de desenho: cada gomo pega a sua luz, que vem do alto, e a beirada fica no tom escuro.
const nuvem=s=>(x,y)=>{let d=9,luz=0,peso=1e-6;for(let i=0;i<9;i++){const g=i*2.4+s,r=i?.34+.16*no(i,s):.0,q=i?.26+.17*no(i+3,s):.46,a=x-Math.cos(g)*r,b=y-Math.sin(g)*r*.86,e=hip(a,b)-q,w=Math.exp(-e*15);d=Math.min(d,e);luz+=w*(a*.40+b*.85)/q;peso+=w}luz/=peso;const n=fbm(x*2.6+s*3,y*2.6+9)-.5;d+=n*.34;return [beira(d,.85),lim(.50+.46*luz+.28*y-n*.45-.55*lim((d+.10)*10)),lim(.10+.62*fbm(x*3.2+s*5,y*3.2)+.30*(1-hip(x,y)))]};
const estrela=(n,fino,s=0)=>(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x);let m=0;for(let i=0;i<n;i++){const a=i*TAU/n+s*(no(i,7)-.5)*.5,l=.62+.36*no(i,s+2),d=Math.abs(Math.sin((g-a)/2))*2*r,p=Math.cos(g-a)*r;if(p>0&&p<l)m=Math.max(m,1-d/(fino*(1-p/l)+.002)*.5)}const c=1-r/.30;const v=Math.max(m,c);return [lim(v),lim(v*1.5-.35),lim(1-r)]};
const digito=n=>{const S={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}[n],L={a:[-.30,.62,.30,.62],b:[.34,.56,.34,.05],c:[.34,-.05,.34,-.56],d:[-.30,-.62,.30,-.62],e:[-.34,-.56,-.34,-.05],f:[-.34,.05,-.34,.56],g:[-.28,0,.28,0]};return (x,y)=>{x-=y*.16;let d=9;for(const s of S)d=Math.min(d,seg(x,y,...L[s]));return [lim(.5+(.215-d)*3.4),lim((.150-d)*14),1]}};
// Rachadura no chão, em pedaços retos (o asfalto parte em quinas): [x0,y0,x1,y1,largura no começo, no fim].
const RACHAS=(()=>{const L=[],n=9,fio=(x,y,g,passos,w,l,k)=>{for(let i=0;i<passos;i++){g+=(no(i*3+k,7+k)-.5)*1.25;const c=l*(.75+.6*no(i,k+2)),nx=x+Math.cos(g)*c,ny=y+Math.sin(g)*c,w1=w*.70;L.push([x,y,nx,ny,w,w1]);if(i>0&&i<passos-1&&no(i,k*5+1)>.42)fio2(nx,ny,g+(no(i,k)>.5?.85:-.85),w1*.72,l*.62,k+i);x=nx;y=ny;w=w1}},fio2=(x,y,g,w,l,k)=>{for(let i=0;i<2;i++){g+=(no(i+k,k+9)-.5)*.9;const nx=x+Math.cos(g)*l,ny=y+Math.sin(g)*l;L.push([x,y,nx,ny,w,w*.4]);x=nx;y=ny;w*=.4}};
  for(let i=0;i<n;i++)fio(0,0,i*TAU/n+(no(i,3)-.5)*.5,4,.034,.175+.055*no(i,8),i);return L})();
export const FORMAS={
  ponto:(x,y)=>{const r=hip(x,y);return [lim(1-r)**1.6,lim(1.25-r*2.6),lim(1-r)]},
  bola:(x,y)=>{const r=hip(x,y);return [beira(r-.86),lim(1.2-r*1.7),lim(1-r)]},
  clarao:estrela(8,.16,1),estrela4:(x,y)=>{const a=Math.abs(x),b=Math.abs(y),v=1-(Math.sqrt(a)+Math.sqrt(b))**2*.98;return [lim(.5+v*1.4),lim(v*2.2-.5),lim(1-hip(x,y))]},
  anel:(x,y)=>{const r=hip(x,y),d=Math.abs(r-.86)-.045;return [lim(.5-d*9),lim(1-Math.abs(r-.86)*26),.5+.5*fbm(x*4,y*4)]},
  anelLargo:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),n=fbm(Math.cos(g)*3+5,Math.sin(g)*3+r*2),e=r<.80?(.80-r)/.42:(r-.80)/.13;return [lim((1-e)*(.55+.9*n)),lim(1-Math.abs(r-.82)*11),lim(n*1.15)]},
  risco:(x,y)=>{const w=.50*(1-Math.abs(x)**1.7)*(x<0?1:1);const d=Math.abs(y)/Math.max(.004,w);return [lim((1-d)*1.1)*(1-Math.abs(x)**6),lim(1.15-d*2.1-Math.abs(x)*.4),lim(.5+.5*fbm(x*2,y*9))]},
  crescente:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),a=1-Math.abs(g)/2.35,w=.36*Math.max(0,a)**.8,R=.90,d=(R-r)/Math.max(.004,w),fio=fbm(g*2.2+3,r*13);const m=d<1?Math.min(lim(.5+(R+.012-r)*14),lim(.5+(1-d)*.9*(.55+.9*fio))):0;return [a>0?m:0,lim(1.12-d*2.3),lim(.15+.85*fio*a)]},
  fumaca1:nuvem(1),fumaca2:nuvem(4),fumaca3:nuvem(8),
  chama:(x,y)=>{const t=(y+1)/2,b=.62*Math.sin(Math.PI*Math.min(1,t**.62))*(1-t*.55),n=(fbm(x*2.2+2,y*2.2-3)-.5)*.62*t,d=Math.abs(x+n)-b;return [t<.02?0:lim(.5-d*3.2),lim(1.05-Math.abs(x+n)/Math.max(.02,b)*1.1-t*.9),lim(.25+.75*fbm(x*3,y*3)*(1.25-t))]},
  faisca:(x,y)=>{const d=Math.abs(x)*.96+Math.abs(y)*3.6-.92;return [lim(.5-d*1.7),lim(.6-d*1.5),1]},
  rachadura:(x,y)=>{const r=hip(x,y);let m=-9;for(const [ax,ay,bx,by,wa,wb] of RACHAS){const ux=bx-ax,uy=by-ay,t=lim(((x-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy));m=Math.max(m,wa+(wb-wa)*t-hip(x-ax-ux*t,y-ay-uy*t))}const a=.5+m*6;return [lim(a)*lim((1-r)*12),lim(a-.10),lim(1-r)]},
  pedra:(x,y)=>{const g=Math.atan2(y,x),r=hip(x,y),R=.72+.17*Math.sin(g*3+1)+.09*Math.sin(g*5+2);const d=Math.max(r-R,Math.abs(x*.9+y*.42)-.78);return [lim(.5-d*8),lim((x*-.5+y*.85+.1)*3),1]},
  caco:(x,y)=>{const d=Math.max(-y-.62,y*.5+Math.abs(x+y*.18)*1.25-.42);return [lim(.5-d*7),lim((.12-Math.abs(x+y*.1+.12))*9),1]},
  losango:(x,y)=>{const d=Math.abs(x)+Math.abs(y)*.62-.62;return [lim(.5-d*7),lim((x-.02)*30),1]},
  poeira:(x,y)=>{let m=0,v=1;for(let i=0;i<22;i++){const g=no(i,11)*TAU,r=.10+.80*Math.sqrt(no(i,12)),q=.045+.075*no(i,13)**2,d=1-(Math.abs(x-Math.cos(g)*r)+Math.abs(y-Math.sin(g)*r)*.8)/q*.62;if(d>m){m=d;v=no(i,17)}}return [lim(m*1.15),lim(m*1.5-.55),v]},
  onda:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),n=fbm(Math.cos(g)*4.4+9,Math.sin(g)*4.4+r*1.6+5),d=(.94-r)/.40;return [d<1?Math.min(lim(.5+(.955-r)*12),lim((1-d)*(.35+1.35*n)*1.25)):0,lim(1.25-Math.abs(r-.902)*25),lim(.80*(1-d)+.40*(n-.5)+.12)]},
  agua:(x,y)=>{const g=Math.atan2(y,x),r=hip(x,y)+.010*Math.sin(g*5+1)+.007*Math.sin(g*8+4);let m=0;for(const [q,l] of [[.92,.030],[.755,.019],[.625,.011]])m=Math.max(m,.5+(l-Math.abs(r-q))*11);return [lim(m),lim(m*1.6-.75),.30+.70*fbm(x*3+2,y*3)]},
  fiapo:(x,y)=>{const e=.24*Math.sin(x*3.6+.6)*(1-.25*x),w=.17*(1-Math.abs(x)**1.8)*(.62+.38*Math.sin(x*5+2)),d=Math.abs(y-e)-w;return [lim(.5-d*5),lim((-d-.03)*12*(y>e?1:.25)),lim(.15+.55*fbm(x*3+6,y*4)+.30*(1-Math.abs(x)))]},
  tecnico:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),f=(g/TAU*24+48)%1,t=(g/TAU*3+3)%1;let m=0;m=Math.max(m,lim(1-Math.abs(r-.93)*30));if(t>.10)m=Math.max(m,lim(1.3-Math.abs(r-.78)*14));if(f<.32)m=Math.max(m,lim(1.2-Math.abs(r-.62)*20));m=Math.max(m,lim(1-Math.abs(r-.50)*34));if(t>.42&&t<.58)m=Math.max(m,lim(1.2-Math.abs(r-.38)*12));return [m,lim(m*1.5-.6),.6+.4*no(r*20|0,g*9|0)]},
  escudo:(x,y)=>{const q=Math.sqrt(3),h=(px,py)=>{const a=Math.abs(px),b=Math.abs(py);return Math.max(a*.5+b*q/2,a)};const s=.27;let m=0,v=1;for(const [ox,oy] of [[0,0],[s,s*q/1]]){const cx=Math.round((x-ox)/(2*s))*2*s+ox,cy=Math.round((y-oy)/(2*s*q))*2*s*q+oy,d=h(x-cx,y-cy);if(d<s){m=lim((d-s+.055)*20);v=no((cx*9+40)|0,(cy*9+40)|0)}}const r=hip(x,y);return [lim((.96-r)*9)*Math.max(m,.16+.30*v,lim(1-Math.abs(r-.93)*16)),lim(m*1.2+lim(1-Math.abs(r-.93)*18)-.2),lim(.16+.80*r)]},// gasta do meio para a beirada
  aegis:(x,y)=>{const d=Math.min(seg(x,y,-.86,-.62,0,.86),seg(x,y,0,.86,.86,-.62),seg(x,y,-.44,-.60,0,.22),seg(x,y,0,.22,.32,-.34),seg(x,y,-.10,-.34,.32,-.34),seg(x,y,-.98,-.62,-.40,-.62),seg(x,y,.40,-.62,.98,-.62));return [lim(.5+(.058-d)*11),lim((.03-d)*30),1]},
  raio:(x,y)=>{let d=9,px=-.96,py=0;for(let i=1;i<=9;i++){const qx=-.96+i*1.92/9,qy=i===9?0:(no(i,31)-.5)*.95;d=Math.min(d,seg(x,y,px,py,qx,qy));if(i===3||i===6)d=Math.min(d,seg(x,y,qx,qy,qx+.26,qy+(no(i,33)-.5)*1.3)+.02);px=qx;py=qy}return [lim(.5+(.040-d)*13),lim((.034-d)*40),.5+.5*no((x*9+20)|0,3)]},
  mao:(x,y)=>{let d=junta(hip((x-.01)*1.04,(y+.17)*.94)-.275,cone(x,y,.01,-.42,.0,-1.10,.165,.215),.16);for(const [ax,ay,bx,by,cx,cy,r] of [[-.18,-.02,-.33,.32,-.27,.62,.098],[-.05,.04,-.09,.48,.0,.84,.104],[.09,.03,.16,.42,.23,.73,.100],[.21,-.06,.36,.21,.43,.45,.086],[-.17,-.26,-.50,-.10,-.56,.17,.100]])d=junta(d,Math.min(cone(x,y,ax,ay,bx,by,r*1.08,r),cone(x,y,bx,by,cx,cy,r,r*.55)),.07);return [lim(.5-d*7),lim((-d-.032)*17),lim(.25+.75*fbm(x*3+4,y*3))]},
  espiral:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),f=((g/TAU*3+r*1.5)%1+1)%1,m=lim((.5-Math.abs(f-.5))*3.2*(1-r)*1.6)*lim(r*6);return [m,lim(m*1.6-.7),lim(1-r)]},
  flecha:(x,y)=>{const w=x>.62?.30*(1-(x-.62)/.36):.10*lim((x+1)*1.2),d=Math.abs(y)-w;return [x>.98?0:lim(.5-d*9),lim(.8-Math.abs(y)*12),lim((x+1)/2)]},
  faixa:(x,y)=>{const d=Math.abs(y),f=.62+.55*fbm(x*1.4+3,y*7);return [lim((1-d)*1.5)*f,lim(1.15-d*2.2),lim(.12+.88*fbm(x*2.4,y*6+3))]},
  quadro:()=>[1,1,1],
  alvo:(x,y)=>{const r=hip(x,y),g=Math.atan2(y,x),q=Math.abs(Math.sin(g*2));let m=lim(1-Math.abs(r-.82)*20)*(q>.42?1:0);m=Math.max(m,lim(.5-(Math.max(Math.abs(Math.abs(x)-Math.abs(y))*3.4,Math.abs(r-.90)*2)-.18)*6));return [m,lim(m*1.4-.5),1]},
  borboleta:(x,y)=>{x=Math.abs(x);const a=hip((x-.42)*1.15,(y-.30)*1.35)-.40,b=hip((x-.30)*1.4,(y+.34)*1.35)-.30,d=Math.min(a,b,hip(x*5,y*.9)-.42);return [lim(.5-d*6),lim(.35+d*1.4+.5*(1-hip(x,y))),lim(1-hip(x,y)*.7)]},
  ...Object.fromEntries(Array.from({length:10},(_,n)=>['d'+n,digito(n)])),
  mais:(x,y)=>{const d=Math.min(seg(x,y,-.5,0,.5,0),seg(x,y,0,-.5,0,.5));return [lim(.5+(.20-d)*3.4),lim((.13-d)*14),1]}
};
const NOMES=Object.keys(FORMAS),CASA_DE={};NOMES.forEach((n,i)=>{CASA_DE[n]=i});
if(NOMES.length>CASAS*CASAS)throw Error('FORMAS DEMAIS');
function pintar(so){
  const d=new Uint8Array(LADO*LADO*4);
  NOMES.forEach((nome,i)=>{if(so&&!so.includes(nome))return;const cx=(i%CASAS)*CASA,cy=(i/CASAS|0)*CASA,f=FORMAS[nome],m=CASA/2-MARGEM;
    for(let y=0;y<CASA;y++)for(let x=0;x<CASA;x++){const u=(x+.5-CASA/2)/m,v=(y+.5-CASA/2)/m;if(Math.abs(u)>1.04||Math.abs(v)>1.04)continue;const q=((cy+y)*LADO+cx+x)*4,[a,b,c]=f(u,v),cheio=nome==='quadro'?1:lim((1.03-Math.max(nome==='faixa'?0:Math.abs(u),Math.abs(v)))*24);d[q]=lim(b)*255;d[q+1]=lim(c)*255;d[q+2]=0;d[q+3]=lim(a)*cheio*255}});
  return d;
}

const V=`layout(location=0) in vec3 aP;layout(location=1) in vec2 aUV;layout(location=2) in vec4 aC;layout(location=3) in vec4 aN;layout(location=4) in vec4 aX;
uniform mat4 vista,projecao;out vec2 uv;out vec4 cor,nuc,par;
void main(){uv=aUV;cor=aC;nuc=aN;par=aX;vec4 v=vista*vec4(aP,1.);v.z+=par.w*2.55;gl_Position=projecao*v;}`;
// cor.a força · nuc.a brilho · par.x gasto · par.y dureza da beira · par.z quanto a luz da cena pinta · par.w para a frente
const F=`in vec2 uv;in vec4 cor,nuc,par;uniform sampler2D formas;uniform float soma;uniform vec3 clima;out vec4 s;
void main(){
  vec4 t=texture(formas,uv);float w=max(fwidth(t.a),.004)*1.2,a=mix(t.a,smoothstep(.5-w,.5+w,t.a),par.y);
  if(par.x>0.){float g=par.x*1.16-.08;a*=smoothstep(g-.05,g+.05,t.g+.0001);}
  a*=cor.a;if(a<.004)discard;
  vec3 c=mix(cor.rgb,nuc.rgb,smoothstep(.30,.80,t.r));c*=mix(vec3(1.),clima,par.z);
  s=vec4(c*a,soma>.5?nuc.a*a:a);
}`;

// so: quando só algumas formas vão ser usadas, as outras nem são pintadas. CABE: quantas folhas por quadro.
export function pincel(R,so,CABE=1500){
  const {gl}=R,p=programa(gl,V,F,'efeitos'),ib=gl.createBuffer(),dados=new ArrayBuffer(CABE*4*PASSO),f=new Float32Array(dados),u8=new Uint8Array(dados),u16=new Uint16Array(dados);
  const I=new Uint16Array(CABE*6);for(let i=0;i<CABE;i++)I.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
  // a lista de folhas tem três lugares na placa, em rodízio (veja gl.mjs)
  const vagas=Array.from({length:VOLTAS},(_,k)=>{
    const vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,dados.byteLength,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,PASSO,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,PASSO,12);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.UNSIGNED_BYTE,true,PASSO,16+i*4)}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);if(!k)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return {vao,vb};
  });
  const t=textura(gl,LADO,LADO,{dados:pintar(so)});gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // o que cobre entra pela frente da lista; o que soma luz, por trás: cada um sai num desenho
  let cobre=0,soma=CABE,S=.5055,C=.8628,vez=0,nc=0,ns=0,novo=false;
  // Nada é criado aqui dentro: estas contas rodam centenas de vezes por quadro. Número quebrado passado de uma função
  // para outra também cria lixo, por isso os quatro cantos (Q) e as medidas (K) vão por estas duas tabelinhas.
  const NADA={},b8=x=>x<=0?0:x>=1?255:x*255|0,BORDA=MARGEM-.5,MIOLO=CASA-2*BORDA,U=65535/LADO,Q=new Float64Array(12),K=new Float64Array(12);let vai=0;
  // K: 0 força · 1 força do outro lado · 2 brilho · 3 gasto · 4 gasto do outro lado · 5 dureza · 6 clima · 7 para a frente · 8 e 9 pedaço da forma · 10 e 11 casa da forma
  function abrir(forma,luz){if(cobre>=soma){B.falta++;return false}const c=CASA_DE[forma];if(c===undefined)throw Error('FORMA '+forma);K[10]=(c%CASAS)*CASA+BORDA;K[11]=(c/CASAS|0)*CASA+BORDA;vai=(luz?--soma:cobre++)*4*PASSO;return true}
  function canto(i,lado,v,cor,n){
    const q=vai,o=q>>2,w=(q+12)>>1,j=i*3;vai+=PASSO;f[o]=Q[j];f[o+1]=Q[j+1];f[o+2]=Q[j+2];u16[w]=(K[10]+K[8+lado]*MIOLO)*U;u16[w+1]=(K[11]+v*MIOLO)*U;
    u8[q+16]=b8(cor[0]);u8[q+17]=b8(cor[1]);u8[q+18]=b8(cor[2]);u8[q+19]=b8(K[lado]);u8[q+20]=b8(n[0]);u8[q+21]=b8(n[1]);u8[q+22]=b8(n[2]);u8[q+23]=b8(K[2]);u8[q+24]=b8(K[3+lado]);u8[q+25]=b8(K[5]);u8[q+26]=b8(K[6]);u8[q+27]=b8(K[7]/2.55);
  }
  // Os cantos já estão em Q, a força em K[0] e o brilho em K[2].
  function fazer(cor,nucleo,op){
    const g=op.gasto??0,p=op.a1,q=op.gasto1;K[1]=p>-9?p:K[0];K[3]=g;K[4]=q>-9?q:g;// sem número (ou NaN) vale o do primeiro lado
    K[5]=op.duro??0;K[6]=op.clima??0;K[7]=op.frente??.02;K[8]=op.u0??0;K[9]=op.u1??1;
    canto(0,0,0,cor,nucleo);canto(1,1,0,cor,nucleo);canto(2,0,1,cor,nucleo);canto(3,1,1,cor,nucleo);
  }
  const B={
    n:0,falta:0,
    get usados(){return cobre+CABE-soma},
    limpar(){cobre=0;soma=CABE;novo=true},
    // Quatro cantos quaisquer. Ordem: embaixo à esquerda, embaixo à direita, em cima à esquerda, em cima à direita.
    quad(forma,luz,x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3,cor,a,nucleo=cor,brilho=.5,op=NADA){
      if(!abrir(forma,luz))return;Q[0]=x0;Q[1]=y0;Q[2]=z0;Q[3]=x1;Q[4]=y1;Q[5]=z1;Q[6]=x2;Q[7]=y2;Q[8]=z2;Q[9]=x3;Q[10]=y3;Q[11]=z3;K[0]=a;K[2]=brilho;fazer(cor,nucleo,op);
    },
    // Folha virada para a câmera: larg e alt são o tamanho inteiro; g gira no plano da tela.
    folha(forma,luz,x,y,z,larg,alt,g,cor,a,nucleo=cor,brilho=.5,op=NADA){
      if(!abrir(forma,luz))return;const c=Math.cos(g)*.5,s=Math.sin(g)*.5,ax=c*larg,ay=s*larg,bx=-s*alt,by=c*alt,e=-ay-by,h=ay-by;
      Q[0]=x-ax-bx;Q[1]=y+e*C;Q[2]=z-e*S;Q[3]=x+ax-bx;Q[4]=y+h*C;Q[5]=z-h*S;Q[6]=x-ax+bx;Q[7]=y-h*C;Q[8]=z+h*S;Q[9]=x+ax+bx;Q[10]=y-e*C;Q[11]=z+e*S;K[0]=a;K[2]=brilho;fazer(cor,nucleo,op);
    },
    // Folha deitada no chão; g gira em volta da vertical.
    chao(forma,luz,x,y,z,larg,fundo,g,cor,a,nucleo=cor,brilho=.5,op=NADA){
      if(!abrir(forma,luz))return;const c=Math.cos(g)*.5,s=Math.sin(g)*.5,ax=c*larg,az=-s*larg,bx=-s*fundo,bz=-c*fundo;
      Q[0]=x-ax-bx;Q[2]=z-az-bz;Q[3]=x+ax-bx;Q[5]=z+az-bz;Q[6]=x-ax+bx;Q[8]=z-az+bz;Q[9]=x+ax+bx;Q[11]=z+az+bz;Q[1]=Q[4]=Q[7]=Q[10]=y;K[0]=a;K[2]=brilho;fazer(cor,nucleo,op);
    },
    // Roda em pé, virada para a direção g do mundo. Nunca fica fina demais, mesmo vista de lado.
    roda(forma,luz,x,y,z,tam,g,cor,a,nucleo,brilho,op){
      const sx=Math.sin(g),sy=-Math.cos(g)*S;B.folha(forma,luz,x,y,z,tam*Math.max(.36,C*Math.abs(Math.cos(g))),tam,Math.atan2(sy,sx),cor,a,nucleo,brilho,op);
    },
    // Fita entre dois pontos, de largura l0 e l1, sempre de frente para a câmera.
    fio(forma,luz,x0,y0,z0,x1,y1,z1,l0,l1,cor,a,nucleo=cor,brilho=.5,op=NADA){
      if(!abrir(forma,luz))return;const dx=x1-x0,dy=(y1-y0)*C-(z1-z0)*S,n=Math.hypot(dx,dy)||1,px=-dy/n,py=dx/n;
      const A=l0/2,D=l1/2;Q[0]=x0-px*A;Q[1]=y0-py*A*C;Q[2]=z0+py*A*S;Q[3]=x1-px*D;Q[4]=y1-py*D*C;Q[5]=z1+py*D*S;Q[6]=x0+px*A;Q[7]=y0+py*A*C;Q[8]=z0-py*A*S;Q[9]=x1+px*D;Q[10]=y1+py*D*C;Q[11]=z1-py*D*S;K[0]=a;K[2]=brilho;fazer(cor,nucleo,op);
    },
    // Dois pedaços de rastro, para quem já tem as pontas numa lista: E é a beira de trás e F a da frente, cada uma com
    // dois pontos (0 a 2 e 3 a 5). "rastro" é um fio entre o primeiro ponto delas; "lamina" cobre de um ponto ao outro,
    // de k0 a k1 do caminho. A força a e o brilho vão em m: [força, brilho, largura ou k0, largura ou k1].
    rastro(forma,luz,E,F,m,cor,nucleo,op){
      if(!abrir(forma,luz))return;const x0=E[0],y0=E[1],z0=E[2],x1=F[0],y1=F[1],z1=F[2],dx=x1-x0,dy=(y1-y0)*C-(z1-z0)*S,n=Math.hypot(dx,dy)||1,px=-dy/n,py=dx/n;
      const A=m[2]/2,D=m[3]/2;Q[0]=x0-px*A;Q[1]=y0-py*A*C;Q[2]=z0+py*A*S;Q[3]=x1-px*D;Q[4]=y1-py*D*C;Q[5]=z1+py*D*S;Q[6]=x0+px*A;Q[7]=y0+py*A*C;Q[8]=z0-py*A*S;Q[9]=x1+px*D;Q[10]=y1+py*D*C;Q[11]=z1-py*D*S;K[0]=m[0];K[2]=m[1];fazer(cor,nucleo,op);
    },
    lamina(forma,luz,E,F,m,cor,nucleo,op){
      if(!abrir(forma,luz))return;const k0=m[2],k1=m[3];for(let i=0;i<3;i++){const e=E[i],h=F[i],de=E[i+3]-e,dh=F[i+3]-h;Q[i]=e+de*k0;Q[i+3]=h+dh*k0;Q[i+6]=e+de*k1;Q[i+9]=h+dh*k1}
      K[0]=m[0];K[2]=m[1];fazer(cor,nucleo,op);
    },
    // Anel no chão feito de pedaços: fica nítido em qualquer tamanho e só pinta onde há anel. O desenho vai e volta
    // ao longo da volta (4 vezes), para não aparecer emenda: por isso n é sempre múltiplo de 4.
    aro(luz,x,y,z,r0,r1,cor,a,nucleo=cor,brilho=.5,op=NADA,n=r1<.5?12:r1<1?20:r1<1.9?28:r1<3.2?36:44,forma='faixa'){
      let s0=0,c0=1,u=.08;for(let i=1;i<=n;i++){const g=Math.PI*2*i/n,s1=Math.sin(g),c1=Math.cos(g),v=i/n*4%2,w=.08+.84*(v>1?2-v:v);op.u0=u;op.u1=w;u=w;
        if(abrir(forma,luz)){Q[0]=x+s0*r0;Q[2]=z+c0*r0;Q[3]=x+s1*r0;Q[5]=z+c1*r0;Q[6]=x+s0*r1;Q[8]=z+c0*r1;Q[9]=x+s1*r1;Q[11]=z+c1*r1;Q[1]=Q[4]=Q[7]=Q[10]=y;K[0]=a;K[2]=brilho;fazer(cor,nucleo,op)}s0=s1;c0=c1}op.u0=0;op.u1=1;
    },
    // Manda a lista para a placa. O render chama isto antes do primeiro desenho do quadro.
    enviar(){
      if(!novo)return;novo=false;nc=cobre;ns=CABE-soma;B.n=nc+ns;if(!B.n)return;
      vez=(vez+1)%VOLTAS;gl.bindBuffer(gl.ARRAY_BUFFER,vagas[vez].vb);
      if(nc)gl.bufferSubData(gl.ARRAY_BUFFER,0,u8,0,nc*4*PASSO);if(ns)gl.bufferSubData(gl.ARRAY_BUFFER,soma*4*PASSO,u8,soma*4*PASSO,ns*4*PASSO);
    },
    desenhar(cam,L){
      if(!B.n)return 0;S=cam.S;C=cam.C;gl.useProgram(p.p);gl.bindVertexArray(vagas[vez].vao);
      gl.uniformMatrix4fv(p.u('vista'),false,cam.vista);gl.uniformMatrix4fv(p.u('projecao'),false,cam.projecao);gl.uniform1i(p.u('formas'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);
      const k=L.noite,e=(i)=>Math.min(1.1,L.sombraCor[i]*.55+L.solCor[i]*.55+.10*k);gl.uniform3f(p.u('clima'),e(0),e(1),e(2));
      gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);
      if(nc){gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(p.u('soma'),0);gl.drawElements(gl.TRIANGLES,nc*6,gl.UNSIGNED_SHORT,0)}
      if(ns){gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE);gl.uniform1f(p.u('soma'),1);gl.drawElements(gl.TRIANGLES,ns*6,gl.UNSIGNED_SHORT,(CABE-ns)*6*2)}
      gl.depthMask(true);gl.enable(gl.CULL_FACE);return (nc?1:0)+(ns?1:0);
    },
    conferir:()=>p.conferir(),
    soltar(){gl.deleteTexture(t);for(const v of vagas){gl.deleteBuffer(v.vb);gl.deleteVertexArray(v.vao)}gl.deleteBuffer(ib);gl.deleteProgram(p.p)}
  };
  return B;
}
