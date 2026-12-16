/* Metodo J365 — catalogo de conquistas (medalhas) e desenho das insignias.
   Usado na aba Ofensiva do aluno (cronograma.html) e no painel do mentor (conquistas-admin.html). */
var CONQ=[
  {cat:'questoes',nome:'Questões resolvidas',un:'questões',ic:'mira',niv:[[100,'Recruta do banco'],[500,'Atirador'],[1000,'Um monstro'],[2500,'Artilheiro'],[5000,'Lenda do banco']]},
  {cat:'acertos',nome:'Acertos',un:'acertos',ic:'alvo',niv:[[100,'Pontaria'],[500,'Sniper'],[2000,'Atirador de elite']]},
  {cat:'ofensiva',nome:'Recorde de ofensiva',un:'dias',ic:'chama',niv:[[7,'Uma semana firme'],[30,'Um mês sem falhar'],[100,'Cem dias'],[365,'J365']]},
  {cat:'sessoes',nome:'Sessões concluídas',un:'sessões',ic:'check',niv:[[1,'Primeira missão'],[50,'Em operação'],[200,'Veterano de campo']]},
  {cat:'horas',nome:'Horas de estudo',un:'h',ic:'relogio',niv:[[10,'Foco'],[50,'Foco de aço'],[200,'Inabalável']]},
  {cat:'missoes',nome:'Missões do dia cumpridas',un:'dias',ic:'bandeira',niv:[[7,'Semana cumprida'],[30,'Mês de disciplina'],[100,'Cem missões']]},
  {cat:'simulados',nome:'Simulados feitos',un:'simulados',ic:'escudo',niv:[[1,'Batismo de fogo'],[5,'Pronto para a prova'],[20,'Prova de fogo']]},
  {cat:'flashcards',nome:'Cartões estudados',un:'cartões',ic:'cartas',niv:[[50,'Memória ativa'],[200,'Memória de elefante'],[600,'Banco de memória']]},
  {cat:'caderno',nome:'Anotações no caderno de erros',un:'anotações',ic:'caderno',niv:[[10,'Aprendendo com o erro'],[50,'Erro vira acerto']]},
  {cat:'lei_voltas',nome:'Voltas completas na lei seca',un:'voltas',ic:'balanca',niv:[[1,'Letra da lei'],[10,'Legalista']]},
  {cat:'redacoes',nome:'Redações enviadas',un:'redações',ic:'caneta',niv:[[1,'Primeira redação'],[5,'Redator'],[15,'Pena afiada']]}
]
var ICONQ={
  mira:'<circle cx="30" cy="24" r="9"/><path d="M30 11v6M30 31v6M17 24h6M37 24h6"/><circle cx="30" cy="24" r="1.6" fill="currentColor"/>',
  alvo:'<circle cx="30" cy="24" r="10"/><circle cx="30" cy="24" r="5.5"/><circle cx="30" cy="24" r="1.8" fill="currentColor"/>',
  chama:'<path d="M30 12c4 5 9 8 9 15a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 5 3 6-1-5 0-9 2-13z"/>',
  check:'<circle cx="30" cy="24" r="10"/><path d="M25 24.5l3.5 3.5 7-7.5"/>',
  relogio:'<circle cx="30" cy="25" r="10"/><path d="M30 19v6l4 3M27 12h6"/>',
  bandeira:'<path d="M23 35V13M23 14h14l-3 5 3 5H23"/>',
  escudo:'<path d="M30 12l9 3v8c0 6-4 10-9 12-5-2-9-6-9-12v-8z"/><path d="M26 24l3 3 5-6"/>',
  cartas:'<rect x="21" y="15" width="13" height="18" rx="1.5"/><path d="M27 13h10a1.5 1.5 0 0 1 1.5 1.5V31"/>',
  caderno:'<rect x="22" y="12" width="16" height="23" rx="1.5"/><path d="M26 18h8M26 22h8M26 26h5"/>',
  balanca:'<path d="M30 12v22M24 34h12M21 16h18M21 16l-4 9h8zM39 16l-4 9h8z"/>',
  caneta:'<path d="M22 35l2-7 12-12 5 5-12 12zM34 18l5 5"/>'
}
function corNivel(i,n){if(n<=1)return '#C9A83C';const t=i/(n-1);return t>=0.99?'#C9A83C':t>=0.5?'#c8ccc5':'#b47a46'}
function medalha(c,i,feita,cls){
  const cor=feita?corNivel(i,c.niv.length):'#4a5048',v=c.niv[i][0]
  const num=c.un==='h'?v+'h':v>=1000?(v/1000)+'mil':String(v)
  return '<svg viewBox="0 0 60 64" class="'+(cls||'')+'" style="color:'+cor+'"><path d="M8 4h44v42L30 60 8 46z" fill="'+(feita?'#171c18':'#121614')+'" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>'
    +(feita?'<path d="M13 9h34" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/>':'')
    +'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,1)">'+ICONQ[c.ic]+'</g>'
    +'<text x="30" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" font-family="Oswald,Arial Narrow,sans-serif" letter-spacing=".5">'+num+'</text></svg>'
}
function nomeConquista(id){
  var m=String(id||'').match(/^([a-z_]+)-(\d+)$/); if(!m)return {nome:id,cat:null,i:0}
  var c=CONQ.find(function(x){return x.cat===m[1]}); if(!c)return {nome:id,cat:null,i:0}
  var i=c.niv.findIndex(function(n){return String(n[0])===m[2]})
  return {nome:i>=0?c.niv[i][1]:id,c:c,i:Math.max(0,i),meta:Number(m[2]),desc:c.nome+': '+Number(m[2]).toLocaleString('pt-BR')+(c.un==='h'?' h':' '+c.un)}
}
