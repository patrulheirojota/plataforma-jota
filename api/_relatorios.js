// =====================================================================
// RELATÓRIO AUTOMÁTICO DE 21 DIAS: gera e envia para quem fechou o ciclo.
// Chamado todo dia pelo lembrete diário (api/lembretes.js). Não usa serviço pago.
// Precisa: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY na Vercel
//          e o SQL atualizacao-relatorio-automatico.sql no Supabase.
// =====================================================================
const P = require('./_push')
const Motor = require('../relatorio-motor.js')

async function gerarRelatorios (limite) {
  const c = P.cfg()
  if (!c.url || !c.chave) return { ok: false, erro: 'faltam SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' }
  const cfgRel = (await P.banco('relatorio_config?select=*&id=eq.1'))[0] || {}
  if (cfgRel.auto_ativo === false) return { ok: true, desligado: true, gerados: 0 }
  const textos = {}
  for (const t of (await P.banco('relatorio_textos?select=chave,texto')) || []) textos[t.chave] = t.texto
  const lista = await P.banco('rpc/relatorios_vencidos', { method: 'POST', body: JSON.stringify({ p_limite: limite || 25 }) })
  let gerados = 0, erros = 0, avisados = 0
  const inicio = Date.now()
  for (const v of lista || []) {
    if (Date.now() - inicio > 8000) break // a Vercel gratuita corta em ~10 s; o resto vai amanhã
    try {
      const dados = await P.banco('rpc/relatorio_dados', { method: 'POST', body: JSON.stringify({ p_aluno: v.aluno_id, p_ini: v.ini, p_fim: v.fim }) })
      const r = Motor.montar(dados, { ciclo: v.ciclo, textos, assinatura: cfgRel.assinatura })
      await P.banco('rpc/relatorio_registrar', { method: 'POST', body: JSON.stringify({
        p_aluno: v.aluno_id, p_ciclo: v.ciclo, p_ini: v.ini, p_fim: v.fim,
        p_resumo: r.resumo, p_conteudo: r.conteudo, p_analise: r.analise, p_aviso: r.aviso }) })
      gerados++
      if (P.pronto()) {
        try {
          const e = await P.enviar([v.aluno_id], { titulo: '📊 Seu relatório de 21 dias chegou', corpo: r.aviso, url: '/cronograma.html#relatorio', tag: 'relatorio' }, 'avisos')
          if (e.enviados) avisados++
        } catch (x) {}
      }
    } catch (e) { erros++ }
  }
  return { ok: true, vencidos: (lista || []).length, gerados, avisados, erros }
}

module.exports = { gerarRelatorios }
