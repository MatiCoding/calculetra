import { cifrasDistribution, type CifrasGroup } from '../domain/cifras/distributionCifras'
import { letrasDistribution, type LetrasGroup } from '../domain/letras/distributionLetras'
import type { ResultHistory } from '../results/api/results'
import type { Game } from '../results/storedResult'

export type DistributionBar = { label: string, count: number }

const CIFRAS_LABELS: Record<CifrasGroup, string> = {
  exact: 'Exacto',
  within5: 'A 5 o menos',
  within10: 'A 10 o menos',
  far: 'Más lejos',
}

// The Letras groups are already readable: '18', '7-8'...
const letrasLabel = (group: LetrasGroup) => group

// The bars of the chart of one game, with the text to show under each one.
export function distributionOf(game: Game, history: ResultHistory): DistributionBar[] {
  if (game === 'cifras') {
    const details = history.cifras.map((result) => result.details)
    return cifrasDistribution(details).map((bar) => ({ label: CIFRAS_LABELS[bar.key], count: bar.count }))
  }
  const details = history.letras.map((result) => result.details)
  return letrasDistribution(details).map((bar) => ({ label: letrasLabel(bar.key), count: bar.count }))
}