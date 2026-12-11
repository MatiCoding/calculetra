import type { DailyResult } from '../../results/storedResult';
import NextChallenge from '../NextChallenge/NextChallenge';
import styles from './SavedResult.module.css';

type Props = { onPlayAgain: () => void } & (
    | { game: 'cifras'; result: DailyResult<'cifras'> }
    | { game: 'letras'; result: DailyResult<'letras'> }
);

const points = (score: number) => `${score} ${score === 1 ? 'punto' : 'puntos'}`;

// What a game page shows when today's result is already saved: that result, and a way to keep playing for practice.
function SavedResult(props: Props) {
    return (
        <div className={styles.saved}>
            <p className={styles.chip}>{props.game === 'cifras' ? 'Reto de hoy completado' : 'Letras de hoy completadas'}</p>

            {props.game === 'cifras' ? (
                <>
                    <section aria-label="Tu resultado de hoy" className={styles.cifras}>
                        <h2 className={styles.head}>Tu resultado de hoy</h2>
                        <dl>
                            <dt>Puntos</dt>
                            <dd>{props.result.score}</dd>
                            <dt>Mejor número</dt>
                            <dd>{props.result.details.best}</dd>
                            <dt>Distancia</dt>
                            <dd>{Math.abs(props.result.details.best - props.result.details.target)}</dd>
                        </dl>
                    </section>
                    <p className={styles.small}>
                        Mejor número {props.result.details.best}, a {Math.abs(props.result.details.best - props.result.details.target)} del {props.result.details.target}.
                    </p>
                    <button onClick={props.onPlayAgain} className={styles.primary}>Jugar otra vez</button>
                    <p className={styles.small}>Puedes practicar, pero las partidas nuevas no cuentan.</p>
                </>
            ) : (
                <section aria-label="Tu resultado de hoy" className={styles.letras}>
                    <h2 className={styles.head}>Tu resultado de hoy</h2>
                    <p className={styles.score} data-valid={props.result.details.isValid}>{props.result.score}</p>
                    <p className={styles.word}>
                        {points(props.result.score)} con <b>{props.result.details.word}</b>
                    </p>
                    <p className={styles.small}>Puedes practicar, pero las partidas nuevas no cuentan.</p>
                    <button onClick={props.onPlayAgain} className={styles.primary}>Jugar otra vez</button>
                    <NextChallenge className={styles.next} />
                </section>
            )}
        </div>
    );
}

export default SavedResult;