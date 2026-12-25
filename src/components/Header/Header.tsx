import { Link, useMatch } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import { useMyProfile } from '../../profile/context/useMyProfile';
import Avatar from '../Avatar/Avatar';
import AccountIcon from '../AccountIcon/AccountIcon';
import UserMenu from '../UserMenu/UserMenu';
import logo from '../../assets/logo/calculetra-horizontal.svg';
import styles from './Header.module.css';

function Header() {
    const { user, loading, logOut } = useAuth();
    const { profile, failed } = useMyProfile();
    const onAccountPage = useMatch('/account') !== null;
    const onPrivacyPage = useMatch('/privacy') !== null;

    const waiting = loading || (user !== null && profile === null && !failed);
    const showAccount = !waiting && !onPrivacyPage;    

    return (
        <header className={onPrivacyPage ? styles.plainHeader : styles.header}>
            <Link to="/" className={styles.logo} aria-label="Calculetra, inicio">
                <img src={logo} alt="" width={172} height={44} />
            </Link>

            {showAccount && (user === null || onAccountPage) && ( 
                <div className={styles.actions}>
                    {/* On phones only the icon is shown, so the name goes in aria-label. */}
                    <Link to="/stats" className={styles.stats} aria-label="Estadísticas">
                        <AccountIcon name="summary" />
                        <span className={styles.statsText}>Estadísticas</span>
                    </Link>
                    {user === null ? (
                        <Link to="/login" className={styles.logIn}>Iniciar sesión</Link>
                    ) : (
                        <button type="button" className={styles.logOut} onClick={() => logOut()}>Cerrar sesión</button>
                    )}
                </div>
            )}

            {showAccount && !onAccountPage && user !== null && profile !== null && (
                <UserMenu
                    label={`Tu cuenta, ${profile.nickname}`}
                    button={
                        <>
                            {/* The button already has a name, so the avatar is decorative. */}
                            <Avatar nickname={profile.nickname} avatar={profile.avatar} size={36} decorative />
                            <span className={styles.name}>{profile.nickname}</span>
                        </>
                    }
                    title={profile.nickname}
                    subtitle="Avatar y cuenta"
                    onLogOut={() => logOut()}
                />
            )}

            {showAccount && !onAccountPage && user !== null && profile === null && (
                <UserMenu
                    label={`Tu cuenta, ${user.email}`}
                    button={
                        <>
                            <span className={styles.noAvatar}><AccountIcon name="profile" /></span>
                            <span className={styles.name}>{user.email}</span>
                        </>
                    }
                    title="Tu cuenta"
                    subtitle={user.email ?? ''}
                    onLogOut={() => logOut()}
                />
            )}            

        </header>
    );
}

export default Header
