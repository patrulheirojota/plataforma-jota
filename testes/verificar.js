// =====================================================================
// TESTES AUTOMATICOS (rodam sozinhos no GitHub a cada envio de arquivo)
//   node testes/verificar.js
// Confere:
//   1. se todo arquivo .js e todo <script> das paginas esta escrito sem erro
//   2. se todo arquivo que uma pagina carrega existe (ex.: pomodoro.js)
//   3. se arquivos importantes nao foram trocados (ex.: menu-admin.js com o conteudo do comum.js)
//   4. se os menus do aluno tem os mesmos itens em todas as paginas
//   5. se os leitores de simulado e de lei continuam entendendo os formatos
//   6. se a funcao da Kiwify recusa senha errada e repassa a venda
// =====================================================================
const fs = require('fs'), path = require('path'), vm = require('vm')
const RAIZ = path.join(__dirname, '..')
let falhas = 0, oks = 0
function ok (cond, nome, detalhe) {
  if (cond) { oks++; return true }
  falhas++; console.log('✗ ' + nome + (detalhe ? '\n    ' + detalhe : '')); return false
}
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8')
const existe = f => fs.existsSync(path.join(RAIZ, f))
const htmls = fs.readdirSync(RAIZ).filter(f => f.endsWith('.html'))
const jss = fs.readdirSync(RAIZ).filter(f => f.endsWith('.js')).concat(existe('api') ? fs.readdirSync(path.join(RAIZ, 'api')).filter(f => f.endsWith('.js')).map(f => 'api/' + f) : [])

