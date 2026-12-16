// O painel diz o mesmo que o artigo do TCC (15/12/2026): médias simples entre os cursos-ano, n de cursos com nota,
// nenhuma tendência entre edições, grupos 40 e 4004 não equivalentes e a leitura correta das ordens de submissão.
// Os valores por região são os da Tabela 3 do artigo.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { amostraReduzida, tamanhoAmostra } from '@/lib/enade-time/amostra'
import { exportarSerieCSV, gerarRelatorioMarkdown, type DadosComparacao } from '@/lib/enade-time/export'
import type { ResumoAnual } from '@/lib/enade-time/types'

import * as fx from '../fixtures/enade-time'

vi.mock('next/navigation', () => ({
  usePathname: () => '/enade-time',
  useSearchParams: () => new URLSearchParams(''),
  useParams: () => ({}),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}))

vi.mock('@/lib/enade-time/api', async (original) => ({
  ...(await original<typeof import('@/lib/enade-time/api')>()),
  fetchRegioes: vi.fn(async () => (await import('../fixtures/enade-time')).dim.regioes),
  fetchUFs: vi.fn(async () => (await import('../fixtures/enade-time')).dim.ufs),
  fetchCategoriasAdm: vi.fn(async () => (await import('../fixtures/enade-time')).dim.categoriasAdm),
  fetchResumoAnual: vi.fn(async (f: { co_regiao?: number }) => SERIES[f.co_regiao ?? 0] ?? fx.resumoAnual),
  fetchResumoRegiao: vi.fn(async () => (await import('../fixtures/enade-time')).resumoRegiao),
  fetchResumoUF: vi.fn(async () => (await import('../fixtures/enade-time')).resumoUf),
  fetchResumoIES: vi.fn(async () => (await import('../fixtures/enade-time')).resumoIes),
  fetchComparativo: vi.fn(async () => (await import('../fixtures/enade-time')).comparativo),
}))

// ano: [média NT GER, cursos com nota, cursos, inscrições] (Tabela 3 do artigo e banco do ENADE-Time)
const TABELA_3: Record<number, Record<number, [number, number, number, number]>> = {
  1: { 2005: [32.1889, 32, 32, 1588], 2011: [30.4916, 21, 21, 635], 2021: [31.9825, 14, 19, 601] },
  2: { 2005: [33.4929, 78, 80, 4160], 2011: [33.2068, 58, 60, 1828], 2021: [37.1453, 62, 63, 2490] },
}
const serie = (regiao: number): ResumoAnual[] =>
  Object.entries(TABELA_3[regiao]).map(([ano, [media, n, cursos, inscricoes]]) => ({
    nu_ano: Number(ano),
    total_registros: inscricoes,
    total_cursos: cursos,
    cursos_ano_com_nota: n,
    media_geral: 50,
    media_min: 40,
    media_max: 60,
    desvio_padrao: 5,
    media_geral_ger: media,
    media_geral_ce: 30,
  }))
const SERIES: Record<number, ResumoAnual[]> = { 1: serie(1), 2: serie(2) }

const dados = (a = SERIES[1], b = SERIES[2]): DadosComparacao => ({
  dimensaoLabel: 'Região',
  metricaLabel: 'Média NT GER',
  filtrosResumo: '',
  limiarAmostra: 30,
  grupoA: { label: 'Norte', serie: a },
  grupoB: { label: 'Nordeste', serie: b },
})

function abrir(pagina: ReactNode) {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={cliente}>{pagina}</QueryClientProvider>)
}
const texto = () => (document.body.textContent ?? '').replace(/\s+/g, ' ')

afterEach(() => cleanup())

describe('n da amostra', () => {
  it('é o número de cursos com nota, e não o de cursos nem o de inscrições', () => {
    const norte2021 = SERIES[1][2]
    expect(tamanhoAmostra(norte2021)).toEqual({ n: 14, unidade: 'cursos' })
    expect(amostraReduzida({ ...norte2021, total_cursos: 90 })).toBe(true)
  })

  it('com uma API antiga, cai para os cursos e depois para as inscrições', () => {
    const { cursos_ano_com_nota: _n, ...semN } = SERIES[1][2]
    const { total_cursos: _c, ...semCursos } = semN
    expect(tamanhoAmostra(semN)).toEqual({ n: 19, unidade: 'cursos' })
    expect(tamanhoAmostra(semCursos)).toEqual({ n: 601, unidade: 'inscrições' })
  })
})

