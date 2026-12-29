import type { Language } from '../i18n/languages';

// One thing that is new, written in every language.
export type Note = Record<Language, string>;

// What is new in each version, for the dialog that opens from the version in the footer.
// The newest version goes first. Add one in the release PR, together with the CHANGELOG.
export type ReleaseNotes = {
    version: string;    // Like "0.9.0", without the "v".
    date: string;       // The day of the release, as YYYY-MM-DD.
    added: Note[];
    changed: Note[];
    fixed: Note[];
};

export const RELEASE_NOTES: ReleaseNotes[] = [
    {
        version: '0.9.0',
        date: '2026-12-19',
        added: [
            {
                es: 'Perfil con nickname y avatar, que puedes cambiar en la pestaña Perfil de tu cuenta.',
                en: 'A profile with a nickname and an avatar, which you can change in the Profile tab of your account.',
            },
            {
                es: 'Tu primera partida del día en Cifras y en Letras es la que cuenta, y se guarda.',
                en: 'Your first game of the day in Cifras and in Letras is the one that counts, and it is saved.',
            },
            {
                es: 'Página de estadísticas con tu racha, un calendario del mes y cómo se reparten tus partidas.',
                en: 'A stats page with your streak, a calendar of the month and how your scores are spread.',
            },
            {
                es: 'Ranking del mes y del año, con podio.',
                en: 'A ranking of the month and of the year, with a podium.',
            },
        ],
        changed: [
            {
                es: 'El header muestra tu avatar y tu nickname en lugar de tu email.',
                en: 'The header shows your avatar and your nickname instead of your email.',
            },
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
