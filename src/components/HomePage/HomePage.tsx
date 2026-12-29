import { getChallengeNumber } from "../../domain/cifras/challengeCifras";
import { useLocation, useNavigate } from "react-router";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { getActiveIndex } from "./carousel";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useTranslation } from "../../i18n/context/useTranslation";
import styles from './HomePage.module.css'

import FloatingTiles from "../FloatingTiles/FloatingTiles";
import GameList from "../GameList/GameList";

const GAMES = ['Letras', 'Cifras'] as const // Same order of appareance
const CIFRAS = GAMES.indexOf('Cifras')
const PATHS: Record<string, string> = { Letras: '/letras', Cifras: '/cifras' }

const GROW_MS = 500
const MOBILE = '(max-width: 600px)'

type Game = (typeof GAMES)[number]

function isGame(value: unknown): value is Game {
    return GAMES.some((game) => game === value)
}

// Coming back from a game, the navigation state says which one it was.
// It is kept in a state, so the page still knows it after the navigation state is forgotten.
// A game that is not on the home page counts as no game: Cifras stays in the middle.
function useArrival(): Game | null {
    const location = useLocation()
    const navigate = useNavigate()
    const from = location.state?.from
    const [arrival] = useState(() => (isGame(from) ? from : null))

    // Forget the state, so reloading the page does not play the arrival again.
    useEffect(() => {
        if (from !== undefined) navigate('/', { replace: true })
    }, [from, navigate])

    return arrival
}

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function HomePage() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const isMobile = useMediaQuery(MOBILE)

    const cards = [...GAMES, t('home.more')]   // The names of the cards. The last one is not a game yet.

    const arrival = useArrival()
    const first = arrival === null ? CIFRAS : GAMES.indexOf(arrival)    // The card in the middle at the start: the game we come from, or Cifras.    

    const trackRef = useRef<HTMLDivElement>(null)
    const [active, setActive] = useState(first)
    const [opening, setOpening] = useState<{ game: string, from: DOMRect } | null>(null)
    const [pointed, setPointed] = useState<number | null> (null)    // The card under the pointer or with the focus.

    // On every scroll, look for the card in the center of the track.
    function handleScroll(){
        const track = trackRef.current
        if (!track) return 
        const boxes = Array.from(track.children as HTMLCollectionOf<HTMLElement>).map((card) => ({
            left: card.offsetLeft,
            width: card.offsetWidth,
        }))
        setActive(getActiveIndex(track.scrollLeft, track.clientWidth, boxes))
    }

    // Scrolls the track until the card number index is in the center. The scroll event then updates active.
    function goTo(index: number){
        const card = trackRef.current?.children[index]
        card?.scrollIntoView({behavior: prefersReducedMotion() ? 'auto' : 'smooth', inline:'center', block: 'nearest'})
    }

    // A card on the side first moves to the center, only the card in the center opens its game.
    function handleCardClick(index: number) {
        if (index !== active) {
            goTo(index)
            return
        }
        if (index < GAMES.length) openGame(GAMES[index], trackRef.current?.children[index])
    }

    useLayoutEffect(() => {
        const track = trackRef.current
        const card = track?.children[first] as HTMLElement | undefined
        if (!track || !card) return
        track.scrollLeft = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2
    }, [isMobile, first])

    useEffect(() => {
        if (!opening) return
        const timer = setTimeout(() => navigate(PATHS[opening.game], { state: { intro: true } }), GROW_MS)
        return () => clearTimeout(timer)
    }, [opening, navigate])

    // Grows the card until it fills the screen and then opens its game.
    function openGame(game: string, card: Element | undefined) {
        if (prefersReducedMotion() || !card){
            navigate(PATHS[game])
            return
        }
        setOpening({ game, from: card.getBoundingClientRect() })
    }

    const grow = opening && (
                <div
                    className={styles.grow}
                    data-testid="grow"
                    data-game={opening.game}
                    aria-hidden="true"
                    style={{
                        top: opening.from.top,
                        left: opening.from.left,
                        width: opening.from.width,
                        height: opening.from.height,
                        animationDuration: `${GROW_MS}ms`,
                    }}
                />
    )

    const cover = arrival && (
                <div className={styles.cover} data-testid="cover" data-game={arrival} aria-hidden="true" />
    )    

    if (isMobile) {
        return (
            <main className={styles.home} data-arrival={arrival ?? undefined}>
                <p className={styles.eyebrow}>{t('home.challenge', { number: getChallengeNumber(new Date()) })}</p>
                <GameList onPlay={openGame} arrival={arrival} />
                {grow}
                {cover}
            </main>
        )    
    }

    return (
        <main className={styles.home} data-arrival={arrival ?? undefined}>
            <FloatingTiles game={pointed === null ? null : GAMES[pointed]} />
            <p className={styles.eyebrow}>{t('home.challengeSwipe', { number: getChallengeNumber(new Date()) })}</p>

            <div className={styles.track} ref={trackRef} onScroll={handleScroll}>

                <button 
                    type="button" 
                    className={`${styles.card} ${styles.letras}`} 
                    data-active={active === 0}
                    data-arrived={arrival === 'Letras'}                    
                    onClick={() => handleCardClick(0)}
                    onPointerEnter={() => setPointed(0)}
                    onPointerLeave={() => setPointed(null)}
                    onFocus={() => setPointed(0)}
                    onBlur={() => setPointed(null)}
                >
                    <div>
                        <h2>Letras</h2>
                        <p>{t('home.letrasText')}</p>
                    </div>
                    <div className={styles.tiles} aria-hidden="true">
                        <span>L</span><span>E</span><span>T</span><span>A</span>
                    </div>
                    <div className={styles.go}>
                        {t('home.play')} <b aria-hidden="true">🡆</b>
                    </div>
                </button>

                <button 
                    type="button" 
                    className={`${styles.card} ${styles.cifras}`} 
                    onClick={() => handleCardClick(1)}
                    data-active={active === 1}
                    data-arrived={arrival === 'Cifras'}                    
                    onPointerEnter={() => setPointed(1)}
                    onPointerLeave={() => setPointed(null)}
                    onFocus={() => setPointed(1)}
                    onBlur={() => setPointed(null)}
                >
                    <div>
                        <h2>Cifras</h2>
                        <p>{t('home.cifrasText')}</p>
                    </div>
                    <div className={styles.tiles} aria-hidden="true">
                        <span>75</span><span>8</span><span>6</span><span>25</span>
                    </div>
                    <div className={styles.go}>
                        {t('home.play')} <b aria-hidden="true">🡆</b>
                    </div>
                </button>

                <button
                    type="button"
                    className={`${styles.card} ${styles.more}`}
                    aria-disabled="true"
                    data-active={active === 2}
                    onClick={() => handleCardClick(2)}
                >
                    <div>
                        <h2>{t('home.more')}</h2>
                        <p>{t('home.moreText')}</p>
                    </div>
                </button>
            </div>
            <div className={styles.nav}>
                <button type="button" className={styles.arrow} aria-label={t('home.previous')} disabled={active === 0} onClick={() => goTo(active - 1)}>🢀</button>
                <div className={styles.dots}>
                    {cards.map((card, i) => (
                        <button key={card} type="button" aria-label={t('home.goTo', { name: card })} aria-current={active === i} onClick={() => goTo(i)} />
                    ))}
                </div>            
                <button type="button" className={styles.arrow} aria-label={t('home.next')} disabled={active === cards.length - 1} onClick={() => goTo(active + 1)}>🢂</button>
            </div>
            {grow}
            {cover}
        </main>
    )
}

export default HomePage