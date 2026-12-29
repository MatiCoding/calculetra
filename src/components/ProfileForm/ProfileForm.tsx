import { useEffect, useState, type SubmitEvent } from 'react'
import { isNicknameAvailable, NicknameTakenError, updateProfile, type Profile } from '../../profile/api/profile'
import { MAX_NICKNAME_LENGTH, MIN_NICKNAME_LENGTH, normalizeNickname, validateNickname } from '../../profile/nickname'
import { useTranslation } from '../../i18n/context/useTranslation'
import type { TextKey } from '../../i18n/texts/types'
import Avatar from '../Avatar/Avatar'
import { AVATAR_COLORS, THUMB_EXPRESSIONS, cleanTileText, sameAvatar, withColor,
  type Avatar as AvatarData, type AvatarColor } from '../../profile/avatar'
import { AVATAR_PALETTE } from '../Avatar/avatarPalette'

import styles from './ProfileForm.module.css'
import buttons from '../buttons.module.css'

type ProfileFormProps = {
    profile: Profile
    onSaved: (profile: Profile) => void
}

const CHECK_DELAY_MS = 400  // How long to wait after the last key before asking if the nickname is free.

type Check = { nickname: string; available: boolean }   // The answer of the last availability check, and the nickname it was for.

const STYLES: AvatarData['style'][] = ['flat', 'outline']

// The limits of the nickname, for the texts that say them.
const LIMITS = { min: MIN_NICKNAME_LENGTH, max: MAX_NICKNAME_LENGTH }

type ColorChoicesProps = {
  label: string
  selected: AvatarColor
  onChoose: (color: AvatarColor) => void
  // A colour that cannot be chosen (the one of the character or of the background).
  unavailable?: AvatarColor
}

// A row of round buttons, one per colour of the palette.
function ColorChoices({ label, selected, onChoose, unavailable }: ColorChoicesProps) {
  const { t } = useTranslation()

  return (
    <fieldset className={styles.group}>
      <legend>{label}</legend>
      <div className={styles.choices}>
        {AVATAR_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={styles.swatch}
            style={{ background: AVATAR_PALETTE[color].hex }}
            aria-label={t(`avatar.color.${color}`)}
            title={t(`avatar.color.${color}`)}
            aria-pressed={color === selected}
            disabled={color === unavailable}
            onClick={() => onChoose(color)}
          />
        ))}
      </div>
    </fieldset>
  )
}

// The line under the nickname field: the key of its text, and if it is an error.
function nicknameHint(error: TextKey | null, isCurrent: boolean, check: Check | null, nickname: string): { text: TextKey, isError: boolean } {
  if (error) return { text: error, isError: true }
  if (isCurrent) return { text: 'profile.nicknameCurrent', isError: false }
  // The answer is for an older nickname: a new check is on its way.
  if (check?.nickname !== nickname) return { text: 'profile.nicknameChecking', isError: false }
  if (!check.available) return { text: 'profile.nicknameTaken', isError: true }
  return { text: 'profile.nicknameFree', isError: false }
}

