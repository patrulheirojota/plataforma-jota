// =====================================================================
// LEMBRETE DIARIO (18h): a Vercel chama sozinha uma vez por dia (vercel.json -> crons)
// 1) gera e envia os relatorios de 21 dias de quem fechou o ciclo
// 2) no maximo 1 lembrete por aluno: acesso vencendo ou Missao de hoje ainda nao comecada.
// Protegido pela variavel CRON_SECRET (a Vercel envia automaticamente).
// =====================================================================
const P = require('./_push')
const R = require('./_relatorios')

module.exports = async function (req, res) {
  const segredo = process.env.CRON_SECRET || ''
  const veio = String(req.headers.authorization || '')
  if (!segredo || veio !== 'Bearer ' + segredo) { res.status(401).json({ erro: 'nao autorizado' }); return }
  let relatorios = null
  try { relatorios = await R.gerarRelatorios(25) } catch (e) { relatorios = { ok: false, erro: String(e && e.message || e).slice(0, 200) } }
  if (!P.pronto()) { res.status(200).json({ relatorios, lembretes: 'notificacoes ainda nao configuradas' }); return }
  try {
    const lista = await P.banco('rpc/lembretes_do_dia', { method: 'POST', body: '{}' })
    let enviados = 0, falhas = 0
    for (const l of lista || []) {
      const tipo = /vence/i.test(l.titulo) ? 'vencimento' : 'diario'
      const r = await P.enviar([l.aluno_id], { titulo: l.titulo, corpo: l.corpo, url: l.url, tag: tipo }, tipo)
      enviados += r.enviados; falhas += r.falhas
    }
    res.status(200).json({ ok: true, relatorios, alunos: (lista || []).length, enviados, falhas })
  } catch (e) {
    res.status(500).json({ relatorios, erro: String(e && e.message || e).slice(0, 200) })
  }
}
