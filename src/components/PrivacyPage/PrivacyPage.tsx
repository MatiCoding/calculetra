import { Link } from 'react-router'
import styles from './PrivacyPage.module.css'

function PrivacyPage() {
    return (
        <main className={styles.privacy}>
            <div className={styles.intro}>
                <p className={styles.badge}>Privacidad</p>
                <div className={styles.tiles} aria-hidden="true">
                    <span className={styles.letterTile}>D</span>
                    <span className={styles.letterTile}>A</span>
                    <span className={styles.letterTile}>T</span>
                    <span className={styles.letterTile}>O</span>
                    <span className={styles.letterTile}>S</span>
                </div>
                <h1 className={styles.title}>Política de privacidad</h1>
                <p className={styles.updated}>Última actualización: 19 de diciembre de 2026.</p>
            </div>

            <section className={styles.section}>
                <h2>Qué datos guardamos</h2>
                <p>
                    Cuando creas una cuenta guardamos tu correo electrónico.
                    Si entras con Google o GitHub, ellos nos pasan también tu nombre
                    y tu foto de perfil.
                </p>
                <p>
                    Con cuenta también guardamos el primer resultado de cada día en Cifras
                    y en Letras: los puntos, tu mejor número o tu palabra y las pistas que
                    usaste. El detalle de tus partidas solo puedes verlo tú.
                </p>
                <p>
                    En el ranking salen tu nickname, tu avatar y la suma de tus puntos de cada
                    mes y de cada año. El ranking lo puede ver cualquiera, también sin cuenta.
                    Nunca se ven tu correo ni el detalle de tus partidas.
                </p>                
                <p>
                    Si juegas sin cuenta, ese resultado se queda solo en tu navegador, en su
                    almacenamiento local, y nunca nos llega. Al día siguiente deja de valer.
                    Si inicias sesión ese mismo día, lo pasamos a tu cuenta y se borra del navegador.
                </p>                
            </section>

            <section className={styles.section}>
                <h2>Para qué los usamos</h2>
                <p>
                    Solo para que puedas iniciar sesión y guardar tus partidas.
                    No mostramos anuncios, no vendemos tus datos y no te rastreamos.
                </p>
            </section>

            <section className={styles.section}>
                <h2>Quién los trata</h2>
                <p>
                    Tus datos se guardan en Supabase, que nos da la base de datos y el
                    inicio de sesión. La web está alojada en Cloudflare. No los compartimos
                    con nadie más.
                </p>
            </section>

            <section className={styles.section}>
                <h2>Cómo borrar tus datos</h2>
                <p>
                    Puedes borrar tu cuenta cuando quieras desde{' '}
                    <Link to="/account">Mi cuenta</Link>, con el botón "Eliminar cuenta".
                    Se borran tu cuenta y todos sus datos, también tus resultados.
                </p>
            </section>

            <section className={styles.section}>
                <h2>Contacto</h2>
                <p>
                    Si tienes cualquier duda sobre tus datos, escríbeme a{' '}
                    <a href="mailto:calculetra.game@gmail.com">calculetra.game@gmail.com</a>.
                </p>
            </section>
        </main>
    )
}

export default PrivacyPage