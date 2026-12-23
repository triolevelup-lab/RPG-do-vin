// Coisas pequenas que acompanham quem a gente controla: xícara, celular, setinha e poeira.
import {T} from './obra.mjs';
const TAU=Math.PI*2,LOUCA=[.97,.95,1],ROXO=[.62,.40,.92];
export const miudezas={
  poeira(o){o.bola(0,0,0,.075,.065,.075,{cor:[1,1,1],parte:9,lados:9,voltas:6,linha:0})},
  xicara(o){// parte 1: a "fase" inclina a xícara na hora do gole
    const p={parte:1,tipo:T.brilho};
    o.torno(0,0,0,[[0,.022],[.006,.026],[.014,.027],[.030,.040],[.062,.048],[.066,.049],[.066,.044],[.050,.040]],{...p,cor:LOUCA,lados:16,fecha:false,linha:.7});
    o.torno(0,.030,0,[[0,.0405],[.010,.0445]],{...p,cor:ROXO,lados:16,fecha:false,linha:0});
    o.tubo(Array.from({length:8},(_,i)=>{const g=-1.25+i/7*2.5;return [.043+Math.cos(g)*.020,.036+Math.sin(g)*.020,0]}),.0065,{...p,cor:LOUCA,lados:6});
    o.torno(0,.002,0,[[0,.001],[.001,.024]],{...p,cor:LOUCA,lados:12,fecha:false,linha:0});
  },
  cafeDentro(o){o.torno(0,0,0,[[0,.041],[.002,.041]],{parte:1,cor:[.30,.17,.12],tipo:T.brilho,lados:14,linha:0,topo:{cor:[.42,.25,.16]}})},
  celular(o){// a tela olha para trás (−Z), que é para o rosto de quem segura
    const p={parte:1};o.caixa(0,-.070,0,.074,.142,.012,{...p,cor:[.10,.09,.15],tipo:T.brilho,ch:.004,sem:''});
    o.facetas([{p:[[.032,-.063,-.0068],[-.032,-.063,-.0068],[-.032,.065,-.0068],[.032,.065,-.0068]],uv:[[0,0],[1,0],[1,1],[0,1]]}],{...p,tipo:T.tela,x:3,s:7,cor:[.62,.80,1],linha:0});
    // moldura acesa: de longe é ela que diz "isto é um celular ligado"
    for(const s of [-1,1]){o.caixa(s*.0345,-.066,-.0062,.004,.134,.003,{...p,cor:[.55,.86,1],tipo:T.neon,b:.9,sem:'',linha:0});o.caixa(0,s>0?.0655:-.0675,-.0062,.069,.004,.003,{...p,cor:[.55,.86,1],tipo:T.neon,b:.9,sem:'',linha:0})}
    o.caixa(-.020,.040,.0065,.022,.022,.004,{...p,cor:[.20,.18,.28],tipo:T.metal,sem:'n'});o.caixa(0,-.006,.0064,.018,.018,.002,{...p,cor:[.46,1,.78],tipo:T.neon,b:.6,sem:'n',linha:0});
  },
  setinha(o){// aponta para +Z
    const f=[[0,.17],[.115,.015],[.045,.015],[.045,-.12],[-.045,-.12],[-.045,.015],[-.115,.015]];
    o.prisma(f,-.022,.044,{cor:[1,.84,.36],tipo:T.noturna,b:.8,linha:1,topo:{cor:[1,.93,.60],tipo:T.noturna,b:.9}});
  }
};
export const opcoesDasMiudezas={poeira:{semSombra:true,semLinha:true},cafeDentro:{semSombra:true,semLinha:true},setinha:{semSombra:true}};
