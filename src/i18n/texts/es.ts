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
    'header.logOutShort': 'Salir',
    'header.account': 'Tu cuenta, {name}',
    'header.yourAccount': 'Tu cuenta',
    'header.avatarAndAccount': 'Avatar y cuenta',
    'header.myAccount': 'Mi cuenta',

    //Language menu
    'language.button': 'Idioma: {name}',
    'language.title': 'Idioma',

    // Footer
    'footer.links': 'Enlaces del pie',
    'footer.privacy': 'Privacidad',

    // What is new in this version
    'version.title': 'Novedades de la v{version}',
    'version.added': 'Nuevo',
    'version.changed': 'Cambiado',
    'version.fixed': 'Arreglado',
    'version.release': 'Ver la release en GitHub',

    // Shared by several pages
    'common.close': 'Cerrar',
    'common.points': { one: '{count} punto', other: '{count} puntos' },
} satisfies Record<string, string | PluralText>;