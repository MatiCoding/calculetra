import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import { getLogInErrorMessage } from '../../auth/logIn/logInErrors';
import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import PasswordInput from '../PasswordInput/PasswordInput';
import SocialButtons from '../SocialButtons/SocialButtons';

import styles from '../AuthForm.module.css';

function LogInForm() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { logIn } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<TextKey | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (email.trim() === '' || password === '') {
            setError('error.emailAndPassword');
            return;
        }
        setError(null);
        setSubmitting(true);

        try {
            await logIn(email.trim(), password);
            navigate('/');
        } catch (err) {
            setError(getLogInErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <h2>{t('auth.logInTitle')}</h2>
            <p>{t('auth.logInText')}</p>
            <SocialButtons dividerText={t('auth.orLogInWithEmail')}/>
            <form onSubmit={handleSubmit} className={styles.form}>
                <label htmlFor="login-email">{t('auth.email')}</label>
                <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                <label htmlFor="login-password">{t('auth.password')}</label>
                <PasswordInput
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                />

                {error && <p role="alert" className={styles.error}>{t(error)}</p>}
                <button type="submit" disabled={submitting}>{t('auth.logIn')}</button>
            </form>
            <p><Link to="/forgot-password">{t('auth.forgot')}</Link></p>
            <p><RichText id="auth.noAccount" nodes={{ link: <Link to="/signup">{t('auth.signUp')}</Link> }} /></p>
        </>
    );
}

export default LogInForm
