export interface Regiao {
  co_regiao: number
  nome: string
}

export interface UF {
  co_uf: number
  sigla: string
  nome: string
  co_regiao: number
}

export interface Ano {
  co_ano: number
  edicao: string | null
}

export interface Grupo {
  co_grupo: number
  nome: string
}

export interface Modalidade {
  co_modalidade: number
  nome: string
}

export interface CategoriaAdm {
  co_categad: number
  nome: string
}

export interface OrganizacaoAcademica {
  co_orgacad: number
  nome: string
}

export interface FiltrosAnalise {
  nu_ano?: number
  co_regiao?: number
  co_uf?: number
  co_ies?: number
  co_grupo?: number
  co_modalidade?: number
  co_categad?: number
  co_orgacad?: number
}

// Resumos: as médias são simples entre os cursos-ano do grupo, como em /analises/descritiva. Só `total_registros`
// conta inscrições (enade_time, DESIGN_LOG D20).
export interface ResumoAnual {
  nu_ano: number
  total_registros: number
  total_cursos?: number // cursos distintos; ausente em versões antigas da API
  cursos_ano_com_nota?: number // cursos-ano com nota geral válida, o n da média; ausente em versões antigas
  media_geral: number | null
  media_min: number | null
  media_max: number | null
  desvio_padrao: number | null
  media_geral_ger: number | null
  media_geral_ce: number | null
}

// GET /analises/descritiva: estatística descritiva por edição. A unidade de análise é o curso-ano (uma
// observação por par nu_ano × co_curso), não a inscrição: a média de cada curso se repete nas linhas dos alunos.
export type NotaChave = 'nt_ger' | 'nt_fg' | 'nt_ce'

export interface EstatisticaNota {
  n: number // curso-ano com a nota válida
  media: number | null // média simples das médias de curso
  desvio_padrao: number | null // amostral (n-1); nulo com n < 2
  variancia: number | null
  coef_variacao: number | null // em %
  minimo: number | null
  q1: number | null
  mediana: number | null
  q3: number | null
  maximo: number | null
}

export interface DescritivaAnual {
  nu_ano: number
  cursos: number // pares curso-ano no recorte, com ou sem nota
  nt_ger: EstatisticaNota
  nt_fg: EstatisticaNota
  nt_ce: EstatisticaNota
}

export interface ResumoRegiao {
  co_regiao: number
  nome: string
  total_registros: number
  total_cursos?: number // cursos distintos; ausente em versões antigas da API
  cursos_ano_com_nota?: number // cursos-ano com nota geral válida, o n da média; ausente em versões antigas
  media_geral: number | null
  media_min: number | null
  media_max: number | null
  desvio_padrao: number | null
  media_geral_ger: number | null
  media_geral_ce: number | null
  desvio_padrao_ger_curso_ano?: number | null // desvio-padrão entre as médias de curso (unidade: curso-ano);
  desvio_padrao_fg_curso_ano?: number | null // ausente em versões antigas da API
  desvio_padrao_ce_curso_ano?: number | null
}

export interface ResumoUF {
  co_uf: number
  sigla: string
  nome: string
  co_regiao: number
  total_registros: number
  total_cursos?: number // cursos distintos; ausente em versões antigas da API
  cursos_ano_com_nota?: number // cursos-ano com nota geral válida, o n da média; ausente em versões antigas
  media_geral: number | null
  media_min: number | null
  media_max: number | null
  desvio_padrao: number | null
  media_geral_ger: number | null
  media_geral_ce: number | null
  desvio_padrao_ger_curso_ano?: number | null // desvio-padrão entre as médias de curso (unidade: curso-ano);
  desvio_padrao_fg_curso_ano?: number | null // ausente em versões antigas da API
  desvio_padrao_ce_curso_ano?: number | null
}

export interface ResumoIES {
  co_ies: number
  co_categad: number
  co_orgacad: number
  co_uf_curso: number
  total_registros: number
  total_cursos?: number // cursos distintos; ausente em versões antigas da API
  cursos_ano_com_nota?: number // cursos-ano com nota geral válida, o n da média; ausente em versões antigas
  media_geral: number | null
  media_geral_ger: number | null
  media_geral_ce: number | null
}

export interface Registro {
  id: number
  nu_ano: number
  co_curso: number
  co_ies: number
  co_categad: number
  co_orgacad: number
  co_grupo: number
  co_modalidade: number | null
  co_munic_curso: number | null
  co_uf_curso: number
  co_regiao_curso: number
  media_nt_fg: number | null
  media_nt_ger: number | null
  media_nt_ce: number | null
}

export interface PaginatedResponse<T> {
  page: number
  page_size: number
  total: number
  total_pages: number
  items: T[]
}

// ---------------------------------------------------------------------------
// Benchmark (v2: campanhas, suítes, ordem de submissão, instrumentação)
// ---------------------------------------------------------------------------

export type OrdemSubmissao = 'crescente' | 'lpt'
export type Pareamento = 'suite' | 'temporal'