// 1) sintaxe
jss.forEach(f => {
  try { new vm.Script(ler(f), { filename: f }) ; oks++ } catch (e) { ok(false, 'erro de escrita em ' + f, e.message) }
})
htmls.forEach(f => {
  const s = ler(f)
  const blocos = [...s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1])
  blocos.forEach((b, i) => {
    try { new vm.Script(b, { filename: f + ' (script ' + (i + 1) + ')' }); oks++ } catch (e) { ok(false, 'erro de escrita em ' + f + ' (bloco ' + (i + 1) + ')', e.message) }
  })
  // 2) arquivos carregados pela pagina
  ;[...s.matchAll(/<script[^>]*\bsrc="([^"]+)"/gi)].map(m => m[1]).filter(u => !/^https?:|^\/\//.test(u)).forEach(u => {
    ok(existe(u.replace(/^\//, '').split('?')[0]), f + ' carrega "' + u + '", mas o arquivo nao existe no projeto')
  })
  ;[...s.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/gi)].map(m => m[1]).filter(u => !/^https?:/.test(u)).forEach(u => {
    ok(existe(u.replace(/^\//, '')), f + ' usa o estilo "' + u + '", mas o arquivo nao existe')
  })
})

// 3) arquivos que nao podem ser trocados por engano
const assinaturas = {
  'menu-admin.js': 'window.MenuAdmin', 'comum.js': 'VERSAO_PLATAFORMA', 'motor-cronograma.js': 'function montarPlano', 'motor-migracao.js': 'function migMontarProposta', 'motor-banco.js': 'function bancoCobertura', 'senha-visivel.js': '__senhaVisivel', 'banco-dedup.js': 'function triar', 'motor-rotina.js': 'function montarRascunho', 'central.js': 'function carregarCentral',
  'desempenho.js': 'buscarDesempenhoAssuntos', 'relatorio-ciclo.js': 'verificarRelatorioCiclo', 'pomodoro.js': 'pomoAbrir',
  'explicacao.js': 'htmlExplicacao', 'lei-parser.js': 'lerLei', 'simulado-parser.js': 'lerSimulado',
  'leitor-arquivos.js': 'lerArquivoParagrafos', 'caderno-revisao.js': 'renderRevisaoCaderno', 'admin.js': 'function carregarAlunos',
  'api/kiwify.js': 'kiwify_registrar', 'config.js': 'createClient',
  'notificacoes.js': 'ativarNotificacoes', 'api/push.js': 'ehMentor', 'api/_push.js': 'sendNotification', 'api/lembretes.js': 'lembretes_do_dia',
  'sw.js': 'notificationclick', 'estrategia.js': 'window.Estrategia', 'primeiro-acesso.html': 'ativar_acesso', 'vendas-admin.html': 'aprovar_pedido'
}
Object.keys(assinaturas).forEach(f => {
  if (!existe(f)) { ok(false, 'arquivo obrigatorio faltando: ' + f); return }
  ok(ler(f).indexOf(assinaturas[f]) >= 0, f + ' nao parece ser o arquivo certo (conteudo trocado?)', 'deveria conter: ' + assinaturas[f])
})
// chave secreta nunca pode ir para o GitHub
jss.concat(htmls).forEach(f => {
  const s = ler(f)
  ok(!/sb_secret_[A-Za-z0-9_-]{10,}/.test(s) && !/service_role["']?\s*[:=]\s*["']eyJ/.test(s), 'ATENCAO: ' + f + ' tem uma chave secreta do Supabase! Apague e troque a chave no Supabase.')
})

// dependencias do servidor e agendamento do lembrete
try { ok(!!JSON.parse(ler('package.json')).dependencies['web-push'], 'package.json precisa ter a dependencia web-push') } catch (e) { ok(false, 'package.json ausente ou com erro', e.message) }
try { ok(JSON.parse(ler('vercel.json')).crons.some(c => c.path === '/api/lembretes'), 'vercel.json precisa agendar /api/lembretes') } catch (e) { ok(false, 'vercel.json ausente ou com erro', e.message) }

// 4) menu do aluno igual em todas as paginas
const paginasAluno = ['cronograma.html', 'questoes.html', 'edital.html', 'flashcards.html'].filter(existe)
const destinos = ['questoes.html', 'flashcards.html', 'lei-seca.html', 'ranking.html', 'edital']
paginasAluno.forEach(p => {
  const s = ler(p)
  destinos.forEach(d => { if (p.indexOf(d) === 0) return; ok(s.indexOf(d) >= 0, 'o menu de ' + p + ' nao tem o item "' + d + '"') })
})
// paginas novas do mentor precisam do menu lateral
;['questoes-admin.html', 'simulados-admin.html', 'leis-admin.html', 'vendas-admin.html', 'notificacoes-admin.html', 'flashcards-admin.html'].filter(existe).forEach(p => {
  ok(ler(p).indexOf('menu-admin.js') >= 0, p + ' esta sem o menu lateral do mentor (menu-admin.js)')
})

// 5) leitores de simulado e de lei
const fx = f => fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8')
function carregar (f) { try { return require(path.join(RAIZ, f)) } catch (e) { ok(false, 'nao consegui carregar ' + f, e.message); return null } }
const SP = existe('simulado-parser.js') && carregar('simulado-parser.js')
if (SP) {
  const { lerSimulado, lerParesGabarito } = SP
  let r = lerSimulado(fx('caderno-cebraspe.txt').split('\n'))
  ok(r.itens.length === 7 && r.itens.map(q => q.gabarito).join('') === 'ECCECCE', 'leitor: caderno CEBRASPE', JSON.stringify(r.itens.map(q => q.gabarito)))
  ok(/Texto CG1A1/.test(r.itens[0].texto_apoio || '') && r.itens[5].disciplina === 'Direito Penal', 'leitor: texto de apoio e disciplina do caderno')
  r = lerSimulado(fx('caderno-idecan.txt').split('\n'))
  ok(r.itens.length === 3 && r.itens.every(q => q.tipo === 'multipla') && r.itens.map(q => q.gabarito).join('') === 'CBB', 'leitor: caderno IDECAN (A a E)', JSON.stringify(r.itens.map(q => q.gabarito)))
  r = lerSimulado(fx('gabarito-comentado.txt').split('\n'))
  ok(r.itens.length === 4 && r.itens[3].anulada && r.itens[0].gabarito === 'C' && r.itens[1].gabarito === 'E', 'leitor: gabarito comentado separado com anulada')
  r = lerSimulado(fx('banco-comentado.txt').split('\n'))
  ok(r.modo === 'comentado' && r.itens.length === 3 && r.itens.map(q => q.gabarito).join('') === 'ECE' && !!r.itens[0].comentario, 'leitor: banco comentado (gabarito e comentario dentro da questao)')
  ok(JSON.stringify(lerParesGabarito('1 2 3 4\nC E C X')) === '{"1":"C","2":"E","3":"C","4":"X"}', 'leitor: gabarito em tabela')
  // gabarito comentado separado: gabarito rapido + comentario + BIZU
  const { lerGabaritoComentado } = SP
  if (lerGabaritoComentado) {
    let g = lerGabaritoComentado(fx('gab-com-tabela.txt').split('\n'))
    ok(JSON.stringify(g.gab) === '{"1":"C","2":"E","3":"C","4":"E","5":"X"}' && g.nCom === 5 && g.nBizu === 4 && /DATA = dados/.test(g.itens[4].bizu) && !/BIZU/.test(g.itens[4].comentario), 'gabarito comentado: tabela + Item N — CERTO + BIZU', JSON.stringify(g.gab))
    g = lerGabaritoComentado(fx('gab-com-linha.txt').split('\n'))
    ok(g.gab[3] === 'C' && g.conflitos.join() === '3' && g.nBizu === 3 && /O item esta errado|O item está errado/.test(g.itens[1].comentario), 'gabarito comentado: linha "1-E 2-C" + itens com enunciado (avisa divergencia)')
    g = lerGabaritoComentado(fx('gab-com-grade.txt').split('\n'))
    ok(JSON.stringify(g.gab) === '{"1":"B","2":"D","3":"A","4":"E"}' && g.nCom === 4 && g.nBizu === 2 && /Ato administrativo/.test(g.itens[1].bizu), 'gabarito comentado: grade de multipla escolha + Justificativa/BIZU', JSON.stringify(g.gab))
    // formato "caderno de aplicacao" (capa, instrucoes numeradas, folha de respostas) + "cartao por cartao"
    const cc = lerSimulado(fx('caderno-cartoes.txt').split('\n'))
    ok(cc.itens.length === 6 && cc.itens[0].numero === 1 && cc.itens[5].numero === 6 && cc.itens.every(q => q.tipo === 'certo_errado' && q.enunciado.length > 30 && !/\(\s*\)/.test(q.enunciado)), 'caderno: ignora instrucoes "1. Este caderno", tabela "01 a 03", folha de respostas e tira o "( ) C ( ) E"', cc.itens.map(q => q.numero).join(','))
    ok(cc.itens[0].disciplina === 'Língua Portuguesa' && cc.itens[3].disciplina === 'Legislação PMAL' && /TT1A1/.test(cc.itens[0].texto_apoio || '') && !cc.itens.some(q => q.gabarito), 'caderno: disciplinas (com sigla PMAL), texto de apoio e folha de respostas vazia nao vira gabarito')
    g = lerGabaritoComentado(fx('gabarito-cartoes.txt').split('\n'))
    ok(JSON.stringify(g.gab) === '{"1":"E","2":"C","3":"C","4":"C","5":"E","6":"E"}' && g.nCom === 6 && g.nBizu === 6 && !g.conflitos.length, 'gabarito cartao por cartao: gabarito rapido + GABARITO: no cabecalho', JSON.stringify(g.gab))
    ok(/^O texto afirma/.test(g.itens[1].comentario) && /\n\n🎯 Mecanismo da banca: Antecipar/.test(g.itens[1].comentario) && !/INCID|TÓPICO|Enunciado repetido/.test(g.itens[1].comentario) && /começa antes/.test(g.itens[1].bizu) && !/CICLOS|ESPELHO|PLANO/.test(g.itens[6].bizu + g.itens[6].comentario), 'gabarito cartao por cartao: ANALISE + MECANISMO no comentario, BIZU limpo, sem ficha/ciclos/espelho')
    ok(g.itens[1].disciplina === 'Língua Portuguesa' && g.itens[1].assunto === 'Compreensão e interpretação' && g.itens[6].assunto === 'Vedações', 'gabarito cartao por cartao: disciplina e assunto (topico do edital)', g.itens[1].assunto)
    // caderno em PDF (PMPE): instrucoes numeradas, "INCORRETA."/"EXCETO" em linha propria, tabela "A B C D", "QUESTOES 01 A 02"
    const PE = ['LÍNGUA PORTUGUESA', 'HISTÓRIA DE PERNAMBUCO', 'RACIOCÍNIO LÓGICO', 'INFORMÁTICA', 'DIREITO CONSTITUCIONAL', 'DIREITOS HUMANOS E LEGISLAÇÃO EXTRAVAGANTE']
    ;[PE, null].forEach(lista => {
      const pe = lerSimulado(fx('caderno-pmpe-pdf.txt').split('\n'), { disciplinas: lista })
      const ds = pe.itens.map(q => q.disciplina)
      ok(pe.itens.length === 6 && pe.itens.every(q => q.tipo === 'multipla' && q.alternativas.length === 5) && pe.itens.map(q => q.numero).join() === '1,2,3,4,5,6', 'caderno PDF: instrucoes numeradas e tabela nao viram questao (' + (lista ? 'com' : 'sem') + ' edital)', pe.itens.map(q => q.numero + ':' + q.tipo).join(' '))
      ok(ds.join('|') === 'Língua Portuguesa|Língua Portuguesa|Informática|Informática|Direitos Humanos e Legislação Extravagante|Direitos Humanos e Legislação Extravagante', 'caderno PDF: "INCORRETA.", "EXCETO", "A B C D" e "COLUNA 1" nao viram disciplina (' + (lista ? 'com' : 'sem') + ' edital)', ds.join('|'))
      ok(/INCORRETA/.test(pe.itens[0].enunciado) && /EXCETO/.test(pe.itens[3].enunciado) && !/QUESTÕES 0/.test(pe.itens.map(q => q.texto_apoio || '').join()), 'caderno PDF: "INCORRETA." e "EXCETO" ficam no enunciado; faixa "QUESTOES 01 A 02" nao vai para o texto de apoio')
    })
    const AL = ['LÍNGUA PORTUGUESA', 'MATEMÁTICA', 'NOÇÕES DE INFORMÁTICA', 'LEGISLAÇÃO PERTINENTE AO POLICIAL MILITAR DE ALAGOAS', 'NOÇÕES DE DIREITO ADMINISTRATIVO', 'NOÇÕES DE DIREITO PROCESSUAL PENAL', 'NOÇÕES DE DIREITO PROCESSUAL PENAL MILITAR', 'NOÇÕES DE DIREITOS HUMANOS']
    const al = lerSimulado(fx('caderno-pmal-ce.txt').split('\n'), { disciplinas: AL })
    ok(al.itens.length === 4 && al.itens.map(q => q.disciplina).join('|') === 'Língua Portuguesa|Língua Portuguesa|Noções de Direito Processual Penal Militar|Noções de Direito Processual Penal Militar' && al.itens.every(q => q.tipo === 'certo_errado' && !/Certo|PARTE/.test(q.enunciado + (q.texto_apoio || ''))), 'caderno CE: "PARTE 1", "(ITENS 1 A 2)" e "( ) Certo ( ) Errado" nao viram disciplina; nome do edital', al.itens.map(q => q.disciplina).join('|'))
    // PDF: questao colada na ultima alternativa; enunciado comecando com "Às"; "Com base na planilha" fica na propria questao
    const cola = lerSimulado(['INFORMÁTICA', '01 O cabo montou a planilha a seguir, com ocorrências e horas extras.', 'A B C D', '1 Policial Batalhão Ocorrências', '2 Sd. Lucas 13º BPM 6 10', 'Com base na planilha, assinale a alternativa correta.', '(A) Um item.', '(B) Dois itens.', '(C) Tres itens.', '(D) Quatro itens.', '(E) Cinco itens. 02 Às 23h, o cabo Joaquim prendeu Pedro em flagrante. Assinale a correta.', '(A) a', '(B) b', '(C) c', '(D) d', '(E) e', '03 Outra questão de informática sobre o Windows 11, assinale a correta.', '(A) a', '(B) b', '(C) c', '(D) d', '(E) e'])
    ok(cola.itens.length === 3 && cola.itens[0].enunciado.indexOf('Com base na planilha') === 0 && /^Às 23h/.test(cola.itens[1].enunciado) && cola.itens[0].alternativas[4] === 'Cinco itens.', 'caderno PDF: questao colada na alternativa anterior e separada; "Com base na planilha" fica na propria questao', JSON.stringify(cola.itens.map(q => q.numero + ':' + q.enunciado.slice(0, 20))))
    const fic = lerGabaritoComentado(['01 GABARITO: D Compreensão de textos (pilar) Disciplina: Língua Portuguesa • Incidência: alta • Dificuldade: média • Formato: Assinale a correta', 'Fundamento: o texto diz isso no §3.', '(A) ERRADA — D9 — inversão.', 'BIZU: confira quem disse.', '02 GABARITO: B Poder Legislativo — composição das Casas (arts. 45 e', '58)', 'Disciplina: Direito Constitucional • Incidência: média • Dificuldade: fácil • Formato: Assinale a correta', 'Fundamento: CF, art. 46.', 'BIZU: Senado = 3 por estado.'])
    ok(fic.gab[1] === 'D' && fic.itens[1].disciplina === 'Língua Portuguesa' && fic.itens[1].assunto === 'Compreensão de textos (pilar)' && /^Fundamento: o texto/.test(fic.itens[1].comentario) && fic.itens[2].assunto === 'Poder Legislativo — composição das Casas (arts. 45 e 58)' && fic.itens[2].disciplina === 'Direito Constitucional' && /Fundamento: CF/.test(fic.itens[2].comentario), 'gabarito comentado: ficha "Disciplina: • Incidencia:" vira disciplina/assunto e o "Fundamento" fica no comentario', JSON.stringify(fic.itens))
    const { casarDisciplina } = SP
    ok(['Direito Administrativo (itens 61 a 70)', 'Legislação PMAL', 'Noções de Dir. Proc. Penal Militar (q113–q120)', 'Direitos Humanos', 'Direito Processual Penal'].map(x => casarDisciplina(x, AL)).join('|') === 'Noções de Direito Administrativo|Legislação Pertinente ao Policial Militar de Alagoas|Noções de Direito Processual Penal Militar|Noções de Direitos Humanos|Noções de Direito Processual Penal' && ['Incorreta.', 'A B C D', 'Parte 1 – Conhecimentos Básicos', 'Instruções Gerais'].every(x => !casarDisciplina(x, AL)), 'disciplina: variacoes casam com o edital; lixo nao casa')
  } else ok(false, 'simulado-parser.js sem o leitor de gabarito comentado')
}
// rotina individual (Mapa da Jornada)
const RT = existe('motor-rotina.js') && carregar('motor-rotina.js')
if (RT) {
  // o mesmo aluno do modelo antigo: trabalho 7:30-11:30 e 13:30-16:30 (seg a sab), treino 17-19, estudo a noite, domingo livre
  const r = { acorda: '06:00', dorme: '23:00', trabDias: [1, 2, 3, 4, 5, 6], trab1: { ini: '07:30', fim: '11:30' }, trab2: { ini: '13:30', fim: '16:30' }, treinoDias: [1, 2, 3, 4, 5, 6], treino: { ini: '17:00', fim: '19:00' }, jantar: '19:00', estudoDias: [1, 2, 3, 4, 5, 6], minDia: 170, minSab: 170, bloco: 90, intervalo: 10, modo: 'fixo', disciplinas: ['Direito Administrativo', 'Portugues'], questoes15: true, revisaoSemanal: true }
  const b = RT.montarRascunho(r)
  const seg = RT.doDia(b, 1).map(x => x.ini + '-' + x.fim + ' ' + x.tipo).join(' | ')
  ok(seg === '06:00-07:30 preparo | 07:30-11:30 trabalho | 11:30-13:30 refeicao | 13:30-16:30 trabalho | 17:00-19:00 treino | 19:00-20:00 refeicao | 20:00-21:30 estudo | 21:40-23:00 estudo', 'rotina: rascunho igual ao Mapa da Jornada (segunda)', seg)
  ok(RT.doDia(b, 1)[6].txt === 'Direito Administrativo. Questoes nos 15 min finais.' && RT.doDia(b, 1)[7].txt === 'Portugues. Questoes nos 15 min finais.', 'rotina: disciplina fixa por bloco com "questoes nos 15 min finais"')
  ok(RT.doDia(b, 6).slice(-2).map(x => x.tipo).join() === 'questoes,revisao' && RT.doDia(b, 0).length === 1 && RT.doDia(b, 0)[0].tipo === 'livre', 'rotina: sabado com questoes + revisao da semana; domingo livre')
  ok(RT.validar(b).length === 0, 'rotina: rascunho sem sobreposicao', RT.validar(b).join('; '))
  // modo cronograma, expediente corrido: almoco depois do trabalho e nenhum bloco de estudo menor que 30 min
  const b2 = RT.montarRascunho({ acorda: '06:00', dorme: '23:00', trabDias: [1, 2, 3, 4, 5], trab1: { ini: '08:00', fim: '14:00' }, treinoDias: [1, 3, 5], treino: { ini: '17:00', fim: '18:30' }, estudoDias: [1, 2, 3, 4, 5, 6], minDia: 240, minSab: 300, bloco: 90, intervalo: 10, modo: 'cronograma' })
  ok(RT.doDia(b2, 1).some(x => x.ini === '14:00' && x.tipo === 'refeicao') && b2.filter(x => RT.TIPOS[x.tipo].estudo).every(x => RT.duracao(x) >= 30) && b2.filter(x => x.tipo === 'estudo').every(x => x.cron) && RT.validar(b2).length === 0, 'rotina: modo cronograma, almoco apos o expediente e blocos de no minimo 30 min')
  ok(RT.validar([{ d: 1, ini: '20:00', fim: '21:30', tipo: 'estudo' }, { d: 1, ini: '21:00', fim: '22:00', tipo: 'estudo' }]).length === 1, 'rotina: acusa blocos sobrepostos')
  const dist = RT.distribuirSessoes([{ ini: '20:00', fim: '21:30', cron: true }, { ini: '21:40', fim: '23:00', cron: true }], [{ id: 1, tempo_minutos: 60 }, { id: 2, tempo_minutos: 30 }, { id: 3, tempo_minutos: 60 }, { id: 4, tempo_minutos: 60 }])
  ok((dist.mapa[0] || []).map(x => x.id).join() === '1,2' && (dist.mapa[1] || []).map(x => x.id).join() === '3' && dist.sobra.length === 1, 'rotina: sessoes do cronograma distribuidas nos blocos de estudo (sobra avisada)', JSON.stringify(dist))
  const ap = RT.agoraEProximo(RT.doDia(b, 1), 20 * 60 + 15)
  ok(ap.agora && ap.agora.ini === '20:00' && ap.prox && ap.prox.ini === '21:40', 'rotina: bloco de agora e o proximo')
  ok(RT.duracao({ ini: '23:00', fim: '00:30' }) === 90, 'rotina: bloco que passa da meia-noite')
}

// cronograma: encaixe minimo (so encurta o necessario, so no comeco; o resto volta ao tempo cheio)
if (existe('motor-cronograma.js')) {
  const vm = require('vm'), ctxM = {}
  vm.createContext(ctxM)
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'motor-cronograma.js'), 'utf8') + ';this.M={montarPlano,melhorPlano}', ctxM)
  const { montarPlano, melhorPlano } = ctxM.M
  if (!melhorPlano) ok(false, 'motor-cronograma.js sem melhorPlano')
  else {
    const temasM = (n, semTeo) => Array.from({ length: n }, (_, i) => ({ disciplina: ['Port', 'Mat', 'Penal', 'Const'][i % 4], topico: 'T' + i, topico_id: 't' + i, prioridade: ['alta', 'media', 'baixa'][i % 3], status: 'ativo', semTeoria: i < semTeo }))
    const baseM = prova => ({ inicio: '2026-11-16', prova, dias: [1, 2, 3, 4, 5], porDia: 4, tempo: 60, etapas: [{ tipo: 'teoria', off: 0 }, { tipo: 'questoes', off: 4 }, { tipo: 'revisao', off: 15 }] })
    const curtas = pl => pl.calendario.reduce((n, d) => n + d.sessoes.filter(x => x.min < 60).length, 0)
    const maxS = pl => pl.calendario.reduce((m, d) => Math.max(m, d.sessoes.length), 0)
    // prazo apertado (como o do Danilo: 106 temas ate 17/01)
    const tA = temasM(106, 26), bA = baseM('2027-01-17')
    let velho = montarPlano(tA, Object.assign({ nivel: 0 }, bA)); for (let n = 1; n <= 5 && velho.naoAlocados > 0; n++) { const t = montarPlano(tA, Object.assign({ nivel: n }, bA)); if (t.naoAlocados < velho.naoAlocados) velho = t; if (!velho.naoAlocados) break }
    const novoA = melhorPlano(tA, bA, true)
    ok(novoA.naoAlocados === 0, 'encaixe minimo: prazo apertado continua cabendo todos os temas')
    const excesso = pl => pl.calendario.reduce((n, d) => n + Math.max(0, d.sessoes.length - 6), 0)
    const cortadas = (pl, tipo) => pl.calendario.reduce((n, d) => n + d.sessoes.filter(x => x.tipo === tipo && x.min < 60 && !x.reta).length, 0)
    ok(cortadas(novoA, 'teoria') <= cortadas(novoA, 'questoes') && cortadas(novoA, 'teoria') <= cortadas(novoA, 'revisao'), 'encaixe: a teoria e a ultima a encurtar (teoria ' + cortadas(novoA, 'teoria') + ', questoes ' + cortadas(novoA, 'questoes') + ', revisao ' + cortadas(novoA, 'revisao') + ')')
    ok(cortadas(novoA, 'teoria') < cortadas(velho, 'teoria') || cortadas(velho, 'teoria') === 0, 'encaixe: corta menos teoria que o encaixe por nivel simples (' + cortadas(novoA, 'teoria') + ' x ' + cortadas(velho, 'teoria') + ')')
    // a aluna que ja tinha estudado boa parte (teoria vista): o que sobra de teoria fica no tempo cheio
    const tE = temasM(106, 60), novoE = melhorPlano(tE, bA, true)
    ok(novoE.naoAlocados === 0 && cortadas(novoE, 'teoria') === 0, 'encaixe: com teoria ja vista marcada, a teoria que sobra fica no tempo cheio (' + cortadas(novoE, 'teoria') + ' encurtadas)')
    ok(!novoA.ateData || novoA.calendario.filter(d => d.data >= novoA.ateData).every(d => d.sessoes.every(x => x.min === 60 || x.reta)), 'encaixe minimo: depois da data de encaixe, tudo no tempo cheio')
    ok(novoA.calendario.every(d => d.sessoes.every(x => x.min >= 30)), 'encaixe minimo: com sessao de 60 min, nada abaixo de 30 min')
    ok(maxS(novoA) <= 8, 'encaixe minimo: no maximo 8 sessoes num dia (antes: ' + maxS(velho) + ')')
    // com folga (aluno marcou temas como estudados): nada encurtado
    const tB = temasM(60, 50), novoB = melhorPlano(tB, baseM('2027-03-30'), true)
    ok(novoB.naoAlocados === 0 && curtas(novoB) === 0 && maxS(novoB) <= 4, 'encaixe minimo: com tempo sobrando, nenhuma sessao encurtada e no maximo as sessoes do dia')
    // aperto leve: prefere 45 min a 30 min
    const tC = temasM(70, 10), bC = baseM('2027-01-29'), novoC = melhorPlano(tC, bC, true)
    const minimos = novoC.calendario.reduce((a, d) => a.concat(d.sessoes.filter(x => !x.reta).map(x => x.min)), [])
    ok(novoC.naoAlocados === 0 && (curtas(novoC) === 0 || minimos.filter(m => m < 60).every(m => m === 45) || novoC.fator === 0.5), 'encaixe minimo: aperto leve usa 45 min antes de 30 min (fator ' + novoC.fator + ')')
    // carga diferente por dia da semana: seg 4h, qua 1h, sab 5h (o resto no padrao de 3h)
    const tD = temasM(50, 0), bD = Object.assign(baseM('2027-04-30'), { dias: [1, 2, 3, 4, 5, 6], porDia: 3, cargaDias: { 1: 240, 2: 180, 3: 60, 4: 180, 5: 180, 6: 300 } })
    const pD = melhorPlano(tD, bD, true)
    const dw = k => new Date(k + 'T12:00:00').getDay()
    const maxPorDw = {}; pD.calendario.forEach(d => { const w = dw(d.data); maxPorDw[w] = Math.max(maxPorDw[w] || 0, d.minutos) })
    ok(pD.naoAlocados === 0 && maxPorDw[1] <= 240 && maxPorDw[3] <= 60 && maxPorDw[6] <= 300 && maxPorDw[1] > 180 && maxPorDw[6] > 240, 'carga por dia: cada dia da semana respeita a propria carga', JSON.stringify(maxPorDw))
    const p0 = melhorPlano(tD, Object.assign({}, bD, { cargaDias: { 1: 180, 2: 180, 3: 0, 4: 180, 5: 180, 6: 180 } }), true)
    ok(p0.calendario.every(d => dw(d.data) !== 3), 'carga por dia: dia com 0 h fica sem estudo')
    const pS = montarPlano(tD, Object.assign({ nivel: 0 }, bD, { cargaDias: null })), pS2 = montarPlano(tD, Object.assign({ nivel: 0 }, bD, { cargaDias: undefined }))
    ok(JSON.stringify(pS.calendario) === JSON.stringify(pS2.calendario) && pS.calendario.every(d => d.minutos <= 180), 'carga por dia: sem a opcao, tudo como antes (sessoes x tempo)')
    // reforco (sobra de tempo) sempre no tempo cheio
    const pR = montarPlano(temasM(20, 0), Object.assign({ nivel: 4 }, baseM('2027-04-30')))
    ok(pR.calendario.every(d => d.sessoes.filter(x => x.reforco).every(x => x.min === 60)), 'reforco: sessoes de reforco sempre no tempo cheio')
  }
}

// triagem de duplicadas na importacao do banco
const BD = existe('banco-dedup.js') && carregar('banco-dedup.js')
if (BD) {
  const ind = { porChave: {}, porId: {}, total: 0 }
  const base = [
    { id: 'b1', enunciado: 'A legítima defesa exige agressão injusta, atual ou iminente.', gabarito: 'C', comentario: null, bizu: null },
    { id: 'b2', enunciado: 'Assinale a correta.', texto_apoio: 'Texto CG1A1 sobre patrulhamento', alternativas: ['a', 'b'], gabarito: 'A', comentario: 'x', bizu: 'y', assunto: 'z' },
    { id: 'b3', enunciado: 'Item com gabarito C no banco e muito texto para passar de sessenta letras.', gabarito: 'C' }
  ]
  base.forEach(q => { const x = { id: q.id, gabarito: q.gabarito, comentario: !!q.comentario, bizu: !!q.bizu, assunto: !!q.assunto, concursos: q.id === 'b2' ? { c1: 1 } : {} }; ind.porId[q.id] = x; ind.porChave[BD.chave(q)] = x; ind.total++ })
  const lote = [
    { enunciado: 'A LEGITIMA DEFESA exige agressao injusta, atual ou iminente', gabarito: 'C', comentario: 'novo coment', bizu: 'novo bizu' },
    { enunciado: 'Assinale a correta.', texto_apoio: 'Texto CG1A1 sobre patrulhamento', alternativas: ['a', 'b'], gabarito: 'A' },
    { enunciado: 'Assinale a correta.', texto_apoio: 'Outro texto completamente diferente', alternativas: ['a', 'b'], gabarito: 'B' },
    { enunciado: 'Questao nova de verdade sobre o Estatuto dos Militares de Alagoas.', gabarito: 'E' },
    { enunciado: 'Questao nova de verdade sobre o Estatuto dos Militares de Alagoas.', gabarito: 'E', bizu: 'bizu da repetida' },
    { enunciado: 'Item com gabarito C no banco e muito texto para passar de sessenta letras.', gabarito: 'E', comentario: 'diz E' }
  ]
  const t = BD.triar(lote, ind, 'c1'), r = BD.resumo(t)
  ok(t[0].acao === 'existe' && t[0].id === 'b1' && t[0].vincular && t[0].completar.comentario === 'novo coment', 'triagem: mesma questao com acento/maiuscula diferente e reconhecida, ganha vinculo e comentario')
  ok(t[1].acao === 'existe' && !t[1].vincular && !t[1].completar, 'triagem: ja vinculada e completa nao muda nada')
  ok(t[2].acao === 'nova', 'triagem: enunciado curto igual com texto de apoio diferente e outra questao')
  ok(t[3].acao === 'nova' && t[4].acao === 'repetida' && t[3].q.bizu === 'bizu da repetida', 'triagem: repetida dentro do lote entra uma vez so (aproveitando o bizu)')
  ok(t[5].conflito && !t[5].completar && t[5].gabBanco === 'C', 'triagem: gabarito diferente vira conflito e nao mexe na questao')
  ok(r.novas === 2 && r.existe === 3 && r.repetidas === 1 && r.vincular === 2 && r.conflitos === 1, 'triagem: resumo', JSON.stringify(r))
  BD.registrarNovas(ind, [lote[3]], ['n1'], 'c1')
  ok(BD.triar([lote[3]], ind, 'c1')[0].acao === 'existe', 'triagem: questao recem-importada nao duplica na importacao seguinte')
}
const LP = existe('lei-parser.js') && carregar('lei-parser.js')
if (LP) {
  const { lerLei } = LP
  const r = lerLei(fx('lei-tortura.txt'))
  ok(r.artigos.length === 6, 'lei seca: numero de artigos', 'achou ' + r.artigos.length)
  ok(r.artigos.some(a => a.chave === '5-A') && r.artigos.find(a => a.chave === '3').revogado && !r.artigos.find(a => a.chave === '4').revogado, 'lei seca: artigo 5-A, vetado e "revoga-se"')
}

// 6) funcao da Kiwify
;(async () => {
  const h = existe('api/kiwify.js') && carregar('api/kiwify.js')
  if (h) {
    process.env.KIWIFY_SEGREDO = 'teste123'; process.env.SUPABASE_URL = 'https://x.supabase.co'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_teste'
    let chamou = null
    global.fetch = async (u, o) => { chamou = { u, o }; return { ok: true, text: async () => '"liberado ate 01/01/2030"' } }
    const resp = () => { const o = { c: 0, b: null, status (c) { o.c = c; return o }, json (b) { o.b = b; return o } }; return o }
    let r = resp(); await h({ method: 'POST', query: { segredo: 'errado' }, body: {} }, r)
    ok(r.c === 401 && !chamou, 'kiwify: recusa senha errada')
    r = resp(); await h({ method: 'POST', query: { segredo: 'teste123' }, body: { order_status: 'paid', Customer: { email: 'a@b.com' } } }, r)
    ok(r.c === 200 && chamou && /kiwify_registrar/.test(chamou.u) && JSON.parse(chamou.o.body).p.Customer.email === 'a@b.com', 'kiwify: repassa a venda para o banco')
    // com o token da Kiwify: so aceita aviso com assinatura correta
    process.env.KIWIFY_TOKEN = 'tok123'
    const corpoK = { order_status: 'paid', Customer: { email: 'c@d.com' } }
    const sigK = require('crypto').createHmac('sha1', 'tok123').update(JSON.stringify(corpoK)).digest('hex')
    chamou = null; r = resp(); await h({ method: 'POST', query: { segredo: 'teste123', signature: 'abc' }, body: corpoK }, r)
    ok(r.c === 401 && !chamou, 'kiwify: recusa assinatura falsa')
    chamou = null; r = resp(); await h({ method: 'POST', query: { segredo: 'teste123' }, body: corpoK }, r)
    ok(r.c === 401 && !chamou, 'kiwify: recusa aviso sem assinatura quando o token esta configurado')
    chamou = null; r = resp(); await h({ method: 'POST', query: { segredo: 'teste123', signature: sigK }, body: corpoK }, r)
    ok(r.c === 200 && chamou, 'kiwify: aceita assinatura correta')
    delete process.env.KIWIFY_TOKEN
  }
  // 7) Treino TAF: formato dos arquivos da Central de Treinos e anamnese
  {
    const F = require(path.join(RAIZ, 'treino-formato.js'))
    const bib = { formato: 'j365-treino', versao: 1, tipo: 'biblioteca', exercicios: [{ codigo: 'barra-fixa-pronada', nome: 'Barra', categoria: 'taf-barra', local: ['rua'], registro: 'reps', teste_taf: 'barra' }] }
    ok(F.validar(bib).erros.length === 0, 'treino: biblioteca valida e aceita')
    ok(F.validar(Object.assign({}, bib, { exercicios: [{ codigo: 'Barra Fixa', nome: 'x', registro: 'reps' }] })).erros.length > 0, 'treino: recusa codigo com maiuscula/espaco')
    const ind = { formato: 'j365-treino', versao: 1, tipo: 'indices', concurso: 'PMAL', fonte: 'x', testes: [{ teste: 'barra', sexo: 'M', unidade: 'reps', minimo: 3 }] }
    ok(F.validar(ind).erros.length === 0, 'treino: indices validos e aceitos')
    ok(F.validar(Object.assign({}, ind, { testes: [{ teste: 'barra', sexo: 'X', unidade: 'reps', minimo: '3' }] })).erros.length === 2, 'treino: recusa sexo e minimo invalidos nos indices')
    const prog = () => ({ formato: 'j365-treino', versao: 1, tipo: 'programa', codigo: 'p-teste', titulo: 'T', semanas_total: 1, dias_por_semana: 2, exercicios: [],
      semanas: [{ semana: 1, sessoes: [{ dia: 1, titulo: 'A', tipo: 'academia', blocos: [{ nome: 'P', itens: [{ ex: 'barra-fixa-pronada', series: 3, reps: '8', registro: 'reps' }] }] }] }] })
    ok(F.validar(prog(), { 'barra-fixa-pronada': {} }).erros.length === 0, 'treino: programa valido e aceito')
    ok(F.validar(prog(), {}).erros.some(e => /nao estao na biblioteca/.test(e)), 'treino: acusa exercicio fora da biblioteca')
    const p2 = prog(); p2.semanas_total = 4
    ok(F.validar(p2, { 'barra-fixa-pronada': {} }).erros.some(e => /Escreva todas as semanas/.test(e)), 'treino: acusa semanas faltando')
    const p3 = prog(); p3.semanas[0].sessoes[0].blocos[0].itens[0].series_detalhe = [{}, {}]
    ok(F.validar(p3, { 'barra-fixa-pronada': {} }).erros.some(e => /series_detalhe/.test(e)), 'treino: series_detalhe precisa ter o numero de series')
    const p4 = prog(); delete p4.semanas[0].sessoes[0].blocos[0].itens[0].series
    ok(F.validar(p4, { 'barra-fixa-pronada': {} }).erros.some(e => /"series"/.test(e)), 'treino: exige o numero de series (registro por serie)')
    ok(!!F.lerTexto('```json\n' + JSON.stringify(bib) + '\n```').obj, 'treino: aceita o JSON colado com ```json')
    ok(!!F.lerTexto('{ "a": 1, }').erro, 'treino: avisa JSON quebrado')
    const r = { sexo: 'Masculino', parq3: 'Sim', lesoes: ['Joelho'], m_barra: '5', m_corrida12: '2200' }
    ok(F.alertas(r).length === 2, 'anamnese: aponta PAR-Q com SIM e lesao')
    ok(F.marcasIniciais(r).length === 2, 'anamnese: marcas de base viram a 1a avaliacao')
    ok(F.faltando({}).length > 20 && F.faltando({}).some(x => x.k === 'c_lgpd'), 'anamnese: exige as obrigatorias, inclusive o consentimento')
    ok(/PONTOS DE ATENCAO/.test(F.anamneseTexto(r, { nome: 'Teste' })), 'anamnese: texto para a Central de Treinos traz os pontos de atencao')
  }
  console.log('\n' + (falhas ? '❌ ' + falhas + ' problema(s) encontrado(s)' : '✅ Tudo certo') + ' · ' + oks + ' verificacoes ok')
  process.exit(falhas ? 1 : 0)
})()
