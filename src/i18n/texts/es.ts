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
    'common.cancel': 'Cancelar',
    'common.points': { one: '{count} punto', other: '{count} puntos' },

    // Home page
    'home.challenge': 'Reto nº {number}',
    'home.challengeSwipe': 'Reto nº {number} · desliza para elegir',
    'home.letrasText': 'Nueve letras para la palabra más larga.',
    'home.cifrasText': 'Seis números, cuatro operaciones y un objetivo de tres cifras.',
    'home.more': 'Más retos',
    'home.moreText': 'Estadísticas, rachas y clasificación llegarán con las cuentas.',
    'home.play': 'Jugar el reto',
    'home.previous': 'Anterior',
    'home.next': 'Siguiente',
    'home.goTo': 'Ir a {name}',
    'home.today': 'Hoy',
    'home.soon': 'Pronto',
    'home.comingSoon': 'Próximamente',

    // Both games
    'game.back': 'Volver a los juegos',
    'game.finish': 'Terminar',
    'game.playAgain': 'Volver a jugar',
    'game.result': 'Resultado',
    'game.practice': 'Práctica',
    'game.practiceChip': 'Partida de práctica · no cuenta',
    'game.countedCifras': 'Tu resultado de hoy sigue siendo {points}. Es el primero del día y es el que cuenta.',
    'game.countedLetras': 'Tu resultado de hoy sigue siendo {points} con {word}. Es el primero del día y es el que cuenta.',
    'game.ranking': 'Ver el ranking',
    'game.nextLetters': 'Nuevas letras en {time}',
    'game.points': 'Puntos',
    'game.pointsWith': { one: '{count} punto con {word}', other: '{count} puntos con {word}' },

    // The hints of both games
    'hint.button': 'Pista · quedan {left}',
    'hint.hide': 'Quitar pistas',
    'hint.show': 'Ver pistas',
    'hint.ask': { one: '¿Usar una pista? Te restará {count} punto.', other: '¿Usar una pista? Te restará {count} puntos.' },
    'hint.use': 'Usar pista',
    'hint.askShow': '¿Volver a poner las pistas?',
    'hint.putBack': 'Poner pistas',

    // Today's result, already saved
    'saved.title': 'Tu resultado de hoy',
    'saved.cifrasDone': 'Reto de hoy completado',
    'saved.letrasDone': 'Letras de hoy completadas',
    'saved.cifrasSummary': 'Mejor número {best}, a {distance} del {target}.',
    'saved.playAgain': 'Jugar otra vez',
    'saved.onlyPractice': 'Puedes practicar, pero las partidas nuevas no cuentan.',

    // Cifras
    'cifras.challenge': 'Reto nº {number} · objetivo',
    'cifras.target': 'Objetivo: {target}',
    'cifras.numbers': 'Números',
    'cifras.operations': 'Operaciones',
    'cifras.add': 'Sumar',
    'cifras.subtract': 'Restar',
    'cifras.multiply': 'Multiplicar',
    'cifras.divide': 'Dividir',
    'cifras.chooseNumber': 'Elige un número.',
    'cifras.chooseSecond': 'Encima de cada número ves lo que daría. Toca uno.',
    'cifras.chooseAction': 'Elige qué hacer con {value}.',
    'cifras.chooseActionOrSwap': 'Elige qué hacer con {value}, o toca un número del árbol para cambiarlo por {value}.',
    'cifras.notPositive': 'El resultado tiene que ser mayor que 0.',
    'cifras.notExact': 'La división tiene que ser exacta.',
    'cifras.swapNotPositive': 'Con {value} no sale: el resultado tiene que ser mayor que 0.',
    'cifras.swapNotExact': 'Con {value} no sale: la división tiene que ser exacta.',
    'cifras.notValid': 'no vale',
    'cifras.undo': 'Deshacer',
    'cifras.restart': 'Reiniciar',
    'cifras.best': 'Mejor número',
    'cifras.distance': 'Distancia',
    'cifras.forHints': 'Por pistas',
    'cifras.hint': 'Pista: {operation}',
    'cifras.hintUndoes': 'Se desharán tus operaciones.',
    'cifras.hintUnreachable': 'Tus operaciones ya no llegan al mejor resultado: se desharán.',

    // The tree of Cifras
    'tree.title': 'Cómo has llegado',
    'tree.help': 'Pulsa un resultado para deshacer esa rama. Arrastra un número libre encima de otro del árbol para cambiarlo y se recalcula todo lo que cuelga de él.',
    'tree.empty': 'Aún no has hecho ninguna operación.',
    'tree.swap': 'Cambiar {old} por {new}',
    'tree.undo': 'Deshacer {operation}',

    // Letras
    'letras.title': 'Forma la palabra más larga',
    'letras.yourWord': 'Tu palabra',
    'letras.letters': 'Letras',
    'letras.points': { one: '{points} punto', other: '{points} puntos' },
    'letras.count': { one: '{count} letra', other: '{count} letras' },
    'letras.countWithMinimum': { one: '{count} letra · mínimo {min}', other: '{count} letras · mínimo {min}' },
    'letras.notInDictionary': 'No está en el diccionario',
    'letras.allNine': '¡Las nueve!',
    'letras.valid': '¡Vale!',
    'letras.forHints': '-{points} por pistas',
    'letras.deleteLetter': 'Borrar letra',
    'letras.deleteAll': 'Borrar todo',
    'letras.send': 'Enviar',
    'letras.hint': 'Pista: {letter} en la casilla {position}',
    'letras.hintErases': 'Se borrará lo que has escrito.',
    'letras.loading': 'Cargando diccionario...',
    'letras.loadFailed': 'No se ha podido cargar el diccionario. Recarga la página para jugar.',
} satisfies Record<string, string | PluralText>;