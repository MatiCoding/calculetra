import { Link } from 'react-router'
import { useState } from 'react'
import { APP_VERSION } from '../../config/version'
import { useTranslation } from '../../i18n/context/useTranslation'
import symbol from '../../assets/logo/calculetra-symbol.svg'
import VersionDialog from '../VersionDialog/VersionDialog'

import styles from './Footer.module.css'

function Footer() {
    const { t } = useTranslation();    
    const [showNotes, setShowNotes] = useState(false);

    return (
        <footer className={styles.footer}>
            <div className={styles.brand}>
                <img src={symbol} alt="Calculetra" width={28} height={28} />
                <button type="button" className={styles.version} aria-haspopup="dialog" onClick={() => setShowNotes(true)}>
                    v{APP_VERSION}
                </button>
            </div>
            <nav className={styles.links} aria-label="{t('footer.links')}">
                <Link to="/privacy">{t('footer.privacy')}</Link>
                <a href="https://github.com/MatiCoding/calculetra" target="_blank" rel="noopener noreferrer">GitHub</a>
            </nav>
            <VersionDialog open={showNotes} version={APP_VERSION} onClose={() => setShowNotes(false)} />            
        </footer>
    );
}

export default Footer
