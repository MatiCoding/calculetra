import { useState } from 'react'
import formStyles from '../AuthForm.module.css'
import { SOCIAL_PROVIDERS } from './socialProviders'
import styles from './SocialButtons.module.css'
import {useAuth} from '../../auth/context/useAuth';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';
import type { OAuthProvider } from '../../auth/api/auth';
import ProviderLogo from './ProviderLogo';

type SocialButtonsProps = {
    // The text of the line under the buttons, e.g. "o entra con tu email".
    dividerText: string
}

// Google, Facebook, GitHub and LinkedIn buttons.
function SocialButtons({ dividerText }: SocialButtonsProps) {
    
    const { t } = useTranslation();
    const { logInWithProvider } = useAuth();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<TextKey | null>(null)

    async function handleClick(provider: OAuthProvider) {
        setError(null)
        setPending(true)

        try {
            // If it works the browser leaves the page, so there is nothing to undo here.
            await logInWithProvider(provider)
        } catch {
            setError('error.socialOpen')
            setPending(false)
        }
    }

    return (
        <>
            <div className={styles.grid}>
                {SOCIAL_PROVIDERS.map((provider) => (
                    <button
                        key={provider.name}
                        type="button"
                        className={styles.button}
                        aria-label={t('auth.continueWith', { provider: provider.name })}
                        onClick={() => handleClick(provider.id)}
                        disabled={pending}
                    >
                        <ProviderLogo provider={provider.id} />
                        {provider.name}
                    </button>
                ))}
            </div>
            {error && <p role="alert" className={formStyles.error}>{t(error)}</p>}
            <p className={styles.divider}>{dividerText}</p>
        </>
    )
}

export default SocialButtons
