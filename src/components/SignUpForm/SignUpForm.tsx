import { useState, type SubmitEvent } from 'react';
import { useNavigate, Link } from 'react-router';
import {validateSignUp} from '../../auth/signUp/validateSignUp';
import {useAuth} from '../../auth/context/useAuth';
import {getSignUpErrorMessage} from '../../auth/signUp/signUpErrors';
import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import styles from '../AuthForm.module.css';
import PasswordInput from '../PasswordInput/PasswordInput';
import SocialButtons from '../SocialButtons/SocialButtons';

import  {MIN_PASSWORD_LENGTH} from '../../auth/password/validateNewPassword';

function SignUpForm() {
    const { t, language } = useTranslation();
    const navigate = useNavigate();
    const [checkInbox, setCheckInbox] = useState(false)

    // Controlled inputs: React state holds each value and the input shows it.
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<TextKey | null>(null);
    const { signUp } = useAuth();
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>){
        event.preventDefault();
        const validationError = validateSignUp(email, password, confirmPassword);
        if (validationError) {
            setError(validationError);
            return;
        }
        setError(null);
        setSubmitting(true);

        try { 
            const user = await signUp(email.trim(), password, language)
            if (user === null){
                setCheckInbox(true);
            } else {
                navigate('/')
            }
        } catch (err) { 
            setError(getSignUpErrorMessage(err)) 
        } finally { 
            setSubmitting(false) }
    }

    if (checkInbox){
        return (
            <>
                <h2>{t('auth.checkInbox')}</h2>
                <p role="status">{t('auth.confirmSent', { email })}</p>
            </>
        )
    }

    return (
        <>
            <h2>{t('auth.signUpTitle')}</h2>
            <p>{t('auth.signUpText')}</p>
            <SocialButtons dividerText={t('auth.orSignUpWithEmail')}/>
            <form onSubmit={handleSubmit} className={styles.form}>
                <label htmlFor="signup-email">{t('auth.email')}</label>
                <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                <label htmlFor="signup-password">{t('auth.password')}</label>
                <PasswordInput
                    id="signup-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    aria-describedby="signup-password-hint"
                />
                <p id="signup-password-hint" className={styles.hint}>{t('auth.minCharacters', { min: MIN_PASSWORD_LENGTH })}</p>

                <label htmlFor="signup-confirm-password">{t('auth.repeatPassword')}</label>
                <PasswordInput
                    id="signup-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                />
                {error && <p role="alert" className={styles.error}>{t(error, { min: MIN_PASSWORD_LENGTH })}</p>}
                <button type="submit" disabled={submitting}>{t('auth.signUp')}</button>
            </form>
            <p><RichText id="auth.haveAccount" nodes={{ link: <Link to="/login">{t('auth.logIn')}</Link> }} /></p>
        </>
    );
}

export default SignUpForm
