import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useMenu } from '../../hooks/useMenu';
import { useTranslation } from '../../i18n/context/useTranslation';
import AccountIcon from '../AccountIcon/AccountIcon';
import Chevron from '../Chevron/Chevron';
import styles from './UserMenu.module.css';

type Props = {
    label: string;          // The name of the button
    button: ReactNode;      // What the button shows: the avatar and the nickname, or the email.
    title: string;          // The first line of the menu.
    subtitle: string;       // The second line of the menu.
    onLogOut: () => void;
};

// The button of the header that opens the account options: Mi cuenta, Estadísticas and Cerrar sesión.
function UserMenu({ label, button, title, subtitle, onLogOut }: Props) {
    const { t } = useTranslation();
    const { open, setOpen, close, menuId, wrapperRef, buttonRef, menuRef, onMenuKeyDown, onBlur } = useMenu();
    return (
        <div ref={wrapperRef} className={styles.wrapper} onBlur={onBlur}>
            <button
                ref={buttonRef}
                type="button"
                className={styles.button}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen(!open)}
            >
                {button}
                <span className={styles.chevron}><Chevron direction="down" /></span>
            </button>

            {open && <div className={styles.scrim} aria-hidden="true" onClick={() => close(true)} />}

            <div ref={menuRef} id={menuId} role="menu" aria-label={label} hidden={!open} className={styles.menu} onKeyDown={onMenuKeyDown}>
                <div className={styles.head}>
                    <b>{title}</b>
                    <span>{subtitle}</span>
                </div>
                <Link to="/account" role="menuitem" className={styles.item} onClick={() => close(false)}>
                    <AccountIcon name="profile" />{t('header.myAccount')}
                </Link>
                <Link to="/stats" role="menuitem" className={styles.item} onClick={() => close(false)}>
                    <AccountIcon name="summary" />{t('header.stats')}
                </Link>
                <div role="separator" className={styles.separator} />
                <button type="button" role="menuitem" className={`${styles.item} ${styles.logOut}`} onClick={() => { close(false); onLogOut(); }}>
                    <AccountIcon name="logout" />{t('header.logOut')}
                </button>
            </div>
        </div>
    );
}

export default UserMenu;    