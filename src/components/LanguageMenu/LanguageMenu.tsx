import enFlag from '../../assets/flags/en.svg';
import esFlag from '../../assets/flags/es.svg';
import { useMenu } from '../../hooks/useMenu';
import { useTranslation } from '../../i18n/context/useTranslation';
import { LANGUAGES, type Language } from '../../i18n/languages';
import AccountIcon from '../AccountIcon/AccountIcon';
import Chevron from '../Chevron/Chevron';
import menu from '../UserMenu/UserMenu.module.css';
import styles from './LanguageMenu.module.css';

// Pictures and not emojis: Windows does not draw the emojis of the flags.
const FLAGS: Record<Language, string> = { es: esFlag, en: enFlag };

// The flag of the current language. It opens a menu to choose another one.
function LanguageMenu() {
    const { language, setLanguage, t } = useTranslation();
    const { open, setOpen, close, menuId, wrapperRef, buttonRef, menuRef, onMenuKeyDown, onBlur } = useMenu();
    const current = LANGUAGES.find(({ code }) => code === language);

    return (
        <div ref={wrapperRef} className={menu.wrapper} onBlur={onBlur}>
            <button
                ref={buttonRef}
                type="button"
                className={`${menu.button} ${styles.button}`}
                aria-label={t('language.button', { name: current?.name ?? language })}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen(!open)}
            >
                <img src={FLAGS[language]} alt="" width={27} height={18} className={styles.flag} />
                <span className={`${menu.chevron} ${styles.chevron}`}><Chevron direction="down" /></span>
            </button>

            {open && <div className={menu.scrim} aria-hidden="true" onClick={() => close(true)} />}

            <div ref={menuRef} id={menuId} role="menu" aria-label={t('language.title')} hidden={!open} className={menu.menu} onKeyDown={onMenuKeyDown}>
                <b className={styles.title}>{t('language.title')}</b>
                {/* lang tells screen readers to say each name in its own language. */}
                {LANGUAGES.map(({ code, name }) => (
                    <button
                        key={code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={code === language}
                        lang={code}
                        className={`${menu.item} ${styles.item}`}
                        onClick={() => { setLanguage(code); close(true); }}
                    >
                        <img src={FLAGS[code]} alt="" width={27} height={18} className={styles.flag} />
                        {name}
                        {code === language && <span className={styles.check}><AccountIcon name="check" /></span>}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default LanguageMenu;