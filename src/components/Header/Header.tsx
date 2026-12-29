import { Link, useMatch } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import { useMyProfile } from '../../profile/context/useMyProfile';
import Avatar from '../Avatar/Avatar';
import AccountIcon from '../AccountIcon/AccountIcon';
import UserMenu from '../UserMenu/UserMenu';
import logo from '../../assets/logo/calculetra-horizontal.svg';
import styles from './Header.module.css';
import LanguageMenu from '../LanguageMenu/LanguageMenu';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useTranslation } from '../../i18n/context/useTranslation';

function Header() {
    const { t } = useTranslation();
    const onPhone = useMediaQuery('(max-width: 600px)');    
    const { user, loading, logOut } = useAuth();
    const { profile, failed } = useMyProfile();
    const onAccountPage = useMatch('/account') !== null;
    const onPrivacyPage = useMatch('/privacy') !== null;

    const waiting = loading || (user !== null && profile === null && !failed);
    const showAccount = !waiting && !onPrivacyPage;    

    return (
        <header className={onPrivacyPage ? styles.plainHeader : styles.header}>
            <Link to="/" className={styles.logo} aria-label={t('header.home')}>
                <img src={logo} alt="" width={172} height={44} />
            </Link>

            {/* The language does not wait for the session on the privacy page, where it is alone. */}
            {(!waiting || onPrivacyPage) && (
                <div className={styles.right}>
                    <LanguageMenu />
                    {showAccount && (user === null || onAccountPage) && ( 
                        <div className={styles.actions}>
                            {/* On phones only the icon is shown, so the name goes in aria-label. */}
                            <Link to="/stats" className={styles.stats} aria-label={t('header.stats')}>
                                <AccountIcon name="summary" />
                                <span className={styles.statsText}>{t('header.stats')}</span>
                            </Link>
                            {user === null ? (
                                <Link to="/login" className={styles.logIn}>{t(onPhone ? 'header.logInShort' : 'header.logIn')}</Link>
                            ) : (
                                <button type="button" className={styles.logOut} onClick={() => logOut()}>{t(onPhone ? 'header.logOutShort' : 'header.logOut')}</button>
                            )}
                        </div>
                    )}

                    {showAccount && !onAccountPage && user !== null && profile !== null && (
                        <UserMenu
                            label={t('header.account', { name: profile.nickname })}
                            button={
                                <>
                                    {/* The button already has a name, so the avatar is decorative. */}
                                    <Avatar nickname={profile.nickname} avatar={profile.avatar} size={36} decorative />
                                    <span className={styles.name}>{profile.nickname}</span>
                                </>
                            }
                            title={profile.nickname}
                            subtitle={t('header.avatarAndAccount')}
                            onLogOut={() => logOut()}
                        />
                    )}

                    {showAccount && !onAccountPage && user !== null && profile === null && (
                        <UserMenu
                            label={t('header.account', { name: user.email })}
                            button={
                                <>
                                    <span className={styles.noAvatar}><AccountIcon name="profile" /></span>
                                    <span className={styles.name}>{user.email}</span>
                                </>
                            }
                            title={t('header.yourAccount')}
                            subtitle={user.email ?? ''}
                            onLogOut={() => logOut()}
                        />
                    )}
                </div>
            )}                                

        </header>
    );
}

export default Header
