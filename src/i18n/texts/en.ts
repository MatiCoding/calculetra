import type { Texts } from './types';

export const en: Texts = {
    // Header
    'header.home': 'Calculetra, home',
    'header.stats': 'Stats',
    'header.logIn': 'Log in',
    'header.logInShort': 'Log in',    
    'header.logOut': 'Log out',
    'header.logOutShort': 'Log out',
    'header.account': 'Your account, {name}',
    'header.yourAccount': 'Your account',
    'header.avatarAndAccount': 'Avatar and account',
    'header.myAccount': 'My account',

    //Language menu
    'language.button': 'Language: {name}',
    'language.title': 'Language',

    // Footer
    'footer.links': 'Footer links',
    'footer.privacy': 'Privacy',

    // What is new in this version
    'version.title': 'What’s new in v{version}',
    'version.added': 'New',
    'version.changed': 'Changed',
    'version.fixed': 'Fixed',
    'version.release': 'See the release on GitHub',

    // Shared by several pages
    'common.close': 'Close',
    'common.cancel': 'Cancel',
    'common.points': { one: '{count} point', other: '{count} points' },

    // Home page
    'home.challenge': 'Challenge no. {number}',
    'home.challengeSwipe': 'Challenge no. {number} · swipe to choose',
    'home.letrasText': 'Nine letters to make the longest word.',
    'home.cifrasText': 'Six numbers, four operations and a three-digit target.',
    'home.more': 'More challenges',
    'home.moreText': 'Stats, streaks and rankings will come with the accounts.',
    'home.play': 'Play the challenge',
    'home.previous': 'Previous',
    'home.next': 'Next',
    'home.goTo': 'Go to {name}',
    'home.today': 'Today',
    'home.soon': 'Soon',
    'home.comingSoon': 'Coming soon',

    // Both games
    'game.back': 'Back to the games',
    'game.finish': 'Finish',
    'game.playAgain': 'Play again',
    'game.result': 'Result',
    'game.practice': 'Practice',
    'game.practiceChip': 'Practice game · it does not count',
    'game.countedCifras': 'Your result today is still {points}. It is your first one of the day, so it is the one that counts.',
    'game.countedLetras': 'Your result today is still {points} with {word}. It is your first one of the day, so it is the one that counts.',
    'game.ranking': 'See the ranking',
    'game.nextLetters': 'New letters in {time}',
    'game.points': 'Points',
    'game.pointsWith': { one: '{count} point with {word}', other: '{count} points with {word}' },

    // The hints of both games
    'hint.button': 'Hint · {left} left',
    'hint.hide': 'Hide hints',
    'hint.show': 'Show hints',
    'hint.ask': { one: 'Use a hint? It will cost you {count} point.', other: 'Use a hint? It will cost you {count} points.' },
    'hint.use': 'Use a hint',
    'hint.askShow': 'Put the hints back?',
    'hint.putBack': 'Put them back',

    // Today's result, already saved
    'saved.title': 'Your result today',
    'saved.cifrasDone': 'Today’s challenge completed',
    'saved.letrasDone': 'Today’s letters completed',
    'saved.cifrasSummary': 'Best number {best}, {distance} away from {target}.',
    'saved.playAgain': 'Play again',
    'saved.onlyPractice': 'You can practise, but new games do not count.',

    // Cifras
    'cifras.challenge': 'Challenge no. {number} · target',
    'cifras.target': 'Target: {target}',
    'cifras.numbers': 'Numbers',
    'cifras.operations': 'Operations',
    'cifras.add': 'Add',
    'cifras.subtract': 'Subtract',
    'cifras.multiply': 'Multiply',
    'cifras.divide': 'Divide',
    'cifras.chooseNumber': 'Choose a number.',
    'cifras.chooseSecond': 'Above each number you can see the result it would give. Tap one.',
    'cifras.chooseAction': 'Choose what to do with {value}.',
    'cifras.chooseActionOrSwap': 'Choose what to do with {value}, or tap a number in the tree to swap it for {value}.',
    'cifras.notPositive': 'The result has to be greater than 0.',
    'cifras.notExact': 'The division has to be exact.',
    'cifras.swapNotPositive': 'It does not work with {value}: the result has to be greater than 0.',
    'cifras.swapNotExact': 'It does not work with {value}: the division has to be exact.',
    'cifras.notValid': 'not valid',
    'cifras.undo': 'Undo',
    'cifras.restart': 'Restart',
    'cifras.best': 'Best number',
    'cifras.distance': 'Distance',
    'cifras.forHints': 'For hints',
    'cifras.hint': 'Hint: {operation}',
    'cifras.hintUndoes': 'Your operations will be undone.',
    'cifras.hintUnreachable': 'Your operations can no longer reach the best result, so they will be undone.',

    // The tree of Cifras
    'tree.title': 'How you got there',
    'tree.help': 'Tap a result to undo that branch. Drag a free number onto another one in the tree to swap them, and everything that hangs from it is worked out again.',
    'tree.empty': 'You have not done any operations yet.',
    'tree.swap': 'Swap {old} for {new}',
    'tree.undo': 'Undo {operation}',

    // Letras
    'letras.title': 'Make the longest word',
    'letras.yourWord': 'Your word',
    'letras.letters': 'Letters',
    'letras.points': { one: '{points} point', other: '{points} points' },
    'letras.count': { one: '{count} letter', other: '{count} letters' },
    'letras.countWithMinimum': { one: '{count} letter · minimum {min}', other: '{count} letters · minimum {min}' },
    'letras.notInDictionary': 'Not in the dictionary',
    'letras.allNine': 'All nine!',
    'letras.valid': 'Valid!',
    'letras.forHints': '-{points} for hints',
    'letras.deleteLetter': 'Delete letter',
    'letras.deleteAll': 'Delete all',
    'letras.send': 'Send',
    'letras.hint': 'Hint: {letter} in box {position}',
    'letras.hintErases': 'What you have written will be deleted.',
    'letras.loading': 'Loading dictionary...',
    'letras.loadFailed': 'The dictionary could not be loaded. Reload the page to play.',
};