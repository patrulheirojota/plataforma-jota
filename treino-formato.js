// =====================================================================
// TREINO TAF — formato dos arquivos (j365-treino v1) e anamnese fisica
// Usado pela tela do mentor (treino-admin.html), pela tela do aluno
// (treino-taf.html) e pelos testes automaticos.
// =====================================================================
;(function (raiz) {
  var CATEGORIAS = ['musculacao', 'taf-barra', 'taf-flexao', 'taf-abdominal', 'corrida', 'natacao', 'mobilidade', 'aquecimento', 'core', 'cardio']
  var LOCAIS = ['academia', 'rua', 'casa', 'piscina']
  var REGISTROS = ['kg', 'reps', 's', 'min', 'm', 'km', 'nada']
  var TESTES = ['barra', 'flexao', 'abdominal', 'corrida', 'natacao', 'outro']
  var TIPOS_SESSAO = ['academia', 'rua', 'barra', 'simulado-taf', 'natacao', 'casa', 'descanso-ativo']
  var NIVEIS = ['iniciante', 'intermediario', 'avancado']
  var SEXOS = ['M', 'F', 'todos']
  var UNIDADES_INDICE = ['reps', 's', 'm', 'min']
  var CODIGO = /^[a-z0-9]+(-[a-z0-9]+)*$/

  function tipoDe (v) { return Array.isArray(v) ? 'lista' : v === null ? 'nulo' : typeof v }
  function inteiro (v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v }

  // le o texto colado: aceita com ou sem ```json ... ```
  function lerTexto (txt) {
    var s = String(txt || '').trim()
    var m = /```(?:json)?\s*([\s\S]*?)```/i.exec(s)
    if (m) s = m[1].trim()
    if (!s) return { erro: 'Cole o conteudo do arquivo.' }
    try { return { obj: JSON.parse(s) } } catch (e) {
      var pos = /position (\d+)/i.exec(e.message)
      var linha = ''
      if (pos) { linha = ' (linha ' + (s.slice(0, +pos[1]).split('\n').length) + ')' }
      return { erro: 'O texto nao e um JSON valido' + linha + '. Peca para a Central de Treinos gerar o arquivo de novo. Detalhe: ' + e.message }
    }
  }

  function validarExercicio (x, onde, erros, avisos) {
    if (!x || tipoDe(x) !== 'object') { erros.push(onde + ': exercicio vazio ou invalido.'); return }
    if (!x.codigo || !CODIGO.test(x.codigo)) erros.push(onde + ': codigo "' + (x.codigo || '') + '" invalido (use minusculas, sem acento, palavras separadas por hifen).')
    if (!x.nome || typeof x.nome !== 'string') erros.push(onde + ' (' + (x.codigo || '?') + '): falta o nome.')
    if (x.categoria && CATEGORIAS.indexOf(x.categoria) < 0) avisos.push(onde + ' (' + x.codigo + '): categoria "' + x.categoria + '" fora da lista; sera salva assim mesmo.')
    if (x.local != null && tipoDe(x.local) !== 'lista') erros.push(onde + ' (' + x.codigo + '): "local" deve ser uma lista, ex.: ["academia"].')
    ;(Array.isArray(x.local) ? x.local : []).forEach(function (l) { if (LOCAIS.indexOf(l) < 0) avisos.push(onde + ' (' + x.codigo + '): local "' + l + '" fora da lista.') })
    if (REGISTROS.indexOf(x.registro) < 0) erros.push(onde + ' (' + (x.codigo || '?') + '): "registro" deve ser um destes: ' + REGISTROS.join(', ') + '.')
    if (x.teste_taf != null && TESTES.indexOf(x.teste_taf) < 0) erros.push(onde + ' (' + x.codigo + '): "teste_taf" deve ser um destes: ' + TESTES.join(', ') + ' (ou null).')
    if (x.video_url && !/^https?:\/\//i.test(x.video_url)) avisos.push(onde + ' (' + x.codigo + '): link do video nao comeca com http; sera ignorado.')
  }

  function validarExercicios (lista, onde, erros, avisos) {
    var vistos = {}
    if (tipoDe(lista) !== 'lista') { erros.push('"exercicios" deve ser uma lista.'); return vistos }
    lista.forEach(function (x, i) {
      validarExercicio(x, onde + ' ' + (i + 1), erros, avisos)
      if (x && x.codigo) {
        if (vistos[x.codigo]) erros.push('O codigo "' + x.codigo + '" aparece duas vezes.')
        vistos[x.codigo] = x
      }
    })
    return vistos
  }

  // biblioteca: objeto { codigo: {registro, teste_taf, ...} } com o que ja existe na plataforma
  function validar (obj, biblioteca) {
    var erros = [], avisos = [], resumo = {}
    biblioteca = biblioteca || {}
    if (!obj || tipoDe(obj) !== 'object') return { erros: ['O arquivo deve ser um objeto JSON { ... }.'], avisos: avisos, resumo: resumo }
    if (obj.formato !== 'j365-treino') erros.push('"formato" deve ser "j365-treino".')
    if (obj.versao !== 1) erros.push('"versao" deve ser 1.')
    var tipo = obj.tipo
    if (['biblioteca', 'indices', 'programa'].indexOf(tipo) < 0) { erros.push('"tipo" deve ser "biblioteca", "indices" ou "programa".'); return { tipo: tipo, erros: erros, avisos: avisos, resumo: resumo } }

    if (tipo === 'biblioteca') {
      if (!Array.isArray(obj.exercicios) || !obj.exercicios.length) erros.push('A biblioteca precisa ter a lista "exercicios" com pelo menos 1 exercicio.')
      else {
        var v = validarExercicios(obj.exercicios, 'Exercicio', erros, avisos)
        var novos = 0, atual = 0
        Object.keys(v).forEach(function (c) { if (biblioteca[c]) atual++; else novos++ })
        resumo = { exercicios: obj.exercicios.length, novos: novos, atualizados: atual }
      }
    }

    if (tipo === 'indices') {
      if (!obj.concurso || typeof obj.concurso !== 'string') erros.push('Falta "concurso" (ex.: "PMAL").')
      if (!Array.isArray(obj.testes) || !obj.testes.length) erros.push('Falta a lista "testes".')
      else {
        obj.testes.forEach(function (t, i) {
          var o = 'Teste ' + (i + 1) + (t && t.nome ? ' (' + t.nome + ')' : '')
          if (!t || tipoDe(t) !== 'object') { erros.push(o + ': invalido.'); return }
          if (TESTES.indexOf(t.teste) < 0) erros.push(o + ': "teste" deve ser um destes: ' + TESTES.join(', ') + '.')
          if (SEXOS.indexOf(t.sexo) < 0) erros.push(o + ': "sexo" deve ser "M", "F" ou "todos".')
          if (UNIDADES_INDICE.indexOf(t.unidade) < 0) erros.push(o + ': "unidade" deve ser um destes: ' + UNIDADES_INDICE.join(', ') + '.')
          if (t.minimo != null && typeof t.minimo !== 'number') erros.push(o + ': "minimo" deve ser um numero (sem aspas).')
          if (t.minimo == null && !(Array.isArray(t.faixas) && t.faixas.length)) avisos.push(o + ': sem "minimo" e sem "faixas" — confira no edital.')
          if (t.faixas != null && !Array.isArray(t.faixas)) erros.push(o + ': "faixas" deve ser uma lista.')
          ;(Array.isArray(t.faixas) ? t.faixas : []).forEach(function (f, j) {
            if (!f || typeof f.de !== 'number' || typeof f.ate !== 'number' || typeof f.pontos !== 'number') erros.push(o + ', faixa ' + (j + 1) + ': use numeros em "de", "ate" e "pontos".')
          })
          ;['idade_min', 'idade_max', 'tempo_limite_s', 'tentativas'].forEach(function (c) { if (t[c] != null && !inteiro(t[c])) erros.push(o + ': "' + c + '" deve ser um numero inteiro ou null.') })
          if (t.carater && ['eliminatorio', 'classificatorio'].indexOf(t.carater) < 0) avisos.push(o + ': "carater" fora do padrao (eliminatorio / classificatorio).')
        })
        if (!obj.fonte) avisos.push('Sem "fonte" (item do edital). Recomendo informar para conferencia.')
        resumo = { concurso: obj.concurso, cargo: obj.cargo || '', testes: obj.testes.length }
      }
    }

    if (tipo === 'programa') {
      if (!obj.codigo || !CODIGO.test(obj.codigo)) erros.push('"codigo" do programa invalido (ex.: "pmal-intermediario-8s-m").')
      if (!obj.titulo) erros.push('Falta o "titulo" do programa.')
      if (obj.nivel && NIVEIS.indexOf(obj.nivel) < 0) avisos.push('"nivel" fora do padrao (iniciante / intermediario / avancado).')
      if (obj.sexo && SEXOS.indexOf(obj.sexo) < 0) avisos.push('"sexo" fora do padrao (M / F / todos).')
      if (!inteiro(obj.semanas_total) || obj.semanas_total < 1) erros.push('"semanas_total" deve ser um numero inteiro (ex.: 8).')
      if (!inteiro(obj.dias_por_semana) || obj.dias_por_semana < 1 || obj.dias_por_semana > 7) erros.push('"dias_por_semana" deve ser de 1 a 7.')
      var emb = {}
      if (obj.exercicios != null) emb = validarExercicios(obj.exercicios, 'Exercicio novo', erros, avisos)
      var conhecido = function (c) { return emb[c] || biblioteca[c] }
      var nSess = 0, nItens = 0, nSeries = 0, usados = {}, faltam = {}
      if (!Array.isArray(obj.semanas) || !obj.semanas.length) erros.push('Falta a lista "semanas".')
      else {
        if (inteiro(obj.semanas_total) && obj.semanas.length !== obj.semanas_total) erros.push('O programa diz ' + obj.semanas_total + ' semanas, mas o arquivo traz ' + obj.semanas.length + '. Escreva todas as semanas por extenso.')
        obj.semanas.forEach(function (sem, i) {
          var os = 'Semana ' + (i + 1)
          if (!sem || sem.semana !== i + 1) erros.push(os + ': o campo "semana" deveria ser ' + (i + 1) + '.')
          if (!sem || !Array.isArray(sem.sessoes) || !sem.sessoes.length) { erros.push(os + ': sem sessoes.'); return }
          if (inteiro(obj.dias_por_semana) && sem.sessoes.length > obj.dias_por_semana) erros.push(os + ': ' + sem.sessoes.length + ' sessoes, mas "dias_por_semana" e ' + obj.dias_por_semana + '.')
          var dias = {}
          sem.sessoes.forEach(function (se, j) {
            nSess++
            var od = os + ', dia ' + (se && se.dia != null ? se.dia : j + 1)
            if (!se || !inteiro(se.dia) || se.dia < 1) erros.push(od + ': "dia" deve ser 1, 2, 3...')
            else { if (dias[se.dia]) erros.push(od + ': ha duas sessoes com o mesmo "dia".'); dias[se.dia] = 1 }
            if (!se) return
            if (!se.titulo) avisos.push(od + ': sessao sem titulo.')
            if (TIPOS_SESSAO.indexOf(se.tipo) < 0) erros.push(od + ': "tipo" deve ser um destes: ' + TIPOS_SESSAO.join(', ') + '.')
            if (!Array.isArray(se.blocos) || !se.blocos.length) { erros.push(od + ': sem blocos.'); return }
            se.blocos.forEach(function (bl, k) {
              var ob = od + ', bloco "' + ((bl && bl.nome) || (k + 1)) + '"'
              if (!bl || !Array.isArray(bl.itens) || !bl.itens.length) { erros.push(ob + ': sem itens.'); return }
              bl.itens.forEach(function (it, m) {
                var oi = ob + ', item ' + (m + 1) + (it && it.ex ? ' (' + it.ex + ')' : '')
                nItens++
                if (!it || !it.ex) { erros.push(oi + ': falta "ex" (codigo do exercicio).'); return }
                usados[it.ex] = 1
                if (!conhecido(it.ex)) faltam[it.ex] = 1
                if (!inteiro(it.series) || it.series < 1) erros.push(oi + ': "series" deve ser um numero inteiro (1 para exercicio continuo).')
                else nSeries += it.series
                if (REGISTROS.indexOf(it.registro) < 0) erros.push(oi + ': "registro" deve ser um destes: ' + REGISTROS.join(', ') + '.')
                if (it.series_detalhe != null) {
                  if (!Array.isArray(it.series_detalhe)) erros.push(oi + ': "series_detalhe" deve ser uma lista.')
                  else if (inteiro(it.series) && it.series_detalhe.length !== it.series) erros.push(oi + ': "series_detalhe" tem ' + it.series_detalhe.length + ' posicoes, mas "series" e ' + it.series + '.')
                }
                ;['descanso_s', 'duracao_min', 'distancia_m'].forEach(function (c) { if (it[c] != null && typeof it[c] !== 'number') erros.push(oi + ': "' + c + '" deve ser numero (sem aspas).') })
                var ex = conhecido(it.ex)
                if (se.tipo === 'simulado-taf' && ex && !ex.teste_taf) avisos.push(oi + ': exercicio de simulado sem "teste_taf"; o resultado nao sera comparado com o indice.')
              })
            })
          })
        })
      }
      var lf = Object.keys(faltam)
      if (lf.length) erros.push('Exercicios usados que nao estao na biblioteca nem no campo "exercicios": ' + lf.join(', ') + '.')
      resumo = { titulo: obj.titulo, semanas: (obj.semanas || []).length, sessoes: nSess, itens: nItens, series: nSeries,
        exercicios_usados: Object.keys(usados).length, exercicios_novos: Object.keys(emb).filter(function (c) { return !biblioteca[c] }).length }
    }
    return { tipo: tipo, erros: erros, avisos: avisos, resumo: resumo }
  }

  // ------------------------------------------------------------------
  // ANAMNESE FISICA — perguntas (o aluno responde em treino-taf.html)
  // tipos: txt, num, data, area, um (uma opcao), varios (marcar varias), sn (sim/nao), check (concordo)
  // ------------------------------------------------------------------
  var PARQ = [
    'Algum medico ja disse que voce tem problema no coracao ou pressao alta e que so deve fazer atividade fisica com orientacao medica?',
    'Voce sente dor no peito quando faz atividade fisica?',
    'No ultimo mes, voce sentiu dor no peito sem estar fazendo atividade fisica?',
    'Voce perde o equilibrio por tontura ou ja perdeu a consciencia?',
    'Voce tem algum problema nos ossos ou nas articulacoes que pode piorar com a atividade fisica?',
    'Voce toma algum remedio para pressao ou para o coracao?',
    'Existe alguma outra razao pela qual voce nao deveria fazer atividade fisica?'
  ]
  var ANAMNESE = [
    { id: 'dados', t: 'Seus dados', d: 'O edital usa indices diferentes por sexo e, as vezes, por idade.', campos: [
      { k: 'nasc', l: 'Data de nascimento', tipo: 'data', obrig: 1 },
      { k: 'sexo', l: 'Sexo (para os indices do edital)', tipo: 'um', op: ['Masculino', 'Feminino'], obrig: 1 },
      { k: 'altura', l: 'Altura (cm)', tipo: 'num', ph: 'Ex.: 175', obrig: 1 },
      { k: 'peso', l: 'Peso (kg)', tipo: 'num', ph: 'Ex.: 78', obrig: 1 },
      { k: 'concurso', l: 'Concurso alvo do TAF', tipo: 'txt', ph: 'Ex.: PMAL - Soldado', obrig: 1 },
      { k: 'data_taf', l: 'Data prevista do TAF (se ja souber)', tipo: 'data' },
      { k: 'cidade', l: 'Cidade onde voce treina', tipo: 'txt' }
    ] },
    { id: 'saude', t: 'Saude e seguranca', d: 'Responda com sinceridade. Se marcar SIM em alguma das 7 primeiras, procure um medico antes de comecar: o treino sera adaptado a voce.', campos: PARQ.map(function (p, i) { return { k: 'parq' + (i + 1), l: (i + 1) + '. ' + p, tipo: 'sn', obrig: 1 } }).concat([
      { k: 'lesoes', l: 'Voce tem ou ja teve lesao em alguma destas regioes?', tipo: 'varios', op: ['Ombro', 'Cotovelo', 'Punho ou mao', 'Coluna cervical (pescoco)', 'Coluna lombar', 'Quadril', 'Joelho', 'Tornozelo ou pe', 'Nenhuma'], obrig: 1 },
      { k: 'lesoes_desc', l: 'Se teve lesao: o que aconteceu, quando, e se ainda sente dor', tipo: 'area' },
      { k: 'cirurgias', l: 'Ja fez alguma cirurgia? Qual e quando?', tipo: 'area' },
      { k: 'condicoes', l: 'Voce tem alguma destas condicoes?', tipo: 'varios', op: ['Asma ou bronquite', 'Pressao alta', 'Diabetes', 'Problema no coracao', 'Labirintite ou tontura', 'Nenhuma'], obrig: 1 },
      { k: 'remedios', l: 'Usa algum remedio de forma continua? Qual?', tipo: 'area' },
      { k: 'fuma', l: 'Voce fuma ou usa cigarro eletronico?', tipo: 'um', op: ['Nao', 'Sim', 'Parei'], obrig: 1 },
      { k: 'sono', l: 'Quantas horas voce dorme por noite, em media?', tipo: 'um', op: ['Menos de 5 h', '5 a 6 h', '7 a 8 h', 'Mais de 8 h'], obrig: 1 },
      { k: 'atestado', l: 'Atestado medico para atividade fisica', tipo: 'um', op: ['Ja tenho', 'Vou providenciar', 'Nao tenho'], obrig: 1 }
    ]) },
    { id: 'historico', t: 'Historico de treino', campos: [
      { k: 'modalidades', l: 'O que voce pratica hoje?', tipo: 'varios', op: ['Musculacao', 'Corrida', 'Natacao', 'Funcional ou CrossFit', 'Lutas', 'Futebol ou outro esporte', 'Ciclismo', 'Nada no momento'], obrig: 1 },
      { k: 'freq', l: 'Quantas vezes por semana voce treina hoje?', tipo: 'um', op: ['Nenhuma', '1 a 2', '3 a 4', '5 ou mais'], obrig: 1 },
      { k: 'tempo_treino', l: 'Ha quanto tempo voce treina sem parar?', tipo: 'um', op: ['Nao treino', 'Menos de 3 meses', '3 a 12 meses', '1 a 2 anos', 'Mais de 2 anos'], obrig: 1 },
      { k: 'ja_taf', l: 'Ja fez algum TAF de concurso?', tipo: 'um', op: ['Nunca', 'Ja fiz e passei', 'Ja fiz e reprovei'], obrig: 1 },
      { k: 'ja_taf_desc', l: 'Se ja fez: qual concurso e em qual teste teve mais dificuldade?', tipo: 'area' },
      { k: 'nada', l: 'Voce sabe nadar?', tipo: 'um', op: ['Sim, bem', 'Sim, com dificuldade', 'Nao sei nadar'], obrig: 1 }
    ] },
    { id: 'marcas', t: 'Suas marcas hoje (teste de base)', d: 'Faca os testes antes de preencher: descansado, com 10 minutos de aquecimento. Pode ser em dias diferentes. Deixe em branco o que nao conseguiu testar. Essas marcas sao o ponto de partida do seu grafico de evolucao.', campos: [
      { k: 'm_barra', l: 'Barra fixa: repeticoes completas (sem balanco, queixo acima da barra)', tipo: 'num', un: 'reps', teste: 'barra' },
      { k: 'm_barra_iso', l: 'Barra isometrica: segundos com o queixo acima da barra', tipo: 'num', un: 's', teste: 'barra' },
      { k: 'm_flexao', l: 'Flexao de braco: repeticoes completas em 1 minuto', tipo: 'num', un: 'reps', teste: 'flexao' },
      { k: 'm_abdominal', l: 'Abdominal: repeticoes em 1 minuto (o tipo cobrado no seu edital)', tipo: 'num', un: 'reps', teste: 'abdominal' },
      { k: 'm_corrida12', l: 'Corrida de 12 minutos: distancia percorrida (metros)', tipo: 'num', un: 'm', teste: 'corrida' },
      { k: 'm_corrida_outra', l: 'Ou a corrida do seu edital: distancia e tempo (ex.: 2.400 m em 12:30)', tipo: 'txt' },
      { k: 'm_natacao', l: 'Natacao 50 m: tempo (ex.: 0:58)', tipo: 'txt' },
      { k: 'm_outros', l: 'Outros testes do seu edital e seus resultados', tipo: 'area' },
      { k: 'm_video', l: 'Link de video da sua barra e flexao (opcional: Google Drive ou YouTube nao listado)', tipo: 'txt', ph: 'https://...' }
    ] },
    { id: 'rotina', t: 'Rotina e estrutura', campos: [
      { k: 'dias_semana', l: 'Quantos dias por semana voce consegue treinar?', tipo: 'um', op: ['2', '3', '4', '5', '6'], obrig: 1 },
      { k: 'dias_quais', l: 'Quais dias?', tipo: 'varios', op: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom', 'Varia com a escala'], obrig: 1 },
      { k: 'tempo_sessao', l: 'Quanto tempo por treino?', tipo: 'um', op: ['30 min', '45 min', '60 min', '90 min ou mais'], obrig: 1 },
      { k: 'horario', l: 'Em que horario?', tipo: 'um', op: ['Madrugada ou muito cedo', 'Manha', 'Tarde', 'Noite', 'Varia'], obrig: 1 },
      { k: 'locais', l: 'Onde voce pode treinar?', tipo: 'varios', op: ['Academia', 'Rua ou pista', 'Casa', 'Piscina', 'Praca com barra'], obrig: 1 },
      { k: 'equip', l: 'O que voce tem em casa?', tipo: 'varios', op: ['Barra fixa', 'Halteres', 'Elastico', 'Colchonete', 'Nada'] },
      { k: 'trabalho', l: 'Trabalho e escala (ex.: comercial, 12x36, 24x72, estudante)', tipo: 'txt', obrig: 1 },
      { k: 'relogio', l: 'Usa relogio ou aplicativo para correr?', tipo: 'um', op: ['Relogio com GPS', 'Aplicativo no celular', 'Nenhum'] }
    ] },
    { id: 'objetivo', t: 'Objetivo e compromisso', campos: [
      { k: 'dificuldade', l: 'Em quais testes voce tem mais dificuldade?', tipo: 'varios', op: ['Barra', 'Flexao', 'Abdominal', 'Corrida', 'Natacao', 'Outro'], obrig: 1 },
      { k: 'nota', l: 'De 0 a 10, como esta o seu condicionamento hoje?', tipo: 'um', op: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], obrig: 1 },
      { k: 'composicao', l: 'Alem do TAF, qual o seu objetivo com o corpo?', tipo: 'um', op: ['Perder gordura', 'Ganhar massa muscular', 'Manter', 'Nao sei'] },
      { k: 'obs', l: 'Algo mais que o seu treinador deve saber?', tipo: 'area' },
      { k: 'c_registro', l: 'Vou registrar TODAS as series de todos os treinos, inclusive quando nao conseguir completar.', tipo: 'check', obrig: 1 },
      { k: 'c_dor', l: 'Vou avisar o mentor na hora se sentir dor, mal-estar ou lesao, e nao vou treinar com dor.', tipo: 'check', obrig: 1 },
      { k: 'c_lgpd', l: 'Autorizo o uso destas informacoes, inclusive as de saude, somente para montar e acompanhar o meu treino no Metodo J365.', tipo: 'check', obrig: 1 }
    ] }
  ]

  function idade (nasc) {
    if (!nasc) return null
    var d = new Date(nasc + 'T12:00:00'), h = new Date()
    if (isNaN(d)) return null
    var a = h.getFullYear() - d.getFullYear()
    if (h.getMonth() < d.getMonth() || (h.getMonth() === d.getMonth() && h.getDate() < d.getDate())) a--
    return a
  }

  // perguntas obrigatorias sem resposta
  function faltando (r) {
    var f = []
    r = r || {}
    ANAMNESE.forEach(function (s) {
      s.campos.forEach(function (c) {
        if (!c.obrig) return
        var v = r[c.k]
        var vazio = v == null || v === '' || (Array.isArray(v) && !v.length) || (c.tipo === 'check' && v !== true)
        if (vazio) f.push({ sec: s.t, k: c.k, l: c.l })
      })
    })
    return f
  }

  // pontos de atencao (para o mentor)
  function alertas (r) {
    var a = []
    r = r || {}
    var parq = []
    for (var i = 1; i <= 7; i++) if (r['parq' + i] === 'Sim') parq.push(i)
    if (parq.length) a.push('PAR-Q com SIM na(s) pergunta(s) ' + parq.join(', ') + ': pedir liberacao medica antes de iniciar.')
    var les = (r.lesoes || []).filter(function (x) { return x !== 'Nenhuma' })
    if (les.length) a.push('Lesao (atual ou anterior): ' + les.join(', ') + (r.lesoes_desc ? ' — ' + String(r.lesoes_desc).trim().replace(/[.]+$/, '') : '') + '.')
    var cond = (r.condicoes || []).filter(function (x) { return x !== 'Nenhuma' })
    if (cond.length) a.push('Condicoes de saude: ' + cond.join(', ') + '.')
    if (r.atestado && r.atestado !== 'Ja tenho') a.push('Sem atestado medico (' + r.atestado.toLowerCase() + ').')
    if (r.sono === 'Menos de 5 h') a.push('Dorme menos de 5 h por noite: cuidado com volume e recuperacao.')
    if (r.nada === 'Nao sei nadar') a.push('Nao sabe nadar: se o edital cobrar natacao, encaminhar para aulas.')
    return a
  }

  function valorTexto (c, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return ''
    if (Array.isArray(v)) return v.join(', ')
    if (c.tipo === 'check') return v === true ? 'Sim' : ''
    if (c.tipo === 'data') { var p = String(v).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(v) }
    return String(v) + (c.un ? ' ' + c.un : '')
  }

  // texto pronto para colar na Central de Treinos
  function anamneseTexto (r, aluno) {
    r = r || {}
    var id = idade(r.nasc)
    var L = []
    L.push('ANAMNESE FISICA — ' + ((aluno && aluno.nome) || 'Aluno') + (id != null ? ' · ' + id + ' anos' : '') + (r.sexo ? ' · ' + r.sexo : ''))
    var al = alertas(r)
    if (al.length) { L.push(''); L.push('PONTOS DE ATENCAO'); al.forEach(function (x) { L.push('- ' + x) }) }
    ANAMNESE.forEach(function (s) {
      var linhas = []
      s.campos.forEach(function (c) {
        if (c.tipo === 'check' || /^parq/.test(c.k)) return
        var v = valorTexto(c, r[c.k])
        if (v) linhas.push('- ' + c.l.replace(/^\d+\.\s*/, '') + ': ' + v)
      })
      if (s.id === 'saude') {
        var sim = []
        for (var i = 1; i <= 7; i++) if (r['parq' + i] === 'Sim') sim.push(i)
        linhas.unshift('- PAR-Q: ' + (sim.length ? 'SIM nas perguntas ' + sim.join(', ') : 'todas NAO'))
      }
      if (linhas.length) { L.push(''); L.push(s.t.toUpperCase()); L = L.concat(linhas) }
    })
    L.push('')
    L.push('PEDIDO: com base nesta anamnese, siga o fluxo: confirme o que faltar, proponha o desenho do programa para o concurso ' + (r.concurso || '(informar)') + ' e aguarde meu "aprovado" antes de gerar o JSON.')
    return L.join('\n')
  }

  // marcas da anamnese que viram a 1a avaliacao (ponto de partida dos graficos)
  function marcasIniciais (r) {
    var out = []
    r = r || {}
    ANAMNESE.forEach(function (s) {
      s.campos.forEach(function (c) {
        if (!c.teste || r[c.k] === '' || r[c.k] == null) return
        var n = Number(String(r[c.k]).replace(',', '.'))
        if (isFinite(n) && n >= 0) out.push({ teste: c.teste, resultado: n, unidade: c.un, obs: c.l })
      })
    })
    return out
  }

  var API = {
    CATEGORIAS: CATEGORIAS, LOCAIS: LOCAIS, REGISTROS: REGISTROS, TESTES: TESTES, TIPOS_SESSAO: TIPOS_SESSAO,
    lerTexto: lerTexto, validar: validar,
    ANAMNESE: ANAMNESE, idade: idade, faltando: faltando, alertas: alertas, anamneseTexto: anamneseTexto, marcasIniciais: marcasIniciais
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = API
  else raiz.TreinoFormato = API
})(this)
