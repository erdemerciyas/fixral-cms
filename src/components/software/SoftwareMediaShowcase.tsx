'use client'

/**
 * Yazılım ürün sayfası medya blokları (panel → Yazılımlar → Medya):
 * YouTube videoları, duvar kağıdı (indirilebilir), telefon çerçeveli ekran görüntüsü şeridi (büyütülebilir) ve
 * Gear Clash için "5 çağ" kartları. Görsel adresleri panelden geldiği için
 * (herhangi bir alan adı olabilir) next/image yerine <img> kullanılır.
 */
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from 'react'
import { FxSectionHead } from '@/components/fx/FxSectionHead'
import type { FxSoftware } from '@/content/fx-data'
import { cld, mediaCaption, softwareName, toFxLocale, type FxLocale } from '@/content/fixral'
import { GEAR_CLASH_ERAS, GEAR_CLASH_FAQ, GEAR_CLASH_PLAY } from '@/content/gear-clash-showcase'
import { useLocale } from '@/hooks/useLocale'
import { YouTubeLite } from './SplitterShowcase'
import { ArrowRight, PlayIcon } from '@/components/fx/FxIcons'

/** Arayüz metinleri (TR / EN) */
const T = {
  tr: {
    videoPick: 'Video seçimi', videoWord: 'video', gameVideos: 'Oynanış videoları', inAction: (n: string) => `${n} iş başında`,
    shotsEyebrow: 'Ekran görüntüleri', inGame: 'Oyunun içinden', inApp: 'Uygulamanın içinden', enlarge: 'Büyüt', image: 'görüntü',
    shot: 'Ekran görüntüsü', prevImg: 'Önceki görüntü', nextImg: 'Sonraki görüntü', close: 'Kapat',
    wallEyebrow: 'Duvar kağıdı', wallGame: 'Beş çağ, tek savaş alanı.', wallAlt: (n: string) => `${n} duvar kağıdı`, wallTag: (n: string) => `${n} · duvar kağıdı`,
    wallFile: 'duvar-kagidi', wallDownload: 'Duvar kağıdını indir',
    erasEyebrow: '5 çağ · 80 seviye', erasTitle: "Taş Devri'nden Gelecek'e tek sefer.", battlefield: 'savaş alanı',
    playEyebrow: "Web'de oyna", playTitle: 'Tarayıcında hemen oyna.', play: 'Oyunu başlat', playFor: (n: string) => `${n}: web sürümü`,
    fullscreen: 'Tam ekran', newTab: 'Yeni sekmede aç',
    playNotes: ['Kurulum ve üyelik yok; telefon, tablet ve bilgisayarda çalışır.', 'İlerlemen bu cihazda, tarayıcında saklanır.', 'Ses için oyuna bir kez dokunman yeterli.'],
    storeSoon: 'Çok yakında', storeName: 'Google Play', storeNote: "Android sürümü çok yakında Google Play'de.",
    faqEyebrow: 'Sıkça sorulanlar', faqTitle: 'Merak edilenler',
  },
  en: {
    videoPick: 'Choose a video', videoWord: 'video', gameVideos: 'Gameplay videos', inAction: (n: string) => `${n} in action`,
    shotsEyebrow: 'Screenshots', inGame: 'Inside the game', inApp: 'Inside the app', enlarge: 'Enlarge', image: 'image',
    shot: 'Screenshot', prevImg: 'Previous image', nextImg: 'Next image', close: 'Close',
    wallEyebrow: 'Wallpaper', wallGame: 'Five ages, one battlefield.', wallAlt: (n: string) => `${n} wallpaper`, wallTag: (n: string) => `${n} · wallpaper`,
    wallFile: 'wallpaper', wallDownload: 'Download wallpaper',
    erasEyebrow: '5 ages · 80 levels', erasTitle: 'From the Stone Age to the Future in one run.', battlefield: 'battlefield',
    playEyebrow: 'Play on the web', playTitle: 'Play it now in your browser.', play: 'Start the game', playFor: (n: string) => `${n}: web version`,
    fullscreen: 'Fullscreen', newTab: 'Open in a new tab',
    playNotes: ['No install or sign-up; runs on phone, tablet and desktop.', 'Your progress is saved in this browser, on this device.', 'Tap the game once to turn on sound.'],
    storeSoon: 'Coming soon', storeName: 'Google Play', storeNote: 'The Android version is coming soon to Google Play.',
    faqEyebrow: 'FAQ', faqTitle: 'Common questions',
  },
}
const useL = (): { L: FxLocale; t: (typeof T)['tr'] } => {
  const L = toFxLocale(useLocale())
  return { L, t: T[L] }
}

/** youtu.be/ID, watch?v=ID, shorts/ID, embed/ID ya da çıplak ID */
export function youtubeId(v: string): string | null {
  const s = v.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)
  return m ? m[1] : null
}

