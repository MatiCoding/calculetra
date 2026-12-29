import { useEffect, useId, useRef } from 'react';
import { notesFor, releaseUrl } from '../../config/releaseNotes';
import { useTranslation } from '../../i18n/context/useTranslation';
import { formatDate } from '../../i18n/format';
import symbol from '../../assets/logo/calculetra-symbol.svg';
import styles from './VersionDialog.module.css';

type Props = {
    open: boolean;
    version: string;
    onClose: () => void;
};

// The sections of the notes, in the order they are shown, with the text of their tag.
const SECTIONS = [
    { key: 'added', label: 'version.added', className: styles.added },
    { key: 'changed', label: 'version.changed', className: styles.changed },
    { key: 'fixed', label: 'version.fixed', className: styles.fixed },
] as const;

// What is new in one version, in a modal dialog, with a link to its release on GitHub.
function VersionDialog({ open, version, onClose }: Props) {
    const { t, language } = useTranslation();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const notes = notesFor(version);

    // Like in ConfirmDialog, showModal() can only be called once the <dialog> is on the page.
    useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog === null) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog ref={dialogRef} onClose={onClose} aria-labelledby={titleId} className={styles.dialog}>
            <div className={styles.head}>
                <img src={symbol} alt="" width={40} height={40} />
                <div>
                    <h2 id={titleId} className={styles.title}>{t('version.title', { version })}</h2>
                    {notes && <p className={styles.date}>{formatDate(language, notes.date)}</p>}
                </div>
            </div>

            {/* A section with nothing in it is not shown. */}
            {notes && SECTIONS.filter(({ key }) => notes[key].length > 0).map(({ key, label, className }) => (
                <section key={key} aria-label={t(label)}>
                    <h3 className={styles.section}>
                        <span className={`${styles.tag} ${className}`}>{t(label)}</span>
                    </h3>
                    <ul className={styles.list}>
                        {notes[key].map((line) => <li key={line[language]}>{line[language]}</li>)}
                    </ul>
                </section>
            ))}

            <div className={styles.buttons}>
                <button type="button" onClick={onClose} className={styles.close}>{t('common.close')}</button>
                <a href={releaseUrl(version)} target="_blank" rel="noopener noreferrer" className={styles.release}>
                    {t('version.release')}
                </a>
            </div>
        </dialog>
    );
}

export default VersionDialog;    