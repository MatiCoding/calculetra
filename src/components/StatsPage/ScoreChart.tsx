import type { CSSProperties } from 'react';
import type { DistributionBar } from '../../stats/distribution';
import { useTranslation } from '../../i18n/context/useTranslation';
import styles from './StatsPage.module.css';

// The bars of the distribution. The highest bar fills the chart and the others are measured against it.
function ScoreChart({ bars }: { bars: DistributionBar[] }) {
    const { t } = useTranslation();
    const highest = Math.max(1, ...bars.map((bar) => bar.count));

    return (
        <section aria-label={t('chart.title')} className={styles.card}>
            <h3>{t('chart.title')}</h3>
            <ol className={styles.chart}>
                {bars.map((bar) => (
                    <li key={bar.label} aria-label={`${bar.label}: ${t('chart.games', { count: bar.count })}`}>
                        <strong>{bar.count}</strong>
                        <span className={styles.bar} style={{ '--height': bar.count / highest } as CSSProperties} />
                        <span className={styles.barLabel}>{bar.label}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export default ScoreChart;