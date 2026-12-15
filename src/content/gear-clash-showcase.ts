/**
 * Gear Clash: Çağlar — ürün sayfasındaki "5 çağ" şeridi. Çağ adları ve seviye
 * aralıkları oyunun tasarım belgesinden (docs/GDD.md), görseller README kapağından
 * (docs/readme-hero.jpg, 15 Aralık 2026) alınmıştır.
 * Ekran görüntüleri ve videolar panelden (Yazılımlar → Medya) yönetilir.
 */
export const GEAR_CLASH_SLUG = 'gear-clash'

/** Cloudinary → fixral/software/gear-clash */
const DIR = 'https://res.cloudinary.com/dlgnbhq8l/image/upload/f_auto,q_auto/fixral/software/gear-clash'

export interface GameEra { name: string; levels: string; landmark: string; img: string }

export const GEAR_CLASH_ERAS: GameEra[] = [
  { name: 'Taş Devri', levels: 'Seviye 1–16', landmark: 'Kabile savaşçıları · Ata Ruhları, Çakmaktaşı Yağmuru', img: `${DIR}/era-1` },
  { name: 'Antik Çağ', levels: 'Seviye 17–32', landmark: 'Tapınak surları, lejyonlar · Zeus Yıldırımı', img: `${DIR}/era-2` },
  { name: 'Orta Çağ', levels: 'Seviye 33–48', landmark: 'Taş kaleler, şövalyeler · Element Fırtınası', img: `${DIR}/era-3` },
  { name: 'Sanayi Çağı', levels: 'Seviye 49–64', landmark: 'Tuğla fabrikalar, buhar ve barut', img: `${DIR}/era-4` },
  { name: 'Gelecek', levels: 'Seviye 65–80 · sonsuz mod', landmark: 'Neon şehir, robotlar · Plazma Halkası', img: `${DIR}/era-5` },
]
