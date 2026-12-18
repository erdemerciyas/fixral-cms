/**
 * Gear Clash: Çağlar — ürün sayfasındaki "5 çağ" şeridi. Çağ adları ve seviye
 * aralıkları oyunun tasarım belgesinden (docs/GDD.md), görseller README kapağından
 * (docs/readme-hero.jpg, 15 Aralık 2026) alınmıştır. Metinler TR / EN.
 * Ekran görüntüleri ve videolar panelden (Yazılımlar → Medya) yönetilir.
 */
import type { Localized } from './fixral'

export const GEAR_CLASH_SLUG = 'gear-clash'
/** Web sürümü fixral.com altından sunulur (next.config rewrites → /play/gear-clash) */
export const GEAR_CLASH_PLAY = '/play/gear-clash/index.html'

/** Cloudinary → fixral/software/gear-clash */
const DIR = 'https://res.cloudinary.com/dlgnbhq8l/image/upload/f_auto,q_auto/fixral/software/gear-clash'

export interface GameEra { name: string; levels: string; landmark: string; img: string }

export const GEAR_CLASH_ERAS: Localized<GameEra[]> = {
  tr: [
    { name: 'Taş Devri', levels: 'Seviye 1–16', landmark: 'Kabile savaşçıları · Ata Ruhları, Çakmaktaşı Yağmuru', img: `${DIR}/era-1` },
    { name: 'Antik Çağ', levels: 'Seviye 17–32', landmark: 'Tapınak surları, lejyonlar · Zeus Yıldırımı', img: `${DIR}/era-2` },
    { name: 'Orta Çağ', levels: 'Seviye 33–48', landmark: 'Taş kaleler, şövalyeler · Element Fırtınası', img: `${DIR}/era-3` },
    { name: 'Sanayi Çağı', levels: 'Seviye 49–64', landmark: 'Tuğla fabrikalar, buhar ve barut', img: `${DIR}/era-4` },
    { name: 'Gelecek', levels: 'Seviye 65–80 · sonsuz mod', landmark: 'Neon şehir, robotlar · Plazma Halkası', img: `${DIR}/era-5` },
  ],
  en: [
    { name: 'Stone Age', levels: 'Levels 1–16', landmark: 'Tribal warriors · Ancestor Spirits, Flint Rain', img: `${DIR}/era-1` },
    { name: 'Ancient Age', levels: 'Levels 17–32', landmark: 'Temple walls, legions · Thunderbolt of Zeus', img: `${DIR}/era-2` },
    { name: 'Middle Ages', levels: 'Levels 33–48', landmark: 'Stone castles, knights · Element Storm', img: `${DIR}/era-3` },
    { name: 'Industrial Age', levels: 'Levels 49–64', landmark: 'Brick factories, steam and gunpowder', img: `${DIR}/era-4` },
    { name: 'Future', levels: 'Levels 65–80 · endless mode', landmark: 'Neon city, robots · Plasma Ring', img: `${DIR}/era-5` },
  ],
}
