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
import { cld } from '@/content/fixral'
import { GEAR_CLASH_ERAS } from '@/content/gear-clash-showcase'
import { YouTubeLite } from './SplitterShowcase'

/** youtu.be/ID, watch?v=ID, shorts/ID, embed/ID ya da çıplak ID */
export function youtubeId(v: string): string | null {
  const s = v.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)
  return m ? m[1] : null
}

export const softwareVideos = (sw: FxSoftware) =>
  (sw.media?.videos ?? [])
    .map(([url, title]) => ({ id: youtubeId(url), title: title.trim(), short: /\/shorts\//.test(url) }))
    .filter((v): v is { id: string; title: string; short: boolean } => !!v.id)

/** Yatay videolar sekmeli tek oynatıcıda, Shorts dikey oynatıcı ızgarasında gösterilir */
export function SoftwareVideos({ sw }: { sw: FxSoftware }) {
  const all = softwareVideos(sw)
  const wide = all.filter((v) => !v.short)
  const shorts = all.filter((v) => v.short)
  const [vi, setVi] = useState(0)
  const [playing, setPlaying] = useState<string | null>(null)
  if (!all.length) return null
  const v = wide[Math.min(vi, Math.max(0, wide.length - 1))]
  const title = (x: { title: string }, n: number) => x.title || `${sw.name} · video ${n + 1}`
  const game = sw.viz === 'game'
  return (
    <section className="fx-sec fx-sec--tight" aria-labelledby="fx-sw-video">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-video" eyebrow={`Video · ${all.length}`} title={game ? 'Oynanış videoları' : `${sw.name} iş başında`} />
        {v && (
          <>
            {wide.length > 1 && (
              <div className="fx-chips fx-spl-tabs" role="group" aria-label="Video seçimi">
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
  const shots = (sw.media?.gallery ?? []).filter(([src]) => src.trim())
  const [open, setOpen] = useState<number | null>(null)
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length)), [shots.length])
  if (!shots.length) return null
  return (
    <section className="fx-sec fx-sec--alt" aria-labelledby="fx-sw-gallery">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-gallery" eyebrow="Ekran görüntüleri" title={sw.viz === 'game' ? 'Oyunun içinden' : 'Uygulamanın içinden'} />
        <ul className="fx-game-shots">
          {shots.map(([src, caption], n) => (
            <li key={src + n}>
              <button type="button" onClick={() => setOpen(n)} aria-label={`Büyüt: ${caption || `görüntü ${n + 1}`}`}>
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
    <dialog ref={dlg} className="fx-spl-lightbox fx-game-lightbox" aria-label={s?.[1] || 'Ekran görüntüsü'} onClose={onClose}>
      {s && (
        <figure>
          <img src={s[0]} alt={s[1]} />
          <figcaption>
            <span className="fx-tag">{(index ?? 0) + 1} / {shots.length}</span>
            <span>{s[1]}</span>
            <span className="fx-spl-lightbox__nav">
              <button type="button" className="fx-spl-icon" onClick={() => onMove(-1)} aria-label="Önceki görüntü">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={() => onMove(1)} aria-label="Sonraki görüntü">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={onClose} aria-label="Kapat">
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
  const src = sw.media?.wallpaper?.trim()
  if (!src) return null
  return (
    <section className="fx-sec fx-sec--tight" aria-labelledby="fx-sw-wallpaper">
      <div className="fx-wrap">
        <FxSectionHead id="fx-sw-wallpaper" eyebrow="Duvar kağıdı" title={sw.viz === 'game' ? 'Beş çağ, tek savaş alanı.' : sw.name} />
        <figure className="fx-game-wall">
          <img src={cld(src, 'f_auto,q_auto,w_1600')} alt={`${sw.name} duvar kağıdı`} loading="lazy" decoding="async" />
          <figcaption>
            <span className="fx-tag">{sw.name} · duvar kağıdı</span>
            <a className="fx-btn fx-btn--ghost" href={cld(src, `fl_attachment:${sw.slug}-duvar-kagidi`)} download>Duvar kağıdını indir</a>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export function GameEras() {
  return (
    <section className="fx-sec" aria-labelledby="fx-game-eras">
      <div className="fx-wrap">
        <FxSectionHead id="fx-game-eras" eyebrow="5 çağ · 80 seviye" title="Taş Devri'nden Gelecek'e tek sefer." />
        <ol className="fx-game-eras">
          {GEAR_CLASH_ERAS.map((e, n) => (
            <li key={e.name}>
              <img src={e.img} alt={`${e.name} savaş alanı`} width={320} height={436} loading="lazy" decoding="async" />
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
