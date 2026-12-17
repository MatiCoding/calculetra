import type { Game } from '../../results/storedResult'
import styles from './Flame.module.css'

type FlameProps = {
    game: Game
    // false when the streak is 0: the flame is grey.
    lit: boolean
}

// The flame next to the streak, in the colour of the game. It is decoration: the number says the streak.
function Flame({ game, lit }: FlameProps) {
    const className = `${styles.flame} ${lit ? styles[game] : styles.out}`
    return (
        <svg
            className={className}
            viewBox="0 0 46 58"
            width="46"
            height="58"
            aria-hidden="true"
            focusable="false"
            data-lit={lit}
        >
            <path
                className={styles.outer}
                d="M23 2C26 13 40 20 40 36c0 10-7.6 19-17 19S6 46 6 36c0-7 4-12 8-15 0 5 2 8 5 9-1-10 1-20 4-28z"
            />
            <path
                className={styles.inner}
                d="M23 26c2 6 9 9 9 17 0 5-4 9-9 9s-9-4-9-9c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-10 2-14z"
            />
        </svg>
    )
}

export default Flame