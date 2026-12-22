// O que fica salvo no aparelho: lugar, roupa, hora e ajustes. Um lugar só.
const CHAVE='project-horizon-1';
export const novo=()=>({v:1,comecou:false,cena:'quarto',x:null,z:null,g:0,roupa:'pijama',hora:7,dia:1,som:{m:.55,e:.8},qualidade:'auto',zoom:0,viu:{}});
export function ler(){try{const d=JSON.parse(localStorage.getItem(CHAVE));if(d?.v===1)return {...novo(),...d}}catch{}return novo()}
export function gravar(e){try{localStorage.setItem(CHAVE,JSON.stringify(e));return true}catch{return false}}
