// O que fica salvo no aparelho: lugar, roupa, hora, história e ajustes. Um lugar só.
const CHAVE='project-horizon-1',ROUPAS=['horizonte','neon','moletom','pijama'];
// etapa: em que parte da história o jogo está (a lista fica em roteiro.mjs)
// quem: quem a história está seguindo. outro: onde ficou a outra pessoa.
export const novo=()=>({v:1,comecou:false,cena:'quarto',x:null,z:null,g:0,roupa:'pijama',hora:7,dia:1,som:{m:.55,e:.8},qualidade:'auto',medidor:false,zoom:0,viu:{},quem:'rachel',etapa:'acordar',cafe:null,moto:{cena:'garagem',x:null,z:null,g:0},outro:null,cartas:0});
export function ler(){
  try{
    const d=JSON.parse(localStorage.getItem(CHAVE));
    if(d?.v===1){
      const e={...novo(),...d};if(!ROUPAS.includes(e.roupa))e.roupa='neon';/* essa roupa mudou de nome */
      if(!['auto',0,1,2,3].includes(e.qualidade))e.qualidade='auto';
      if(d.comecou&&!d.etapa)e.etapa=e.roupa==='pijama'?'vestir':'cafe';/* partida de antes da história nova */
      if(e.quem==='rachel'&&e.outro?.quem==='makoto'){/* dava para voltar para a Rachel no menu; a história já é dele */
        const m=e.outro;e.outro={quem:'rachel',etapa:'livre',cafe:null,cena:e.cena,x:e.x,z:e.z,g:e.g};Object.assign(e,{quem:'makoto',etapa:m.etapa,cafe:m.cafe??null,cena:m.cena,x:m.x,z:m.z,g:m.g,montada:false});
      }
      if(e.etapa==='luta'&&e.viu.venceu){e.etapa='livre';e.viu.luta=true}/* venceu, e o jogo fechou na conversa do fim */
      if(e.quem==='makoto'&&e.etapa==='livre'){
        if(!e.viu.familia)e.etapa='casa';/* partida de antes de ele ter casa */
        else if(!e.viu.luta){e.etapa='sofa';if(e.hora>=5&&e.hora<18.5)e.hora=20.6}/* e de antes do plantão, que é de noite */
      }
      return e;
    }
  }catch{}
  return novo();
}
export function gravar(e){try{localStorage.setItem(CHAVE,JSON.stringify(e));return true}catch{return false}}
