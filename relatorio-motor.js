/* =====================================================================
   MÉTODO J365 — MOTOR DO RELATÓRIO DE 21 DIAS
   Transforma os números do ciclo (função relatorio_dados do banco) em
   um relatório com análise, temas para revisar e plano de ação, na voz
   do mentor. Funciona no navegador (RelatorioMotor) e no servidor (require).
   Os textos podem ser trocados pelo mentor no painel (tabela relatorio_textos):
   cada chave aceita variações separadas por || e marcadores como {nome}.
   Não usa nenhum serviço pago: é tudo regra e texto.
   ===================================================================== */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica()
  else raiz.RelatorioMotor = fabrica()
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict'

  // ------------------------------------------------------------------
  // TEXTOS PADRÃO (voz do Jota). O mentor pode sobrescrever qualquer chave.
  // ------------------------------------------------------------------
  var TEXTOS = {
    abertura_elite: 'Patrulheiro {nome}, que ciclo! {pct}% do cronograma cumprido e {dias} dias de estudo em 21. Isso é constância de quem vai ser aprovado. Agora o jogo é outro: manter o padrão e atacar os pontos fracos que aparecem abaixo.||{nome}, ciclo de elite. Você fez o básico bem feito todos os dias, e é exatamente isso que aprova. Leia com calma os pontos de atenção: é ali que estão os próximos pontos na prova.',
    abertura_bom: '{nome}, bom ciclo. Você manteve o ritmo na maior parte do tempo ({pct}% do cronograma e {dias} dias de estudo). Faltou pouco para um ciclo de elite. Os ajustes estão logo abaixo, e são simples de fazer.||Patrulheiro {nome}, o trabalho apareceu neste ciclo: {dias} dias de estudo e {questoes} questões. Agora é lapidar. Veja onde você perdeu pontos e o que muda nos próximos 21 dias.',
    abertura_atencao: '{nome}, vou ser direto com você, porque é assim que funciona aqui: o ritmo caiu neste ciclo ({pct}% do cronograma, {dias} dias de estudo em 21). Não é hora de culpa, é hora de ajuste. Abaixo estão o diagnóstico e o plano para virar o jogo.||Patrulheiro {nome}, este ciclo ficou abaixo do que você pode entregar. Isso acontece, mas não pode virar rotina. Leia o diagnóstico com atenção e escolha UMA mudança para começar hoje.',
    abertura_parado: '{nome}, não houve estudo registrado neste ciclo. Sem julgamento: a vida aperta, a escala pesa. Mas a prova não espera. Hoje é o dia 1 do seu novo ciclo. Comece pequeno, 30 minutos, e me chame se precisar ajustar o cronograma.',

    // pontos de atenção (diagnóstico) e a solução de cada um
    atencao_cronograma: 'Você cumpriu {pct}% do cronograma ({feitas} de {total} sessões). Abaixo de 80%, o plano perde força e as matérias começam a acumular.',
    solucao_cronograma: 'Cronograma bom é o que cabe na sua vida. Se a carga está pesada, me peça para ajustar as horas, mas cumpra o que for combinado. Defina um horário fixo para estudar, como se fosse escala de serviço.',
    atencao_constancia: 'Foram {dias} dias com estudo em 21. A aprovação vem da repetição diária, não de maratonas.',
    solucao_constancia: 'Crie o seu mínimo inegociável: nos dias difíceis (plantão, cansaço), 30 minutos e 10 questões. O que conta é não quebrar a sequência. Use a Ofensiva da plataforma como compromisso.',
    atencao_caderno: 'O caderno de erros foi lido em {cad} de {dias} dias de estudo. Erro que não é revisado volta a cair na prova.',
    solucao_caderno: 'Abra o caderno de erros antes de começar cada estudo, 5 minutos. Anote sempre o porquê do erro, não só a resposta certa.',
    atencao_poucas_questoes: 'Você resolveu {questoes} questões no ciclo. Para a sua meta, o esperado seria pelo menos {esperado}.',
    solucao_poucas_questoes: 'Questão é treino de prova. Feche cada teoria com um bloco de questões do mesmo assunto, no mesmo dia ou no dia seguinte. Teoria sem questão é estudo pela metade.',
    atencao_acerto: 'Seu acerto geral ficou em {acerto}%. Abaixo de 60%, o problema costuma ser base teórica, e não falta de questões.',
    solucao_acerto: 'Volte à teoria dos assuntos com mais erros e aplique o Método do Jota: grave um áudio explicando o assunto com as suas palavras, como se desse aula, e ouça nos intervalos. Depois refaça as questões que errou.',
    atencao_teoria_sem_questoes: 'Você estudou a teoria destes temas e não resolveu questões deles no ciclo: {lista}.',
    solucao_teoria_sem_questoes: 'Programe um bloco de 15 a 20 questões para cada um desses temas nos próximos dias. É a questão que mostra se a teoria ficou.',
    atencao_chute: '{chute}% das suas respostas foram no chute. Chute certo engana: dá a sensação de que você sabe.',
    solucao_chute: 'Toda questão acertada no chute deve ser tratada como erro: revise o assunto e anote no caderno. Em prova com desconto por erro, como a do Cebraspe, chute errado tira ponto.',
    atencao_falsa_certeza: 'Você errou {cert}% das questões que marcou com certeza. Isso é sinal de conceito aprendido de forma errada, o tipo de erro mais perigoso.',
    solucao_falsa_certeza: 'Nesses assuntos, volte à lei seca e à teoria e confira palavra por palavra. Registre no caderno a "pegadinha" que te derrubou.',
    atencao_disciplina: 'Estas disciplinas estavam no cronograma e ficaram sem nenhuma sessão concluída: {lista}.',
    solucao_disciplina: 'Disciplina abandonada vira buraco na prova. Comece a semana por ela, enquanto a energia está alta.',
    atencao_concentrado: '{pctdias}% do seu tempo de estudo ficou concentrado em {ndias} dia(s) da semana.',
    solucao_concentrado: 'Distribua o estudo: menos horas por dia, mais dias na semana. A memória fixa com repetição espaçada, não com maratona.',
    atencao_simulado: 'Nenhum simulado neste ciclo.',
    solucao_simulado: 'Faça pelo menos um simulado a cada 21 dias, cronometrado, no horário da prova e sem consulta. Simulado é treino de cansaço, tempo e estratégia.',
    atencao_atrasadas: '{atrasadas} sessões do ciclo ficaram para trás.',
    solucao_atrasadas: 'Não tente pagar tudo de uma vez. Use "Replanejar plano" na plataforma para redistribuir as atrasadas sem perder a ordem.',
    atencao_revisao: 'Você concluiu {temas} temas de teoria e marcou {rev} revisões rápidas (regra 1-7-30).',
    solucao_revisao: 'Revisão é o que segura o conteúdo até a prova. Abra a aba Revisões todo dia: 10 a 15 minutos por assunto, 1, 7 e 30 dias depois da teoria.',

    // positivos (aparecem quando não há muitos problemas)
    positivo_acerto: 'Acerto de {acerto}% em {questoes} questões: nível de quem disputa vaga. Mantenha o volume.',
    positivo_constancia: '{dias} dias de estudo em 21. Constância de elite.',
    positivo_caderno: 'Caderno de erros em dia. É isso que transforma erro em ponto.',

    revisar_intro: 'Estes são os temas que mais te custaram pontos nas questões deste ciclo. Revise na ordem.',
    acao_base: 'Volte à teoria (resumo + áudio do Método do Jota) e refaça 20 questões.',
    acao_repetido: 'Você errou as mesmas questões mais de uma vez: refaça as erradas e escreva no caderno o porquê de cada erro.',
    acao_ajuste: 'Bloco de 15 a 20 questões e revisão das anotações no caderno de erros.',
    metas_intro: 'Missão para os próximos 21 dias',
    fechamento: 'Siga firme, patrulheiro. Disciplina vence talento.||Um dia de cada vez, uma missão de cada vez. Bora para o próximo ciclo.||Constância vence intensidade. Conto com você nos próximos 21 dias.',
    aviso: '{nome}, seu relatório do ciclo {ciclo} chegou: o que você estudou, o que precisa revisar e a missão dos próximos 21 dias. Abra a plataforma e confira.'
  }

  // ------------------------------------------------------------------
  function num (v) { v = Number(v); return isFinite(v) ? v : 0 }
  function pct (a, b) { return b ? Math.round(a / b * 100) : null }
  function hrs (min) { min = Math.round(num(min)); var h = Math.floor(min / 60), m = min % 60; return h + 'h' + (m ? String(m).padStart(2, '0') : '') }
  function br (k) { return k ? String(k).slice(8, 10) + '/' + String(k).slice(5, 7) : '' }
  function prim (n) { return String(n || 'patrulheiro').trim().split(/\s+/)[0] }
  function semente (s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
  function norm (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() }
  var PARADAS = ' de da do das dos e a o as os em no na nos nas para por com sem art lei '
  function toks (s) { return norm(s).split(' ').filter(function (w) { return w.length > 2 && PARADAS.indexOf(' ' + w + ' ') < 0 }) }
  function lista (arr, max) {
    arr = arr.slice(0, max || 5)
    if (arr.length < 2) return arr.join('')
    return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]
  }

  function texto (T, chave, vars, sem) {
    var bruto = (T && T[chave] != null && String(T[chave]).trim()) ? String(T[chave]) : TEXTOS[chave]
    if (bruto == null) return ''
    var vs = bruto.split('||').map(function (x) { return x.trim() }).filter(Boolean)
    var t = vs.length ? vs[semente((sem || '') + chave) % vs.length] : ''
    return t.replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : '' })
  }

  // ------------------------------------------------------------------
  // MONTAGEM
  // ------------------------------------------------------------------
  function montar (d, opcoes) {
    opcoes = opcoes || {}
    var T = opcoes.textos || {}
    var ciclo = opcoes.ciclo || 1
    var al = d.aluno || {}, s = d.sessoes || {}, q = d.questoes || {}, conf = q.confianca || {}
    var nome = prim(al.nome)
    var sem = String(al.id || '') + ':' + ciclo
    var total = num(s.planejadas), feitas = num(s.concluidas)
    var cumpr = pct(feitas, total)
    var dias = num(d.dias_estudo)
    var minutos = num(d.tempo && d.tempo.minutos)
    var qFeitas = num(q.feitas) + num(s.questoes_sessoes), qCertas = num(q.certas) + num(s.certas_sessoes)
    var acerto = pct(qCertas, qFeitas)
    var cad = num(s.dias_caderno)
    var meta = num(al.meta_questoes_dia) || 30
    var temas = d.temas || []
    var ant = d.anterior || {}
    var antQ = ant.questoes || {}
    var base = cumpr != null ? cumpr : Math.round(dias / 21 * 100)
    var nivel = !dias && !feitas && !qFeitas ? 'parado' : base >= 85 && dias >= 15 ? 'elite' : base >= 65 ? 'bom' : 'atencao'
    var V = { nome: nome, pct: cumpr == null ? '--' : cumpr, dias: dias, questoes: qFeitas, acerto: acerto == null ? '--' : acerto,
      horas: hrs(minutos), feitas: feitas, total: total, cad: cad, ciclo: ciclo, meta: meta }

    // ---------- números ----------
    var numeros = {
      cumprimento: cumpr, concluidas: feitas, planejadas: total, minutos: minutos, dias: dias,
      questoes: qFeitas, acerto: acerto, diasCaderno: cad, atrasadas: num(s.atrasadas), externas: num(s.externas),
      simulados: num(d.simulados && d.simulados.feitos), simMedia: d.simulados && d.simulados.media != null ? num(d.simulados.media) : null,
      anterior: {
        cumprimento: pct(num(ant.concluidas), num(ant.planejadas)), minutos: num(ant.minutos),
        questoes: num(antQ.feitas), acerto: pct(num(antQ.certas), num(antQ.feitas))
      }
    }

    // ---------- temas estudados (agrupados por disciplina) ----------
    var porDisc = {}, ordem = []
    temas.forEach(function (t) {
      var k = t.disciplina || 'Geral'
      if (!porDisc[k]) { porDisc[k] = []; ordem.push(k) }
      if (porDisc[k].indexOf(t.topico) < 0) porDisc[k].push(t.topico)
    })
    var temasDisc = ordem.map(function (k) { return { disciplina: k, topicos: porDisc[k] } })

    // ---------- diagnóstico ----------
    var atencao = [], solucoes = [], positivos = []
    function add (k, vars, peso) { atencao.push({ k: k, peso: peso, texto: texto(T, 'atencao_' + k, Object.assign({}, V, vars || {}), sem) }); solucoes.push({ k: k, peso: peso, texto: texto(T, 'solucao_' + k, Object.assign({}, V, vars || {}), sem) }) }
    if (nivel !== 'parado') {
      if (cumpr != null && total >= 5 && cumpr < 80) add('cronograma', null, 100 - cumpr)
      if (dias < 14) add('constancia', null, (14 - dias) * 6)
      if (dias >= 3 && cad < dias * 0.6) add('caderno', null, 30)
      var esperado = Math.round(meta * Math.max(dias, 10) * 0.6 / 10) * 10
      if (qFeitas < esperado) add('poucas_questoes', { esperado: esperado }, 40)
      if (acerto != null && qFeitas >= 40 && acerto < 60) add('acerto', null, 70 - acerto)
      // teoria estudada sem nenhuma questão do mesmo tema
      var assuntos = q.assuntos || []
      var semQ = temas.filter(function (t) {
        var tt = toks(t.topico), dd = norm(t.disciplina)
        if (!tt.length) return false
        return !assuntos.some(function (a) {
          if (norm(a.disciplina) !== dd && dd) return false
          var ta = toks(a.assunto)
          return ta.some(function (w) { return tt.some(function (y) { return y.slice(0, 5) === w.slice(0, 5) }) })
        })
      }).map(function (t) { return t.topico })
      semQ = semQ.filter(function (x, i) { return semQ.indexOf(x) === i })
      if (semQ.length >= 2) add('teoria_sem_questoes', { lista: lista(semQ, 5) + (semQ.length > 5 ? ' (e mais ' + (semQ.length - 5) + ')' : '') }, 25 + semQ.length)
      var comConf = num(conf.certeza) + num(conf.duvida) + num(conf.chute)
      if (comConf >= 30) {
        var pc = Math.round(num(conf.chute) / comConf * 100)
        if (pc >= 20) add('chute', { chute: pc }, pc)
        var pce = num(conf.certeza) ? Math.round(num(conf.certeza_erradas) / num(conf.certeza) * 100) : 0
        if (num(conf.certeza) >= 20 && pce >= 15) add('falsa_certeza', { cert: pce }, pce + 10)
      }
      var esquecidas = (d.disciplinas || []).filter(function (x) { return num(x.planejadas) >= 2 && !num(x.concluidas) }).map(function (x) { return x.disciplina })
      if (esquecidas.length) add('disciplina', { lista: lista(esquecidas, 4) }, 35)
      var pds = (d.tempo && d.tempo.por_dia_semana) || {}, vals = Object.keys(pds).map(function (k) { return num(pds[k]) }).sort(function (a, b) { return b - a })
      if (minutos >= 300 && vals.length) {
        var top2 = (vals[0] || 0) + (vals[1] || 0), pcd = Math.round(top2 / minutos * 100)
        if (vals.length <= 3 || pcd >= 60) add('concentrado', { pctdias: pcd, ndias: Math.min(2, vals.length) }, 20)
      }
      if (ciclo >= 2 && !numeros.simulados) add('simulado', null, 15)
      if (num(s.atrasadas) >= 6) add('atrasadas', { atrasadas: num(s.atrasadas) }, 20)
      if (d.revisoes_feitas != null && temas.length >= 4 && num(d.revisoes_feitas) < temas.length) add('revisao', { temas: temas.length, rev: num(d.revisoes_feitas) }, 15)
      if (acerto != null && acerto >= 75 && qFeitas >= 150) positivos.push(texto(T, 'positivo_acerto', V, sem))
      if (dias >= 17) positivos.push(texto(T, 'positivo_constancia', V, sem))
      if (dias >= 5 && cad >= dias * 0.8) positivos.push(texto(T, 'positivo_caderno', V, sem))
    }
    atencao.sort(function (a, b) { return b.peso - a.peso }); solucoes.sort(function (a, b) { return b.peso - a.peso })
    atencao = atencao.slice(0, 5); solucoes = solucoes.slice(0, 4)

    // ---------- temas para revisar (erros recorrentes) ----------
    var revisar = (q.assuntos || []).filter(function (a) {
      var p = pct(num(a.certas), num(a.feitas))
      return (num(a.feitas) >= 5 && p < 65) || (num(a.repetidos) >= 3 && p < 80)
    }).map(function (a) {
      var p = pct(num(a.certas), num(a.feitas))
      var acao = p < 45 ? texto(T, 'acao_base', V, sem) : num(a.repetidos) >= 2 ? texto(T, 'acao_repetido', V, sem) : texto(T, 'acao_ajuste', V, sem)
      return { disciplina: a.disciplina, assunto: a.assunto, feitas: num(a.feitas), pct: p, erros: num(a.erros), repetidos: num(a.repetidos), acao: acao, peso: num(a.erros) + num(a.repetidos) * 2 + (100 - p) / 10 }
    }).sort(function (a, b) { return b.peso - a.peso }).slice(0, 6)
    var fortes = (q.assuntos || []).filter(function (a) { return num(a.feitas) >= 10 && pct(num(a.certas), num(a.feitas)) >= 80 })
      .map(function (a) { return { disciplina: a.disciplina, assunto: a.assunto, feitas: num(a.feitas), pct: pct(num(a.certas), num(a.feitas)) } })
      .sort(function (a, b) { return b.pct - a.pct || b.feitas - a.feitas }).slice(0, 3)

    // ---------- missão (metas) ----------
    var metas = []
    if (nivel === 'parado') {
      metas.push('Estudar pelo menos 5 dias por semana, nem que seja 30 minutos.')
      metas.push('Resolver ' + Math.max(100, meta * 10) + ' questões nos próximos 21 dias.')
      metas.push('Ler o caderno de erros em todos os dias de estudo.')
    } else {
      metas.push(cumpr != null && cumpr < 80 ? 'Cumprir pelo menos 80% das sessões do cronograma (neste ciclo: ' + cumpr + '%).' : 'Manter o cumprimento do cronograma acima de 80%' + (cumpr != null ? ' (neste ciclo: ' + cumpr + '%).' : '.'))
      var alvoQ = Math.max(Math.ceil(qFeitas * 1.15 / 10) * 10, Math.min(meta * 15, 600))
      metas.push('Resolver ' + alvoQ + ' questões (neste ciclo: ' + qFeitas + ').')
      if (revisar.length) metas.push('Levar "' + revisar[0].assunto + '" (' + revisar[0].disciplina + ') para mais de 65% de acerto.')
      if (dias >= 3 && cad < dias * 0.8) metas.push('Ler o caderno de erros em todos os dias de estudo (neste ciclo: ' + cad + ' de ' + dias + ').')
      else if (ciclo >= 2 && !numeros.simulados) metas.push('Fazer 1 simulado completo, cronometrado.')
      else if (dias < 17) metas.push('Estudar pelo menos 17 dias dos próximos 21 (neste ciclo: ' + dias + ').')
    }
    metas = metas.slice(0, 4)

    var titulos = { elite: 'Ciclo de elite', bom: 'Bom ciclo', atencao: 'Ciclo abaixo do esperado', parado: 'Ciclo parado' }
    var conteudo = {
      v: 1, ciclo: ciclo, ini: d.ini, fim: d.fim, nome: al.nome || '', concurso: al.concurso || '',
      nivel: nivel, titulo: titulos[nivel],
      abertura: texto(T, 'abertura_' + nivel, V, sem),
      numeros: numeros, temas: temasDisc, totalTemas: temas.length,
      positivos: positivos.slice(0, 3),
      atencao: atencao.map(function (x) { return x.texto }), solucoes: solucoes.map(function (x) { return x.texto }),
      revisarIntro: revisar.length ? texto(T, 'revisar_intro', V, sem) : '', revisar: revisar.map(function (r) { delete r.peso; return r }),
      fortes: fortes,
      proximos: (d.proximos || []).filter(function (x) { return x && x.topico }).slice(0, 5),
      metasTitulo: texto(T, 'metas_intro', V, sem), metas: metas,
      fechamento: texto(T, 'fechamento', V, sem), assinatura: opcoes.assinatura || 'Cabo Jota'
    }
    var resumo = { cumprimento: cumpr, minutos: minutos, questoes: qFeitas, acerto: acerto, dias: dias, nivel: nivel }
    return { conteudo: conteudo, resumo: resumo, analise: textoSimples(conteudo), aviso: texto(T, 'aviso', V, sem) }
  }

  // versão em texto corrido (WhatsApp, histórico do mentor)
  function textoSimples (c) {
    var n = c.numeros, L = []
    L.push('RELATÓRIO DE 21 DIAS — CICLO ' + c.ciclo + ' (' + br(c.ini) + ' a ' + br(c.fim) + ')')
    L.push('', c.titulo.toUpperCase(), c.abertura, '')
    L.push('SEUS NÚMEROS')
    L.push('• Cronograma: ' + (n.cumprimento == null ? '--' : n.cumprimento + '%') + ' (' + n.concluidas + ' de ' + n.planejadas + ' sessões)')
    L.push('• Tempo de estudo: ' + hrs(n.minutos) + ' em ' + n.dias + ' de 21 dias')
    L.push('• Questões: ' + n.questoes + (n.acerto == null ? '' : ' · ' + n.acerto + '% de acerto'))
    L.push('• Caderno de erros: ' + n.diasCaderno + ' dia(s)' + (n.simulados ? ' · Simulados: ' + n.simulados + ' (média ' + n.simMedia + '%)' : ''))
    if (c.temas.length) { L.push('', 'O QUE VOCÊ ESTUDOU (' + c.totalTemas + ' temas de teoria)'); c.temas.forEach(function (t) { L.push('• ' + t.disciplina + ': ' + lista(t.topicos, 6) + (t.topicos.length > 6 ? ' e mais ' + (t.topicos.length - 6) : '')) }) }
    if (c.positivos.length) { L.push('', 'PONTOS FORTES'); c.positivos.forEach(function (t) { L.push('• ' + t) }) }
    if (c.atencao.length) { L.push('', 'PONTOS QUE MERECEM ATENÇÃO'); c.atencao.forEach(function (t) { L.push('• ' + t) }) }
    if (c.revisar.length) { L.push('', 'TEMAS PARA REVISAR', c.revisarIntro); c.revisar.forEach(function (r, i) { L.push((i + 1) + ') ' + r.assunto + ' (' + r.disciplina + '): ' + r.pct + '% em ' + r.feitas + ' questões' + (r.repetidos ? ', ' + r.repetidos + ' erro(s) repetido(s)' : '') + '. ' + r.acao) }) }
    if (c.solucoes.length) { L.push('', 'O QUE FAZER'); c.solucoes.forEach(function (t, i) { L.push((i + 1) + ') ' + t) }) }
    L.push('', c.metasTitulo.toUpperCase()); c.metas.forEach(function (t, i) { L.push((i + 1) + ') ' + t) })
    L.push('', c.fechamento, c.assinatura)
    return L.join('\n')
  }

  // ------------------------------------------------------------------
  // HTML (tela do aluno e prévia do mentor). Usa as cores da plataforma.
  // ------------------------------------------------------------------
  function esc (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
  function seta (a, b, suf) {
    if (a == null || b == null || (!a && !b)) return ''
    var dlt = Math.round(a - b); if (!dlt) return '<div class="rl-sd">= ciclo anterior</div>'
    return '<div class="rl-sd" style="color:' + (dlt > 0 ? '#6ddba0' : '#f07171') + '">' + (dlt > 0 ? '▲ +' : '▼ ') + dlt + (suf || '') + ' vs. ciclo anterior</div>'
  }
  var CSS = '<style>.rl{font-family:var(--f-texto,Inter,system-ui,sans-serif);color:var(--tx,#e6e7e3);letter-spacing:0}'
    + '.rl-hd{text-align:center;margin-bottom:14px}.rl-k{font-size:11px;font-weight:800;letter-spacing:1px;color:var(--ouro,#C9A83C);text-transform:uppercase}'
    + '.rl-p{font-size:12.5px;color:var(--tx3,#8a8f88);margin-top:3px}.rl-t{font-family:var(--f-titulo,Oswald,sans-serif);font-size:24px;font-weight:700;margin-top:10px;text-transform:uppercase;letter-spacing:.03em}'
    + '.rl-ab{font-size:14px;line-height:1.65;color:var(--tx2,#c3c6c0);margin-top:8px;text-align:left;background:var(--card2,#171c18);border-left:3px solid var(--ouro,#C9A83C);border-radius:10px;padding:12px 14px}'
    + '.rl-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.rl-n{background:var(--card2,#171c18);border:1px solid var(--bd,#262c28);border-radius:12px;padding:11px 12px}'
    + '.rl-n small{display:block;font-size:11.5px;color:var(--tx3,#8a8f88)}.rl-n b{display:block;font-size:22px;font-weight:800;margin-top:2px}.rl-n span{font-size:11px;color:var(--tx3,#8a8f88)}.rl-sd{font-size:11px;font-weight:700;color:var(--tx3,#8a8f88);margin-top:2px}'
    + '.rl-s{margin-top:16px}.rl-st{font-family:var(--f-titulo,Oswald,sans-serif);font-size:14px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px;display:flex;gap:8px;align-items:center}'
    + '.rl-c{background:var(--card2,#171c18);border:1px solid var(--bd,#262c28);border-radius:12px;padding:11px 13px;font-size:13.5px;line-height:1.6;color:var(--tx2,#c3c6c0)}'
    + '.rl-li{padding:6px 0;border-top:1px solid var(--bd,#262c28)}.rl-li:first-child{border-top:0;padding-top:0}.rl-li b{color:var(--tx,#e6e7e3)}'
    + '.rl-rv{display:flex;gap:10px;padding:9px 0;border-top:1px solid var(--bd,#262c28)}.rl-rv:first-child{border-top:0;padding-top:0}'
    + '.rl-pc{min-width:48px;height:48px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:15px;border:2px solid}'
    + '.rl-pc small{font-size:9px;font-weight:600}.rl-ms{border:1px solid var(--ouro,#C9A83C);background:rgba(201,168,60,.07)}'
    + '.rl-fe{text-align:center;margin-top:16px;font-size:14px;color:var(--tx2,#c3c6c0);line-height:1.6}.rl-as{font-family:var(--f-titulo,Oswald,sans-serif);color:var(--ouro,#C9A83C);font-size:16px;letter-spacing:.06em;text-transform:uppercase;margin-top:4px}'
    + '@media(max-width:420px){.rl-g{grid-template-columns:1fr 1fr}.rl-n b{font-size:19px}}</style>'
  function html (c) {
    if (!c) return ''
    var n = c.numeros || {}, a = n.anterior || {}
    var cor = { elite: '#6ddba0', bom: '#e8b04b', atencao: '#f07171', parado: '#f07171' }[c.nivel] || 'var(--ouro)'
    var icone = { elite: '🏆', bom: '💪', atencao: '⚠️', parado: '🔁' }[c.nivel] || '📊'
    var corAc = n.acerto == null ? 'var(--tx3)' : n.acerto >= 70 ? '#6ddba0' : n.acerto >= 55 ? '#e8b04b' : '#f07171'
    var corCr = n.cumprimento == null ? 'var(--tx3)' : n.cumprimento >= 80 ? '#6ddba0' : n.cumprimento >= 60 ? '#e8b04b' : '#f07171'
    var h = CSS + '<div class="rl"><div class="rl-hd"><div class="rl-k">Relatório do ciclo ' + c.ciclo + ' · 21 dias</div>'
      + '<div class="rl-p">' + br(c.ini) + ' a ' + br(c.fim) + (c.concurso ? ' · ' + esc(c.concurso) : '') + '</div>'
      + '<div style="font-size:40px;margin-top:8px">' + icone + '</div><div class="rl-t" style="color:' + cor + '">' + esc(c.titulo) + '</div>'
      + '<div class="rl-ab">' + esc(c.abertura) + '</div></div>'
    h += '<div class="rl-g">'
      + '<div class="rl-n"><small>📅 Cronograma cumprido</small><b style="color:' + corCr + '">' + (n.cumprimento == null ? '--' : n.cumprimento + '%') + '</b><span>' + n.concluidas + ' de ' + n.planejadas + ' sessões</span>' + seta(n.cumprimento, a.cumprimento, ' pts') + '</div>'
      + '<div class="rl-n"><small>⏱️ Tempo de estudo</small><b>' + hrs(n.minutos) + '</b><span>' + n.dias + ' de 21 dias com estudo</span>' + seta(Math.round(n.minutos / 60), Math.round(num(a.minutos) / 60), 'h') + '</div>'
      + '<div class="rl-n"><small>🎯 Questões</small><b>' + n.questoes + '</b><span style="color:' + corAc + '">' + (n.acerto == null ? 'sem questões' : n.acerto + '% de acerto') + '</span>' + seta(n.questoes, a.questoes, '') + '</div>'
      + '<div class="rl-n"><small>📓 Caderno · 🧪 Simulados</small><b>' + n.diasCaderno + ' dia(s)</b><span>' + (n.simulados ? n.simulados + ' simulado(s) · média ' + n.simMedia + '%' : 'nenhum simulado') + '</span></div></div>'
    if (c.temas && c.temas.length) {
      h += '<div class="rl-s"><div class="rl-st">📚 O que você estudou <span style="color:var(--tx3);font-size:12px;font-family:inherit;text-transform:none;letter-spacing:0">' + c.totalTemas + ' tema(s) de teoria</span></div><div class="rl-c">'
        + c.temas.map(function (t) { return '<div class="rl-li"><b>' + esc(t.disciplina) + ':</b> ' + esc(lista(t.topicos, 6)) + (t.topicos.length > 6 ? ' <span style="color:var(--tx3)">e mais ' + (t.topicos.length - 6) + '</span>' : '') + '</div>' }).join('') + '</div></div>'
    }
    if ((c.positivos && c.positivos.length) || (c.fortes && c.fortes.length)) {
      h += '<div class="rl-s"><div class="rl-st" style="color:#6ddba0">🟢 Pontos fortes</div><div class="rl-c" style="border-color:rgba(109,219,160,.4)">'
        + (c.positivos || []).map(function (t) { return '<div class="rl-li">' + esc(t) + '</div>' }).join('')
        + (c.fortes || []).map(function (f) { return '<div class="rl-li"><b>' + esc(f.assunto) + '</b> <span style="color:var(--tx3)">(' + esc(f.disciplina) + ')</span>: ' + f.pct + '% em ' + f.feitas + ' questões</div>' }).join('') + '</div></div>'
    }
    if (c.atencao && c.atencao.length) {
      h += '<div class="rl-s"><div class="rl-st" style="color:#f07171">🔴 Pontos que merecem atenção</div><div class="rl-c" style="border-color:rgba(240,113,113,.4)">'
        + c.atencao.map(function (t) { return '<div class="rl-li">' + esc(t) + '</div>' }).join('') + '</div></div>'
    }
    if (c.revisar && c.revisar.length) {
      h += '<div class="rl-s"><div class="rl-st" style="color:#e8b04b">🔁 Temas para revisar</div><div class="rl-c"><div style="margin-bottom:8px">' + esc(c.revisarIntro) + '</div>'
        + c.revisar.map(function (r) {
          var cc = r.pct >= 55 ? '#e8b04b' : '#f07171'
          return '<div class="rl-rv"><div class="rl-pc" style="border-color:' + cc + ';color:' + cc + '">' + r.pct + '%<small>' + r.feitas + 'q</small></div><div><b>' + esc(r.assunto) + '</b> <span style="color:var(--tx3);font-size:12px">' + esc(r.disciplina) + (r.repetidos ? ' · ' + r.repetidos + ' erro(s) repetido(s)' : '') + '</span><div style="font-size:12.5px;margin-top:2px">' + esc(r.acao) + '</div></div></div>'
        }).join('') + '</div></div>'
    }
    if (c.solucoes && c.solucoes.length) {
      h += '<div class="rl-s"><div class="rl-st">🛠️ O que fazer</div><div class="rl-c">'
        + c.solucoes.map(function (t, i) { return '<div class="rl-li"><b>' + (i + 1) + '.</b> ' + esc(t) + '</div>' }).join('') + '</div></div>'
    }
    h += '<div class="rl-s"><div class="rl-st" style="color:var(--ouro,#C9A83C)">🎖️ ' + esc(c.metasTitulo) + '</div><div class="rl-c rl-ms">'
      + c.metas.map(function (t, i) { return '<div class="rl-li"><b>' + (i + 1) + ')</b> ' + esc(t) + '</div>' }).join('')
      + (c.proximos && c.proximos.length ? '<div class="rl-li" style="font-size:12.5px;color:var(--tx3)">Próximos temas de teoria no seu plano: ' + esc(lista(c.proximos.map(function (p) { return p.topico }), 5)) + '.</div>' : '')
      + '</div></div>'
    h += '<div class="rl-fe">' + esc(c.fechamento) + '<div class="rl-as">' + esc(c.assinatura) + '</div></div></div>'
    return h
  }

  return { montar: montar, html: html, textoSimples: textoSimples, TEXTOS: TEXTOS, texto: texto }
})
