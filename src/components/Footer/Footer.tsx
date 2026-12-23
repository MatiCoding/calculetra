import { Link } from 'react-router'
import { APP_VERSION } from '../../config/version'
import symbol from '../../assets/logo/calculetra-symbol.svg'

function Footer() {
    return (
        <footer>
            <div>
                <img src={symbol} alt="Calculetra" width={28} height={28} />
                <span>v{APP_VERSION}</span>
            </div>
            <nav aria-label="Enlaces del pie">
                <Link to="/privacy">Privacidad</Link>
                <a href="https://github.com/MatiCoding/calculetra" target="_blank" rel="noopener noreferrer">GitHub</a>
            </nav>
        </footer>
    );
}

export default Footer
