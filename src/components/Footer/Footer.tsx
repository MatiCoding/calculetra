import { Link } from 'react-router'
import { useState } from 'react'
import { APP_VERSION } from '../../config/version'
import symbol from '../../assets/logo/calculetra-symbol.svg'
import VersionDialog from '../VersionDialog/VersionDialog'

function Footer() {
    const [showNotes, setShowNotes] = useState(false);

    return (
        <footer>
            <div>
                <img src={symbol} alt="Calculetra" width={28} height={28} />
                <button type="button" aria-haspopup="dialog" onClick={() => setShowNotes(true)}>
                    v{APP_VERSION}
                </button>
            </div>
            <nav aria-label="Enlaces del pie">
                <Link to="/privacy">Privacidad</Link>
                <a href="https://github.com/MatiCoding/calculetra" target="_blank" rel="noopener noreferrer">GitHub</a>
            </nav>
            <VersionDialog open={showNotes} version={APP_VERSION} onClose={() => setShowNotes(false)} />            
        </footer>
    );
}

export default Footer
