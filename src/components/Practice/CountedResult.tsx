import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { DailyResult } from '../../results/storedResult';
import styles from './Practice.module.css';

type Props =
    | { game: 'cifras'; result: DailyResult<'cifras'> }
    | { game: 'letras'; result: DailyResult<'letras'> };

// Under a practice result: reminds the player which result of today is the one that counts.
function CountedResult(props: Props) {
    const { t } = useTranslation();
    const points = <strong>{t('common.points', { count: props.result.score })}</strong>;

    return (
        <p className={styles.counted} data-game={props.game}>
            {props.game === 'cifras' ? (
                <RichText id="game.countedCifras" nodes={{ points }} />
            ) : (
                <RichText id="game.countedLetras" nodes={{ points, word: <b>{props.result.details.word}</b> }} />
            )}
        </p>
    );
}

export default CountedResult;