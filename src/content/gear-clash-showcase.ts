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

/** Arama motoru başlığı, açıklaması ve anahtar kelimeleri (ürün sayfası metadata) */
export const GEAR_CLASH_SEO: Localized<{ title: string; description: string; keywords: string[] }> = {
  tr: {
    title: 'Gear Clash: Çağlar · Ücretsiz Strateji Oyunu, Hemen Oyna',
    description: 'Dişlileri birleştir, ordunu kur, 5 çağda 80 seviyeyi fethet. Ücretsiz merge strateji oyununu indirmeden tarayıcında oyna; Android sürümü yakında Google Play\'de.',
    keywords: [
      'Gear Clash', 'Gear Clash Çağlar', 'Gear Clash oyunu', 'ücretsiz strateji oyunu', 'online strateji oyunu', 'tarayıcıda oyna',
      'indirmeden oyna', 'ücretsiz online oyun', 'tarayıcı oyunu', 'merge oyunu', 'birleştirme oyunu', 'dişli oyunu', 'çark birleştirme',
      'auto battler', 'otomatik savaş oyunu', 'kale kuşatma oyunu', 'çağlar oyunu', 'Taş Devri oyunu', 'mobil strateji oyunu',
      'Android strateji oyunu', 'Google Play oyun', 'yerli mobil oyun', 'Türk yapımı oyun', 'Fixral oyun',
    ],
  },
  en: {
    title: 'Gear Clash: Ages · Free Strategy Game, Play in Your Browser',
    description: 'Merge gears, build your army and conquer 80 levels across 5 ages. Play this free merge strategy game in your browser, no download; Android is coming soon to Google Play.',
    keywords: [
      'Gear Clash', 'Gear Clash Ages', 'Gear Clash game', 'free strategy game', 'online strategy game', 'play in browser',
      'browser game', 'no download game', 'free online game', 'merge game', 'merge strategy game', 'gear merge game',
      'auto battler', 'castle siege game', 'ages strategy game', 'Stone Age to Future', 'mobile strategy game',
      'Android strategy game', 'Google Play game', 'indie game', 'Fixral game',
    ],
  },
}

/** Ürün sayfasındaki SSS (sayfada görünür + FAQPage yapılandırılmış verisi) */
export const GEAR_CLASH_FAQ: Localized<[string, string][]> = {
  tr: [
    ['Gear Clash: Çağlar ücretsiz mi?', 'Evet, ücretsiz oynanır. Tarayıcı sürümü kurulum ya da üyelik istemez.'],
    ['İndirmeden nasıl oynarım?', 'Bu sayfadaki "Oyunu başlat" düğmesine basman yeterli. Oyun telefon, tablet ve bilgisayar tarayıcısında çalışır; istersen ana ekrana ekleyip uygulama gibi açabilirsin.'],
    ['Android sürümü ne zaman çıkacak?', 'Android sürümü çok yakında Google Play\'de yayınlanacak. O zamana kadar oyunu tarayıcıdan oynayabilirsin.'],
    ['Oyun nasıl oynanır?', 'Dişlileri tahtaya yerleştir, aynı dişlileri üst üste bırakarak birleştir ve seviye atlat, kasnakla zinciri döndür. Güç alan her savaşçı dişlisi cepheye asker gönderir ve ordun düşman kalesine yürür.'],
    ['Kaç çağ ve seviye var?', 'Taş Devri, Antik Çağ, Orta Çağ, Sanayi Çağı ve Gelecek olmak üzere 5 çağ ve 80 seviye var. Her 8 seviyede bir boss savaşı, son çağdan sonra sonsuz mod seni bekliyor.'],
    ['İlerlemem kaydedilir mi?', 'Misafir olarak oynarken ilerlemen bu cihazdaki tarayıcıda saklanır. Google hesabınla giriş yaparsan ilerlemen hesabına kaydedilir ve başka cihazda kaldığın yerden devam edebilirsin.'],
    ['Hangi dillerde oynanabiliyor?', 'Oyun Türkçe ve İngilizce oynanabiliyor.'],
  ],
  en: [
    ['Is Gear Clash: Ages free?', 'Yes, it is free to play. The browser version needs no install and no sign-up.'],
    ['How can I play without downloading?', 'Just press "Start the game" on this page. The game runs in the browser on phones, tablets and computers; you can also add it to your home screen and open it like an app.'],
    ['When is the Android version coming?', 'The Android version is coming soon to Google Play. Until then, you can play the game in your browser.'],
    ['How do you play?', 'Place gears on the board, drop identical gears onto each other to merge and level them up, and spin the chain with the pulley. Every powered fighter gear sends units to the front, and your army marches on the enemy fortress.'],
    ['How many ages and levels are there?', 'There are 5 ages (Stone Age, Ancient Age, Middle Ages, Industrial Age and Future) and 80 levels. A boss fight comes every 8 levels, and endless mode opens after the final age.'],
    ['Is my progress saved?', 'As a guest, your progress is saved in the browser on this device. Sign in with your Google account and your progress is saved to your account, so you can pick up where you left off on another device.'],
    ['Which languages does it support?', 'The game is playable in Turkish and English.'],
  ],
}
