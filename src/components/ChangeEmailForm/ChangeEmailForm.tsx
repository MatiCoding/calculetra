import { useState, type SubmitEvent } from 'react';
import { useAuth } from '../../auth/context/useAuth';
import { getChangeEmailErrorMessage } from '../../auth/email/emailErrors';
import { validateNewEmail } from '../../auth/email/validateNewEmail';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import styles from '../AuthForm.module.css';
import buttons from '../buttons.module.css';

// Asks Supabase to change the email of the logged-in user. The email does not
// change here: Supabase sends confirmation links and changes it when they are
// opened. The header updates by itself then, through onAuthChange.
function ChangeEmailForm() {
    const { t } = useTranslation();
    const { user, changeEmail } = useAuth();

    const [email, setEmail] = useState('');
    const [error, setError] = useState<TextKey | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSent(false);
        const validationError = validateNewEmail(email, user?.email ?? '');
        if (validationError) {
            setError(validationError);
            return;
        }
        setError(null);
        setSubmitting(true);

        try {
            await changeEmail(email.trim());
            setSent(true);
            setEmail('');
        } catch (err) {
            setError(getChangeEmailErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <label htmlFor="new-email">{t('account.newEmail')}</label>
            <input
                id="new-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
            />

            {error && <p role="alert" className={styles.error}>{t(error)}</p>}
            {/* With "Secure email change" on, Supabase asks to confirm from
                both addresses, and the change only happens after both. */}
            {sent && (
                <p role="status">{t('account.emailSent')}</p>
            )}
            <button type="submit" disabled={submitting} className={buttons.primary}>{t('account.changeEmail')}</button>
        </form>
    );
}

export default ChangeEmailForm