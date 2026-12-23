import { Link } from 'react-router';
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

    const waiting = loading || (user !== null && profile === null && !failed);

    return (
        <header className={styles.header}>
            <Link to="/" className={styles.logo} aria-label="Calculetra, inicio">
                <img src={logo} alt="" width={172} height={44} />
            </Link>

            {/* While the session is being restored we show nothing, so
                "Iniciar sesión" does not flash before the user's avatar. */}
            {!waiting && user === null && (
                <div className={styles.actions}>
                    {/* On phones only the icon is shown, so the name goes in aria-label. */}
                    <Link to="/stats" className={styles.stats} aria-label="Estadísticas">
                        <AccountIcon name="summary" />
                        <span className={styles.statsText}>Estadísticas</span>
                    </Link>
                    <Link to="/login" className={styles.logIn}>Iniciar sesión</Link>
                </div>
            )}

            {!waiting && user !== null && profile !== null && (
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

            {/* The profile could not be loaded: the menu still works, with the email and a plain icon. */}
            {!waiting && user !== null && profile === null && (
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
