// Tudo que aparece por cima do jogo: relógio, falas, janelas, carregamento e menu.
import {tocavel} from './controles.mjs';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const svg=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' fill='none' stroke='#000' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
const icones={mao:svg("<path d='M15 25V11a3 3 0 0 1 6 0v11M21 21V8a3 3 0 0 1 6 0v13M27 21V11a3 3 0 0 1 6 0v14M33 24v-6a3 3 0 0 1 6 0v11c0 9-5 14-13 14-7 0-10-3-13-9l-5-9c-1-3 3-5 5-2l4 5'/>"),
  fala:svg("<path d='M8 10h32v22H23l-9 8v-8H8z'/><path d='M16 19h16M16 25h10'/>"),porta:svg("<path d='M12 42V7h24v35M6 42h36'/><path d='M29 24v3'/>"),onibus:svg("<path d='M8 9h32v26H8zM8 24h32M24 9v15'/><path d='M14 35v5M34 35v5M14 30h1M33 30h1'/>"),senta:svg("<path d='M14 8v18h18v14M14 26v14'/>"),
  pulo:svg("<path d='M24 31V9M14 18L24 8l10 10'/><path d='M10 40c4-4 8-4 14-4s10 0 14 4'/>"),xicara:svg("<path d='M9 17h24v11a11 11 0 0 1-11 11h-2A11 11 0 0 1 9 28z'/><path d='M33 20h3a5 5 0 0 1 0 11h-4M17 11V7M25 11V6'/>"),
  moto:svg("<circle cx='11' cy='32' r='7'/><circle cx='37' cy='32' r='7'/><path d='M11 32l8-11h12l6 11M31 21l-3-7h6M19 21l-4-4h-4'/>")};
