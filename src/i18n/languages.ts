// The languages of the app, in the order the menu shows them.
// To add one: write it here and create its file in texts/. The locale is for dates and numbers.
export const LANGUAGES = [
    { code: 'es', name: 'Español', locale: 'es-ES' },
    { code: 'en', name: 'English', locale: 'en-GB' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: Language = 'es';