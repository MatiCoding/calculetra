import type { PluralText } from './types';

// The texts of the app in Spanish. This file decides which keys exist: the other languages must have the same ones.
// A name between braces, like {name}, is a gap that t() fills in.
export const es = {
    // Header
    'header.home': 'Calculetra, inicio',
    'header.stats': 'Estadísticas',
    'header.logIn': 'Iniciar sesión',
    'header.logInShort': 'Entrar',
    'header.logOut': 'Cerrar sesión',
    'header.account': 'Tu cuenta, {name}',

    //Language menu
    'language.button': 'Idioma: {name}',
    'language.title': 'Idioma',

    // Footer
    'footer.links': 'Enlaces del pie',
    'footer.privacy': 'Privacidad',

    // Shared by the games and the stats
    'common.points': { one: '{count} punto', other: '{count} puntos' },
} satisfies Record<string, string | PluralText>;