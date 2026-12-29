import { useEffect, useReducer, useState, useMemo, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { loadDictionary } from '../../domain/letras/dictionaryLetras';
import { gameReducer, getWord, initialState, isPicked, getSlots, usesAllHints } from '../../domain/letras/gameLetras';
import { canSubmit } from '../../domain/letras/wordLetras';
import { getDateKey, } from '../../domain/shared/date';
import { MAX_HINTS_LETRAS, findLongestWord, getHintPositions } from '../../domain/letras/hintsLetras';
import { nextHintCost } from '../../domain/letras/scoreLetras';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import { MAGNET_GAP_MS, magnetTime } from '../magnet';
import type { DailyResult } from '../../results/storedResult';
import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import { getAlphabet, getDailyLetters } from '../../domain/letras/challengeLetras';
import type { Language } from '../../i18n/languages';
import OnlySpanishCounts from '../Practice/OnlySpanishCounts';
import NextChallenge from '../NextChallenge/NextChallenge';
import PracticeChip from '../Practice/PracticeChip';
import CountedResult from '../Practice/CountedResult';
import styles from './LettersGame.module.css';

const SLOTS = 9;
const MIN_LETTERS = 3;

const HOP_STEP = 150;  // Time between one tile's hop and the next ones, in ms.
const HOP_END = 700;    // Extra time after the last hop before the result appears, in ms.

// The day's letters spin like slot-machine reels: all start together and stop left to right.
const SPIN_BASE = 650;  // How long the first reel spins, in ms.
const SPIN_STEP = 190;  // How much longer each next reel spins, in ms.

function createReel(letter: string, index: number, language: Language): Array<string> {
    const length = 9 + index * 5;
    const alphabet = getAlphabet(language);
    const random = Array.from({length}, () => alphabet[Math.floor(Math.random()*alphabet.length)]);
    return [...random, letter];
}

type BoardStatus = 'playing' | 'valid' | 'full' | 'invalid';

function prefersReducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

// A mouse click does not leave the focus on these buttons. 
function keepFocus(event: MouseEvent) {
    event.preventDefault();
}

// Puts the index of each tile into the CSS variable --i, for animation-delay.
function delayStyle(index:number): CSSProperties {
    return { '--i': index } as CSSProperties;
}

// How long the reel of the key at this position spins.
function spinTime(index: number): number {
    return SPIN_BASE + index * SPIN_STEP;
}

// Gives the CSS the length of the reel (--n) and how long it spins (--t).
function reelStyle(reel: Array<string>, index: number) : CSSProperties {
    return {'--n': reel.length, '--t': `${spinTime(index)}ms`} as CSSProperties;
}

// Entrance from the home page: the blue shrinks onto the nine keys, and then they spin.
// It lasts until the last circle has arrived.
const INTRO_MS = magnetTime(SLOTS);

type Props = {
    loadWords?: (language: Language) => Promise<Set<string>>;
    onlyPractice?: boolean;  // The game never counts, like in the languages without a ranking.
    intro?: boolean;
    leaving?: boolean; // Exit to the home page: the circles grow out of the keys, and then onLeft is called.
    onLeft?: () => void;
    onFinish?: (result: DailyResult<'letras'>) => void;  // Called when the word is sent. The page keeps only the first result of the day.  
    saved?: DailyResult<'letras'> | null;  // Today's result, if it is already saved: then the game is only practice.
    afterResult?: ReactNode;  // Shown under the result when the word is sent, like the link to the ranking.              
};

function LettersGame({ loadWords = loadDictionary, intro = false, leaving = false, onLeft, onFinish, saved = null, onlyPractice = false, afterResult }: Props) {
    const { t, language } = useTranslation();
    const [playingIntro, setPlayingIntro] = useState(intro);

    // When the entrance ends, the circles are removed.
    useEffect(() => {
        if (!playingIntro) return;
        const timer = setTimeout(() => setPlayingIntro(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [playingIntro]);

    // When the last circle has covered the screen, the page can go home.
    useEffect(() => {
        if (!leaving) return;
        const timer = setTimeout(() => onLeft?.(), magnetTime(SLOTS));
        return () => clearTimeout(timer);
    }, [leaving, onLeft]);

    // The day is fixed when the game opens, so the letters and the hints are from the same day.
    const [today] = useState(() => new Date());
    const [dailyLetters] = useState(() => getDailyLetters(today, language));   // The page opens another game when the language changes, so the letters are always from this language.
    const [state, dispatch] = useReducer(gameReducer, dailyLetters, initialState);
    const [dictionary, setDictionary] = useState<Set<string> | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const [confirming, setConfirming] = useState<'hint' | 'show' | null> (null);    // What the open dialog asks for.

    const longestWord = useMemo(
        () => (dictionary === null ? null : findLongestWord(dailyLetters, dictionary)),
        [dictionary, dailyLetters],
    )

    const hintPositions = useMemo(
        () => (longestWord === null ? [] : getHintPositions(today, longestWord.length)),
        [longestWord, today],
    )

    const[reels, setReels] = useState(() => state.tiles.map((tile, index) => createReel(tile.letter, index, language)));
    const [landed, setLanded] = useState(() => (prefersReducedMotion() ? state.tiles.length : 0));  // How many keys have stopped spinning. They stop from left to right.
    const spinning = landed < state.tiles.length;

    // Stops the reels one by one.
    // Stops the reels one by one. During the entrance they wait under the blue.
    useEffect(() => {
        if (playingIntro || prefersReducedMotion()) return;
        const timers = reels.map((_, index) => setTimeout(() => setLanded(index + 1), spinTime(index)));
        return () => timers.forEach(clearTimeout);
    }, [reels, playingIntro]);


    useEffect(() => {
        let ignore = false;
        loadWords(language)
            .then((words) => {
                if (!ignore) setDictionary(words);
            })
            .catch(() => {
                if (!ignore) setLoadFailed(true);
            });
        return () => {
            ignore = true;
        };
    }, [loadWords, language]);

    // Physical keyboard:.
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            // While the dialog is open, the keys are for the dialog, not for the board.
            if (spinning || leaving || confirming !== null || event.ctrlKey || event.metaKey || event.altKey) return;

            if (event.key === 'Backspace') {
                event.preventDefault();
                dispatch({ type: 'removeLast' });
            } else if (event.key === 'Enter') {
                // On a focused button, Enter already clicks it.
                if (event.target instanceof HTMLButtonElement) return;
                if (dictionary !== null) dispatch({ type: 'submit', dictionary });
            } else if (event.key.length === 1) {
                dispatch({ type: 'type', letter: event.key });
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [dictionary, spinning, leaving, confirming]);

    const [revealed, setRevealed] = useState(false);
    const [points, setPoints] = useState(0);
    const result = state.result;
    const hintsUsed = state.hints.length;

    // Sending the word gives the result to the page, which saves it if it is the first of the day.
    useEffect(() => {
        if (result === null) return;
        onFinish?.({
            dateKey: getDateKey(today),
            score: result.score,
            details: { word: result.word, isValid: result.isValid, hintsUsed },
        });
    }, [result, today, hintsUsed, onFinish]);

    // A game is practice if today's result was already saved when it started.
    // The first game of the day keeps counting after it saves its own result.
    const [practice, setPractice] = useState(saved !== null);
    const counted = practice ? saved : null;
    const isPractice = onlyPractice || counted !== null;        

    // Shows the result sectoin once the tiles have finished hopping.
    useEffect(() => {
        if (result === null) return;
        const delay = prefersReducedMotion() ? 0 : HOP_STEP * result.word.length + HOP_END;
        const timer = setTimeout(() => setRevealed(true), delay);
        return () => clearTimeout(timer);
    }, [result]);

    // Counts the points up, one by one.
    useEffect(() => {
        // With hints a valid word can score 0, and then there is nothing to count.
        if (result === null || !result.isValid || result.score === 0 || prefersReducedMotion()) return;
        const score = result.score;
        const step = result.word.length === SLOTS ? HOP_STEP / 2 : HOP_STEP;
        let count = 0;
        const timer = setInterval(() => {
            count += 1;
            setPoints(count);
            if (count === score) clearInterval(timer);
        }, step);
        return () => clearInterval(timer);
    }, [result]);

    const word = getWord(state);
    const letters = state.tiles.map((tile) => tile.letter);
    const finished = result !== null;
    const slots = getSlots(state);
    const hasLetters = state.picked.length > 0;  // letters written by the player, not the hints

    const hintsLeft = Math.min(MAX_HINTS_LETRAS, hintPositions.length) - state.hints.length;
    const nextCost = nextHintCost(state.hints.length);

    // What a screen reader syas when a hint appears.
    const lastHint = state.hints.at(-1);
    const hintMessage = lastHint !== undefined && state.hintsShown ? t('letras.hint', { letter: slots[lastHint.position] ?? '', position: lastHint.position + 1 }) : '';

    let status: BoardStatus = 'playing';
    if (result !== null) {
        if (!result.isValid) status = 'invalid';
        else if (result.word.length === SLOTS) status = 'full';
        else status = 'valid';
    }

    const shownPoints = result !== null && prefersReducedMotion() ? result.score : points;

    let counter = '';
    if (status === 'invalid') {
        counter = t('letras.notInDictionary');
    } else if (word.length > 0 && !finished) {
        counter = t(word.length < MIN_LETTERS ? 'letras.countWithMinimum' : 'letras.count', { count: word.length, min: MIN_LETTERS });
    }

    // Starts the game over, the word, the result and the spin of the letters.
    function playAgain() {
        dispatch({type: 'restart'});
        setPractice(saved !== null);        
        setRevealed(false);
        setPoints(0);
        setLanded(prefersReducedMotion() ? state.tiles.length: 0);
        setReels(state.tiles.map((tile, index) => createReel(tile.letter, index, language)));
    }

    // Puts the next letter of the longest word in its slot.
    function giveHint() {
        if (longestWord === null || hintsLeft <= 0) return;
        const position = hintPositions[state.hints.length];
        dispatch({ type: 'hint', position, letter: longestWord[position] });
    }

    // Putting the hints back erases what the player wrote, so it asks first.
    function showHints() {
        if (hasLetters) setConfirming('show');
        else dispatch({ type: 'toggleHints'});
    }

    function confirm() {
        if (confirming === 'hint') giveHint();
        if (confirming === 'show') dispatch({type: 'toggleHints'});
        setConfirming(null);
    }

    function submit() {
        if (dictionary !== null) dispatch({ type: 'submit', dictionary });
    }

    return (
        <div className={`${styles.container} ${playingIntro ? styles.intro : ''} ${leaving ? styles.leaving : ''}`} inert={leaving}>
            {isPractice && <PracticeChip />}            
            <h2 className={styles.title}>{t('letras.title')}</h2>

            <output aria-label={t('letras.yourWord')} data-status={status} className={styles.board}>
                {slots.map((letter, index) => (
                    <span key={index} data-testid="slot" className={styles.slot}>
                        {letter !== null && (
                            <span style={delayStyle(index)} data-hint={state.hintsShown && state.hints.some((hint) => hint.position === index)} className={styles.letter}>
                                {letter}
                            </span>
                        )}
                        {letter !== null && (status === 'valid' || status === 'full') && (
                            <span aria-hidden="true" style={delayStyle(index)} className={styles.plus}>
                                +1
                            </span>
                        )}
                        {/* With the result on screen there are no keys, so the exit circles grow out of the slots. */}
                        {leaving && revealed && (
                            <span
                                className={styles.magnet}
                                data-testid="exit-magnet"
                                aria-hidden="true"
                                style={{ animationDelay: `${index * MAGNET_GAP_MS}ms` }}
                            />
                        )}
                    </span>
                ))}
            </output>
            
            {!revealed && (
                <>
                    <p data-testid="counter" className={styles.counter}>
                        {status === 'valid' || status === 'full' ? (
                            <RichText id="letras.points" values={{ count: shownPoints }} nodes={{ points: <b>{shownPoints}</b> }} />
                        ) : (
                            counter
                        )}
                    </p>
                    
                    <ul aria-label={t('letras.letters')} className={styles.letters}>
                        {state.tiles.map((tile, index) => (
                            <li key={tile.id}>
                                <button
                                    onClick={() => dispatch({ type: 'pick', id: tile.id })}
                                    disabled={spinning || isPicked(state, tile.id) || finished}
                                    data-used={isPicked(state, tile.id)}
                                    data-spinning={spinning}
                                    aria-label={tile.letter}
                                    className={`${styles.tile} ${index < landed ? styles.landed : ''}`}
                                >
                                    {index < landed ? (
                                        tile.letter
                                    ) : (
                                        <span aria-hidden="true" style={reelStyle(reels[index], index)} className={styles.reel}>
                                            {reels[index].map((letter, position) => (
                                                <span key={position}>{letter}</span>
                                            ))}
                                        </span>
                                    )}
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
                        ))}
                    </ul>
                    
                    <div className={styles.actions}>
                        <button onClick={() => dispatch({ type: 'removeLast' })} onMouseDown={keepFocus} disabled={!hasLetters || finished} className={styles.secondary}>
                            {t('letras.deleteLetter')}
                        </button>
                        <button onClick={() => dispatch({ type: 'clear' })} onMouseDown={keepFocus} disabled={!hasLetters || finished} className={styles.secondary}>
                            {t('letras.deleteAll')}
                        </button>
                        <button onClick={submit} disabled={dictionary === null || !canSubmit(word, letters) || !usesAllHints(state) || finished} className={styles.primary}>
                            {t('letras.send')}
                        </button>
                    </div>

                    <div className={styles.hintBox}>
                        <button
                            onClick={() => setConfirming('hint')}
                            onMouseDown = {keepFocus}
                            disabled={spinning || finished || longestWord === null || hintsLeft <= 0}
                            className={`${styles.secondary} ${styles.hintButton}`}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
                                <path d="M9 21h6" />
                            </svg>
                            {t('hint.button', { left: Math.max(hintsLeft, 0) })}
                        </button>
                        {state.hints.length > 0 && (
                            <button
                                onClick={state.hintsShown ? () => dispatch({ type: 'toggleHints' }) : showHints}
                                onMouseDown = {keepFocus}
                                disabled={spinning || finished}
                                className={styles.secondary}
                            >
                                {t(state.hintsShown ? 'hint.hide' : 'hint.show')}
                            </button>
                        )}
                    </div>                    
                </>
            )} 

            <p role="status" className={styles.srOnly}>{hintMessage}</p>
            {dictionary === null && !loadFailed && <p className={styles.status}>{t('letras.loading')}</p>}
            {loadFailed && (
                <p role="alert" className={styles.error}>{t('letras.loadFailed')}</p>
            )}

            {result !== null && revealed && (
                <section aria-label={t('game.result')} className={styles.result}>
                    <p className={styles.resultHead} data-valid={result.isValid}>
                        {t(isPractice ? 'game.practice' : !result.isValid ? 'letras.notInDictionary' : result.word.length === SLOTS ? 'letras.allNine' : 'letras.valid')}
                    </p>
                    <p className={styles.score} data-valid={result.isValid} data-practice={isPractice}>{result.score}</p>
                    <p className={styles.resultWord}>
                        <RichText id="game.pointsWith" values={{ count: result.score }} nodes={{ word: <b>{result.word}</b> }} />
                    </p>
                    {result.hintPenalty > 0 && (
                        <p className={styles.penalty}>{t('letras.forHints', { points: result.hintPenalty })}</p>
                    )}
                    {counted !== null && <CountedResult game="letras" result={counted} />}
                    {onlyPractice && <OnlySpanishCounts />}                                        
                    <button onClick={playAgain} className={styles.primary}>
                        {t('game.playAgain')}
                    </button>
                    {afterResult}                    
                    <NextChallenge className={styles.next}/>
                </section>
            )}

            <ConfirmDialog
                open={confirming !== null}
                message={
                    confirming === 'show' ? t('hint.askShow') : t('hint.ask', { count: nextCost })
                }
                detail={hasLetters ? t('letras.hintErases') : undefined}
                confirmLabel={t(confirming === 'show' ? 'hint.putBack' : 'hint.use')}
                onConfirm={confirm}
                onCancel={() => setConfirming(null)}
            />
        </div>
    );
}

export default LettersGame;
