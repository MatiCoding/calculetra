import { useState } from 'react';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';
import styles from './GameList.module.css';

type Card = {
    name: string;           // The name of the game. It is the same in every language.
    title?: TextKey;        // The title of a card that is not a game yet.
    className: string;
    mini: string;
    badge: TextKey;
    text: TextKey;
    tiles: string[];
    playable: boolean;
};

// The games in the order they appear in the list. Only one card is open.
const GAMES: Card[] = [
    {
        name: 'Cifras',
        className: styles.cifras,
        mini: '75',
        badge: 'home.today',
        text: 'home.cifrasText',
        tiles: ['75', '8', '6', '25', '3'],
        playable: true,
    },
    {
        name: 'Letras',
        className: styles.letras,
        mini: 'L',
        badge: 'home.today',
        text: 'home.letrasText',
        tiles: ['L', 'E', 'T', 'R', 'A'],
        playable: true,
    },
    {
        name: 'more',
        title: 'home.more',
        className: styles.more,
        mini: '+',
        badge: 'home.soon',
        text: 'home.moreText',
        tiles: [],
        playable: false,
    },
];

type GameListProps = {
    // Called with the game and its open card, so the page can grow it.
    onPlay: (game: string, card: HTMLElement) => void;
    // The game we come back from. Its card starts open; without it (or with an unknown game), Cifras.
    arrival?: string | null;    
};

function GameList({ onPlay, arrival = null }: GameListProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(() => Math.max(0, GAMES.findIndex((game) => game.name === arrival)));

    return (
        <div className={styles.list} data-arrival={arrival ?? undefined}>
            {GAMES.map((game, i) => {
                const isOpen = open === i;
                const bodyId = `game-list-${i}`;
                return (
                    <section key={game.name} className={`${styles.card} ${game.className}`} data-open={isOpen} data-arrived={arrival === game.name}>
                        <h2 className={styles.title}>
                            <button
                                type="button"
                                className={styles.head}
                                aria-expanded={isOpen}
                                aria-controls={bodyId}
                                onClick={() => setOpen(i)}
                            >
                                <span className={styles.mini} aria-hidden="true">{game.mini}</span>
                                {game.title ? t(game.title) : game.name}{' '}
                                <span className={styles.badge}>{t(game.badge)}</span>
                            </button>
                        </h2>
                        <div id={bodyId} className={styles.body} inert={!isOpen}>
                            <div className={styles.inner}>
                                <p>{t(game.text)}</p>
                                {game.tiles.length > 0 && (
                                    <div className={styles.tiles} aria-hidden="true">
                                        {game.tiles.map((tile) => <span key={tile}>{tile}</span>)}
                                    </div>
                                )}
                                {game.playable ? (
                                    <button
                                        type="button"
                                        className={styles.go}
                                        onClick={(event) => onPlay(game.name, event.currentTarget.closest('section')!)}
                                    >
                                        {t('home.play')} <b aria-hidden="true">🡆</b>
                                    </button>
                                ) : (
                                    <span className={styles.soon}>{t('home.comingSoon')}</span>
                                )}
                            </div>
                        </div>
                    </section>
                );
            })}
        </div>
    );
}

export default GameList;