describe('relatório exportado', () => {
  it('compara os grupos dentro de cada edição e não conclui tendência entre edições', () => {
    const md = gerarRelatorioMarkdown(dados())
    expect(md).not.toMatch(/tendência|alta\*\*|queda|variação de/)
    expect(md).toContain(
      'Nas 3 edições com nota nos dois grupos, **Norte** teve a maior média em 0 e **Nordeste**, em 3. A diferença foi de 1,30 a 5,16 pontos.',
    )
    expect(md).toContain('As edições não são diretamente comparáveis entre si')
    expect(md).toContain('| 2011 | 30,49 | 21 | 635 | 33,21 | 58 | 1828 | -2,72 |')
    expect(md).toContain('simples entre os cursos-ano do grupo com nota válida')
    expect(md).not.toContain('peso nas médias')
    expect(md).toContain('**Norte / 2021**: 14 cursos (< 30), 601 inscrições')
  })

  it('trata edição única, empate e falta de nota', () => {
    const so2011 = gerarRelatorioMarkdown(dados([SERIES[1][1]], [SERIES[2][1]]))
    expect(so2011).toContain('Na única edição com nota nos dois grupos')
    expect(so2011).toContain('A diferença foi de 2,72 pontos.')
    const semNota = gerarRelatorioMarkdown(dados([{ ...SERIES[1][1], media_geral_ger: null }], [SERIES[2][1]]))
    expect(semNota).toContain('Nenhuma edição tem nota nos dois grupos.')
    expect(semNota).toContain('| 2011 | — |')
    expect(gerarRelatorioMarkdown(dados(SERIES[1], SERIES[1]))).toContain('em 0 e **Nordeste**, em 0. A diferença foi de 0,00 pontos.')
  })

  it('o CSV mantém as colunas antigas e acrescenta o n da média no fim', async () => {
    const blobs: Blob[] = []
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (b: Blob) => (blobs.push(b), 'blob:x'), revokeObjectURL: vi.fn() }))
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    exportarSerieCSV(dados())
    clique.mockRestore()
    const linhas = (await blobs[0].text()).replace(/^﻿/, '').split('\r\n')
    expect(linhas[0]).toBe('ano;grupo;media_nt_ger;n_registros;n_cursos;n_cursos_com_nota')
    expect(linhas).toContain('2021;Norte;31.9825;601;19;14')
  })
})

describe('telas', () => {
  it('Comparar mostra as médias e o n da Tabela 3 e a ressalva entre edições', async () => {
    const Comparar = (await import('@/app/enade-time/enade/(analises)/comparar/page')).default
    abrir(<Comparar />)
    const linha = (await screen.findByRole('cell', { name: '2011' })).closest('tr')!
    expect(within(linha).getAllByRole('cell').map((c) => c.textContent)).toEqual(['2011', '30,49', '21 · 635', '33,21', '58 · 1.828', '-2,72'])
    expect(texto()).toContain('Norte · 2021: 14 cursos (601 inscrições)')
    expect(texto()).toContain('Compare os grupos dentro de cada edição')
    expect(texto()).not.toMatch(/evolução da Média/)
  })

  it('região, UF e IES mostram o n da média e dizem que ela é simples entre os cursos-ano', async () => {
    const paginas = [
      (await import('@/app/enade-time/enade/(analises)/regional/page')).default,
      (await import('@/app/enade-time/enade/(analises)/uf/page')).default,
      (await import('@/app/enade-time/enade/(analises)/ies/page')).default,
    ]
    for (const Pagina of paginas) {
      abrir(<Pagina />)
      expect(await screen.findByRole('columnheader', { name: 'Cursos-ano' })).toBeInTheDocument()
      expect(texto()).toContain('sem ponderar pelo número de inscritos')
      expect(texto()).not.toMatch(/Médias por inscrição|pesa pelo número/)
      cleanup()
    }
  })

  it('Sobre não trata os códigos 40 e 4004 como o mesmo curso nem 2021 como reaplicação', async () => {
    const Sobre = (await import('@/app/enade-time/sobre/page')).default
    abrir(<Sobre />)
    expect(texto()).toContain('ENADE-Time: consolidação histórica e análise de escalabilidade no processamento paralelo de microdados do ENADE.')
    expect(texto()).toContain('Os dois códigos não cobrem os mesmos cursos')
    expect(texto()).toContain('a aplicação prevista para 2020 foi adiada para 2021')
    expect(texto()).toContain('a base (v1.1) mistura ingressantes e concluintes')
    expect(texto()).toContain('Próximo passo (proposto, não implementado): versão v1.2')
    expect(texto()).not.toMatch(/mesmo curso|reaplicação|peso por matrícula|Fase 6 \(atual\)/)
  })

  it('Comparativo não atribui ao escalonamento a diferença entre as ordens nem chama toda perda de serial', async () => {
    const Comparativo = (await import('@/app/enade-time/spd/comparativo/page')).default
    abrir(<Comparativo />)
    await screen.findByText(/Duas ordens de submissão foram medidas/)
    expect(texto()).toContain('A partir de um worker por ano, o teto é o mesmo nas duas ordens')
    expect(texto()).toContain('vem da contenção e da variação entre execuções')
    expect(texto()).toContain('não mede uma seção serial do código')
    expect(texto()).not.toMatch(/não de contenção|tempo não paralelizável/)
    expect(texto()).toContain('v_enade_time_benchmark_metricas')
  })
})
