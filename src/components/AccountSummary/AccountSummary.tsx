import type { AuthUser } from '../../auth/api/auth'
import { Link } from 'react-router'
import { useTranslation } from '../../i18n/context/useTranslation'
import styles from './AccountSummary.module.css'

function AccountSummary({ user } : {user: AuthUser}) {
    const { t } = useTranslation()
    const name = user.email.split('@')[0]

    return (
        <>
            <h3>{t('account.hello', { name })}</h3>
            <p className={styles.lead}>{t('account.statsText')}</p>
            <Link to="/stats" className={styles.statsLink}>{t('account.statsLink')}</Link>

            {!user.hasPassword && (
                <p className={styles.note}>{t('account.noPassword')}</p>
            )}
        </>
    )
}

export default AccountSummary