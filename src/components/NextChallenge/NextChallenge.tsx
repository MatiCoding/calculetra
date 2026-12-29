import { useEffect, useState } from 'react';
import { formatCountdown, msUntilNextChallenge } from '../../domain/shared/date';
import RichText from '../../i18n/RichText';

type Props = {
    className?: string;
};

// How long until the next letters, updated every second.
function NextChallenge({ className }: Props) {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <p className={className}>
            <RichText id="game.nextLetters" nodes={{ time: <b>{formatCountdown(msUntilNextChallenge(now))}</b> }} />
        </p>
    );
}

export default NextChallenge;