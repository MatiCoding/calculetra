import { useEffect, useReducer, useState,useMemo, type ReactNode } from 'react';
import { getChallengeNumber, getDailyChallenge } from '../../domain/cifras/challengeCifras';
import { gameReducer, initialState } from '../../domain/cifras/gameCifras';
import {calculateScore, getBestValue, hintPenalty, nextHintCost, scoreWithHints} from '../../domain/cifras/scoreCifras';
import type { OperationError, Operator, GameState, Tile } from '../../domain/cifras/typesCifras';
import { previewKind, previewOperation } from '../../domain/cifras/previewCifras';
import { buildTree } from '../../domain/cifras/treeCifras';
import { canDragToTree, swapCandidate } from '../../domain/cifras/substituteCifras';
import { useDragToSwap } from './useDragToSwap';
import { solveCifras } from '../../domain/cifras/solveCifras';
import { MAX_HINTS_CIFRAS, nextHint } from '../../domain/cifras/hintsCifras';
import { MAGNET_GAP_MS, MAGNET_MS, magnetTime } from '../magnet';
import { getDateKey } from '../../domain/shared/date';
import type { DailyResult } from '../../results/storedResult';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';
import type { Translate } from '../../i18n/translate';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import PracticeChip from '../Practice/PracticeChip';
import CountedResult from '../Practice/CountedResult';

import SolutionTree from '../SolutionTree/SolutionTree';
import styles from './NumbersGame.module.css';

const OPERATORS: Array<{ operator: Operator; label: TextKey; symbol: string }> = [
    { operator: '+', label: 'cifras.add', symbol: '+' },
    { operator: '-', label: 'cifras.subtract', symbol: '−' },
    { operator: '×', label: 'cifras.multiply', symbol: '×' },
    { operator: '÷', label: 'cifras.divide', symbol: '÷' },
];

const ERROR_MESSAGES: Record<OperationError, TextKey> = {
    'not-positive': 'cifras.notPositive',
    'not-exact': 'cifras.notExact',
};

// The same mistakes when they come from swapping a number of the tree.
const SWAP_ERROR_MESSAGES: Record<OperationError, TextKey> = {
    'not-positive': 'cifras.swapNotPositive',
    'not-exact': 'cifras.swapNotExact',
};

// What the player can do now, shown under the target.
function hintText(state: GameState, swapTile: Tile | null, t: Translate): string {
    if (state.finished) {
        return '';
    }
    const selected = state.tiles.find((tile) => tile.id === state.selectedId);
    if (selected === undefined) {
        return t('cifras.chooseNumber');
    }
    if (state.operator !== null) {
        return t('cifras.chooseSecond');
    }
    if (swapTile !== null) {
        return t('cifras.chooseActionOrSwap', { value: selected.value });
    }
    return t('cifras.chooseAction', { value: selected.value });
}

// The message of the last mistake, if there is one.
function errorText(state: GameState, t: Translate): string | null {
    if (state.substituteError !== null) {
        const { value, reason } = state.substituteError;
        return t(SWAP_ERROR_MESSAGES[reason], { value });
    }
    return state.error === null ? null : t(ERROR_MESSAGES[state.error]);
}

// How long the entrance from the home page lasts: the orange shrinks onto the tiles and their numbers appear.
const INTRO_MS = 1400;

type Props = {
    intro?: boolean;
    leaving?: boolean;  // Exit to the home page: the circles grow out of the tiles, and then onLeft is called.
    onLeft?: () => void;
    onFinish?: (result: DailyResult<'cifras'>) => void;  // Called when the player finishes. The page keeps only the first result of the day.   
    saved?: DailyResult<'cifras'> | null;  // Today's result, if it is already saved: then the game is only practice. 
    afterResult?: ReactNode;  // Shown under the result when the game is finished, like the link to the ranking.        
};

