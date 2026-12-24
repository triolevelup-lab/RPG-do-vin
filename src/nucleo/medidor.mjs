// Medidor de desempenho: um texto pequeno no pé da tela, desligado até alguém ligar nas Configurações. Diz quantos
// quadros saem por segundo, quanto disso é conta do jogo, o pior quadro dos últimos 10 segundos, de quem foi a
// demora e o que acontecia. É para achar engasgo no aparelho de verdade; desligado, nada disto roda.
const TARDE=25,SEM_NOME=/^(passo|fala|clique|volta|tecla)/;
export function medidor(R,som){
  const toca=som.tocar,P=new Float64Array(10),nomes=Array(10).fill('');
  let caixa=null,placa='',vez=0,quadros=0,soma=0,conta=0,tempo=0,segundo=0,ultimo='',quando=-9e9;
  const virgula=v=>v.toFixed(1).replace('.',',');
  // o último som diz o que acontecia: pulo, soco, explosão
  const anota=n=>{if(!SEM_NOME.test(n)){ultimo=n;quando=performance.now()}toca(n)};
  function escreve(nivel,escala){
    let p=0;for(let i=1;i<10;i++)if(P[i]>P[p])p=i;const {width:w,height:h}=R.gl.canvas;
    caixa.textContent=`${Math.round(quadros*1000/soma)} fps · conta ${virgula(conta/quadros)} ms\npior ${virgula(P[p])} ms${nomes[p]}\n${Math.round(w*escala)}×${Math.round(h*escala)} · imagem ${nivel} · ${placa}`;
  }
  return {
    ligar(sim){
      if(!!sim===!!caixa)return;som.tocar=sim?anota:toca;if(!sim){caixa.remove();caixa=null;return}
      const g=R.gl,e=g.getExtension('WEBGL_debug_renderer_info'),nome=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');
      placa=(/^ANGLE \([^,]*, ([^,]*)/.exec(nome)?.[1]??nome).replace(/^Vulkan [\d.]+ \(/,'').slice(0,20)+(/vulkan/i.test(nome)?' vk':'');P.fill(0);quadros=soma=conta=tempo=segundo=vez=0;
      caixa=document.createElement('div');caixa.id='medidor';document.getElementById('hud').after(caixa);
    },
    // d: quanto demorou o quadro. js: quanto disso foi conta do jogo. Os dois em milésimos
    quadro(d,js,nivel,escala){
      if(!caixa||!(d>0&&d<3000))return;quadros++;soma+=d;conta+=js;tempo+=d;segundo+=d;
      if(segundo>1000){segundo=0;vez=(vez+1)%10;P[vez]=0;nomes[vez]=''}
      if(d>P[vez]){P[vez]=d;nomes[vez]=d<TARDE?'':` (${js>d*.55?'conta':'placa'}${performance.now()-quando<d+350?', '+ultimo:''})`}
      if(tempo>500){tempo=0;escreve(nivel,escala);quadros=soma=conta=0}
    }
  };
}
