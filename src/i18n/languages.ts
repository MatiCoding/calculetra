// The languages of the app, in the order the menu shows them.
// To add one: write it here and create its file in texts/.
export const LANGUAGES = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: Language = 'es';