import type { CSSProperties } from 'react';
import type { DistributionBar } from '../../stats/distribution';
import styles from './StatsPage.module.css';

// The bars of the distribution. The highest bar fills the chart and the others are measured against it.
function ScoreChart({ bars }: { bars: DistributionBar[] }) {
    const highest = Math.max(1, ...bars.map((bar) => bar.count));

    return (
        <section aria-label="Distribución de puntos" className={styles.card}>
            <h3>Distribución de puntos</h3>
            <ol className={styles.chart}>
                {bars.map((bar) => (
                    <li key={bar.label} aria-label={`${bar.label}: ${bar.count} ${bar.count === 1 ? 'partida' : 'partidas'}`}>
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