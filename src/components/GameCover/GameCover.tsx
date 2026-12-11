import type { Game } from '../../results/storedResult';
import styles from './GameCover.module.css';

type Props = {
    game: Game;
    fading?: boolean;  // The page shows today's saved result instead of the game: the colour fades away.
};

// The colour of the card that grew on the home page. It covers the screen while the page
// waits for today's result, so there is no white flash before the entrance of the game.
function GameCover({ game, fading = false }: Props) {
    return (
        <div
            aria-hidden="true"
            data-testid="game-cover"
            data-game={game}
            className={`${styles.cover} ${fading ? styles.fading : ''}`}
        />
    );
}

export default GameCover;