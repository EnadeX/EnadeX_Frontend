// Endereço público do site, sem barra no fim. O build de produção recebe NEXT_PUBLIC_SITE_URL
// (EnadeX_Infra/web/Dockerfile). Sem ele, vale o domínio oficial: fora da Vercel, o Next usaria
// http://localhost:3000 como base das URLs absolutas (og:image, sitemap).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://enadex.org').replace(/\/+$/, '')

// Páginas públicas indexáveis. Ficam de fora as rotas dinâmicas (curso, execução) e as que só redirecionam.
export const PAGINAS_PUBLICAS = [
  '/',
  '/multienade',
  '/e-xplainenade',
  '/educluster',
  '/educluster/cursos',
  '/educluster/cursos/discrepantes',
  '/educluster/cursos/dimensoes',
  '/educluster/cursos/comparacao',
  '/educluster/estudantes',
  '/educluster/estudantes/calibracao',
  '/educluster/estudantes/discursivas',
  '/educluster/sobre',
  '/enade-time',
  '/enade-time/enade/anual',
  '/enade-time/enade/regional',
  '/enade-time/enade/uf',
  '/enade-time/enade/ies',
  '/enade-time/enade/comparar',
  '/enade-time/enade/registros',
  '/enade-time/spd/comparativo',
  '/enade-time/spd/execucoes',
  '/enade-time/spd/metricas',
  '/enade-time/spd/carga',
  '/enade-time/sobre',
  '/repositorios',
] as const
