import type { AuthUser } from '../../auth/api/auth'
import { Link } from 'react-router'
import styles from './AccountSummary.module.css'

function AccountSummary({ user } : {user: AuthUser}) {
    const name = user.email.split('@')[0]

    return (
        <>
            <h3>Hola, {name}</h3>
            <p className={styles.lead}>Tus rachas, tu media y tu historial de cada juego están en tus estadísticas.</p>
            <Link to="/stats" className={styles.statsLink}>Ver tus estadísticas</Link>

            {!user.hasPassword && (
                <p className={styles.note}>
                    Entras con tu cuenta de Google o GitHub, así que no tienes contraseña en Calculetra y tu correo es el de esa cuenta.
                </p>
            )}
        </>
    )
}

export default AccountSummary