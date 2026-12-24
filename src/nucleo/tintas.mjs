// As tintas do jogo: como cada material recebe sol, sombra, postes e neon.
// Regras do modelo: luz da esquerda e da frente, sombra fria e roxa, luz quente,
// contorno escuro com a cor da própria peça. O canal alfa guarda o quanto brilha.
import {T} from '../pecas/obra.mjs';
import {porteDe} from '../corpo/porte.mjs';

export const RUIDO=`
float grao(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nevoa(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grao(i),grao(i+vec2(1,0)),f.x),mix(grao(i+vec2(0,1)),grao(i+vec2(1,1)),f.x),f.y);}
float nuvem(vec2 p){return nevoa(p)*.58+nevoa(p*2.3+7.1)*.28+nevoa(p*5.1+3.7)*.14;}
float grao3(vec3 i){i=mod(i,289.);vec3 p=fract(i*vec3(.1031,.1130,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float nevoa3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(grao3(i),grao3(i+vec3(1,0,0)),f.x),mix(grao3(i+vec3(0,1,0)),grao3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(grao3(i+vec3(0,0,1)),grao3(i+vec3(1,0,1)),f.x),mix(grao3(i+vec3(0,1,1)),grao3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// Luz comum ao mundo e às pessoas.
export const LUZ=`
uniform vec3 solDir,solCor,sombraCor,ceuAlto,ceuBaixo;
uniform float noite,tempo,dentro,temSombra,acesa;
uniform mat4 sombraM;uniform sampler2DShadow sombraT;
uniform sampler2D luzT;uniform vec4 luzR;
float sombraEm(vec3 p,vec3 n){
  if(temSombra<.5)return 1.;
  vec4 s=sombraM*vec4(p+n*.035,1.);vec3 q=s.xyz*.5+.5;
  if(q.x<=.002||q.y<=.002||q.x>=.998||q.y>=.998||q.z>=1.)return 1.;
  vec2 e=1./vec2(textureSize(sombraT,0));q.z-=.0009;
  return (texture(sombraT,q+vec3(-.6,-.6,0.)*vec3(e,1.))+texture(sombraT,q+vec3(.6,-.6,0.)*vec3(e,1.))+texture(sombraT,q+vec3(-.6,.6,0.)*vec3(e,1.))+texture(sombraT,q+vec3(.6,.6,0.)*vec3(e,1.)))*.25;
}
vec4 mapaDeLuz(vec3 p){vec4 l=texture(luzT,(p.xz-luzR.xy)*luzR.zw);l.rgb*=acesa;return l;}
vec3 postes(vec3 p,vec3 n){vec4 l=mapaDeLuz(p+n*.35);return l.rgb*2.*exp(-max(p.y-1.2,0.)*.26);}
`;

export const mundoV=`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aCor;layout(location=4) in uvec4 aM;layout(location=5) in vec2 aUV;
layout(location=6) in vec4 iP;layout(location=7) in vec4 iE;layout(location=8) in vec4 iT;
uniform mat4 vista,projecao;uniform float linha,tempo,vento;uniform bool soSombra;
out vec3 wp,wn,lp;out vec4 cor;out vec2 uv;flat out uvec4 mat;flat out vec4 tom;out float vz;
void main(){
  vec3 p=aP,n=aN.xyz,c=aC.xyz;uint parte=aM.z;
  if(parte==1u){float a=iE.w,s=sin(a),k=cos(a);p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z);n.yz=vec2(k*n.y-s*n.z,s*n.y+k*n.z);c.yz=vec2(k*c.y-s*c.z,s*c.y+k*c.z);}
  if(parte==3u)p.x-=iE.w;if(parte==4u)p.x+=iE.w;
  if(parte==5u){float a=tempo*.6+iP.x,s=sin(a),k=cos(a);p.xz=vec2(k*p.x+s*p.z,-s*p.x+k*p.z);n.xz=vec2(k*n.x+s*n.z,-s*n.x+k*n.z);}
  // motos: 7 gira a roda no próprio eixo, 8 é o descanso (some rodando) e todas inclinam junto com o chão como dobradiça
  if(parte==7u){float a=iE.w,s=sin(a),k=cos(a);p.y-=.30;p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z);p.y+=.30;n.yz=vec2(k*n.y-s*n.z,s*n.y+k*n.z);c.yz=vec2(k*c.y-s*c.z,s*c.y+k*c.z);}
  if(parte==8u&&iE.w>.5)p=vec3(.09,.30,.0);
  // coisa presa na mão: rola, inclina e só depois gira junto com a pessoa
  if(parte==10u){float a=iT.w-1.,s=sin(a),k=cos(a);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);n.xy=vec2(k*n.x-s*n.y,s*n.x+k*n.y);c.xy=vec2(k*c.x-s*c.y,s*c.x+k*c.y);a=iE.w;s=sin(a);k=cos(a);p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z);n.yz=vec2(k*n.y-s*n.z,s*n.y+k*n.z);c.yz=vec2(k*c.y-s*c.z,s*c.y+k*c.z);}
  if(parte>5u&&parte<9u){float a=iT.w-1.,s=sin(a),k=cos(a);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);n.xy=vec2(k*n.x-s*n.y,s*n.x+k*n.y);c.xy=vec2(k*c.x-s*c.y,s*c.x+k*c.y);}
  lp=p;p*=iE.xyz;
  float s=sin(iP.w),k=cos(iP.w);
  p=vec3(k*p.x+s*p.z,p.y,k*p.z-s*p.x);n=vec3(k*n.x+s*n.z,n.y,k*n.z-s*n.x);c=vec3(k*c.x+s*c.z,c.y,k*c.z-s*c.x);
  p+=iP.xyz;
  if(aN.w>0.){float f=iP.x*.7+iP.z*.9+aP.y*.8;p.x+=aN.w*vento*(.055*sin(tempo*1.5+f)+.03*sin(tempo*3.1+f*2.+aP.x*2.));p.z+=aN.w*vento*.03*sin(tempo*1.9+f*1.7);}
  wp=p;wn=n;cor=aCor;uv=aUV;mat=aM;tom=iT;
  vec4 v=vista*vec4(p,1.);
  if(linha>0.){vec3 q=mat3(vista)*c;v.xy+=q.xy*linha*aC.w;v.z-=.02+.03*aC.w;if(aC.w<=0.||aM.x==${T.neon}u||aM.x==${T.tela}u||aM.x==${T.letreiro}u||aM.x==${T.halo}u)v=vec4(0.,0.,1e6,1.);}
  if(soSombra&&(aM.x==${T.halo}u||aM.x==${T.letreiro}u||aM.x==${T.faixa}u))v=vec4(0.,0.,1e6,1.);
  vz=v.z;gl_Position=projecao*v;
}`;
export const sombraF='void main(){}';

export const mundoF=`
in vec3 wp,wn,lp;in vec4 cor;in vec2 uv;flat in uvec4 mat;flat in vec4 tom;in float vz;
uniform float linha,some,canal;uniform sampler2D letras;uniform vec3 olho;uniform vec2 aberta;
out vec4 saida;
${RUIDO}${LUZ}
float r1(vec2 c,float s){return grao(c+s*17.31+3.7);}
// Um retângulo com borda nítida no tamanho do pixel.
float ret(vec2 p,vec2 a,vec2 b){vec2 e=fwidth(p)*.7+1e-4;vec2 q=smoothstep(a-e,a+e,p)*smoothstep(b+e,b-e,p);return q.x*q.y;}
float risca(float x,float m,float l){float e=fwidth(x)*.7+1e-4;return smoothstep(l+e,l-e,abs(x-m));}
vec3 vidroCeu(vec3 n,float v){
  // Reflexo do céu em faixas inclinadas, como um vidro polido.
  float d=wp.x*.35+wp.y*.62+wp.z*.35,f=smoothstep(.38,.50,fract(d*.17))*smoothstep(.80,.68,fract(d*.17))+.5*smoothstep(.84,.88,fract(d*.17))*smoothstep(.96,.92,fract(d*.17));
  vec3 c=mix(ceuBaixo,ceuAlto,clamp(v,0.,1.))*mix(.62,.34,noite);
  return c+ceuBaixo*f*mix(.26,.07,noite);
}
vec3 janelaAcesa(vec2 c,float s,vec2 q){
  float r=r1(c,s+1.);vec3 l=r<.55?vec3(1.,.80,.50):r<.75?vec3(.72,.82,1.):r<.9?vec3(.80,.62,1.):vec3(1.,.62,.72);
  float cort=r1(c,s+5.);// cortina de lado, luz mais forte em cima
  l*=.62+.42*smoothstep(0.,1.,q.y);if(cort<.35)l*=mix(.55,1.,step(cort*1.7,q.x));
  if(cort>.8)l*=1.-.55*smoothstep(.16,.13,length((q-vec2(.3+.4*fract(cort*37.),.34))*vec2(1.,1.)))-.5*ret(q,vec2(.3+.4*fract(cort*37.)-.16,0.),vec2(.3+.4*fract(cort*37.)+.16,.26));
  return l;
}
// ---- cidade vista pela janela do apartamento
vec3 skyline(vec2 q,float asp){
  vec3 c=mix(ceuBaixo,ceuAlto,smoothstep(.05,.95,q.y));vec2 g=vec2(q.x*asp,q.y);
  float n=nuvem(vec2(g.x*2.2-tempo*.006,g.y*5.));c=mix(c,ceuBaixo*1.12+.05,smoothstep(.52,.78,n)*.55*(1.-.6*noite));
  if(noite>.05){vec2 e=g*46.,i=floor(e);float r=grao(i);c+=vec3(.85,.88,1.)*step(.965,r)*smoothstep(.35,.0,length(fract(e)-.5))*noite*smoothstep(.35,.7,q.y)*(.6+.4*sin(tempo*2.+r*90.));}
  float L=length(g-vec2(asp*.74,.80));c=mix(c,mix(vec3(1.,.96,.80),vec3(.93,.93,1.),noite),smoothstep(.062,.055,L));c+=mix(vec3(.30,.22,.10),vec3(.10,.10,.22),noite)*smoothstep(.34,.0,L)*.6;
  for(int k=0;k<4;k++){
    float fk=float(k),w=.050+.030*fk,x=g.x+fk*3.17,i=floor(x/w),r=grao(vec2(i,fk*7.+3.)),r2=grao(vec2(i,fk*5.+11.)),alt=(.66-.145*fk)*(.42+.60*r),u=fract(x/w);
    float topo=alt+(r2>.6?.035*step(.35,u)*step(u,.65):0.)+(r2<.2?.06*(1.-abs(u-.5)*2.):0.);
    if(q.y<topo&&u>.04){
      vec3 base=mix(mix(ceuBaixo,ceuAlto,.35),mix(vec3(.24,.22,.40),vec3(.055,.045,.13),noite),.34+.19*fk);
      base*=.86+.22*smoothstep(.0,1.,1.-u);
      vec2 jw=vec2(u*w*170.,q.y*(150.-20.*fk)),ji=floor(jw),jf=fract(jw);float a=grao(ji+fk*31.+i*3.);
      float on=step(mix(.93,.52,noite),a)*step(.18,jf.x)*step(jf.x,.82)*step(.25,jf.y)*step(jf.y,.78);
      vec3 l=a>.86?vec3(.55,.75,1.):a>.72?vec3(.86,.60,1.):vec3(1.,.80,.50);
      base=mix(base,l*mix(.75,1.,noite),on*mix(.22,.85,noite));
      if(r>.72)base+=mix(vec3(.10,.03,.18),vec3(.70,.28,1.),noite)*smoothstep(.10,.03,abs(u-.5))*.8;
      if(r2>.86&&q.y>topo-.012)base=mix(base,vec3(.35,.85,1.),.4+.6*noite);
      c=base;
    }
  }
  for(int k=0;k<3;k++){float fk=float(k),y=.30+.12*fk+.01*sin(g.x*3.+fk),x=fract(g.x*.33-(tempo*(.030+.012*fk))*(k==1?-1.:1.)+fk*.37);// carros voadores
    vec2 d=vec2((x-.5)*3.,(q.y-y)*1.);c+=mix(vec3(.25,.2,.2),vec3(1.,.55,.9),noite)*smoothstep(.012,.0,length(d*vec2(.5,1.)));}
  return c;
}
// ---- a cidade passando depressa pela janela do trem. g vem em metros: as janelas se continuam.
vec3 correndo(vec2 g){
  vec3 c=mix(ceuBaixo,ceuAlto,smoothstep(.05,1.,g.y));
  if(noite>.05){vec2 e=g*30.+vec2(tempo*.10,0.),i=floor(e);float r=grao(i);c+=vec3(.85,.88,1.)*step(.970,r)*smoothstep(.35,.0,length(fract(e)-.5))*noite*smoothstep(.40,.75,g.y);}
  for(int k=0;k<4;k++){
    float fk=float(k),w=.17+.11*fk,x=g.x+tempo*(.09+.17*fk+.13*fk*fk)+fk*3.17,i=floor(x/w),r=grao(vec2(i,fk*7.+3.)),r2=grao(vec2(i,fk*5.+11.)),alt=(.80-.17*fk)*(.42+.62*r),u=fract(x/w);
    if(g.y<alt&&u>.05){
      vec3 base=mix(mix(ceuBaixo,ceuAlto,.35),mix(vec3(.24,.22,.40),vec3(.060,.048,.14),noite),.36+.19*fk);base*=.86+.22*(1.-u);
      vec2 jw=vec2(u*(4.+fk),g.y*(21.-3.*fk)),ji=floor(jw),jf=fract(jw);float a=grao(ji+fk*31.+i*3.),bl=.10+.07*fk;
      float on=step(mix(.90,.50,noite),a)*smoothstep(.10,.10+bl,jf.x)*smoothstep(.92,.92-bl,jf.x)*step(.25,jf.y)*step(jf.y,.78);
      vec3 l=a>.86?vec3(.55,.75,1.):a>.72?vec3(.90,.60,1.):vec3(1.,.80,.50);
      base=mix(base,l*mix(.75,1.,noite),on*mix(.22,.88,noite));
      if(r>.70)base+=mix(vec3(.10,.03,.18),vec3(.70,.28,1.),noite)*smoothstep(.10,.03,abs(u-.5))*.8;
      c=base;
    }
  }
  // riscos de luz e um pilar borrado de vez em quando: é isso que dá a velocidade
  for(int k=0;k<4;k++){float fk=float(k),x=g.x*.34+tempo*(1.25+.42*fk)+fk*.37,f=fract(x),i=floor(x),y=.14+.22*fk+.10*grao(vec2(i,fk+3.));
    c+=(k==0?vec3(1.,.72,.40):k==1?vec3(.60,.42,1.):k==2?vec3(.35,.85,1.):vec3(1.,.50,.85))*step(.42,grao(vec2(i,fk+40.)))*smoothstep(.02,.30,f)*smoothstep(.62,.40,f)*smoothstep(.013,.0,abs(g.y-y))*mix(.35,1.,noite);}
  float p=fract(g.x*.13+tempo*.55);c*=1.-.72*smoothstep(.0,.03,p)*smoothstep(.10,.06,p);
  return c;
}
// ---- números de sete riscos, para o relógio do próximo trem
float digito(vec2 p,int d){
  const int M[10]=int[10](63,6,91,79,102,109,125,7,127,111);int m=M[d];float v=0.;
  if((m&1)!=0)v=max(v,ret(p,vec2(.14,.86),vec2(.86,1.)));if((m&2)!=0)v=max(v,ret(p,vec2(.78,.54),vec2(1.,.96)));if((m&4)!=0)v=max(v,ret(p,vec2(.78,.04),vec2(1.,.46)));
  if((m&8)!=0)v=max(v,ret(p,vec2(.14,.0),vec2(.86,.14)));if((m&16)!=0)v=max(v,ret(p,vec2(.0,.04),vec2(.22,.46)));if((m&32)!=0)v=max(v,ret(p,vec2(.0,.54),vec2(.22,.96)));if((m&64)!=0)v=max(v,ret(p,vec2(.14,.43),vec2(.86,.57)));
  return v;
}
// ---- o plantão da tevê: a cidade em chamas e a sombra de um corrompido
float osso(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*k)-mix(r0,r1,k);}
vec3 plantao(vec2 q,float asp,float lado){
  float t=tempo;vec2 a=(q*2.-1.)*vec2(asp,1.);vec3 c=mix(vec3(1.,.46,.17),vec3(.20,.065,.23),smoothstep(.05,.92,q.y));
  float fu=nevoa(vec2(q.x*5.+t*.10,q.y*3.2-t*.32))*.6+nevoa(vec2(q.x*11.-t*.07,q.y*7.-t*.6))*.4;c=mix(c,vec3(.115,.055,.135),smoothstep(.40,.74,fu)*smoothstep(.12,.55,q.y)*.88);
  for(int k=0;k<2;k++){float f=float(k),x=q.x*(8.+3.*f)+f*3.7,i=floor(x),u=fract(x),r=grao(vec2(i,5.+f)),h=(.74-.27*f)*(.50+.62*r)-.13*step(.5,grao(vec2(i,9.)))*step(.45+.12*sin(q.y*70.),u);
    if(q.y<h&&u>.045){vec2 jn=vec2(u*5.,q.y*30.),j=fract(jn);c=mix(mix(vec3(.36,.13,.19),vec3(.100,.045,.13),f),vec3(1.,.40,.12),.50*smoothstep(.36,.0,q.y)*(1.-.45*f));c+=vec3(1.,.55,.18)*step(.88,grao(floor(jn)+i*7.+f))*step(.3,j.x)*step(j.x,.8)*step(.3,j.y)*step(j.y,.75)*.8;}}
  float fo=nevoa(vec2(q.x*13.,q.y*6.-t*2.2))+.62-q.y*4.4;c=mix(c,vec3(1.,.42,.09),smoothstep(.55,.72,fo));c=mix(c,vec3(1.,.86,.42),smoothstep(.86,1.02,fo));
  // curvado, ombros mais altos que o pescoço, uma garra erguida, cabelo em pontas e os olhos acesos
  vec2 s=a-vec2(asp*lado,-.42+.022*sin(t*1.7)),k0=s-vec2(-.12,.30);float g=.03*sin(t*2.3),an=atan(k0.x,k0.y),H=length(k0*vec2(1.10,.94))-.175-.105*pow(abs(fract(an*1.43+.62)-.5)*2.,1.7)*smoothstep(-.12,.06,k0.y);
  float d=min(H,min(osso(s,vec2(.04,-1.2),vec2(.05,-.02),.30,.27),min(osso(s,vec2(-.40,.06),vec2(.48,.12),.14,.17),length(s-vec2(.12,.15))-.21)));
  d=min(d,min(osso(s,vec2(-.48,.02),vec2(-.90,-.20+g),.125,.085),osso(s,vec2(-.90,-.20+g),vec2(-.82,.30+g),.085,.060)));d=min(d,min(osso(s,vec2(.54,.06),vec2(.80,-.40),.13,.09),osso(s,vec2(.80,-.40),vec2(.64,-1.1),.09,.07)));
  for(int k=0;k<4;k++){float x=-.12+.08*float(k);d=min(d,osso(s,vec2(-.82+x*.55,.31+g),vec2(-.84+x*1.9,.70-x*x*7.+g),.036,.002));}
  d+=.030*(nevoa(s*vec2(15.,11.))-.5)*smoothstep(.10,-.10,s.y);c=mix(c,vec3(.86,.09,.20),smoothstep(.075,.0,d)*.60);c=mix(c,mix(vec3(.045,.020,.070),vec3(.21,.055,.15),smoothstep(-.10,.0,d)),smoothstep(.006,-.006,d));
  vec2 e=vec2(abs(s.x+.13)-.082,s.y-.285);e.y-=e.x*.55;float o=length(e*vec2(1.,3.1));c+=vec3(1.,.08,.06)*smoothstep(.16,.0,o)*.70;c=mix(c,vec3(1.,.74,.52),smoothstep(.066,.048,o));
  return c;
}
// ---- telas e anúncios desenhados na hora
vec3 telaViva(vec2 q,uint jeito,float s,vec3 base){
  vec2 p=q*2.-1.;float t=tempo+s*3.1;vec3 c=base*.16;
  if(jeito==0u){// planeta Horizon
    c=mix(vec3(.05,.03,.16),vec3(.20,.07,.36),q.y);float d=length(p*vec2(1.25,1.)-vec2(0.,.05)),a=.62;
    float z=sqrt(max(0.,a*a-d*d));c=mix(c,mix(vec3(.30,.18,.80),vec3(.60,.85,1.),clamp(.5+p.y*.8+.25*sin(p.y*16.+t*.6+z*3.),0.,1.))*(.45+z),smoothstep(a+.02,a-.02,d));
    vec2 e=vec2(p.x*.95+p.y*.32,(p.y-p.x*.30)*3.4);float an=length(e);c+=vec3(.95,.60,1.)*smoothstep(.10,.0,abs(an-1.02))*step(0.,d-a*step(0.,e.y));
    c+=vec3(.9)*step(.985,grao(floor(q*vec2(40.,30.))))*step(a,d);
  }else if(jeito==1u){// onda de som
    float n=floor(q.x*18.),h=.25+.62*nevoa(vec2(n*.7+s,t*1.7));c+=mix(vec3(.25,.55,1.),vec3(.95,.35,1.),q.x)*step(abs(p.y),h*.8)*step(.18,fract(q.x*18.));
  }else if(jeito==2u){// mapa e dados
    vec2 g=abs(fract(q*vec2(9.,6.))-.5);c+=base*.55*smoothstep(.46,.49,max(g.x,g.y));c+=base*smoothstep(.05,.0,abs(q.y-.35-.22*sin(q.x*7.+t)*nevoa(vec2(q.x*5.,s))));
    c+=vec3(1.,.5,.7)*smoothstep(.06,.03,length((q-vec2(.7,.6))*vec2(1.6,1.)))*(.5+.5*sin(t*4.));
  }else if(jeito==3u){// linhas de texto
    float l=floor(q.y*9.),w=.25+.65*grao(vec2(l+floor(t*.4),s));c+=base*step(q.x,w)*step(.08,q.x)*step(.35,fract(q.y*9.))*step(.5,l)*.9;
  }else if(jeito==4u){// novela: céu, cidade e sol
    c=mix(vec3(1.,.50,.45),vec3(.30,.18,.60),q.y);c=mix(c,vec3(1.,.90,.60),smoothstep(.17,.15,length((p-vec2(.25*sin(t*.1),-.05))*vec2(1.5,1.))));
    float x=q.x*14.+t*.4,i=floor(x);vec2 jn=vec2(fract(x)*5.,q.y*30.),jf=fract(jn);c=mix(c,mix(vec3(.13,.07,.27),vec3(.24,.12,.36),grao(vec2(i,7.)))+vec3(.95,.72,.42)*step(.62,grao(floor(jn)+i*9.))*step(.25,jf.x)*step(jf.x,.8)*step(.3,jf.y)*step(jf.y,.75)*.7,step(q.y,.18+.34*grao(vec2(i,2.)))*step(.04,fract(x)));
  }else if(jeito==5u){// losangos girando
    float a=t*.5,k=abs(p.x*cos(a)-p.y*sin(a))+abs(p.x*sin(a)+p.y*cos(a));c+=mix(base,vec3(1.),.2)*smoothstep(.08,.0,abs(fract(k*2.4-t*.35)-.5)-.10);
  }else if(jeito==9u){c=plantao(q,s*.1,.52)*.74;
  }else if(jeito==8u&&canal>.5){// o plantão entra no lugar do desenho: faixa vermelha, tarja e o aviso
    c=plantao(q,1.8,.34);vec2 k=q;c=mix(c,vec3(.07,.09,.26),step(k.y,.27));c=mix(c,vec3(.90,.15,.20),step(abs(k.y-.225),.055)*step(k.x,.97)*step(.03,k.x));c=mix(c,vec3(1.),step(abs(k.y-.225),.021)*step(.06,k.x)*step(k.x,.62)*step(.22,fract(k.x*15.)));
    c=mix(c,vec3(.80,.86,1.),step(abs(k.y-.095),.018)*step(.06,k.x)*step(.25,fract(k.x*21.+t*1.6))*step(k.x,.94));vec2 r=(q-vec2(.135,.70))*vec2(1.8,1.);float b=max(abs(r.x)*1.73+r.y*1.,-r.y*2.)-.20;c=mix(c,vec3(.12,.05,.08),step(b,.035));c=mix(c,vec3(1.,.82,.20)*(.80+.20*sin(tempo*5.)),step(b,.0));c=mix(c,vec3(.12,.05,.08),step(length((r-vec2(0.,.035))*vec2(1.,.36)),.026)+step(length(r-vec2(0.,-.063)),.020));
  }else if(jeito==8u){// desenho animado: o herói corre, faz cara de bravo e vem a explosão
    float k=mod(floor(tempo/3.4+s),3.),u=fract(tempo/3.4+s),an=atan(p.y,p.x*1.8),r=length(p*vec2(1.8,1.));vec2 a=p*vec2(1.8,1.);
    if(k<.5){c=mix(vec3(1.,.84,.52),vec3(.30,.72,.78),q.y);c=mix(c,vec3(1.,.96,.78),step(length(a-vec2(1.05,.48)),.24));c=mix(c,vec3(.36,.68,.44),step(q.y,.42+.10*sin(q.x*6.+t*1.2)));c=mix(c,vec3(.14,.42,.28),step(q.y,.22+.06*sin(q.x*9.+t*3.6)));
      vec2 h=a-vec2(-.2,-.20+.13*abs(sin(t*8.)));c=mix(c,vec3(.90,.24,.20),step(h.x,0.)*step(-.75,h.x)*step(abs(h.y-.10-.07*sin(h.x*9.+t*11.)),.06-.20*h.x));c=mix(c,vec3(.95,.95,.98),step(length(h*vec2(1.,.62)),.17));c=mix(c,vec3(1.,.80,.64),step(length(h-vec2(.05,.40)),.19));c=mix(c,vec3(.12,.10,.16),step(length(h-vec2(.02,.44)),.20)*step(.42-.5*h.x,h.y));}
    else if(k<1.5){c=mix(vec3(1.,.58,.14),vec3(1.,.88,.42),step(.5,fract(an*4.+floor(t*9.)*.37)));vec2 h=a/(1.05+.35*u)-vec2(0.,-.12);c=mix(c,vec3(1.,.80,.64),step(length(h*vec2(1.12,1.)),.66));c=mix(c,vec3(.12,.10,.16),step(length(h*vec2(1.02,.96)),.74)*step(.18+.26*abs(fract(h.x*1.7+.25)-.5)*2.,h.y));
      vec2 e=vec2(abs(h.x)-.26,h.y+.06);c=mix(c,vec3(1.),step(length(e*vec2(1.,.8)),.15));c=mix(c,vec3(.10,.42,.30),step(length(e*vec2(1.,.75)),.095));c=mix(c,vec3(.12,.10,.16),step(abs(e.y-.17-e.x*.55),.035)*step(abs(e.x),.19));c=mix(c,vec3(.62,.14,.14),step(length((h+vec2(0.,.44))*vec2(.9,1.)),.10+.05*sin(t*14.)));}
    else{c=mix(vec3(.80,.18,.15),vec3(1.,.70,.20),step(.5,fract(an*2.5+t*.5)));float l=.30+1.1*u+.16*cos(an*9.+t*3.);c=mix(c,vec3(1.,.95,.70),step(r,l));c=mix(c,vec3(1.,.52,.14),step(r,l*.58));c=mix(c,vec3(1.),step(r,l*.25));}
    c*=.86;
  }else if(jeito==7u){// relógio do trem: quanto falta vem na cópia; zero é "pode embarcar"
    c=mix(vec3(.030,.022,.085),vec3(.075,.050,.18),q.y);float n=tom.w;
    if(n>=1.){int T=int(n),mi=min(T/60,9),se=T%60;vec2 k=(q-vec2(.10,.20))/vec2(.17,.60);float v=digito(k,mi)+digito(k-vec2(2.05,0.),se/10)+digito(k-vec2(3.45,0.),se%10);
      v+=(ret(q,vec2(.345,.34),vec2(.375,.44))+ret(q,vec2(.345,.56),vec2(.375,.66)))*step(.5,fract(tempo));c+=base*v*1.1;}
    else{float a=0.;for(int i=0;i<4;i++){float x=q.x-.17-.20*float(i),d=abs(x+abs(q.y-.5)*.34);a+=smoothstep(.052,.040,d)*step(abs(q.y-.5),.30)*(.25+.75*smoothstep(.5,1.,fract(tempo*1.1-float(i)*.22)));}c+=vec3(.36,1.,.70)*a;}
  }else{// preço piscando
    c+=base*ret(q,vec2(.12,.2),vec2(.88,.8))*(.55+.2*sin(t*2.));c+=vec3(1.)*step(.5,grao(floor(q*vec2(22.,9.))+floor(t*.5)))*ret(q,vec2(.22,.36),vec2(.78,.64));
  }
  c*=.90+.10*sin(q.y*180.);c+=base*.10*smoothstep(.04,.0,abs(fract(q.y-t*.11)-.5));
  return c;
}
void main(){
  uint m=mat.x;float s=float(mat.y);vec3 base=cor.rgb;if(mat.z==9u||mat.z==10u||mat.z==1u&&m==0u)base*=tom.rgb;
  if(linha>0.){
    vec3 L=mix(sombraCor,solCor,.6)*.75+.25;saida=vec4(mix(base*vec3(.22,.17,.27),vec3(.070,.045,.110),.42)*L,0.);
    if(some>0.)saida.a=1.-some;return;
  }
  vec3 n=normalize(wn);float br=0.,gl=cor.a;bool frente=n.z>.5;
  vec3 V=vec3(0.,olho.y,olho.z);float brilho=0.;vec3 extra=vec3(0.);
  if(m==${T.fachada}u){
    uint j=mat.w&15u;float andar=3.2,larg=j==1u?5.4:j==2u?1.6:j==3u?1.25:2.6+.4*float(mat.w>>4);
    vec2 g=vec2(uv.x/larg,uv.y/andar),c=floor(g),q=fract(g);vec2 a=vec2(.17,.24),b=vec2(.83,.82);
    if(j==1u){a=vec2(.0,.30);b=vec2(1.,.80);}else if(j==2u){a=vec2(.035,.07);b=vec2(.965,.97);}else if(j==3u){a=vec2(.26,.10);b=vec2(.80,.92);}else if(j==4u){a=vec2(.12,.13);b=vec2(.88,.80);}
    float w=ret(q,a,b);vec2 r=(q-a)/(b-a);
    vec3 parede=base*(.955+.09*nevoa(uv*vec2(.8,1.7)+s));
    parede*=1.-.16*risca(q.y,.02,.022)-.10*(j<2u?risca(q.x,.5/larg,.4/larg)*0.:0.);
    if(j==3u)parede*=1.+.12*smoothstep(.06,.0,abs(q.x-.10));
    if(j==0u)parede*=1.-.10*step(q.y,.13);
    vec3 v=vidroCeu(n,.25+uv.y*.03);v*=1.-.45*smoothstep(.12,.0,1.-r.y)-.25*smoothstep(.08/larg*2.,.0,r.x);// a janela é funda
    float luz=step(1.-mix(.10,.56,noite),r1(c,s));vec3 ac=janelaAcesa(c,s,r);
    v=mix(v,ac,luz*mix(.30,.92,noite));brilho=w*luz*noite*.42;
    if(j==2u||j==1u){float mm=j==1u?.25:.5;v*=1.-.55*risca(fract(r.x/mm),.5,.03)*(j==1u?1.:.0);v*=1.-.5*risca(r.y,.30,.012);}else v*=1.-.6*risca(r.x,.5,.018)-.35*risca(r.y,.66,.012);
    float peit=ret(q,a+vec2(-.04,-.055),vec2(b.x+.04,a.y));if(j!=2u&&j!=3u)parede=mix(parede,base*1.16+.03,peit);
    if(n.y>.5){base=parede;}else{base=mix(parede,v,w);extra=ac*w*luz*noite*.55;br=w*.35;}
  }else if(m==${T.janela}u){// janela do térreo: vidro com cortina de dia, luz acesa de noite
    float luz=mat.w==1u?1.:step(.28,r1(vec2(s,9.),s));vec3 ac=janelaAcesa(vec2(s,3.),s,uv),v=vidroCeu(n,.35)*(1.-.40*smoothstep(.86,1.,uv.y));
    base=mix(v,ac,luz*mix(.30,.88,noite));brilho=luz*noite*.34;extra=ac*luz*noite*.38;br=.4;
  }else if(m==${T.vidro}u){base=mix(base*.6,vidroCeu(n,.45+uv.y*.08),.62);br=.8;
  }else if(m==${T.asfalto}u){float k=nuvem(wp.xz*.55),g=grao(floor(wp.xz*26.));base*=.90+.16*k+.07*(g-.5);base*=1.-.10*smoothstep(.62,.70,nuvem(wp.xz*.17+9.));br=.10+.35*noite*smoothstep(.5,.75,k);
  }else if(m==${T.ruina}u){// concreto velho: manchas largas, poros, trincas finas e fuligem
    vec3 q=lp+s;float a=nevoa3(q*.9)*.6+nevoa3(q*2.7)*.4,f=abs(nevoa3(q*1.9+a*1.5)-.5);base*=.82+.32*a+.06*(grao(floor((lp.xy+lp.zz*vec2(.7,1.3))*28.))-.5);
    base*=1.-.40*smoothstep(.020,.004,f)*step(.48,a);base=mix(base,base*vec3(.56,.52,.60),smoothstep(.60,.78,nevoa3(q*1.1+9.))*.80);
  }else if(m==${T.calcada}u){vec2 t=vec2(1.2,.6),q=wp.xz/t;q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q)*t;float e=fwidth(wp.x)*.8+.004,b=min(min(f.x,t.x-f.x),min(f.y,t.y-f.y));
    base*=.955+.09*grao(i)+.03*(grao(floor(wp.xz*24.))-.5);base*=mix(.80,1.,smoothstep(.0,.012+e,b));br=.05;
  }else if(m==${T.grama}u){float k=nuvem(wp.xz*.6),f=nevoa(wp.xz*vec2(9.,5.)),g=grao(floor(wp.xz*vec2(15.,8.)));base*=.80+.34*k;base=mix(base,base*vec3(1.20,1.22,.92),smoothstep(.58,.80,f)*.7);base*=.95+.10*g;base=mix(base,base*vec3(.70,.80,.82),smoothstep(.40,.26,f)*.6);
  }else if(m==${T.agua}u){vec2 p=wp.xz;float a=nevoa(p*vec2(.9,1.7)+vec2(tempo*.20,tempo*.13)),b=nevoa(p*vec2(1.3,2.6)-vec2(tempo*.17,-tempo*.22)),k=abs(a-b);
    base=mix(base,mix(ceuBaixo,ceuAlto,.35),.38);base*=.86+.30*a;base+=mix(vec3(.30,.36,.40),vec3(.16,.16,.34),noite)*smoothstep(.045,.0,k)*.8;br=.9;brilho=.05*noite;
  }else if(m==${T.madeira}u){float f=nevoa(vec2(uv.x*2.2,uv.y*26.)),v=floor(uv.y/.18);base*=.86+.18*f+.10*(r1(vec2(v,floor(uv.x/1.4+.5*mod(v,2.))),s)-.5);base*=1.-.22*risca(fract(uv.y/.18),.0,.045);br=.22;
  }else if(m==${T.marmore}u){float k=nuvem(uv*1.1+s),v=abs(nuvem(uv*vec2(1.7,1.1)+k*2.2+s)-.5);base*=.93+.10*k;base=mix(base,gl>.5?vec3(.80,.72,.62):base*.66,smoothstep(.030,.0,v)*.75);br=.65;
  }else if(m==${T.piso}u){float l=.4+float(mat.w)*.1;vec2 q=wp.xz/l,i=floor(q),f=fract(q);float e=fwidth(q.x)*.8+.006,b=min(min(f.x,1.-f.x),min(f.y,1.-f.y));base*=.965+.05*grao(i)+.03*nuvem(wp.xz*1.5);base*=mix(.84,1.,smoothstep(.0,.010+e,b));br=.55;
  }else if(m==${T.tecido}u){float k=nevoa(uv*34.)*.5+nevoa(uv*vec2(70.,24.))*.5;base*=.93+.13*k;
  }else if(m==${T.folha}u){float a=nevoa3(lp*vec3(5.,6.,5.)+s),b=nevoa3(lp*11.+s);float k=a*.65+b*.35;base*=.66+.62*smoothstep(.28,.72,k);base=mix(base,base*vec3(1.18,1.14,.95)+.03,smoothstep(.62,.80,b));
    base*=.74+.34*smoothstep(-.6,.8,n.y);
  }else if(m==${T.felpudo}u){float k=nevoa(wp.xz*vec2(22.,14.)),b=nevoa(wp.xz*vec2(9.,30.)+3.);base*=.72+.42*k+.20*b;
  }else if(m==${T.pelucia}u){float k=nevoa3(lp*40.);base*=.80+.40*k;
  }else if(m==${T.parede}u){// parede de casa: painéis largos com junta fina e rodapé
    float l=float(mat.w)*.1;base*=.975+.05*nuvem(uv*1.3+s);if(l>0.)base*=1.-.13*risca(fract(uv.x/l),.5,.006/l*2.);base*=.90+.10*smoothstep(.0,.9,uv.y);
  }else if(m==${T.faixa}u){float k=nuvem(wp.xz*2.2);base*=.90+.14*k;if(k>.74)base*=.86;
  }else if(m==${T.noturna}u){float a=max(noite,dentro*gl);if(mat.w==1u)a=min(a,gl);base=mix(base*.72+.12,base,a);brilho=a*.9;extra=base*a*1.0;
  }else if(m==${T.neon}u){float a=mix(.72,1.12,max(noite,dentro*.8));saida=vec4(mix(base,vec3(1.),.16+.14*noite)*a,(.35+.6*noite)*max(gl,.35)*mix(1.,.75,dentro));if(some>0.)saida.a=1.-some;return;
  }else if(m==${T.tela}u){vec3 c=telaViva(uv,mat.w,s,base);saida=vec4(c*mix(1.05,1.25,noite),.30+.40*noite);if(some>0.)saida.a=1.-some;return;
  }else if(m==${T.horizonte}u){vec3 c=skyline(uv,float(mat.w)*.1);c+=vec3(.05)*smoothstep(.0,.02,.02-abs(fract(uv.x*1.3+uv.y*.4)-.5)*.2);saida=vec4(c,.10+.14*noite);return;
  }else if(m==${T.viagem}u){saida=vec4(correndo(uv),.08+.12*noite);return;
  }else if(m==${T.letreiro}u){vec4 l=texture(letras,uv);if(l.a<.35)discard;vec3 c=l.rgb*base;float a=mix(.92,1.25,max(noite,dentro*.4));saida=vec4(c*a,(.12+.55*noite)*gl);if(some>0.)saida.a=1.-some;return;
  }else if(m==${T.halo}u){// poça de luz e facho: só soma
    float d=mat.w==1u?smoothstep(1.,.0,uv.y)*smoothstep(1.,.2,abs(uv.x*2.-1.)/(.25+.75*uv.y)):pow(max(0.,1.-length(uv*2.-1.)),1.6);
    if(mat.w==3u){// vidro transparente: um véu claro com reflexos inclinados, somado ao que está atrás
      float f=fract((uv.x*.80+uv.y*.62)*.62);d=.30+.70*smoothstep(.30,.34,f)*smoothstep(.62,.58,f)+.45*smoothstep(.68,.70,f)*smoothstep(.77,.75,f);}
    float a=d*tom.a*(mat.w>=2u?1.:noite)*gl;if(a<.004)discard;saida=vec4(base*(mat.z==9u?vec3(1.):tom.rgb)*a,a*.35);return;
  }
  float k=dot(n,solDir),sm=sombraEm(wp,n);vec4 lm=mapaDeLuz(wp);
  float a=smoothstep(-.03,.10,k)*sm,b=smoothstep(.56,.70,k)*sm;
  vec3 L=mix(sombraCor,solCor,a)+solCor*.09*b;
  L*=.92+.10*n.y;float ao=mix(1.,lm.a,1.-smoothstep(.0,1.3,wp.y));L*=ao;
  float perto=n.y>.6?1.:.72+.28*max(n.z,0.);
  vec3 P=lm.rgb*2.;if(n.y<=.6)P=postes(wp,n);else P*=exp(-max(wp.y-1.2,0.)*.26);
  L+=P*perto;
  vec3 c=base*L+extra;
  vec3 H=normalize(solDir+V);float h=max(dot(n,H),0.);
  if(m==${T.brilho}u||m==${T.roda}u){
    float f=n.y*.62-n.x*.30+n.z*.34;c=mix(c,c*1.18+ceuBaixo*.10,smoothstep(.55,.68,f));c+=(ceuBaixo*.34+P*.25)*smoothstep(.90,.96,h+f*.06)*(.35+.65*sm);
    c+=ceuAlto*.10*pow(1.-max(dot(n,V),0.),3.);
  }else if(m==${T.metal}u){
    float f=n.y*.60-n.x*.36+n.z*.34;c=base*L*mix(.55,1.,smoothstep(-.4,.2,f));c=mix(c,base*L*1.35+ceuBaixo*.12,smoothstep(.30,.44,f));c+=(ceuBaixo*.45+P*.3)*smoothstep(.70,.80,f)*(.4+.6*sm);
  }else if(br>0.){// piso encerado, vidro e água devolvem um pouco do céu e das lâmpadas
    float f=pow(1.-max(dot(n,V),0.),2.);c+=(mix(ceuBaixo,ceuAlto,.4)*(.10+.55*f)*(1.-.55*dentro)+P*.30)*br*.42;c+=solCor*br*.16*smoothstep(.93,.985,h)*sm;
  }
  c=min(c,vec3(.80))+.20*(1.-exp(-max(c-.80,vec3(0.))*3.2));// claro demais perde força sem estourar
  brilho=max(brilho,dot(extra,vec3(.33))*.5);
  saida=vec4(c,clamp(brilho,0.,1.));if(some>0.)saida.a=1.-some;
}`;

// ---------------------------------------------------------------- pessoas
export const M={pano:0,preto:1,couro:2,cabelo:3,metal:4,gema:5,pelo:6,neon:7,pele:11,forro:12,rosto:14,olho:15};
const real=v=>Number(v).toFixed(5),noRosto=homem=>{const p=porteDe(homem);return `vec3(base.x,base.y-${real(p.queixo)},base.z)*${real(1/p.cabeca)}+vec3(0.,${real(p.QUEIXO)},0.)`};
export const genteV=`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in uvec4 aJ;layout(location=3) in vec4 aW;layout(location=4) in vec4 aCor;layout(location=5) in vec2 aUV;
layout(location=6) in vec4 iP;layout(location=7) in vec4 iA;layout(location=8) in vec4 iB;
uniform mat4 vista,projecao;uniform float linha,soSombra;uniform sampler2D ossos,paleta;
out vec3 N,base,wp,wn;out vec4 cor;out vec2 uv;flat out int material;flat out vec4 dado;flat out vec2 fx;
mat4x3 um(int o,int l){vec4 a=texelFetch(ossos,ivec2(o*3,l),0),b=texelFetch(ossos,ivec2(o*3+1,l),0),c=texelFetch(ossos,ivec2(o*3+2,l),0);return mat4x3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z,a.w,b.w,c.w);}
mat4x3 osso(uint i){int o=int(i);mat4x3 a=um(o,int(iA.x));if(iA.z>0.)a=a*(1.-iA.z)+um(o,int(iA.y))*iA.z;return a;}
void main(){
  int m=int(aN.w*127.+.5);material=m&31;int fatia=int(aCor.a*255.+.5);
  mat4x3 B=osso(aJ.x)*aW.x;if(aW.y>0.)B+=osso(aJ.y)*aW.y;if(aW.z>0.)B+=osso(aJ.z)*aW.z;if(aW.w>0.)B+=osso(aJ.w)*aW.w;
  vec3 p=B*vec4(aP,1.),n=normalize(mat3(B)*aN.xyz);p*=iA.w;
  float s=sin(iP.w),k=cos(iP.w);p=vec3(k*p.x+s*p.z,p.y,k*p.z-s*p.x)+iP.xyz;n=vec3(k*n.x+s*n.z,n.y,k*n.z-s*n.x);
  base=aP;wp=p;wn=n;uv=aUV;dado=iB;cor=vec4(aCor.rgb,1.);
  fx=iA.z<0.?vec2(iA.y,-iA.z):vec2(0.);// no combate: x é o clarão de quem levou o golpe, y é quanto já virou pó
  // na sombra, o que já virou pó se recolhe num ponto: a sombra some de baixo para cima junto com o corpo ajoelhado
  if(soSombra>0.&&fx.y>.002){float b=.75+(mix(-.35,1.25,fx.y)-.5)/.42,y=iP.y+(b<.8?b*.45:.36+b-.8)*iA.w;if(p.y<y)p=vec3(iP.x,y,iP.z);}
  if(fatia>0)cor.rgb*=texelFetch(paleta,ivec2(fatia,int(iB.x)),0).rgb*1.25;
  N=mat3(vista)*n;vec4 v=vista*vec4(p,1.);
  if(linha>0.){float e=material==${M.metal}?.55:material==${M.cabelo}?.85:material==${M.olho}||material==${M.forro}||material==${M.neon}?0.:1.;v.xy+=N.xy*linha*e;v.z-=.016;if(e==0.)v=vec4(0.,0.,1e6,1.);}
  gl_Position=projecao*v;
}`;
export const genteF=`
in vec3 N,base,wp,wn;in vec4 cor;in vec2 uv;flat in int material;flat in vec4 dado;flat in vec2 fx;
uniform float linha;uniform mat4 vista;uniform float some;uniform vec4 aura;out vec4 saida;
${RUIDO}${LUZ}
// sorriso (0 a 1) ou, negativo, raiva: a parte quebrada diz quanta e a inteira abre a boca, em décimos
float raiva(float w){return w<0.?fract(-w)/.98:0.;}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 srgb(vec3 c){c=max(c,vec3(0.));return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
  vec3 corF=cor.rgb,c=corF,n=normalize(N);float brasa=0.;
  // o corrompido vencido vira pó de baixo para cima, com a beira acesa
  if(fx.y>.002){float q=nevoa3(wp*vec3(9.,7.,9.)+base*3.)*.62+nevoa3(base*vec3(41.))*.38+.42*(base.y-.75);float d=q-mix(-.35,1.25,fx.y);if(d<0.)discard;brasa=1.-smoothstep(0.,.07,d);}
  if(linha>0.){
    vec3 t=material==${M.pele}||material==${M.rosto}?corF*vec3(.45,.27,.32):mix(vec3(.075,.050,.115),corF*vec3(.22,.15,.24),.55);
    saida=vec4(t*(mix(sombraCor,solCor,.6)*.7+.3),0.);return;
  }
  if(material==${M.olho}){
    // Olho: contorno, íris com degradê e dois brilhos. dado.y fecha a pálpebra; a raiva inclina a
    // sobrancelha e corta o olho por cima, descendo na direção do nariz.
    vec2 p=(uv-.5)*2.;p.x*=sign(base.x);bool homem=dado.z>.5,mau=dado.z>2.5||dado.z<-.5;float pisca=dado.y,ira=raiva(dado.w);
    float cima=.62-.24*p.x*p.x+.08*p.x+ira*(.30*p.x-.16),lash=p.y-cima,sob=abs(p.y-(homem?.83-.11*p.x*p.x+.10*p.x:.88-.25*p.x*p.x-.045*p.x)-ira*(.38*p.x-(homem?.13:.10)));
    vec3 tinta=vec3(.16,.085,.10),iris=corF;
    if(sob<(homem?.066:.040)*(1.+.45*ira)&&p.x<.64&&p.x>-.64-.14*ira)c=tinta*1.5;
    else if(pisca>.90){if(abs(lash+.68-.48*p.x*p.x)>.065||abs(p.x)>.74)discard;c=tinta;}
    else if(ira>.05&&lash>.115)discard;
    else{
      p.y=(p.y+.058)/(1.-pisca*.98);float fora=length(vec2(p.x*1.23,p.y*1.33));
      if(fora>1.&&(homem||!(abs(lash)<.095&&abs(p.x)<.92&&pisca<.1)))discard;
      float ir=length(vec2((p.x+.035)*1.62,p.y*1.18));c=vec3(1.,.965,.95)*mix(1.,.84,smoothstep(.1,.62,p.y));
      if(ir<1.){
        c=mix(iris*.42,iris*1.35+vec3(.10,.07,.0),smoothstep(.35,-.85,p.y));c+=iris*.35*smoothstep(.35,.0,length(p-vec2(.0,-.42)));
        if(dado.z>1.5){float o=length(vec2((p.x+.035)*2.5,(p.y+.06)*1.75));c=mix(c,vec3(1.,.70,.16)*mix(.72,1.12,smoothstep(.35,-.55,p.y)),1.-smoothstep(.62,1.12,o));if(length(vec2((p.x+.035)*5.2,p.y*3.3))<1.)c=vec3(.035,.115,.095);}
        else if(length(vec2((p.x+.035)*2.7,p.y*2.0))<1.)c=iris*.16;if(ir>.88)c=iris*.26;
        if(length((p-vec2(-.21*sign(base.x),.255))*vec2(.80,1.))<.15||length(p-vec2(.21*sign(base.x),-.36))<.075)c=vec3(1.);
      }
      if((fora>.86&&p.y>-.16)||p.y>cima||fora>1.)c=tinta*.75;
    }
    if(mau&&pisca<.9){// olho de corrompido: fundo escuro, íris acesa e a pupila em fenda
      float ir=length(vec2((p.x+.035)*1.75,p.y*1.45)),q=length(vec2(p.x*1.23,p.y*1.33));
      if((q<.86||ir<1.)&&lash<.02){c=mix(vec3(.10,.07,.12),vec3(.20,.12,.20),smoothstep(-.6,.6,p.y));float a=1.-smoothstep(.62,1.05,ir);c=mix(c,corF,a);if(length(vec2((p.x+.035)*6.,p.y*2.1))<1.)c=corF*.12;else if(ir<.42)c=mix(c,vec3(1.),.45);
        saida=vec4(mix(c,vec3(1.),fx.x*.8),a*.75);return;}
    }
    vec3 L=mix(sombraCor,solCor,.75)*.8+.2+postes(wp,vec3(0.,0.,1.))*.6;c*=min(L,vec3(1.08));c+=aura.rgb*aura.a*.12;saida=vec4(mix(c,vec3(1.),fx.x),.4*fx.x);if(some>0.)saida.a=1.-some*.55;return;
  }
  vec3 Ls=normalize(mat3(vista)*solDir),H=normalize(Ls+vec3(0.,0.,1.));
  float sm=sombraEm(wp,normalize(wn)),l=dot(n,Ls);l=mix(min(l,-.30+.18*l),l,sm);
  float h=max(dot(n,H),0.)*mix(.6,1.,sm),beira=pow(clamp(1.-abs(n.z),0.,1.),2.5);
  float pin=nevoa3(base*vec3(21.,13.,21.))*.62+nevoa3(base*vec3(52.,30.,52.))*.38-.5;
  if(material==${M.pele}||material==${M.rosto}){
    vec3 g=lin(corF);c=g*mix(vec3(.56,.36,.44),vec3(.82,.65,.62),smoothstep(-.48,.05,l));c=mix(c,g*vec3(1.,.98,.99),smoothstep(.02,.13,l));c=mix(c,g*vec3(1.08,1.13,1.15),smoothstep(.40,.87,l));
    c+=.05*pow(h,18.);c=srgb(c);bool homem=dado.z>.5,mau=dado.z>2.5||dado.z<-.5;
    if(mau){// pele cinza de morto-vivo, com rachaduras escuras
      c=mix(vec3(dot(c,vec3(.33))),c,.72);float v=abs(nevoa3(base*vec3(15.,9.,15.))-.5),v2=abs(nevoa3(base*vec3(31.,17.,31.)+7.)-.5);c=mix(c,vec3(.150,.105,.175),.62*(1.-smoothstep(.004,.030,v))*smoothstep(.40,.62,nevoa3(base*6.+3.))+.25*(1.-smoothstep(.0,.025,v2)));}
    if(material==${M.rosto}){
      // o rosto foi desenhado no tamanho do molde (veja corpo/porte.mjs)
      vec3 f=homem?${noRosto(true)}:${noRosto(false)};vec2 p=vec2(abs(f.x),f.y-1.29);float ira=raiva(dado.w),ri=max(dado.w,0.);float cora=length((p-vec2(.122,-.046))/vec2(.056,.028));
      if(mau){float o=length((p-vec2(.088,.004))/vec2(.074,.072));c=mix(c,vec3(.17,.11,.19),.62*(1.-smoothstep(.45,1.,o))*step(.05,f.z));}
      else c=mix(c,vec3(.97,.44,.43)*mix(.75,1.,smoothstep(-.3,.3,l)),(homem?.16+.26*ira:.36)*(1.-smoothstep(0.,1.,cora))*step(.10,f.z));
      float or=length((p-vec2(.21,-.002))/vec2(.024,.041));c=mix(c,corF*vec3(.80,.52,.50),.6*(1.-smoothstep(.48,1.,or))*step(.022,f.z));
      if(mau){if(f.z>.090){// sorriso largo de dentes à mostra, que sobe pelas bochechas
        float x=abs(f.x),w=.092,m=f.y-1.200-2.7*x*x-1.1*x*x*x*9.,a=(.011+.017*ri)*sqrt(max(0.,1.-(x/w)*(x/w)));
        if(x<w&&abs(m)<a+.0045){c=vec3(.085,.035,.060);if(abs(m)<a){float d=abs(fract(f.x*58.+.5)-.5);c=mix(vec3(.80,.78,.74),vec3(.95,.94,.90),smoothstep(-.01,.012,m));if(d>.42||abs(m)<.0014+.004*ri*ri)c=vec3(.16,.07,.10);}}
        else if(abs(x-w)<.010&&abs(m)<.010)c=mix(c,vec3(.13,.07,.12),.7);}
      }else if(ira>.02&&f.z>.120){// boca de bravo: cantos para baixo; no grito, aberta, com dentes em cima e a língua
        float g=floor(-dado.w)*.1,x=abs(f.x),w=mix(.019+.006*ira,.041,g),k=sqrt(max(0.,1.-(x/w)*(x/w))),m=f.y-1.212+6.*x*x*ira*(1.-g),t=.0030+.011*g*k,b=-(.0030+.037*g*k);
        if(x<w&&m<t&&m>b)c=g<.08?vec3(.45,.15,.16):m>t-.0034||m<b+.0034||x>w-.0040?vec3(.27,.08,.10):g>.25&&m>t-.0125?vec3(.97,.95,.93):length(vec2(f.x,(m-b-.002)*1.5))<.020?vec3(.90,.45,.43):vec3(.43,.10,.13);
      }else if(f.z>.146){float b=length(vec2(f.x*1.25,(f.y-1.214-(homem?3.:7.)*f.x*f.x*(1.-ri)+.4*ri*(f.x*f.x*6.-.010))*mix(8.,2.6,ri)));c=mix(c,vec3(.45,.15,.16),1.-smoothstep(mix(.016,.020,ri),mix(.024,.026,ri),b));}
    }else{float q=base.y-(homem?${real(porteDe(true).queixo)}:${real(porteDe(false).queixo)});c*=1.-.20*smoothstep(-.085,-.010,q)*step(abs(base.x),.075);}// sombra do queixo no pescoço
  }else if(material==${M.preto}){
    float lado=sign(base.x),a1=base.x*lado*.55+base.y*.83,a2=base.y*.55-base.x*lado*.83,r=nevoa3(vec3(a2*46.,a1*9.,base.z*17.))*.72+nevoa3(vec3(a2*90.,a1*20.,base.z*30.))*.28,k=l+pin*.30;
    vec3 claro=c*1.35+vec3(.030,.025,.048);c=mix(c*.52,c,smoothstep(-.35,.05,k));c=mix(c,claro,smoothstep(.30,.62,k)*.8);
    c+=vec3(.150,.118,.215)*smoothstep(.655,.70,r)*smoothstep(.10,.55,l)*.6;c+=vec3(.300,.235,.450)*beira*smoothstep(-.35,.35,l+.25)*.7;
  }else if(material==${M.couro}){
    c*=mix(vec3(.50,.45,.60),vec3(1.),smoothstep(-.35,.25,l+pin*.1));c+=(vec3(.10)+corF*.35)*smoothstep(.55,.70,h)*.6;c+=vec3(.34,.32,.40)*smoothstep(.945,.985,h+pin*.10);c+=vec3(.16,.13,.24)*beira;
  }else if(material==${M.cabelo}){
    float fio=sin(uv.x*25.13+pin*3.)*.5+sin(uv.x*50.3+uv.y*4.+pin*5.)*.4,k=l*.95-.06+fio*.24+pin*.20;
    vec3 fundo=c*vec3(.40,.30,.44)+vec3(.012,.0,.024),luz=c*1.20+vec3(.055,.035,.045);
    c=mix(fundo,corF*.88,smoothstep(-.40,.02,k));c=mix(c,luz,smoothstep(.22,.55,k));
    float faixa=n.y*.86+n.z*.34-.80+fio*.07;c=mix(c,corF*1.35+mix(vec3(.155,.185,.190),vec3(.24,.18,.20),smoothstep(.0,.03,corF.r-corF.g)),smoothstep(.10,.03,abs(faixa))*smoothstep(-.15,.35,l)*.66);c+=corF*.55*beira*smoothstep(-.2,.5,l+.2);
  }else if(material==${M.metal}){
    float k=n.y*.62-n.x*.36+n.z*.30+pin*.16;c=mix(corF*.26,corF*.72,smoothstep(-.45,-.05,k));c=mix(c,corF*1.18,smoothstep(.25,.42,k));c+=vec3(.62,.62,.66)*smoothstep(.66,.76,k);
  }else if(material==${M.neon}){float g=aura.a*.5;saida=vec4(mix(mix(corF,vec3(1.),.25)*mix(.85,1.15,noite)+aura.rgb*g*.5,vec3(1.),fx.x*.7),min(1.,.25+.55*noite+g));if(some>0.)saida.a=1.-some*.5;return;
  }else{
    float k=l+pin*(material==${M.pelo}?.55:.26);vec3 s=c*vec3(.585,.530,.725),m=c*vec3(.800,.755,.900);
    c=mix(s,m,smoothstep(-.32,.02,k));c=mix(c,corF*vec3(.955,.94,.985),smoothstep(.16,.42,k));c=mix(c,corF,smoothstep(.50,.72,k));
    c+=vec3(.05,.045,.03)*smoothstep(.62,.95,k);c+=vec3(.10,.085,.16)*beira*smoothstep(-.3,.3,-l)*.8;if(material==${M.forro})c*=.55;
  }
  // O sol já está na pintura; aqui entram a cor da hora e os postes.
  vec3 clima=mix(sombraCor*1.45,solCor,smoothstep(-.4,.2,l)*.55+.45);
  vec3 P=postes(wp,normalize(wn));c=c*min(clima,vec3(1.12))+corF*P*.62+P*beira*.25;
  c+=corF*vec3(.30,.23,.20)*noite*(material==${M.pele}||material==${M.rosto}?1.:.55)+vec3(.20,.16,.34)*beira*noite*.5;// à noite ninguém some no escuro
  // perto de lâmpada forte, pele e roupa clara chegam só até a própria cor: não viram um borrão branco
  bool p=material==${M.pele}||material==${M.rosto};float claro=p?1.:material==${M.preto}||material==${M.cabelo}||material==${M.metal}||material==${M.couro}?0.:smoothstep(.45,.80,max(corF.r,max(corF.g,corF.b)));
  if(claro>0.){float j=p?.88:.92,t=p?1.035:1.06;vec3 x=c/max(corF,vec3(.05));c=mix(c,corF*(min(x,vec3(j))+(t-j)*(1.-exp(-max(x-j,vec3(0.))/(t-j)))),claro);}
  // poder aceso: a beira do corpo ganha a cor dele; golpe: o corpo inteiro clareia por um instante
  float g=0.;if(aura.a>0.){float r=pow(clamp(1.-abs(n.z),0.,1.),1.6)*aura.a;c+=aura.rgb*(r*1.15+.10*aura.a);g=r*.55;}
  c=mix(c,vec3(1.),fx.x*.78);g=max(g,fx.x*.45);if(brasa>0.){c=mix(c,vec3(.80,.36,1.),brasa);g=max(g,brasa);}
  saida=vec4(c,g);if(some>0.)saida.a=clamp(1.-some+pow(clamp(1.-abs(n.z),0.,1.),2.)*.55,0.,1.);
}`;

// ---------------------------------------------------------------- tela final
export const telaV='out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
// corte: quando a cena é desenhada menor, ela ocupa só um canto da tela dela (escala em xy, limite de leitura em zw).
export const claraoF='in vec2 uv;uniform sampler2D cena;uniform vec2 e;uniform vec4 corte;out vec4 s;void main(){vec4 a=vec4(0.);for(int i=0;i<4;i++){vec4 c=texture(cena,min(uv*corte.xy+e*(vec2(i&1,i>>1)*2.-1.),corte.zw));float k=c.a+max(0.,max(c.r,max(c.g,c.b))-1.02)*.5;a.rgb+=c.rgb*k;}s=vec4(a.rgb*.25,1.);}';
export const borraF='in vec2 uv;uniform sampler2D cena;uniform vec2 e;out vec4 s;void main(){vec3 c=texture(cena,uv).rgb*.227;c+=(texture(cena,uv+e*1.384).rgb+texture(cena,uv-e*1.384).rgb)*.316;c+=(texture(cena,uv+e*3.230).rgb+texture(cena,uv-e*3.230).rgb)*.0703;s=vec4(c,1.);}';
export const fimF=`in vec2 uv;uniform sampler2D cena,b1,b2;uniform float forca,vinheta,cinza;uniform vec4 corte;out vec4 s;
void main(){
  vec3 c=texture(cena,min(uv*corte.xy,corte.zw)).rgb;if(forca>0.){vec3 b=texture(b1,uv).rgb*.75+texture(b2,uv).rgb*1.0;c=c+b*forca*(1.-.35*c);}
  vec2 q=uv-.5;c*=1.-vinheta*smoothstep(.32,.85,length(q*vec2(1.05,1.)));
  float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.16);
  s=vec4(c,1.);
}`;
