// O que fica salvo no aparelho: lugar, roupa, hora, história e ajustes. Um lugar só.
const CHAVE='project-horizon-1',ROUPAS=['horizonte','neon','moletom','pijama'];
// etapa: em que parte da história o jogo está (a lista fica em roteiro.mjs)
// quem: quem a gente controla agora. outro: onde ficou a outra pessoa.
export const novo=()=>({v:1,comecou:false,cena:'quarto',x:null,z:null,g:0,roupa:'pijama',hora:7,dia:1,som:{m:.55,e:.8},qualidade:'auto',zoom:0,viu:{},quem:'rachel',etapa:'acordar',cafe:null,moto:{cena:'garagem',x:null,z:null,g:0},outro:null,cartas:0});
export function ler(){
  try{
    const d=JSON.parse(localStorage.getItem(CHAVE));
    if(d?.v===1){
      const e={...novo(),...d};if(!ROUPAS.includes(e.roupa))e.roupa='neon';/* essa roupa mudou de nome */
      if(!['auto',0,1,2,3].includes(e.qualidade))e.qualidade='auto';
      if(d.comecou&&!d.etapa)e.etapa=e.roupa==='pijama'?'vestir':'cafe';/* partida de antes da história nova */
      return e;
    }
  }catch{}
  return novo();
}
export function gravar(e){try{localStorage.setItem(CHAVE,JSON.stringify(e));return true}catch{return false}}
