import { useState, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import { getResetPasswordErrorMessage } from '../../auth/password/passwordErrors';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import styles from '../AuthForm.module.css';

function ForgotPasswordForm() {
    const { t } = useTranslation();
    const { resetPassword } = useAuth();

    const [email, setEmail] = useState('');
    const [error, setError] = useState<TextKey | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (email.trim() === '') {
            setError('error.noEmail');
            return;
        }
        setError(null);
        setSubmitting(true);

        try {
            await resetPassword(email.trim());
            setSent(true);
        } catch (err) {
            // Most errors are hidden, so the answer is the same whether the
            // email has an account or not.
            const message = getResetPasswordErrorMessage(err);
            if (message === null) {
                setSent(true);
            } else {
                setError(message);
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (sent) {
        return (
            <>
                <h2>{t('auth.checkInbox')}</h2>
                <p role="status">
                    {t('password.linkSent', { email: email.trim() })}
                </p>
                <p><Link to="/login">{t('password.backToLogIn')}</Link></p>
            </>
        );
    }

    return (
        <>
            <h2>{t('password.forgotTitle')}</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                <label htmlFor="forgot-email">{t('auth.email')}</label>
                <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                {error && <p role="alert" className={styles.error}>{t(error)}</p>}
                <button type="submit" disabled={submitting}>{t('password.sendLink')}</button>
            </form>
            <p><Link to="/login">{t('password.backToLogIn')}</Link></p>
        </>
    );
}

export default ForgotPasswordForm