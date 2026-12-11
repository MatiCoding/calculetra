import styles from './Practice.module.css';

// Shown on top of a game played after today's result is saved.
function PracticeChip() {
    return <p className={styles.chip}>Partida de práctica · no cuenta</p>;
}

export default PracticeChip;