export const softwareVideos = (sw: FxSoftware, L: FxLocale) =>
  (sw.media?.videos ?? [])
    .map((item) => ({ id: youtubeId(item[0]), title: mediaCaption(item, L).trim(), short: /\/shorts\//.test(item[0]) }))
    .filter((v): v is { id: string; title: string; short: boolean } => !!v.id)

/** Yatay videolar sekmeli tek oynatıcıda, Shorts dikey oynatıcı ızgarasında gösterilir */
export function SoftwareVideos({ sw }: { sw: FxSoftware }) {
  const { L, t } = useL()
  const name = softwareName(sw, L)
  const all = softwareVideos(sw, L)
  const wide = all.filter((v) => !v.short)
  const shorts = all.filter((v) => v.short)
  const [vi, setVi] = useState(0)
  const [playing, setPlaying] = useState<string | null>(null)
  if (!all.length) return null
  const v = wide[Math.min(vi, Math.max(0, wide.length - 1))]
  const title = (x: { title: string }, n: number) => x.title || `${name} · ${t.videoWord} ${n + 1}`
  const game = sw.viz === 'game'
  return (
    <section className="fx-sec fx-sec--tight" aria-labelledby="fx-sw-video">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-video" eyebrow={`Video · ${all.length}`} title={game ? t.gameVideos : t.inAction(name)} />
        {v && (
          <>
            {wide.length > 1 && (
              <div className="fx-chips fx-spl-tabs" role="group" aria-label={t.videoPick}>
                {wide.map((x, n) => (
                  <button key={x.id + n} type="button" className="fx-chip" aria-pressed={n === vi} onClick={() => { setVi(n); setPlaying(null) }}>
                    {title(x, n)}
                  </button>
                ))}
              </div>
            )}
            <div className="fx-game-video">
              <YouTubeLite id={v.id} title={title(v, vi)} playing={playing === v.id} onPlay={() => setPlaying(v.id)} />
            </div>
          </>
        )}
        {shorts.length > 0 && (
          <ul className="fx-game-shorts">
            {shorts.map((x, n) => (
              <li key={x.id + n}>
                <YouTubeLite id={x.id} title={title(x, n)} playing={playing === x.id} onPlay={() => setPlaying(x.id)} vertical />
                <p>{title(x, n)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function SoftwareGallery({ sw }: { sw: FxSoftware }) {
  const { L, t } = useL()
  const shots = (sw.media?.gallery ?? []).filter((item) => item[0].trim()).map((item): [string, string] => [item[0], mediaCaption(item, L)])
  const [open, setOpen] = useState<number | null>(null)
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length)), [shots.length])
  if (!shots.length) return null
  return (
    <section className="fx-sec fx-sec--alt" aria-labelledby="fx-sw-gallery">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-gallery" eyebrow={t.shotsEyebrow} title={sw.viz === 'game' ? t.inGame : t.inApp} />
        <ul className="fx-game-shots">
          {shots.map(([src, caption], n) => (
            <li key={src + n}>
              <button type="button" onClick={() => setOpen(n)} aria-label={`${t.enlarge}: ${caption || `${t.image} ${n + 1}`}`}>
                <img src={src} alt={caption} loading="lazy" decoding="async" />
              </button>
              {caption && <p>{caption}</p>}
            </li>
          ))}
        </ul>
      </div>
      <ShotLightbox shots={shots} index={open} onClose={() => setOpen(null)} onMove={move} />
    </section>
  )
}

function ShotLightbox({ shots, index, onClose, onMove }: { shots: [string, string][]; index: number | null; onClose: () => void; onMove: (d: number) => void }) {
  const { t } = useL()
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (index !== null && !d.open) d.showModal()
    if (index === null && d.open) d.close()
  }, [index])
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    const onClick = (e: MouseEvent) => { if (e.target === d) onClose() }
    d.addEventListener('keydown', onKey)
    d.addEventListener('click', onClick)
    return () => { d.removeEventListener('keydown', onKey); d.removeEventListener('click', onClick) }
  }, [onMove, onClose])
  const s = index !== null ? shots[index] : null
  return (
    <dialog ref={dlg} className="fx-spl-lightbox fx-game-lightbox" aria-label={s?.[1] || t.shot} onClose={onClose}>
      {s && (
        <figure>
          <img src={s[0]} alt={s[1]} />
          <figcaption>
            <span className="fx-tag">{(index ?? 0) + 1} / {shots.length}</span>
            <span>{s[1]}</span>
            <span className="fx-spl-lightbox__nav">
              <button type="button" className="fx-spl-icon" onClick={() => onMove(-1)} aria-label={t.prevImg}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={() => onMove(1)} aria-label={t.nextImg}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={onClose} aria-label={t.close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </span>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}

export function SoftwareWallpaper({ sw }: { sw: FxSoftware }) {
  const { L, t } = useL()
  const name = softwareName(sw, L)
  const src = sw.media?.wallpaper?.trim()
  if (!src) return null
  return (
    <section className="fx-sec fx-sec--tight" aria-labelledby="fx-sw-wallpaper">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-wallpaper" eyebrow={t.wallEyebrow} title={sw.viz === 'game' ? t.wallGame : name} />
        <figure className="fx-game-wall">
          <img src={cld(src, 'f_auto,q_auto,w_1600')} alt={t.wallAlt(name)} loading="lazy" decoding="async" />
          <figcaption>
            <span className="fx-tag">{t.wallTag(name)}</span>
            <a className="fx-btn fx-btn--ghost" href={cld(src, `fl_attachment:${sw.slug}-${t.wallFile}`)} download>{t.wallDownload}</a>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export function GameEras() {
  const { L, t } = useL()
  return (
    <section className="fx-sec" aria-labelledby="fx-game-eras">
      <div className="fx-wrap">
        <FxSectionHead id="fx-game-eras" eyebrow={t.erasEyebrow} title={t.erasTitle} />
        <ol className="fx-game-eras">
          {GEAR_CLASH_ERAS[L].map((e, n) => (
            <li key={e.name}>
              <img src={e.img} alt={`${e.name} ${t.battlefield}`} width={320} height={436} loading="lazy" decoding="async" />
              <div>
                <span className="fx-tag">{String(n + 1).padStart(2, '0')} · {e.levels}</span>
                <h3>{e.name}</h3>
                <p>{e.landmark}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Web sürümü: tıklayınca yüklenen gömülü oynatıcı (oyun ağır; sayfa açılışında indirilmez) + Google Play duyurusu */
export function GamePlayer({ sw }: { sw: FxSoftware }) {
  const { L, t } = useL()
  const name = softwareName(sw, L)
  const box = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const poster = sw.media?.wallpaper || sw.media?.cover
  const fullscreen = () => {
    const el = box.current
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => window.open(GEAR_CLASH_PLAY, '_blank'))
    else window.open(GEAR_CLASH_PLAY, '_blank') // iPhone Safari: öğe tam ekranı yok
  }
  return (
    <section id="play" className="fx-sec fx-sec--tight" aria-labelledby="fx-game-play">
      <div className="fx-wrap">
        <FxSectionHead id="fx-game-play" eyebrow={t.playEyebrow} title={t.playTitle} />
        <div className="fx-game-play">
          <div ref={box} className="fx-game-play__stage">
            {on ? (
              <iframe src={GEAR_CLASH_PLAY} title={t.playFor(name)} allow="fullscreen; autoplay; gamepad; identity-credentials-get" allowFullScreen />
            ) : (
              <button type="button" className="fx-game-play__start" onClick={() => setOn(true)}>
                {poster && <img src={cld(poster, 'f_auto,q_auto,w_1400')} alt="" loading="lazy" decoding="async" />}
                <span className="fx-btn fx-btn--primary"><PlayIcon width={16} height={16} /> {t.play}</span>
              </button>
            )}
          </div>
          <aside className="fx-game-play__side">
            {on && (
              <div className="fx-game-play__tools">
                <button type="button" className="fx-btn fx-btn--ghost" onClick={fullscreen}>{t.fullscreen}</button>
                <a className="fx-btn fx-btn--ghost" href={GEAR_CLASH_PLAY} target="_blank" rel="noopener">{t.newTab}</a>
              </div>
            )}
            <ul className="fx-game-play__notes">
              {t.playNotes.map((n) => <li key={n}>{n}</li>)}
            </ul>
            <div className="fx-game-store" role="note">
              <span className="fx-tag">{t.storeSoon}</span>
              <p className="fx-game-store__name">
                <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M4 2.6v18.8c0 .5.5.8.9.6l10.8-10-10.8-10c-.4-.2-.9.1-.9.6zm12.9 8.3L6.3 1.9l11.9 6.8-1.3 2.2zm0 2.2 1.3 2.2-11.9 6.8 10.6-9zm2.5-3.6 2.4 1.4c.6.3.6 1.2 0 1.5l-2.4 1.4-1.6-2.2 1.6-2.1z" /></svg>
                {t.storeName}
              </p>
              <p>{t.storeNote}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

/** Gear Clash SSS: sayfadaki metin, FAQPage yapılandırılmış verisiyle birebir aynıdır */
export function GameFaq() {
  const { L, t } = useL()
  return (
    <section className="fx-sec" aria-labelledby="fx-game-faq">
      <div className="fx-wrap fx-spl-faq">
        <div className="fx-spl-faq__head">
          <FxSectionHead id="fx-game-faq" eyebrow={t.faqEyebrow} title={t.faqTitle} />
          <a className="fx-btn fx-btn--primary" href="#play"><PlayIcon width={16} height={16} /> {t.play}</a>
        </div>
        <div className="fx-spl-faq__list">
          {GEAR_CLASH_FAQ[L].map(([q, a]) => (
            <details key={q}>
              <summary>{q}<ArrowRight /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
