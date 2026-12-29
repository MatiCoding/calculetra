import { cifrasDistribution, type CifrasGroup } from '../domain/cifras/distributionCifras'
import { letrasDistribution, type LetrasGroup } from '../domain/letras/distributionLetras'
import type { ResultHistory } from '../results/api/results'
import type { Game } from '../results/storedResult'
import type { Language } from '../i18n/languages'
import type { TextKey } from '../i18n/texts/types'
import { translate } from '../i18n/translate'

export type DistributionBar = { label: string, count: number }

const CIFRAS_LABELS: Record<CifrasGroup, TextKey> = {
  exact: 'chart.exact',
  within5: 'chart.within5',
  within10: 'chart.within10',
  far: 'chart.far',
}

// The Letras groups are already readable in every language: '18', '7-8'...
const letrasLabel = (group: LetrasGroup) => group

// The bars of the chart of one game, with the text to show under each one.
export function distributionOf(language: Language, game: Game, history: ResultHistory): DistributionBar[] {
  if (game === 'cifras') {
    const details = history.cifras.map((result) => result.details)
    return cifrasDistribution(details).map((bar) => ({ label: translate(language, CIFRAS_LABELS[bar.key]), count: bar.count }))
  }
  const details = history.letras.map((result) => result.details)
  return letrasDistribution(details).map((bar) => ({ label: letrasLabel(bar.key), count: bar.count }))
}