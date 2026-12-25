import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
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

// The options of a menu, in order, to move between them with the arrows.
function menuItems(menu: HTMLElement | null): HTMLElement[] {
    return Array.from(menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
}

// The button of the header that opens the account options: Mi cuenta, Estadísticas and Cerrar sesión.
function UserMenu({ label, button, title, subtitle, onLogOut }: Props) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    // Closes the menu and, if asked, gives the focus back to the button.
    function close(focusButton: boolean) {
        setOpen(false);
        if (focusButton) buttonRef.current?.focus();
    }
    // When the menu opens, the focus goes to its first option.
    useEffect(() => {
        if (open) menuItems(menuRef.current)[0]?.focus();
    }, [open]);

    // While it is open, a click outside closes it.
    useEffect(() => {
        if (!open) return;
        function onPointerDown(event: PointerEvent) {
            if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);
    // Escape closes it, and the arrows, Home and End move between the options.
    function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const list = menuItems(menuRef.current);
        const index = list.indexOf(document.activeElement as HTMLElement);
        const moves: Record<string, number> = {
            ArrowDown: (index + 1) % list.length,
            ArrowUp: (index - 1 + list.length) % list.length,
            Home: 0,
            End: list.length - 1,
        };
        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
        } else if (event.key in moves) {
            event.preventDefault();
            list[moves[event.key]]?.focus();
        }
    }

    // Leaving the menu with Tab closes it too. A null relatedTarget means the focus went nowhere: in Safari that is
    // what happens when you press an option, and closing the menu there would lose the click.
    function onBlur(event: FocusEvent<HTMLDivElement>) {
        if (event.relatedTarget !== null && !wrapperRef.current?.contains(event.relatedTarget)) setOpen(false);
    }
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
                    <AccountIcon name="profile" />Mi cuenta
                </Link>
                <Link to="/stats" role="menuitem" className={styles.item} onClick={() => close(false)}>
                    <AccountIcon name="summary" />Estadísticas
                </Link>
                <div role="separator" className={styles.separator} />
                <button type="button" role="menuitem" className={`${styles.item} ${styles.logOut}`} onClick={() => { close(false); onLogOut(); }}>
                    <AccountIcon name="logout" />Cerrar sesión
                </button>
            </div>
        </div>
    );
}

export default UserMenu;    