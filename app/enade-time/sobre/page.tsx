import { BookOpen, Cpu, Database, FileText, GitBranch } from 'lucide-react'

import { PageSection } from '../_components/layout/PageSection'
import { Card, CardHeader } from '../_components/ui/Card'

export default function EnadeTimeSobre() {
  return (
    <PageSection
      title="Sobre o projeto"
      description="ENADE-Time: consolidação histórica e análise de escalabilidade no processamento paralelo de microdados do ENADE. Trabalho de Conclusão de Curso em Engenharia de Software (CEULP/ULBRA), com o experimento iniciado na disciplina de Sistemas Paralelos e Distribuídos."
    >
      <Card>
        <CardHeader
          title="Escopo"
          description="Recorte definido para tornar o experimento tratável"
        />
        <ul className="list-disc space-y-1 pl-5 text-small text-ink-muted">
          <li>
            <strong className="font-medium">Cursos:</strong> Computação, CO_GRUPO 40 em 2005 e 2008 e 4004 a partir de
            2011. Os dois códigos <em>não</em> cobrem os mesmos cursos: o 40 reúne toda a área, inclusive Sistemas de
            Informação e Engenharia da Computação, e o 4004, só o bacharelado em Computação.
          </li>
          <li>
            <strong className="font-medium">Regiões:</strong> Norte e Nordeste (CO_REGIAO_CURSO ∈ {'{1, 2}'}).
          </li>
          <li>
            <strong className="font-medium">Edições do ENADE:</strong> 2005, 2008, 2011, 2014, 2017 e 2021 (ciclos trienais;
            a aplicação prevista para 2020 foi adiada para 2021).
          </li>
          <li>
            <strong className="font-medium">Total processado:</strong> 24.967 inscrições consolidadas na tabela fato —{' '}
            <strong className="font-medium">582 cursos-ano</strong>, que é a unidade analítica: nas médias, cada curso conta
            uma vez por edição, seja qual for o número de inscritos.
          </li>
          <li>
            <strong className="font-medium">Cautela:</strong> as edições não são diretamente comparáveis entre si. A prova
            muda de uma para outra, e em 2005 e 2008 a base (v1.1) mistura ingressantes e concluintes, o que
            rebaixa as médias dessas edições.
          </li>
        </ul>
      </Card>

      <Card>
        <CardHeader
          title="Arquitetura"
          description="Camadas independentes, integradas via PostgreSQL"
        />
        <div className="grid grid-cols-1 gap-4 text-small sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <Database className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <div className="font-medium text-ink">Banco de dados</div>
              <div className="text-ink-muted">
                PostgreSQL 16 (Docker) local, o instrumento de medição do experimento: schema
                dimensional (fato + dimensões) e views agregadas. A publicação dos resultados no
                Supabase do ecossistema é uma etapa separada.
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Cpu className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <div className="font-medium text-ink">ETL paralelo</div>
              <div className="text-ink-muted">
                Python (pandas + ProcessPoolExecutor). Workers puros processando ano-a-ano; a{' '}
                <em>ordem de submissão</em> (crescente ou LPT) é uma variável do experimento, porque
                o executor entrega cada ano ao primeiro worker livre.
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <div className="font-medium text-ink">API read-only</div>
              <div className="text-ink-muted">
                FastAPI + psycopg2 (<code>enade_time/</code> no EnadeX, rotas em{' '}
                <code>/api/enade-time</code>), pool de conexões preguiçoso, sem ORM. Quando o banco
                está fora, responde 503 em vez de derrubar a API. Em produção, site e API ficam na
                mesma origem (<code>enadex.org</code>), atrás de uma borda nginx com cache.
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <BookOpen className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <div className="font-medium text-ink">Dashboard</div>
              <div className="text-ink-muted">
                Next.js 16 (App Router) no frontend do EnadeX, com TanStack Query e Recharts,
                consumindo a API HTTP do ENADE-Time. A SPA original em Vite fica preservada como
                artefato do TCC.
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Metodologia do benchmark (campanha v2)"
          description="Métricas-padrão de paralelismo, pareadas por suíte"
        />
        <p className="text-small text-ink-muted">
          Uma <strong className="font-medium">campanha</strong> tem várias suítes; cada suíte roda um sequencial e, em
          seguida, as configurações paralelas (2, 3, 4 e 6 workers, em duas ordens de submissão).
          Cada paralela é comparada com o sequencial da <em>própria</em> suíte — definição única, em
          SQL (<code>v_enade_time_benchmark_metricas</code>); o dashboard mostra a mediana por configuração com
          mínimo e máximo entre suítes. As métricas são:
        </p>
        <dl className="mt-3 grid grid-cols-1 gap-3 text-small sm:grid-cols-2">
          <div>
            <dt className="font-medium text-ink">Speedup</dt>
            <dd className="text-ink-muted">
              S(p) = T(1) / T(p) — quantas vezes mais rápido que o sequencial.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-ink">Eficiência</dt>
            <dd className="text-ink-muted">E(p) = S(p) / p — fração do speedup ideal alcançada.</dd>
          </div>
          <div>
            <dt className="font-medium text-ink">Throughput</dt>
            <dd className="text-ink-muted">Linhas processadas por segundo de processamento.</dd>
          </div>
          <div>
            <dt className="font-medium text-ink">Condições declaradas</dt>
            <dd className="text-ink-muted">
              Máquina com núcleos físicos e lógicos registrados, passada de aquecimento descartada
              (cache quente declarado), carga de fundo da CPU medida antes de começar, CPU média e bytes
              lidos do disco por execução; sempre fora do OneDrive.
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardHeader title="Fases do projeto" description="Estado atual e roadmap" />
        <ul className="list-decimal space-y-1 pl-5 text-small text-ink-muted">
          <li>
            <strong className="font-medium">Fase 1 (concluída):</strong> ETL inicial e schema PostgreSQL.
          </li>
          <li>
            <strong className="font-medium">Fase 2 (concluída):</strong> Benchmark sequencial vs. paralelo (primeiras
            rodadas com 2 e 4 workers).
          </li>
          <li>
            <strong className="font-medium">Fase 3 (concluída):</strong> API FastAPI read-only para consumo pelo dashboard.
          </li>
          <li>
            <strong className="font-medium">Fase 4 (concluída):</strong> Dashboard React/Vite, agora portado para o Next.js
            do EnadeX.
          </li>
          <li>
            <strong className="font-medium">Fase 5 (concluída):</strong> Empacotamento e documentação — Dockerfile da API e
            serviço opcional no docker-compose.
          </li>
          <li>
            <strong className="font-medium">Fase 6 (concluída):</strong> Benchmark v2 — correção do baseline do comparativo
            (pareamento por suíte), ordem de submissão como variável, campanha oficial com
            repetições e instrumentação — e migração para o ecossistema EnadeX (
            <code>enade_time/</code>), em produção em <code>enadex.org</code> desde 05/11/2026.
          </li>
          <li>
            <strong className="font-medium">Próximo passo (proposto, não implementado):</strong> versão v1.2 da base, só com
            concluintes em 2005 e 2008.
          </li>
        </ul>
        <div className="mt-3 flex items-center gap-2 text-caption text-ink-muted">
          <GitBranch className="size-3.5" aria-hidden />
          Projeto acadêmico — sem fins comerciais.
        </div>
      </Card>
    </PageSection>
  )
}
