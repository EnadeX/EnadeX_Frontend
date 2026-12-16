import { LIMIAR_AMOSTRA } from '@/lib/enade-time/constants'
import type { ResumoAnual } from '@/lib/enade-time/types'

export type UnidadeAmostra = 'cursos' | 'inscrições'

// Tamanho da amostra de um grupo num ano: o n da média, isto é, os cursos com nota geral válida. A unidade de
// análise é o curso (582 cursos-ano, não 24.967 inscrições). Versões antigas da API não informam esse n e caem
// para os cursos do grupo ou, sem eles, para as inscrições.
export function tamanhoAmostra(p: ResumoAnual): { n: number; unidade: UnidadeAmostra } {
  const cursos = p.cursos_ano_com_nota ?? p.total_cursos
  return cursos !== undefined ? { n: cursos, unidade: 'cursos' } : { n: p.total_registros, unidade: 'inscrições' }
}

// "1 curso", "2 cursos", "1 inscrição", "96 inscrições".
export function rotuloAmostra(n: number, unidade: UnidadeAmostra): string {
  const singular = unidade === 'cursos' ? 'curso' : 'inscrição'
  return `${n} ${n === 1 ? singular : unidade}`
}

export function amostraReduzida(p: ResumoAnual, limiar: number = LIMIAR_AMOSTRA): boolean {
  return tamanhoAmostra(p).n < limiar
}