export interface BenchmarkExecucao {
  id: number
  timestamp_inicio: string
  modo: 'sequencial' | 'paralelo'
  num_workers: number
  tempo_total_seg: number
  linhas_processadas: number
  throughput_lps: number
  cpu_count_maquina: number
  cpu_modelo: string | null
  memoria_pico_mb: number | null
  observacoes: string | null
  // v2 (aditivo)
  campanha_id?: string | null
  suite_id?: string | null
  oficial?: boolean
  ordem_submissao?: OrdemSubmissao | null
  cpu_fisicos?: number | null
  cpu_logicos?: number | null
  cpu_percent_medio?: number | null
  disco_bytes_lidos?: number | null
  cache_quente?: boolean | null
  aquecimento?: boolean
}

export interface BenchmarkEtapa {
  id: number
  execucao_id: number
  ano: number
  tempo_seg: number
  linhas_arq3: number
  worker_pid: number | null
  timestamp_inicio: string
  timestamp_fim: string
}

export interface BenchmarkMetrica {
  execucao_id: number
  timestamp_inicio: string
  num_workers: number
  tempo_sequencial: number | null
  tempo_paralelo: number | null
  speedup: number | null
  eficiencia: number | null
  throughput_sequencial: number | null
  throughput_paralelo: number | null
  cpu_count_maquina: number
  // v2
  ordem_submissao?: OrdemSubmissao | null
  suite_id?: string | null
  campanha_id?: string | null
  oficial?: boolean
  baseline_execucao_id?: number | null
  pareamento?: Pareamento | null
}

export interface Campanha {
  campanha_id: string
  inicio: string
  fim: string
  n_execucoes: number
  n_suites: number
  oficial: boolean
  cpu_fisicos: number | null
  cpu_logicos: number | null
  cpu_modelo: string | null
  observacoes: string | null
}

export interface ComparativoItem {
  execucao_id: number
  modo: 'sequencial' | 'paralelo'
  num_workers: number
  tempo_total_seg: number
  throughput_lps: number
  speedup: number | null
  eficiencia: number | null
  // v2
  suite_id?: string | null
  campanha_id?: string | null
  ordem_submissao?: OrdemSubmissao | null
  oficial?: boolean
  baseline_execucao_id?: number | null
  pareamento?: Pareamento | null
}

/** Uma configuração (workers × ordem) agregada sobre as suítes da campanha. */
export interface ResumoConfiguracao {
  modo: 'sequencial' | 'paralelo'
  num_workers: number
  ordem_submissao: OrdemSubmissao | null
  n: number
  tempo_mediana: number
  tempo_min: number
  tempo_max: number
  tempo_iqr: number
  throughput_mediana: number
  speedup_mediana: number | null
  speedup_min: number | null
  speedup_max: number | null
  eficiencia_mediana: number | null
  eficiencia_min: number | null
  eficiencia_max: number | null
  oficial: boolean | null
  cpu_fisicos: number | null
  cpu_logicos: number | null
  cache_quente: boolean | null
}

export interface MaquinaCampanha {
  cpu_fisicos: number | null
  cpu_logicos: number | null
  cpu_modelo: string | null
  cache_quente: boolean | null
}

export interface BenchmarkComparativo {
  baseline_sequencial_id: number | null
  tempo_baseline_seg: number | null
  throughput_baseline_lps: number | null
  cpu_count_maquina: number | null
  // v2 (aditivo)
  campanha_id?: string | null
  suite_id?: string | null
  n_suites?: number | null
  maquina?: MaquinaCampanha | null
  itens: ComparativoItem[]
  resumo?: ResumoConfiguracao[]
}

// ---------------------------------------------------------------------------
// Eixo de carga (D17): custo de PUBLICAR a base num destino. Não é speedup.
// ---------------------------------------------------------------------------

export interface ResumoCarga {
  estrategia: string
  n: number
  tempo_mediana: number
  tempo_min: number
  tempo_max: number
  tempo_iqr: number
  throughput_mediana: number
  rtt_mediana_ms: number | null
  bytes_payload: number | null
  linhas_destino: number
  md5_confere: boolean
  host_destino: string | null
  rede: string | null
  inicio: string
  fim: string
}

export interface RepeticaoCarga {
  estrategia: string
  repeticao: number
  tempo_seg: number
  rtt_ms: number | null
}

export interface CargaResposta {
  carga_id: string | null
  resumo: ResumoCarga[]
  repeticoes: RepeticaoCarga[]
  // medianas (s) das rodadas anteriores, mais recente primeiro, por estratégia
  anteriores?: Record<string, number>[]
}

export interface HealthStatus {
  status: string
  database: string
  version: string
  // de onde a API está lendo e quando os dados foram publicados (ausentes em versões antigas)
  fonte?: 'local' | 'supabase' | 'externo'
  ultima_publicacao?: string | null
  versao_dataset?: string | null
}