export function interface_(som){
  const ui={},hud=$('hud');$('bPulo').querySelector('i').style.setProperty('--ic',icones.pulo);$('bBeber').querySelector('i').style.setProperty('--ic',icones.xicara);let falando=null,avisoT=0,lugarT=0,janela=null,ultimoMin=-1,narrando=null;
  ui.mostrarHud=v=>{hud.hidden=!v};
  ui.relogio=(h,dia)=>{const m=Math.floor(h*60/5)*5;if(m===ultimoMin)return;ultimoMin=m;const H=Math.floor(m/60)%24;$('relogio').querySelector('b').textContent=String(H).padStart(2,'0')+':'+String(m%60).padStart(2,'0');$('relogio').querySelector('span').textContent='Dia '+dia;$('relogio').classList.toggle('noite',H<6||H>=18)};
  ui.lugar=(a,b='')=>{const l=$('lugar');l.querySelector('b').textContent=a;l.querySelector('span').textContent=b;l.classList.add('vivo');clearTimeout(lugarT);lugarT=setTimeout(()=>l.classList.remove('vivo'),3200)};
  ui.objetivo=t=>{const o=$('objetivo');o.textContent=t;o.hidden=!t};
  // O aviso espera a conversa acabar: os dois nunca disputam a tela, e o tempo dele só corre quando dá para ler.
  // Um aviso novo toma o lugar do que estava; com "depois" ele espera a vez.
  const naFila=[];ui.aviso=(t,ms=2600,depois=false)=>{const a=$('aviso');if(depois&&avisoT){naFila.push([t,ms]);return}clearInterval(avisoT);avisoT=0;a.hidden=true;if(!t)return;
    const ver=()=>{if(falando||performance.now()-(ui.fechou??-999)<260){a.hidden=true;return}if(a.hidden){a.textContent=t;a.hidden=false}ms-=100;if(ms<=0){clearInterval(avisoT);avisoT=0;a.hidden=true;if(naFila.length)ui.aviso(...naFila.shift())}};avisoT=setInterval(ver,100);ver()};
  let ultimaAcao='';ui.acao=(nome,icone='mao')=>{const k=nome?nome+icone:'';if(k===ultimaAcao)return;ultimaAcao=k;const b=$('bAcao');if(!nome){b.hidden=true;return}b.querySelector('span').textContent=nome;b.querySelector('i').style.setProperty('--ic',icones[icone]??icones.mao);b.hidden=false;b.setAttribute('aria-label',nome)};
  // Fala: letra por letra; um toque completa, outro continua.
  ui.falar=(quem,texto,{opcoes,aoFalar,solta=false}={})=>new Promise(ok=>{
    const f=$('fala'),p=f.querySelector('p'),op=f.querySelector('.opcoes'),em=f.querySelector('em');f.querySelector('b').textContent=quem??'';p.textContent='';op.textContent='';f.hidden=false;hud.classList.add('falando');em.hidden=!!opcoes||solta;
    let i=0,feito=false;const T=[...texto];aoFalar?.(T.length*.032);
    const fim=()=>{feito=true;clearInterval(t);p.textContent=texto;if(opcoes)for(const [n,o] of opcoes.entries()){const b=el('button','bt'+(n?'':' forte'),o);tocavel(b,e=>{e.stopPropagation();som.tocar('clique');sair(n)});op.append(b);if(!n)b.focus({preventScroll:true})}};
    const t=setInterval(()=>{i++;p.textContent=T.slice(0,i).join('');if(i%3===0&&T[i-1]!==' ')som.tocar('fala');if(i>=T.length)fim()},26);
    const sair=v=>{clearInterval(t);falando=null;ui.fechou=performance.now();f.hidden=true;hud.classList.remove('falando');ok(v)};
    falando={avanca(){if(!feito)fim();else if(!opcoes){som.tocar('clique');sair(0)}},fecha:()=>sair(-1),em:performance.now()};
  });
  tocavel($('fala'),()=>falando?.avanca());
  ui.avancar=()=>{if(narrando){narrando();return true}if(falando){if(performance.now()-falando.em>120)falando.avanca();return true}return false};
  Object.defineProperties(ui,{ocupada:{get:()=>!!falando||!!janela},falando:{get:()=>!!falando},janelaAberta:{get:()=>!!janela}});
  ui.cartao=async(cima,titulo,ms=2300)=>{const c=$('cartao');c.querySelector('small').textContent=cima;c.querySelector('h2').textContent=titulo;c.style.opacity=1;c.hidden=false;await espera(ms);c.style.opacity=0;await espera(800);c.hidden=true};
  // Tela de carregar com imagem: o narrador conta onde estamos enquanto o próximo mapa fica pronto. Cada
  // toque completa ou passa uma frase; "passou" chega quando a última foi lida, "vai" enche a barrinha.
  tocavel($('quadro'),()=>narrando?.());
  ui.narrar=({arte,falas,quem='Narrador',foco})=>{
    const q=$('quadro'),p=q.querySelector('p'),em=q.querySelector('em'),barra=q.querySelector('.barra'),img=q.querySelector('img'),caixa=q.querySelector('.narra');let n=0,i=0,t=0,pronta=false,ok;
    img.src=arte;if(foco)img.style.setProperty('--foco',foco);q.querySelector('b').textContent=quem;p.textContent='';em.textContent='';caixa.hidden=true;barra.style.opacity=1;barra.firstElementChild.style.width='0';q.style.opacity=1;q.hidden=false;
    const T=()=>[...falas[n]],dica=()=>{em.textContent=i<T().length?'':n<falas.length-1||pronta?'toque para continuar':'preparando...'};
    const escreve=()=>{i=0;clearInterval(t);dica();t=setInterval(()=>{i++;p.textContent=T().slice(0,i).join('');if(i%3===0&&T()[i-1]!==' ')som.tocar('fala');if(i>=T().length){clearInterval(t);dica()}},30)};
    return {passou:new Promise(r=>ok=r),imagem:()=>img.decode?.().catch(()=>{}),
      comeca(){caixa.hidden=false;escreve();narrando=()=>{if(i<T().length){clearInterval(t);i=T().length;p.textContent=falas[n];dica();return}som.tocar('clique');if(n<falas.length-1){n++;escreve()}else{narrando=null;em.textContent=pronta?'':'preparando...';ok()}}},
      vai(k){barra.firstElementChild.style.width=Math.round(k*100)+'%';if(k>=1){pronta=true;barra.style.opacity=0;dica();if(!narrando)em.textContent=''}},
      async fim(){narrando=null;clearInterval(t);q.style.opacity=0;await espera(620);q.hidden=true;img.removeAttribute('src')}};
  };
  // Janela genérica. montar(caixa,fechar) desenha o conteúdo.
  ui.abrir=(titulo,montar,{larga}={})=>new Promise(ok=>{
    const j=$('janela'),c=el('div','caixa'),h=el('header'),x=el('button','fecha','✕');x.setAttribute('aria-label','Fechar');h.append(el('h3','',titulo),x);c.append(h);if(larga)c.style.width=larga;j.textContent='';j.append(c);j.hidden=false;som.tocar('clique');
    const fechar=v=>{if(!janela)return;janela=null;ui.fechou=performance.now();j.hidden=true;som.tocar('volta');ok(v)};janela={fechar};x.onclick=()=>fechar();j.onclick=e=>{if(e.target===j)fechar()};montar(c,fechar);
  });
  ui.fecharJanela=()=>{if(janela){janela.fechar();return true}return false};
  const G=$('carga'),dicas=['Segure e puxe o lado esquerdo da tela para andar. Puxe até o fim para correr.','Com dois dedos você aproxima e afasta a câmera.','Os carros param quando alguém pisa na faixa.','À noite, vale a pena olhar a cidade do parque.','O ponto de ônibus leva você para a outra cidade.','O trem do metrô passa de três em três minutos.','No trem, sente-se para abrir o mapa das cidades.','A escada do metrô desce da rua direto para a estação.','A moto anda duas vezes mais rápido do que correr.','Segure o botão do café para tomar tudo de uma vez.','O botão de pulo também funciona correndo.','No guarda-roupa do quarto dá para trocar de roupa.','Nas lojas de armas você pode olhar cada peça de perto.'];
  ui.novaDica=t=>{if(!dicas.includes(t))dicas.push(t)};
  ui.carregar=(titulo,comLogo=false,dica='',cima='')=>{G.querySelector('h3').textContent=titulo;G.querySelector('small').textContent=cima;const i=G.querySelector('img');i.hidden=!comLogo;if(comLogo)i.src=globalThis.ARTE?.logo??'';G.querySelector('p').textContent=dica||dicas[Math.floor(Math.random()*dicas.length)];G.querySelector('.barra i').style.width='0';G.style.opacity=1;G.hidden=false;return {vai:async k=>{G.querySelector('.barra i').style.width=Math.round(k*100)+'%';await quadroLivre()},fim:async()=>{G.querySelector('.barra i').style.width='100%';await espera(260);G.style.opacity=0;await espera(330);G.hidden=true}}};
  ui.escuro=async(v,ms=200,cor)=>{const e=$('escuro');e.style.background=cor??'#07051a';e.style.transition=`opacity ${ms}ms`;e.style.opacity=v;await espera(ms+20)};
  ui.menu=(itens)=>new Promise(ok=>{const m=$('menu');m.textContent='';m.style.backgroundImage=globalThis.ARTE?`url(${ARTE.menu})`:'';const g=el('img');g.src=globalThis.ARTE?.logo??'';g.alt='Project Horizon: Echoes of Tomorrow';const L=el('div','itens');for(const [id,nome,forte] of itens){const b=el('button','bt'+(forte?' forte':''),nome);b.onclick=()=>{ok(id);som.ligar();som.tocar('clique')};L.append(b)}m.append(g,L);m.style.opacity=1;m.hidden=false});
  ui.fecharMenu=async()=>{const m=$('menu');m.style.opacity=0;await espera(500);m.hidden=true;m.style.backgroundImage=''};
  ui.el=el;return ui;
}
export const espera=ms=>new Promise(r=>setTimeout(r,ms));
export const quadroLivre=()=>new Promise(r=>{let f=false;const v=()=>{if(!f){f=true;r()}};requestAnimationFrame(()=>setTimeout(v,0));setTimeout(v,120)});
