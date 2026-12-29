import type { KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router';
import {useAuth} from '../../auth/context/useAuth';
import NewPasswordForm from '../NewPasswordForm/NewPasswordForm';
import ChangeEmailForm from '../ChangeEmailForm/ChangeEmailForm';
import DeleteAccountForm from '../DeleteAccountForm/DeleteAccountForm';
import ProfileCard from '../ProfileCard/ProfileCard';
import BackToGames from '../BackToGames/BackToGames';
import AccountIcon, { type AccountIconName } from '../AccountIcon/AccountIcon';
import AccountSummary from '../AccountSummary/AccountSummary';
import ProfileForm from '../ProfileForm/ProfileForm';
import { useMyProfile } from '../../profile/context/useMyProfile';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';

import styles from './AccountPage.module.css';

type TabId = 'resumen' | 'perfil' | 'contrasena' | 'correo' | 'eliminar';

type Tab = {
    id: TabId;
    label: TextKey;
    icon: AccountIconName;
};

const SUMMARY: Tab = { id: 'resumen', label: 'account.summary', icon: 'summary' };
const PROFILE: Tab = {id: 'perfil', label: 'account.profile', icon: 'profile'};
const PASSWORD: Tab = { id: 'contrasena', label: 'account.password', icon: 'password' };
const EMAIL: Tab = { id: 'correo', label: 'account.email', icon: 'email' };
const DELETE: Tab = { id: 'eliminar', label: 'account.delete', icon: 'delete' };

// Users who log in with Google or GitHub have no password and cannot change
// their email here, so they do not get those tabs.
function tabsFor(hasPassword: boolean): Tab[] {
    return hasPassword ? [SUMMARY, PROFILE, PASSWORD, EMAIL, DELETE] : [SUMMARY, PROFILE, DELETE];
}

function AccountPage() {
    const { t } = useTranslation();
    const {user} = useAuth();
    const { profile, setProfile, failed } = useMyProfile();    
    const [searchParams, setSearchParams] = useSearchParams();

    const tabs = tabsFor(user?.hasPassword ?? false);
    const selected: TabId = tabs.find((tab) => tab.id === searchParams.get('tab'))?.id ?? 'resumen';

    function select(tab: Tab) {
        setSearchParams(tab.id === 'resumen' ? {} : { tab: tab.id }, { replace: true });
    }

    function selectAndFocus(tab: Tab) {
        select(tab);
        document.getElementById(`tab-${tab.id}`)?.focus();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const index = tabs.findIndex((tab) => tab.id === selected);
        const last = tabs.length - 1;

        if (event.key === 'ArrowRight') {
            selectAndFocus(tabs[index === last ? 0 : index + 1]);
        } else if (event.key === 'ArrowLeft') {
            selectAndFocus(tabs[index === 0 ? last : index - 1]);
        } else if (event.key === 'Home') {
            selectAndFocus(tabs[0]);
        } else if (event.key === 'End') {
            selectAndFocus(tabs[last]);
        } else {
            return;
        }
        // The page must not scroll with the arrow, Home or End keys.
        event.preventDefault();
    }

    return (
        <div className={styles.account}>
            <BackToGames />
            <h2>{t('account.title')}</h2>

            <div className={styles.layout}>
                <div className={styles.side}>
                    {user && <ProfileCard user={user} profile={profile} />}

                    <div role="tablist" aria-label={t('account.options')} className={styles.tabs} onKeyDown={handleKeyDown}>
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                id={`tab-${tab.id}`}
                                aria-selected={tab.id === selected}
                                aria-controls={`panel-${tab.id}`}
                                tabIndex={tab.id === selected ? 0 : -1}
                                onClick={() => select(tab)}
                                className={tab.id === 'eliminar' ? styles.dangerTab : undefined}
                            >
                                <AccountIcon name={tab.icon} />
                                {t(tab.label)}
                            </button>
                        ))}
                    </div>
                </div>

                <section
                    role="tabpanel"
                    id={`panel-${selected}`}
                    aria-labelledby={`tab-${selected}`}
                    className={selected === 'eliminar' ? `${styles.panel} ${styles.danger}` : styles.panel}
                >
                    {selected === 'resumen' && user && <AccountSummary user={user} />}

                    {selected === 'perfil' && (
                        <>
                            <h3>{t('account.profile')}</h3>
                            {profile ? (
                                <ProfileForm profile={profile} onSaved={setProfile} />
                            ) : (
                                <p role={failed ? 'alert' : 'status'}>
                                    {t(failed ? 'profile.loadFailed' : 'profile.loading')}
                                </p>
                            )}
                        </>
                    )}

                    {selected === 'contrasena' && (
                        <>
                            <h3>{t('account.changePassword')}</h3>
                            <NewPasswordForm askCurrentPassword />
                        </>
                    )}
                    {selected === 'correo' && (
                        <>
                            <h3>{t('account.changeEmail')}</h3>
                            <ChangeEmailForm />
                        </>
                    )}
                    {selected === 'eliminar' && (
                        <>
                            <h3>{t('account.delete')}</h3>
                            <DeleteAccountForm />
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}

export default AccountPage;
