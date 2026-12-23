// Junta tudo em UM arquivo HTML: Project-Horizon.html. Só ele precisa ir para o celular.
// Uso: node ferramentas/montar.mjs   (ou --check para conferir se está em dia)
import {readFile,writeFile} from 'node:fs/promises';
import {join,dirname,resolve,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),fontes=join(raiz,'src')+'/';
const saida=join(raiz,'Project-Horizon.html'),blocos=[],vistos=new Map(),ofertas=new Map(),abertos=new Set();
async function juntar(caminho){
  if(!caminho.startsWith(fontes))throw Error('FORA_DAS_PASTAS '+caminho);
  if(vistos.has(caminho))return vistos.get(caminho);
  if(abertos.has(caminho))throw Error('IMPORT_EM_CIRCULO '+relative(raiz,caminho));
  abertos.add(caminho);
  let codigo=await readFile(caminho,'utf8');
  for(const m of codigo.matchAll(/^import (\{[^}]+\}) from '([^']+)';/gm)){
    const nome=await juntar(resolve(dirname(caminho),m[2]));
    // um nome que o outro arquivo não oferece viraria "undefined" calado no meio do jogo
    for(const n of m[1].slice(1,-1).split(','))if(n.trim()&&!ofertas.get(nome).has(n.trim().split(/\s/)[0]))throw Error(`${relative(raiz,caminho)} pede "${n.trim()}", que não existe em ${m[2]}`);
    codigo=codigo.replace(m[0],()=>`const ${m[1].replace(/\bas\b/g,':')}=${nome};`);
  }
  for(const m of codigo.matchAll(/^import \* as (\w+) from '([^']+)';/gm)){
    const nome=await juntar(resolve(dirname(caminho),m[2]));
    codigo=codigo.replace(m[0],()=>`const ${m[1]}=${nome};`);
  }
  const saem=[];
  for(const m of codigo.matchAll(/^export (?:const|let|function|async function) ([^;\n]+)/gm)){
    if(/^export (async )?function/.test(m[0])){saem.push(m[1].match(/^\w+/)[0]);continue}
    if(m[0].startsWith('export let'))throw Error('EXPORT_LET '+caminho);
    let nivel=0,parte='';const partes=[];
    for(const c of m[1]){
      if('([{'.includes(c))nivel++;
      if(')]}'.includes(c))nivel--;
      if(c===','&&!nivel){partes.push(parte);parte=''}else parte+=c;
    }
    partes.push(parte);
    for(const p of partes)if(/^\w+\s*=/.test(p))saem.push(p.match(/^\w+/)[0]);
  }
  codigo=codigo.replace(/^export /gm,'');
  if(/^import /m.test(codigo))throw Error('IMPORT '+caminho);
  const nome='M'+vistos.size;
  blocos.push(`// ${relative(raiz,caminho)}\nconst ${nome}=(()=>{\n${codigo}\nreturn {${[...new Set(saem)].join(',')}};\n})();`);
  vistos.set(caminho,nome);ofertas.set(nome,new Set(saem));abertos.delete(caminho);
  return nome;
}
// A oficina e tudo de que ela precisa vêm antes do resto: o jogo recorta o próprio código até
// este marco e roda esse pedaço num Worker, sem repetir nada no arquivo.
blocos.push('// fim da oficina '+await juntar(join(fontes,'gente/oficina.mjs')));
await juntar(join(fontes,'jogo/main.mjs'));
// As poucas imagens do jogo (arte do menu, logotipo e a Rachel dormindo) entram dentro do próprio HTML.
const arte={};
for(const [nome,tipo] of [['menu.webp','image/webp'],['logo.webp','image/webp'],['rachel.webp','image/webp']])
  arte[nome.split('.')[0]]=`data:${tipo};base64,`+(await readFile(join(raiz,'arte',nome))).toString('base64');
const css=await readFile(join(raiz,'estilo/jogo.css'),'utf8');
const html=(await readFile(join(raiz,'modelo.html'),'utf8'))
  .replace('<!-- ESTILO -->',()=>'<style>\n'+css+'</style>')
  .replace('<!-- ARTE -->',()=>'<script>window.ARTE='+JSON.stringify(arte)+'</script>')
  .replace('<!-- CODIGO -->',()=>'<script type="module" id="codigo">\n'+blocos.join('\n')+'\n</script>');
if(process.argv.includes('--check')){
  if(await readFile(saida,'utf8')!==html)throw Error('Project-Horizon.html está desatualizado. Rode node ferramentas/montar.mjs');
}else await writeFile(saida,html);
console.log(vistos.size+' módulos · '+(Buffer.byteLength(html)/1024|0)+' KB · um arquivo só');
