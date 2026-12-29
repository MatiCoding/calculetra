import { Link } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import { useTranslation } from '../../i18n/context/useTranslation';
import NewPasswordForm from '../NewPasswordForm/NewPasswordForm';
import LoadingScreen from '../LoadingScreen/LoadingScreen';

// The page the reset email opens. Supabase reads the link and logs the user
// in, so a valid link means there is a user here.
function ResetPasswordPage() {
    const { t } = useTranslation();
    const { user, loading } = useAuth();

    // Same as RequireAuth: wait until the session is known.
    if (loading) return <LoadingScreen />;

    if (!user) {
        return (
            <>
                <h2>{t('password.badLinkTitle')}</h2>
                <p>{t('password.badLink')}</p>
                <p><Link to="/forgot-password">{t('password.askAgain')}</Link></p>
            </>
        );
    }

    return (
        <>
            <h2>{t('password.new')}</h2>
            <NewPasswordForm />
            <p><Link to="/">{t('password.goPlay')}</Link></p>
        </>
    );
}

export default ResetPasswordPage