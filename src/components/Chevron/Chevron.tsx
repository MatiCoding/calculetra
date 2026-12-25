// The paths of each direction.
const PATHS = {
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    down: 'M6 9l6 6 6-6',
};

function Chevron({ direction }: { direction: keyof typeof PATHS }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d={PATHS[direction]} />
        </svg>
    );
}

export default Chevron;