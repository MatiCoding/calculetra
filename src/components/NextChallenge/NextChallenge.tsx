import { useEffect, useState } from 'react';
import { formatCountdown, msUntilNextChallenge } from '../../domain/shared/date';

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
            Nuevas letras en <b>{formatCountdown(msUntilNextChallenge(now))}</b>
        </p>
    );
}

export default NextChallenge;