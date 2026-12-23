// Os desenhos dos botões de combate. Cada um é uma máscara: a cor vem de quem usa.
// Quadro de 48 por 48; traço grosso e formas cheias, para ler bem num botão de 1 cm.
const svg=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' fill='none' stroke='#000' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
const c="fill='#000' stroke='none'",f=n=>`stroke-width='${n}'`;
const volta=(n,p,g0=0)=>Array.from({length:n},(_,i)=>`<g transform='rotate(${g0+i*360/n} 24 24)'>${p}</g>`).join('');
const boneco=(x,k='')=>`<g transform='translate(${x} 0)' ${k}><circle cx='0' cy='11.5' r='5'/><path d='M-7.4 31v-7.5a6 6 0 0 1 6-6h2.8a6 6 0 0 1 6 6V31a2 2 0 0 1-2 2H4.6l-.9 8.4H-3.7L-4.6 33h-.8a2 2 0 0 1-2-2z'/></g>`;
const seta=(x,y,g,l=20,t=2.8)=>`<g transform='translate(${x} ${y}) rotate(${g})'><path d='M${-l} 0H-5' ${f(t)}/><path d='M1 0l-9.5-5.6 2.6 5.6-2.6 5.6z' ${c}/><path d='M${-l-1.5} -3.6l3.8 3.6-3.8 3.6' ${f(2.2)}/></g>`;
export const ICONES={
  // ---- botão grande
  punho:svg(`<g ${c}><rect x='7.2' y='10.5' width='7.6' height='14.5' rx='3.6'/><rect x='16.2' y='8' width='7.6' height='17' rx='3.6'/><rect x='25.2' y='8.6' width='7.6' height='16.4' rx='3.6'/><rect x='34.2' y='11.4' width='7' height='13.6' rx='3.4'/><rect x='7.2' y='27' width='22' height='7.4' rx='3.7'/><path d='M31.2 27h10v5c0 6-4.6 10-11 10H20c-5 0-9-2.200-11-5.700h17.500c3.200 0 4.700-1.900 4.700-4.700z'/></g>`),
  disco:svg(volta(4,`<path d='M25 14.600C26.500 8 33 3.800 42 4.600c-4.400 3.400-6.800 8-7.400 14.200l-4.200-1.200a9.500 9.500 0 0 0-5.400-3z' ${c}/>`)+`<circle cx='24' cy='24' r='7.200' ${f(3)}/><circle cx='24' cy='24' r='2.800' ${c}/>`),
  arco:svg(`<path d='M17 5c14 4.500 19 11 19 19s-5 14.500-19 19' ${f(4.200)}/><path d='M17 5L9.500 24 17 43' ${f(1.800)}/><path d='M9.500 24H38' ${f(2.800)}/><path d='M45 24l-10.500-6 2.800 6-2.800 6z' ${c}/>`),
  pistola:svg(`<path d='M5 12.500h36.500a1.500 1.500 0 0 1 1.500 1.500v8H27.500l-1.200 4.200a3 3 0 0 1-2.900 2.200h-4.200L16 39.500a2 2 0 0 1-1.900 1.400H7.300a1.600 1.600 0 0 1-1.500-2.100L10 25.500 5.800 22z' ${c}/><path d='M31 8.700h7' ${f(3)}/>`),
  lamina:svg(`<path d='M42.500 5.500C31 9 21.500 16.500 13.600 28.600l5.800 5.800C31.500 26.500 39 17 42.500 5.500z' ${c}/><path d='M8.500 26.500l13 13' ${f(4)}/><path d='M13 35l-6.500 6.500' ${f(5)}/>`),
  fuzil:svg(`<path d='M2 18.500h9.500l3.500-5h19v3.500h12.500v4.500H34V26h-6l-3 11h-6.500l2.500-11h-6.500L11 32.500H2z' ${c}/>`),
  faca:svg(`<path d='M43 9C32 9 24 13.500 17 21.500l6.500 6.500C31.500 24 39 19 43 9z' ${c}/><path d='M18.500 29.500L8 40' ${f(6)}/>`),
  cadeado:svg(`<rect x='10' y='21' width='28' height='21' rx='4' ${c}/><path d='M16 21v-5a8 8 0 0 1 16 0v5' ${f(4)}/>`),
  mais:svg(`<path d='M24 9v30M9 24h30' ${f(5.500)}/>`),
  // uma habilidade que ainda não se sabe qual é
  segredo:svg(`<path d='M15.500 17.200A8.800 8.800 0 1 1 28.600 24c-3 1.900-4.600 3.500-4.600 7.200' ${f(5.600)}/><circle cx='24' cy='40.300' r='3.500' ${c}/>`),
  // ---- Crane
  carregado:svg(`<g transform='translate(7.500 -3.500) scale(.86)'>${volta(4,`<path d='M25 14.600C26.500 8 33 3.800 42 4.600c-4.400 3.400-6.800 8-7.400 14.200l-4.200-1.200a9.500 9.500 0 0 0-5.400-3z' ${c}/>`,20)}<circle cx='24' cy='24' r='6' ${c}/></g><path d='M4 27l9 2M5 36l12-1M11 44l9-6' ${f(3.200)}/>`),
  onda:svg(`<path d='M24 4v17' ${f(5)}/><path d='M14.500 15L24 25.500 33.500 15' ${f(5)}/><path d='M13 29.500c-4.500 1.200-7 2.900-7 5 0 4 8 7 18 7s18-3 18-7c0-2.100-2.500-3.800-7-5' ${f(3.200)}/><path d='M17.500 33.600c-1.300.5-2 1-2 1.600 0 1.500 3.800 2.500 8.500 2.500s8.500-1 8.500-2.500c0-.6-.7-1.100-2-1.600' ${f(2.400)}/>`),
  escudo:svg(`<path d='M24 4.500l16.500 6v12.300c0 9.600-6.500 16.700-16.500 20.700C14 39.500 7.500 32.400 7.500 22.800V10.500z' ${f(3.600)}/><path d='M26.500 12.500l-10 13h6.700l-2 10 10.300-13.500h-6.700z' ${c}/>`),
  arranque:svg(`<path d='M20 10l13.500 14L20 38' ${f(5.500)}/><path d='M32 10l13.500 14L32 38' ${f(5.500)} transform='translate(-2 0)'/><path d='M3 15h11M6 24h13M3 33h11' ${f(3.200)}/>`),
  // ---- Reika
  fantasma:svg(`<g ${c}>${boneco(16.500)}</g><g ${f(2.200)} stroke-dasharray='3.200 3.600'>${boneco(32.500)}</g>`),
  mao:svg(`<path d='M16 41c-3-3.300-6.500-9-8.700-13-.9-1.700.2-3.400 1.800-3.400 1.200 0 2 .6 2.800 1.700l3.100 4V11.500a2.500 2.500 0 0 1 5 0V22h1.300V7.500a2.500 2.500 0 0 1 5 0V22h1.300V9.500a2.500 2.500 0 0 1 5 0V23h1.300v-8.500a2.400 2.400 0 0 1 4.800 0V30c0 5-1.300 8.200-3.300 11z' ${c}/><path d='M39.500 5.500a21 21 0 0 1 4 9M5 17a21 21 0 0 1 4-9' ${f(2.600)}/>`),
  travessia:svg(`<g ${f(2.600)}>${boneco(26)}</g><path d='M2 25h36' ${f(4.600)}/><path d='M47 25L34.500 17.500 38 25l-3.500 7.500z' ${c}/>`),
  afundar:svg(`<path d='M18 3.500v14.500M30 3.500v14.500' ${f(6)}/><path d='M18 18v5h-6M30 18v5h6' ${f(5)}/><path d='M12.500 28C7.500 29.200 4.500 31 4.500 33.200c0 4.300 8.700 7.800 19.500 7.800s19.500-3.500 19.500-7.800c0-2.200-3-4-8-5.200' ${f(3)}/><path d='M16 31.500v3.500M24 30v6M32 31.500v3.500' ${f(2.800)}/>`),
  // ---- Kasumi
  foco:svg(`<path d='M3.500 24C9 15 16 10.500 24 10.500S39 15 44.500 24C39 33 32 37.500 24 37.500S9 33 3.500 24z' ${f(3.400)}/><circle cx='24' cy='24' r='7.400' ${f(3)}/><circle cx='24' cy='24' r='2.600' ${c}/><path d='M24 3v5M24 40v5' ${f(3)}/>`),
  chuva:svg(seta(10.500,27,108,19,3.200)+seta(23.500,37.500,108,24,3.200)+seta(37,28,108,20,3.200)+`<path d='M4 44.500h40' ${f(3)}/>`),
  perfurante:svg(seta(45,24,0,38,3.400)+`<ellipse cx='16' cy='24' rx='4.200' ry='12' ${f(2.800)}/><ellipse cx='28' cy='24' rx='3.200' ry='8.500' ${f(2.600)}/>`),
  relampago:svg(`<path d='M44 4L15 21l13 3.500L4 44l30-16.500L21.500 24z' ${c}/><path d='M5 13l9-4M34 41l9-4' ${f(2.800)}/>`)
};
