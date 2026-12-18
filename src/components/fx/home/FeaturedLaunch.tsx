'use client'

/**
 * Anasayfa manşeti — panelde "Anasayfa manşeti" açık olan ve kapak görseli
 * bulunan aktif yazılımlar (Yönetim → Yazılımlar). Birden çok kayıt varsa
 * slayt olarak döner (fare / odakta durur, azaltılmış harekette otomatik dönmez).
 * Kapak (arka plan), simge, duvar kağıdı (sağda büyük görsel; yoksa ilk iki ekran
 * görüntüsü telefon çerçevesinde) kaydın "Medya" alanlarından gelir.
 */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAppTranslations } from '@/hooks/useAppTranslations'
import { cld, softwareHref, toFxLocale, softwareName } from '@/content/fixral'
import type { FxSoftware } from '@/content/fx-data'
import { useFx } from '../FxData'
import { ArrowRight, GithubIcon } from '../FxIcons'
import { GEAR_CLASH_SLUG } from '@/content/gear-clash-showcase'

const ROTATE_MS = 7000


function FeaturedSlide({ sw, lang, active }: { sw: FxSoftware; lang: string; active: boolean }) {
  const { t } = useAppTranslations('fx')
  const tx = sw.text[toFxLocale(lang)]
  const shots = (sw.media?.gallery ?? []).filter(([src]) => src.trim()).slice(0, 2)
  const game = sw.viz === 'game'
  return (
    <article className="fx-feature__slide" aria-hidden={!active} inert={!active || undefined} data-active={active || undefined}>
      <img className="fx-feature__bg" src={sw.media!.cover} alt="" decoding="async" fetchPriority={active ? 'high' : 'low'} />
      <div className="fx-wrap fx-feature__in">
        <div className="fx-feature__copy">
          <p className="fx-eyebrow">{[t('featured.badge'), tx.kicker].filter(Boolean).join(' · ')}</p>
          <div className="fx-feature__title">
            {sw.media?.icon && <img className="fx-feature__icon" src={sw.media.icon} alt="" width={72} height={72} decoding="async" />}
            <h2>{softwareName(sw, toFxLocale(lang))}</h2>
          </div>
          {tx.tagline && <p className="fx-feature__tagline">{tx.tagline}</p>}
          {tx.chips.length > 0 && (
            <ul className="fx-feature__chips" aria-label={t('featured.chipsLabel', { name: softwareName(sw, toFxLocale(lang)) })}>
              {tx.chips.map((c, n) => <li key={n}>{c}</li>)}
            </ul>
          )}
          <div className="fx-feature__ctas">
            <Link className="fx-btn fx-btn--primary" href={softwareHref(lang, sw)}>
              {game ? t('featured.ctaGame') : t('launch.details')} <ArrowRight />
            </Link>
            {game && sw.slug === GEAR_CLASH_SLUG && (
              <Link className="fx-btn fx-btn--ghost" href={`${softwareHref(lang, sw)}#play`}>{t('featured.ctaPlay')}</Link>
            )}
            {sw.repo && (
              <a className="fx-btn fx-btn--ghost" href={sw.repo} target="_blank" rel="noopener noreferrer" aria-label={t('swPage.repoFor', { name: softwareName(sw, toFxLocale(lang)) })}>
                <GithubIcon /> {t('software.github')}
              </a>
            )}
            {tx.status && <span className="fx-tag fx-feature__status">{tx.status}{sw.version ? ` · v${sw.version}` : ''}</span>}
          </div>
        </div>
        {sw.media?.wallpaper ? (
          <Link className="fx-feature__wall" href={softwareHref(lang, sw)} tabIndex={-1} aria-hidden="true">
            <img src={cld(sw.media.wallpaper, 'f_auto,q_auto,w_1240')} alt="" decoding="async" fetchPriority={active ? 'high' : 'low'} />
          </Link>
        ) : shots.length > 0 && (
          <div className={`fx-feature__phones fx-feature__phones--${shots.length}`} aria-hidden="true">
            {shots.map(([src], n) => (
              <div key={src + n} className="fx-feature__phone"><img src={src} alt="" loading="lazy" decoding="async" /></div>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

export default function FeaturedLaunch({ lang }: { lang: string }) {
  const { t } = useAppTranslations('fx')
  const fx = useFx(lang)
  const items = fx.software.filter((s) => s.featured && s.media?.cover)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = items.length

  useEffect(() => {
    if (n < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => setI((x) => (x + 1) % n), ROTATE_MS)
    return () => window.clearTimeout(id)
  }, [n, i, paused])

  if (!n) return null
  const cur = i % n
  return (
    // Fare/odak yalnız otomatik dönüşü durdurur (WCAG 2.2.2) — etkileşimli öğe değil
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      className="fx-feature public-theme public-dark"
      aria-roledescription="carousel"
      aria-label={t('featured.label')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="fx-feature__track">
        {items.map((sw, k) => <FeaturedSlide key={sw.slug} sw={sw} lang={lang} active={k === cur} />)}
      </div>
      {n > 1 && (
        <div className="fx-wrap fx-feature__dots" role="group" aria-label={t('featured.slidesLabel')}>
          {items.map((sw, k) => (
            <button key={sw.slug} type="button" aria-pressed={k === cur} aria-label={`${k + 1} / ${n}: ${softwareName(sw, toFxLocale(lang))}`} onClick={() => setI(k)} />
          ))}
        </div>
      )}
    </section>
  )
}
