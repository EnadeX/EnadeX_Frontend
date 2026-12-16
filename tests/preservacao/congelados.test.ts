// Arquivos de lógica dos subprojetos que a refatoração visual não pode alterar (plano, seção 0).
// Os hashes foram gravados no início da refatoração, sobre a `master`. Os de lib/multienade/ foram regravados em
// 18/10/2026, quando o autor refez a modelagem do MultiENADE (EnadeX/multi_enade/EXPLORACAO_MODELO_*.md).
// Os de lib/enade-time/{api,types}.ts e hooks/useAnalises.ts foram regravados em 25/11/2026: rota GET /analises/descritiva
// (estatística por curso-ano) e campos desvio_padrao_*_curso_ano. Os hashes são do conteúdo com fim de linha LF.
// O de lib/e-xplainenade/api.ts foi regravado em 14/12/2026: campos ic_inf_95_robusto/ic_sup_95_robusto (IC 95% com HC3),
// dif_rel/magnitude_diverge/limiar_magnitude (critério de magnitude WLS × OLS) e hash_versao_algoritmo (hash da base, v2),
// pedidos pela banca do TCC (como o commit dbf3ccb fez para o Exec-ID).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import congelados from './congelados.json'

// 15/12/2026: lib/enade-time/{amostra,export,types}.ts regravados para alinhar o painel ao artigo do TCC (médias simples por
// curso-ano, n de cursos com nota e relatório exportado sem tendência entre edições).
describe('arquivos congelados', () => {
  it.each(Object.entries(congelados))('%s não mudou', (arquivo, hash) => {
    expect(createHash('sha256').update(readFileSync(arquivo)).digest('hex')).toBe(hash)
  })
})
