import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { DailyResult } from '../../results/storedResult';
import NextChallenge from '../NextChallenge/NextChallenge';
import styles from './SavedResult.module.css';

type Props = { onPlayAgain: () => void } & (
    | { game: 'cifras'; result: DailyResult<'cifras'> }
    | { game: 'letras'; result: DailyResult<'letras'> }
);

// What a game page shows when today's result is already saved: that result, and a way to keep playing for practice.
function SavedResult(props: Props) {
    const { t } = useTranslation();

    return (
        <div className={styles.saved}>
            <p className={styles.chip}>{t(props.game === 'cifras' ? 'saved.cifrasDone' : 'saved.letrasDone')}</p>

            {props.game === 'cifras' ? (
                <>
                    <section aria-label={t('saved.title')} className={styles.cifras}>
                        <h2 className={styles.head}>{t('saved.title')}</h2>
                        <dl>
                            <dt>{t('game.points')}</dt>
                            <dd>{props.result.score}</dd>
                            <dt>{t('cifras.best')}</dt>
                            <dd>{props.result.details.best}</dd>
                            <dt>{t('cifras.distance')}</dt>
                            <dd>{Math.abs(props.result.details.best - props.result.details.target)}</dd>
                        </dl>
                    </section>
                    <p className={styles.small}>
                        {t('saved.cifrasSummary', {
                            best: props.result.details.best,
                            distance: Math.abs(props.result.details.best - props.result.details.target),
                            target: props.result.details.target,
                        })}
                    </p>
                    <button onClick={props.onPlayAgain} className={styles.primary}>{t('saved.playAgain')}</button>
                    <p className={styles.small}>{t('saved.onlyPractice')}</p>
                </>
            ) : (
                <section aria-label={t('saved.title')} className={styles.letras}>
                    <h2 className={styles.head}>{t('saved.title')}</h2>
                    <p className={styles.score} data-valid={props.result.details.isValid}>{props.result.score}</p>
                    <p className={styles.word}>
                        <RichText id="game.pointsWith" values={{ count: props.result.score }} nodes={{ word: <b>{props.result.details.word}</b> }} />
                    </p>
                    <p className={styles.small}>{t('saved.onlyPractice')}</p>
                    <button onClick={props.onPlayAgain} className={styles.primary}>{t('saved.playAgain')}</button>
                    <NextChallenge className={styles.next} />
                </section>
            )}
        </div>
    );
}

export default SavedResult;