function ProfileForm({ profile, onSaved }: ProfileFormProps) {
  const { t } = useTranslation()
  const [nickname, setNickname] = useState(profile.nickname)
  const [avatar, setAvatar] = useState(profile.avatar)  
  const [check, setCheck] = useState<Check | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<TextKey | null>(null)
  const [saved, setSaved] = useState(false)

  const clean = normalizeNickname(nickname)
  const validationError = validateNickname(nickname)
  const isCurrent = clean === profile.nickname
  const needsCheck = validationError === null && !isCurrent

  // While typing, ask if the nickname is free, but only after a short pause:
  // one question per pause, not one per key.
  useEffect(() => {
    if (!needsCheck) return
    let ignore = false
    const timer = setTimeout(() => {
      isNicknameAvailable(profile.id, clean).then(
        (available) => {
          if (!ignore) setCheck({ nickname: clean, available })
        },
        // If the check fails, nothing is shown: saving still tells.
        () => {},
      )
    }, CHECK_DELAY_MS)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [needsCheck, clean, profile.id])

  const hint = nicknameHint(validationError, isCurrent, check, clean)
  const taken = check?.nickname === clean && !check.available
  const changed = !isCurrent || !sameAvatar(avatar, profile.avatar)
  const canSave = validationError === null && !taken && changed && !saving

  // Every change of the avatar goes through here, so "Profile saved" goes away.
  function changeAvatar(change: (avatar: AvatarData) => AvatarData) {
    setAvatar(change)
    setSaved(false)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    setSaving(true)
    setError(null)

    try {
      const result = await updateProfile(profile.id, nickname, avatar)
      setNickname(result.nickname)
      setAvatar(result.avatar)
      setSaved(true)
      onSaved(result)
    } catch (err) {
      if (err instanceof NicknameTakenError) {
        // Someone took it after the check: show it like the check would.
        setCheck({ nickname: clean, available: false })
      } else {
        setError('profile.saveFailed')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <div className={styles.preview}>
        <Avatar nickname={clean || profile.nickname} avatar={avatar} size={110} />
        <span className={styles.caption}>{clean}</span>
      </div>

      <div className={styles.options}>
        <div className={styles.field}>
          <label htmlFor="nickname">{t('profile.nickname')}</label>
          <input
            id="nickname"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value)
              setSaved(false)
            }}
            autoComplete="nickname"
            spellCheck={false}
            aria-invalid={hint.isError}
            aria-describedby="nickname-hint nickname-rules"
          />
          <p id="nickname-hint" aria-live="polite" className={hint.isError ? styles.error : styles.hint}>
            {t(hint.text, LIMITS)}
          </p>
          <p id="nickname-rules" className={styles.hint}>
            {t('profile.nicknameRules', LIMITS)}
          </p>
        </div>
        <fieldset className={styles.group}>
          <legend>{t('profile.content')}</legend>
          <div className={styles.segmented}>
            <button
              type="button"
              aria-pressed={avatar.kind === 'thumb'}
              onClick={() => changeAvatar((a) => ({ ...a, kind: 'thumb' }))}
            >
              {t('profile.avatar')}
            </button>
            <button
              type="button"
              aria-pressed={avatar.kind === 'text'}
              onClick={() => changeAvatar((a) => ({ ...a, kind: 'text' }))}
            >
              {t('profile.text')}
            </button>
          </div>
        </fieldset>

        {avatar.kind === 'thumb' ? (
          <>
            <fieldset className={styles.group}>
              <legend>{t('profile.expression')}</legend>
              <div className={styles.choices}>
                {THUMB_EXPRESSIONS.map((expression) => (
                  <button
                    key={expression}
                    type="button"
                    className={styles.expression}
                    aria-pressed={expression === avatar.expression}
                    onClick={() => changeAvatar((a) => ({ ...a, expression }))}
                  >
                    <Avatar nickname={clean} avatar={{ ...avatar, expression }} size={48} decorative />
                    {t(`avatar.expression.${expression}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <ColorChoices
              label={t('profile.avatarColor')}
              selected={avatar.thumbColor}
              unavailable={avatar.color}
              onChoose={(thumbColor) => changeAvatar((a) => ({ ...a, thumbColor }))}
            />
          </>
        ) : (
          <div className={styles.field}>
            <label htmlFor="tile-text">{t('profile.text')}</label>
            <input
              id="tile-text"
              className={styles.short}
              value={avatar.text}
              placeholder={[...clean][0]?.toUpperCase()}
              onChange={(e) => {
                const text = cleanTileText(e.target.value)
                changeAvatar((a) => ({ ...a, text }))
              }}
              autoComplete="off"
              aria-describedby="tile-text-hint"
            />
            <p id="tile-text-hint" className={styles.hint}>
              {t('profile.textHint')}
            </p>
          </div>
        )}

        <ColorChoices
          label={t(avatar.kind === 'thumb' ? 'profile.backgroundColor' : 'profile.color')}
          selected={avatar.color}
          unavailable={avatar.kind === 'thumb' ? avatar.thumbColor : undefined}
          onChoose={(color) => changeAvatar((a) => withColor(a, color))}
        />

        <fieldset className={styles.group}>
          <legend>{t('profile.style')}</legend>
          <div className={styles.choices}>
            {STYLES.map((style) => (
              <button
                key={style}
                type="button"
                className={styles.style}
                aria-pressed={style === avatar.style}
                onClick={() => changeAvatar((a) => ({ ...a, style }))}
              >
                <Avatar nickname={clean} avatar={{ ...avatar, style }} size={36} decorative />
                {t(`avatar.style.${style}`)}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={styles.actions}>
        {error && <p role="alert" className={styles.error}>{t(error)}</p>}
        {saved && <p role="status" className={styles.saved}>{t('profile.saved')}</p>}
        <button type="submit" disabled={!canSave} className={buttons.primary}>
          {t(saving ? 'profile.saving' : 'profile.save')}
        </button>
      </div>
    </form>
  )
}

export default ProfileForm