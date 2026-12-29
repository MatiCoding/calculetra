import { Link, useLocation, useNavigate } from 'react-router'
import { useState } from 'react'
import LanguageMenu from '../LanguageMenu/LanguageMenu'
import LogInForm from '../LogInForm/LogInForm'
import SignUpForm from '../SignUpForm/SignUpForm'
import { useTranslation } from '../../i18n/context/useTranslation'
import styles from './AuthPage.module.css'

function AuthPage() {
    const { t } = useTranslation()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    // The URL decides which card is in front, so the browser's back button
    // and the RequireAuth redirect to /login just work.
    const front = pathname === '/signup' ? 'signup' : 'login'

    const [prevFront, setPrevFront] = useState(front)
    const [animate, setAnimate] = useState(false)
    if (front !== prevFront) {
        setPrevFront(front)
        setAnimate(true)
    }

    const logInWord = t('auth.logInWord')
    const signUpWord = t('auth.signUpWord')

    return (
        <main className={[
                styles.page,
                front === 'signup' && styles.showSignUp,
                animate && styles.animate,
            ].filter(Boolean).join(' ')}>
            <Link to="/" className={styles.brand}>Calculetra</Link>
            <div className={styles.language}><LanguageMenu /></div>            
            <div aria-hidden="true" className={styles.word}>
                {[...logInWord].map((letter, i) => (
                    <span key={i} className={styles.tile} style={{ transitionDelay: `${i * 70}ms` }}>

                        <span className={styles.tileFront}>
                            {letter}
                        </span>
                        <span className={styles.tileBack}>
                            {signUpWord[i]}
                        </span>
                    </span>
                ))}
            </div>
            <div className={styles.deck}>
                <section className={`${styles.card} ${styles.logInCard}`}>
                    <div inert={front !== 'login'}>
                        <LogInForm />
                    </div>
                    <button 
                        type="button" 
                        inert={front === 'login'} 
                        aria-label={t('auth.goToLogIn')} 
                        onClick={() => navigate('/login')}
                        className={styles.spine}
                    >
                        <span>{t('auth.logIn')}</span>
                    </button>
                </section>

                <section className={`${styles.card} ${styles.signUpCard}`}>
                    <div inert={front !== 'signup'}>
                        <SignUpForm />
                    </div>
                    <button 
                        type="button" 
                        inert={front === 'signup'} 
                        aria-label={t('auth.goToSignUp')} 
                        onClick={() => navigate('/signup')}
                        className={styles.spine}
                    >
                        <span>{t('auth.signUp')}</span>
                    </button>
                </section>
            </div>
        </main>
    )
}

export default AuthPage
