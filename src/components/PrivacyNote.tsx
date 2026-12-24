'use client'

import Link from 'next/link'
import { useAppTranslations } from '@/hooks/useAppTranslations'

/** Kişisel veri alınan formların altındaki aydınlatma satırı (KVKK m.10 — onay kutusu değildir) */
export default function PrivacyNote({ kind = 'form' }: { kind?: 'form' | 'register' }) {
  const { t, locale } = useAppTranslations('consent')
  return (
    <p className="fx-small fx-muted fx-privacy-note">
      {t(kind === 'register' ? 'registerNote' : 'formNote')}{' '}
      <Link href={`/${locale}/privacy`} target="_blank">{t('privacyLink')}</Link>
    </p>
  )
}
