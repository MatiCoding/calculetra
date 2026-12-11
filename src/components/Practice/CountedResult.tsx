import type { DailyResult } from '../../results/storedResult';
import styles from './Practice.module.css';

type Props =
    | { game: 'cifras'; result: DailyResult<'cifras'> }
    | { game: 'letras'; result: DailyResult<'letras'> };

const points = (score: number) => `${score} ${score === 1 ? 'punto' : 'puntos'}`;

// Under a practice result: reminds the player which result of today is the one that counts.
function CountedResult(props: Props) {
    return (
        <p className={styles.counted} data-game={props.game}>
            Tu resultado de hoy sigue siendo <strong>{points(props.result.score)}</strong>
            {props.game === 'letras' && <> con <b>{props.result.details.word}</b></>}. Es el primero del día y es el que cuenta.
        </p>
    );
}

export default CountedResult;