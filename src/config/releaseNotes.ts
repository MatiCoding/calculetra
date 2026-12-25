// What is new in each version, in Spanish, for the dialog that opens from the version in the footer.
// The newest version goes first. Add one in the release PR, together with the CHANGELOG.
export type ReleaseNotes = {
    version: string;    // Like "0.9.0", without the "v".
    date: string;       // The day of the release, as YYYY-MM-DD.
    added: string[];
    changed: string[];
    fixed: string[];
};

export const RELEASE_NOTES: ReleaseNotes[] = [
    {
        version: '0.9.0',
        date: '2026-12-19',
        added: [
            'Perfil con nickname y avatar, que puedes cambiar en la pestaña Perfil de tu cuenta.',
            'Tu primera partida del día en Cifras y en Letras es la que cuenta, y se guarda.',
            'Página de estadísticas con tu racha, un calendario del mes y cómo se reparten tus partidas.',
            'Ranking del mes y del año, con podio.',
        ],
        changed: [
            'El header muestra tu avatar y tu nickname en lugar de tu email.',
        ],
        fixed: [],
    },
];

// The notes of one version, or undefined if it has none.
export function notesFor(version: string): ReleaseNotes | undefined {
    return RELEASE_NOTES.find((notes) => notes.version === version);
}

// The page of the release on GitHub.
export function releaseUrl(version: string): string {
    return `https://github.com/MatiCoding/calculetra/releases/tag/v${version}`;
}

// In UTC, so the day does not move with the time zone.
export function formatReleaseDate(date: string): string {
    return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(`${date}T00:00:00Z`));
}