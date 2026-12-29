import { Link } from 'react-router'
import RichText from '../../i18n/RichText'
import { useTranslation } from '../../i18n/context/useTranslation'
import { formatDate } from '../../i18n/format'
import styles from './PrivacyPage.module.css'

// The day of the last change of these texts. Change it when they change.
const LAST_UPDATED = '2026-12-29'
const CONTACT_EMAIL = 'calculetra.game@gmail.com'

function PrivacyPage() {
    const { t, language } = useTranslation()

    return (
        <main className={styles.privacy}>
            <div className={styles.intro}>
                <p className={styles.badge}>{t('privacy.badge')}</p>
                <div className={styles.tiles} aria-hidden="true">
                    {[...t('privacy.tiles')].map((letter, index) => <span key={index} className={styles.letterTile}>{letter}</span>)}
                </div>
                <h1 className={styles.title}>{t('privacy.title')}</h1>
                <p className={styles.updated}>{t('privacy.updated', { date: formatDate(language, LAST_UPDATED) })}</p>
            </div>

            <section className={styles.section}>
                <h2>{t('privacy.dataTitle')}</h2>
                <p>{t('privacy.dataAccount')}</p>
                <p>{t('privacy.dataResults')}</p>
                <p>{t('privacy.dataRanking')}</p>
                <p>{t('privacy.dataBrowser')}</p>
                <p>{t('privacy.dataLanguage')}</p>                
            </section>

            <section className={styles.section}>
                <h2>{t('privacy.useTitle')}</h2>
                <p>{t('privacy.useText')}</p>
            </section>

            <section className={styles.section}>
                <h2>{t('privacy.whoTitle')}</h2>
                <p>{t('privacy.whoText')}</p>
            </section>

            <section className={styles.section}>
                <h2>{t('privacy.deleteTitle')}</h2>
                <p>
                    <RichText
                        id="privacy.deleteText"
                        values={{ button: t('account.delete') }}
                        nodes={{ link: <Link to="/account">{t('account.title')}</Link> }}
                    />
                </p>
            </section>

            <section className={styles.section}>
                <h2>{t('privacy.contactTitle')}</h2>
                <p>
                    <RichText id="privacy.contactText" nodes={{ email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> }} />
                </p>
            </section>
        </main>
    )
}

export default PrivacyPage
