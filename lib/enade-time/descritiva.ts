// Estatística descritiva por edição (unidade curso-ano): rótulos das notas, formatação brasileira e o texto
// de apoio da tabela. As medidas vêm de GET /analises/descritiva, calculadas sobre as médias de curso (uma
// observação por curso-ano), nunca sobre as linhas de inscrição.
import type { DescritivaAnual, NotaChave } from '@/lib/enade-time/types'

export const NOTAS: readonly { chave: NotaChave; rotulo: string }[] = [
  { chave: 'nt_ger', rotulo: 'NT GER' },
  { chave: 'nt_fg', rotulo: 'NT FG' },
  { chave: 'nt_ce', rotulo: 'NT CE' },
]

export const NOTA_PADRAO: NotaChave = 'nt_ger'

export function rotuloNota(chave: NotaChave): string {
  return NOTAS.find((n) => n.chave === chave)?.rotulo ?? chave
}

const decimal1Fmt = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** Uma casa decimal, vírgula decimal (usada no coeficiente de variação, em %). */
export function formatDecimal1(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return decimal1Fmt.format(value)
}

export const TITULO_TABELA = 'Estatística descritiva por edição (unidade curso-ano)'

export const NOTA_DA_TABELA =
  'Medidas calculadas sobre as médias de curso (uma observação por curso-ano). ' +
  'As edições não são diretamente comparáveis; 2005 e 2008 incluem ingressantes.'

// Notas das tabelas por região, UF e IES, que têm a mesma unidade da tabela descritiva (resumos da API).
const UNIDADE_DOS_RESUMOS =
  'entre os cursos-ano com nota (uma observação por curso em cada edição, sem ponderar pelo número de inscritos). ' +
  'Sem filtro de ano, reúnem edições que não são diretamente comparáveis.'
export const NOTA_DOS_RESUMOS = `Médias simples e desvios-padrão ${UNIDADE_DOS_RESUMOS}`
export const NOTA_DO_RANKING = `Médias simples ${UNIDADE_DOS_RESUMOS}`

// Ressalva da série por edição (gráfico "Por Ano").
export const NOTA_DA_SERIE =
  'A linha usa a média simples entre os cursos, a mesma da tabela abaixo. Ela não mede evolução de desempenho: a ' +
  'prova muda a cada edição, e 2005 e 2008 reúnem ingressantes e toda a área de Computação.'

// Ressalva da comparação entre dois grupos.
export const NOTA_DA_COMPARACAO =
  'Média simples entre os cursos de cada grupo. Compare os grupos dentro de cada edição: a prova muda de uma edição ' +
  'para outra, e 2005 e 2008 reúnem ingressantes e toda a área de Computação.'

/** Curso-ano do recorte que não têm a nota escolhida (n conta só os que têm). */
export function cursoAnoSemNota(rows: DescritivaAnual[], nota: NotaChave): number {
  return rows.reduce((acc, r) => acc + (r.cursos - r[nota].n), 0)
}
