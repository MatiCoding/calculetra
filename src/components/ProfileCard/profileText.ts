import type {LoginMethod} from '../../auth/api/auth'
import { formatMonthOf, formatOptions } from '../../i18n/format'
import type { Language } from '../../i18n/languages'
import { translate } from '../../i18n/translate'

// The names of the companies are the same in every language.
function methodName(language: Language, method: LoginMethod): string {
    if (method === 'email') return translate(language, 'card.emailAndPassword')
    return method === 'google' ? 'Google' : 'GitHub'
}

export function loginMethodText(language: Language, providers: LoginMethod[]): string | null {
    if (providers.length === 0) return null;
    const names = providers.map((provider) => methodName(language, provider))
    return translate(language, 'card.logInWith', { methods: formatOptions(language, names) })
}

export function memberSinceText(language: Language, createdAt: string): string {
    return translate(language, 'card.memberSince', { date: formatMonthOf(language, new Date(createdAt)) })
}

export function initial(email: string) : string {
    return email.charAt(0).toUpperCase() || '?'
}