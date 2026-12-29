import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import formStyles from '../AuthForm.module.css';
import styles from './DeleteAccountForm.module.css';
import buttons from '../buttons.module.css';

// Supabase saves emails in lower case, so "Ana@Example.com" is the same email.
function normalize(email: string): string {
    return email.trim().toLowerCase();
}

// Deletes the logged-in user's account. It asks to type the email first, so
// the account cannot be deleted with one click by accident.
function DeleteAccountForm() {
    const { t } = useTranslation();
    const { user, deleteAccount, logOut } = useAuth();
    const navigate = useNavigate();

    const [confirming, setConfirming] = useState(false);
    const [email, setEmail] = useState('');
    const [error, setError] = useState<TextKey | null>(null);
    const [submitting, setSubmitting] = useState(false);

    function cancel() {
        setConfirming(false);
        setEmail('');
        setError(null);
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (normalize(email) !== normalize(user?.email ?? '')) {
            setError('error.deleteEmail');
            return;
        }
        setError(null);
        setSubmitting(true);

        try {
            await deleteAccount();
        } catch {
            // Nothing was deleted, so the user can try again.
            setError('error.deleteAccount');
            setSubmitting(false);
            return;
        }

        // Leave this page before logging out: once the user is null,
        // RequireAuth would send us to /login. replace, so going back does not
        // open the account page again.
        navigate('/', { replace: true, state: { notice: 'account.deleted' } });
        // The account is already deleted, so a failed log out is not shown:
        // the session left in the browser no longer works.
        logOut().catch(() => {});
    }

    if (!confirming) {
        return (
            <>
                <p>{t('account.deleteText')}</p>
                <button type="button" className={buttons.danger} onClick={() => setConfirming(true)}>
                    {t('account.delete')}
                </button>
            </>
        );
    }

    return (
        <form onSubmit={handleSubmit} className={formStyles.form}>
            <p className={styles.warning}>
                <RichText id="account.deleteWarning" nodes={{ email: <strong>{user?.email}</strong> }} />
            </p>
            <label htmlFor="delete-email">{t('account.yourEmail')}</label>
            <input
                id="delete-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
            />

            {error && <p role="alert" className={formStyles.error}>{t(error)}</p>}

            <div className={styles.actions}>
                <button type="button" onClick={cancel} disabled={submitting} className={buttons.secondary}>{t('common.cancel')}</button>
                <button type="submit" className={buttons.danger} disabled={submitting}>
                    {t('account.deleteForever')}
                </button>
            </div>
        </form>
    );
}

export default DeleteAccountForm;