function NumbersGame({ intro = false, leaving = false, onLeft, onFinish, saved = null, afterResult }: Props) {
    const { t } = useTranslation();
    const [playingIntro, setPlayingIntro] = useState(intro);

    // When the entrance ends, the circles are removed.
    useEffect(() => {
        if (!playingIntro) return;
        const timer = setTimeout(() => setPlayingIntro(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [playingIntro]);

    // The day is fixed when the game opens, so the challenge and the hints are from the same day.
    const [today] = useState(() => new Date());
    const [challenge] = useState(() => getDailyChallenge(today));
    const [state, dispatch] = useReducer(gameReducer, challenge, initialState);
    const bestValue = getBestValue(state);
    const score = scoreWithHints(calculateScore(challenge.target, bestValue), state.hintsUsed);

    // Finishing gives the result to the page, which saves it if it is the first of the day.
    useEffect(() => {
        if (!state.finished) return;
        onFinish?.({
            dateKey: getDateKey(today),
            score,
            details: { target: challenge.target, best: bestValue, hintsUsed: state.hintsUsed },
        });
    }, [state.finished, today, score, challenge.target, bestValue, state.hintsUsed, onFinish]);

    
    // A game is practice if today's result was already saved when it started.
    // The first game of the day keeps counting after it saves its own result.
    const [practice, setPractice] = useState(saved !== null);
    const counted = practice ? saved : null;

    function restart() {
        dispatch({ type: 'reset' });
        setPractice(saved !== null);
    }
    
    // When the last circle has covered the screen, the page can go home.
    // There is one circle for each tile on screen, so the exit lasts more with more tiles.
    const tileCount = state.tiles.length;
    useEffect(()=> {
        if (!leaving) return;
        const timer = setTimeout(() => onLeft?.(), magnetTime(tileCount));
        return () => clearTimeout(timer);
    }, [leaving, onLeft, tileCount])

    // The best value that can be reached today. Solving takes a moment, so it is done once.
    const bestPossible = useMemo(() => solveCifras(challenge.numbers, challenge.target).value, [challenge]);
    // The open hint dialog. undo: the player's steps can not reach the best value, so they will be undone.
    const [confirming, setConfirming] = useState<{ kind: 'hint', undo: boolean } | { kind: 'show' } | null>(null);
    const hintsLeft = MAX_HINTS_CIFRAS - state.hintsUsed;
    const nextCost = nextHintCost(state.hintsUsed);
    const lastHint = state.steps.filter((step) => step.byHint).at(-1);
    // Paid hints that are not on the board: removed, undone or reset.
    const hintsHidden = state.hintsUsed > 0 && lastHint === undefined;    

    const swapTile = swapCandidate(state);
    const error = errorText(state, t);
    const { drag, startPress, wasDragged } = useDragToSwap((oldTileId, newTileId) =>
        dispatch({ type: 'substitute', oldTileId, newTileId }),
    );

    function values(tiles: Array<Tile>): Array<number> {
        return tiles.map((tile) => tile.value);
    }

    // The board the next hint starts from: with the paid hints back if they were taken away,
    // or without the player's steps if they have to go.
    function hintBoard(undo: boolean): GameState {
        if (hintsHidden) return gameReducer(state, { type: 'showHints' });
        return undo ? gameReducer(state, { type: 'undoPlayerSteps' }) : state;
    }

    // Asks first. If the player's steps have to go, the dialog warns that they will be undone.
    function askHint() {
        const hint = nextHint(values(hintBoard(false).tiles), challenge.target, bestPossible, today);
        if (hint.kind === 'done') return;
        const undo = hint.kind === 'unreachable' || (hintsHidden && state.steps.length > 0);
        setConfirming({ kind: 'hint', undo });
    }

    function giveHint(undo: boolean) {
        const hint = nextHint(values(hintBoard(undo).tiles), challenge.target, bestPossible, today);
        if (hintsHidden) dispatch({ type: 'showHints' });
        else if (undo) dispatch({ type: 'undoPlayerSteps' });
        if (hint.kind === 'step') dispatch({ type: 'hint', step: hint.step });
    }

    // Putting the hints back undoes the player's steps, so it asks first.
    function showHints() {
        if (state.steps.length > 0) setConfirming({ kind: 'show' });
        else dispatch({ type: 'showHints' });
    }

    function confirm() {
        if (confirming?.kind === 'hint') giveHint(confirming.undo);
        if (confirming?.kind === 'show') dispatch({ type: 'showHints' });
        setConfirming(null);
    }

    function dialogDetail(): string | undefined {
        if (confirming?.kind === 'show' || (confirming?.undo && hintsHidden)) return t('cifras.hintUndoes');
        if (confirming?.undo) return t('cifras.hintUnreachable');
        return undefined;
    }

    return (
        <div className={`${styles.container} ${playingIntro ? styles.intro : ''} ${leaving ? styles.leaving : ''}`} inert={leaving}>
            <div className={styles.top}>
                {counted !== null && <PracticeChip />}                
                <p className={styles.eyebrow}>{t('cifras.challenge', { number: getChallengeNumber(new Date()) })}</p>
                <h2 className={styles.target} aria-label={t('cifras.target', { target: state.challenge.target })}>
                    {state.challenge.target}
                </h2>
                <p role="status" className={styles.hint}>{hintText(state, swapTile, t)}</p>
                <ul aria-label={t('cifras.numbers')} className={styles.numbersUl}>
                    {state.tiles.map((tile, index) => {
                        const preview = previewOperation(state, tile.id);
                        return (
                            <li key={tile.id} className={styles.tileItem}>
                                {preview !== null && (
                                    <span className={styles.preview} data-kind={previewKind(preview, state.challenge.target)}>
                                        {preview.ok ? `= ${preview.value}` : t('cifras.notValid')}
                                    </span>
                                )}
                                <button
                                    aria-pressed={tile.id === state.selectedId}
                                    onPointerDown={(event) => {
                                        if (canDragToTree(state, tile.id)) {
                                            startPress(event, tile);
                                        }
                                    }}
                                    onClick={() => {
                                        if (!wasDragged()) {
                                            dispatch({ type: 'selectTile', id: tile.id });
                                        }
                                    }}
                                    disabled={state.finished}
                                    style={playingIntro ? { animationDelay: `${MAGNET_MS + index * MAGNET_GAP_MS}ms` } : undefined}
                                    className={`${styles.tile} ${tile.id >= state.challenge.numbers.length ? styles.calculated : ''} ${drag?.tile.id === tile.id ? styles.dragging : ''}`}
                                >
                                    {tile.value}
                                </button>
                                {(playingIntro || leaving) && (
                                    <span
                                        className={styles.magnet}
                                        data-testid={leaving ? 'exit-magnet' : 'intro-magnet'}
                                        aria-hidden="true"
                                        style={{ animationDelay: `${index * MAGNET_GAP_MS}ms` }}
                                    />
                                )}
                            </li>
                        );
                    })}
                </ul>
                <div role="group" aria-label={t('cifras.operations')} className={styles.operators}>
                    {OPERATORS.map(({ operator, label, symbol }) => (
                        <button
                            key={operator}
                            aria-label={t(label)}
                            aria-pressed={operator === state.operator}
                            onClick={() => dispatch({ type: 'selectOperator', operator })}
                            disabled={state.finished}
                            className={styles.operatorButton}
                        >
                            {symbol}
                        </button>
                    ))}
                </div>
                <p role="alert" className={styles.error}>{error}</p>
            </div>

            <SolutionTree
                trees={buildTree(state.steps)}
                onUndo={(resultId) => dispatch({ type: 'undoTo', resultId })}
                swapTile={drag?.tile ?? swapTile}
                overId={drag?.overId ?? null}
                freshId={state.steps.at(-1)?.result.id ?? null}
                changedIds={state.changedIds}
                shake={state.substituteError !== null}
                onSwap={(oldTileId) => {
                    if (swapTile !== null) {
                        dispatch({ type: 'substitute', oldTileId, newTileId: swapTile.id });
                    }
                }}
                disabled={state.finished}
            />

            {drag !== null && (
                <span
                    aria-hidden="true"
                    className={`${styles.tile} ${styles.ghost}`}
                    style={{ left: drag.x - drag.offsetX, top: drag.y - drag.offsetY }}
                >
                    {drag.tile.value}
                </span>
            )}

            <div className={styles.bottom}>
                <div className={styles.actions}>
                    <button onClick={() => dispatch({ type: 'undo' })} disabled={state.steps.length === 0 || state.finished} className={styles.secondary}>
                        {t('cifras.undo')}
                    </button>
                    <button onClick={() => dispatch({ type: 'finish' })} disabled={state.finished} className={styles.primary}>
                        {t('game.finish')}
                    </button>
                    <button onClick={restart} className={styles.secondary}>
                        {t('cifras.restart')}
                    </button>                 
                </div>

                <div className={styles.hintBox}>
                    <button
                        onClick={askHint}
                        disabled={state.finished || hintsLeft <= 0 || bestValue === bestPossible}
                        className={`${styles.secondary} ${styles.hintButton}`}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
                            <path d="M9 21h6" />
                        </svg>
                        {t('hint.button', { left: hintsLeft })}
                    </button> 
                    {state.hintsUsed > 0 && (
                        <button
                            onClick={hintsHidden ? showHints : () => dispatch({ type: 'removeHints' })}
                            disabled={state.finished}
                            className={styles.secondary}
                        >
                            {t(hintsHidden ? 'hint.show' : 'hint.hide')}
                        </button>
                    )}
                </div>

                {state.finished && (
                    <section aria-label={t('game.result')} className={styles.result} data-practice={counted !== null}>
                        {counted !== null && <h3 className={styles.resultHead}>{t('game.practice')}</h3>}
                        <dl>
                            <dt>{t('game.points')}</dt>
                            <dd className={styles.score}>{score}</dd>
                            <dt>{t('cifras.best')}</dt>
                            <dd>{bestValue}</dd>
                            <dt>{t('cifras.distance')}</dt>
                            <dd>{Math.abs(bestValue - state.challenge.target)}</dd>
                            {state.hintsUsed > 0 && (
                                <>
                                    <dt>{t('cifras.forHints')}</dt>
                                    <dd className={styles.penalty}>−{hintPenalty(state.hintsUsed)}</dd>
                                </>
                            )}                            
                        </dl>
                    </section>
                )}
                {state.finished && counted !== null && <CountedResult game="cifras" result={counted} />}
                {state.finished && afterResult}                                
            </div>
            
            <p aria-live="polite" className={styles.srOnly}>
                {lastHint === undefined
                    ? ''
                    : t('cifras.hint', { operation: `${lastHint.left.value} ${lastHint.operator} ${lastHint.right.value} = ${lastHint.result.value}` })}
            </p>                

            <ConfirmDialog
                open={confirming !== null}
                message={
                    confirming?.kind === 'show' ? t('hint.askShow') : t('hint.ask', { count: nextCost })
                }
                detail={dialogDetail()}
                confirmLabel={t(confirming?.kind === 'show' ? 'hint.putBack' : 'hint.use')}
                onConfirm={confirm}
                onCancel={() => setConfirming(null)}
            />          

        </div>
    );
}

export default NumbersGame