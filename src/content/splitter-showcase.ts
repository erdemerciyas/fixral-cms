/**
 * Fixral 3D Splitter ürün sayfası vitrini — videolar, interaktif kullanım
 * kılavuzu, bağlantı tipleri, ekran görüntüleri, kısayollar ve SSS (TR / EN).
 * Kaynak: github.com/fixral3d/fixral-3d-splitter README (v0.5.0) ve
 * YouTube kanalındaki tanıtım videolarının açıklamaları.
 * Kullanım: `splitterShowcase(L)` seçili dilin tüm içeriğini döndürür.
 */
import type { FxLocale } from './fixral'

export const SPLITTER_SLUG = 'fixral-3d-splitter'
export const SPLITTER_APP = 'https://fixral3d.github.io/fixral-3d-splitter/'

export interface SplitterChapter { at: number; label: string }
export interface SplitterVideo {
  id: string
  tab: string
  title: string
  /** Videonun konuşma dili (arayüz diliyle ilgisi yok) */
  lang: 'tr' | 'en'
  uploadDate: string
  chapters: SplitterChapter[]
}
export interface SplitterShort { id: string; title: string }

/* ------------------------------------------------------------ Kullanım kılavuzu */

export interface SplitterStep {
  key: string
  title: string
  short: string
  body: string
  actions: string[]
  tip: string
  shot?: string
}

/* ------------------------------------------------------------ Bağlantı tipleri */

export type JointKind = 'pyramid' | 'cylinder' | 'magnet' | 'dowel' | 'dovetail' | 'lap'

export interface SplitterJoint {
  kind: JointKind
  name: string
  size: string
  buy?: string
  body: string
  best: string
}

/* ------------------------------------------------------------ Ekran görüntüleri */

export interface SplitterShot { key: string; src: string; w: number; h: number; title: string; caption: string }

const shot = (key: string, w: number, h: number, title: string, caption: string): SplitterShot =>
  ({ key, src: `/images/software/fixral-3d-splitter/${key}.jpg`, w, h, title, caption })

export interface SplitterRelease { version: string; date: string; items: [string, string][] }

export interface SplitterShowcaseData {
  videos: SplitterVideo[]
  shorts: SplitterShort[]
  steps: SplitterStep[]
  joints: SplitterJoint[]
  shots: SplitterShot[]
  release: SplitterRelease
  keys: [string, string][]
  faq: [string, string][]
}

const TR: SplitterShowcaseData = {
  videos: [
    {
      id: 'C53xxlPbuyc', tab: 'Türkçe anlatım', lang: 'tr', uploadDate: '2026-10-29T22:08:16Z',
      title: 'Büyük 3D modelleri yazıcına sığdır: 5 adımda böl, birleştir, bas',
      chapters: [
        { at: 0, label: 'Giriş ve 5 adımda bölme' },
        { at: 19, label: 'Akıllı bölme, etiketler ve pimler' },
        { at: 38, label: 'Tablaya yerleşim ve çubuklu skirt' },
        { at: 51, label: 'Dot, 10 dil ve gizlilik' },
        { at: 65, label: 'Fiyat teklifi ve tüm özellikler' },
      ],
    },
    {
      id: 'VT2mjJMPj68', tab: 'v0.5 yenilikleri · EN', lang: 'en', uploadDate: '2026-10-31T14:34:14Z',
      title: 'v0.5: elle ölçülendirilen pimler, tabla başına renkli 3MF',
      chapters: [
        { at: 0, label: 'Neden model bölücü?' },
        { at: 13, label: 'v0.5’te neler yeni' },
        { at: 20, label: '5 adımlık akış' },
        { at: 49, label: 'Stüdyo görünüm ve elle ölçülendirilen pimler' },
        { at: 65, label: 'Görünüm menüsü, kısayollar, odak modu' },
        { at: 77, label: 'Tabla yerleşimi ve 3MF dışa aktarma' },
        { at: 93, label: 'Çubuklu skirt, Dot, 10 dil, gizlilik' },
        { at: 114, label: 'Fiyat teklifi ve bağlantı' },
      ],
    },
  ],
  shorts: [
    { id: 'lccoCLDSusY', title: 'Yazıcına sığmayan modeli 5 adımda böl' },
    { id: '3pn0P_-VOQ8', title: 'v0.5: her pimi elle ölçülendir (EN)' },
  ],
  steps: [
    {
      key: 'prepare', title: 'Hazırla', short: 'Modeli yükle, onar, ölçekle',
      body: 'STL dosyasını sahneye sürükleyin ya da örnek modeli açın. Model otomatik kontrol edilir; açık kenar ve ters yüzler onarılır. Boyutu, yönü ve doluluğu bu adımda ayarlarsınız.',
      actions: [
        'İkili ya da ASCII STL; mesh otomatik onarılır',
        'Ölçek: bir eksene "850mm", "120%" ya da "1.5" yazın, diğerleri orantılı değişir',
        'Döndürme, sadeleştirme ve içini boşaltma (kesimlere dolu bölme eklenir)',
        'Sahnede X / Y / Z ölçüleri eksen renkleriyle görünür',
      ],
      tip: 'En iyi sonuç için kapalı (su geçirmez) bir mesh kullanın. Kulak, burun gibi ince detayları "akıllı seç & ayır" ile ayrı parçaya alabilirsiniz.',
      shot: 'prepare',
    },
    {
      key: 'plan', title: 'Ön böl', short: 'Yazıcıyı seç, kesimleri planla',
      body: 'Yazıcınızı seçin; kesim düzlemleri baskı hacmine göre kendiliğinden yerleşir. Düzlemleri sahnede sürükleyebilir, serbest eğriyle kesebilir, birleştirme şablonunu seçebilirsiniz.',
      actions: [
        'Hazır profiller: Bambu Lab, Prusa, Creality, Elegoo ya da özel ölçü',
        'Kenar payı ile hacmin sınırına yapışmayan güvenli kesim',
        'Kesim optimizasyonu ince şerit parça bırakmaz',
        'Şablon kartının üzerine gelince birleşme canlı önizlenir',
      ],
      tip: 'Kendi yazıcınızı "Yazıcı olarak kaydet" ile saklayın; bir sonraki modelde tek tıkla seçilir.',
      shot: 'templates',
    },
    {
      key: 'split', title: 'Böl', short: 'Parçalar saniyeler içinde',
      body: 'Tek tıkla (ya da Enter) bölme arka planda, WebAssembly ile yapılır. Pim, kavela ve mıknatıs noktaları kesitin şeklini izleyerek kalın bölgelere ve aralıklı yerleşir.',
      actions: [
        'Tüm geometri tarayıcıda; dosya hiçbir sunucuya gitmez',
        'Bağlantılar kesit boyunca, kalın bölgelere yakın dağılır',
        'Her kesim yüzüne eş etiket kazınır: 03-07',
        'Sığmayan ya da pim yeri olmayan kesitler raporlanır',
      ],
      tip: 'Sonuç satırı parça, dübel ve süre özetini verir; "2 kesitte pim için yer yok" gibi uyarılar size nereye elle bağlantı eklemeniz gerektiğini söyler.',
      shot: 'explode',
    },
    {
      key: 'explode', title: 'Parçala', short: 'İncele, düzenle, indir',
      body: 'Parçaları ayrık (patlatılmış) görünümde inceleyin. Parçaları birleştirin, silin, izole edin; kesim yüzüne tıklayarak pim ya da dübel ekleyin ve her birini ayrı ölçülendirin.',
      actions: [
        'Çap, boy, silindir / piramit, uç inceltmesi ve boşluk ayarı (v0.5)',
        '"Uygula" yalnızca etkilenen iki parçayı yeniden üretir',
        'Farklı ölçülü baskı kavelalar ayrı STL / 3MF olarak çıkar',
        'ZIP içinde STL ya da tek renkli 3MF olarak indir',
      ],
      tip: 'Ctrl + tık ile çoklu seçim, Del ile silme, Ctrl + Z ile geri alma çalışır. Etiketleri (L) ve renkleri (M) açıp kapatabilirsiniz.',
      shot: 'jointedit',
    },
    {
      key: 'print', title: 'Bas', short: 'Tablaya yerleştir, skirt ekle',
      body: 'Parçalar en uygun yüzleriyle baskı tablalarına yerleşir. Çeken filamentler için yüzeyi izleyen çubuklu skirt ve mouse ear eklenir; her tabla ayrı STL ya da renkli 3MF olarak çıkar.',
      actions: [
        'Her parça için otomatik en iyi baskı yüzü (ya da elle seçim)',
        'Bir tablaya birden fazla parça, parçalar arası boşluk ayarı',
        '8 filament profili: PLA, PETG, ABS, ASA, TPU, PA, PC, PLA-CF',
        'Tabla başına renkli 3MF, parçalar baskı konumunda (v0.5)',
      ],
      tip: 'Skirt çubukları baskıdan sonra yana bükülerek kırılır; destek eklenmez, o iş dilimleyicinizin.',
      shot: 'skirt',
    },
  ],
  joints: [
    { kind: 'pyramid', name: 'Piramit pim', size: '10 mm taban', body: 'Parçanın üzerine basılır; konik yapısı sayesinde desteksiz basılır ve kendini merkezler. Önerilen varsayılan şablon.', best: 'Genel kullanım, desteksiz baskı' },
    { kind: 'cylinder', name: 'Silindir pim', size: 'Ø6 × 8 mm', body: 'Parçaya gömülü silindir pim ve karşı parçada yuvası. Sıkı, hizalı bir geçme verir; boşluk ayarı v0.5 ile elle yapılabilir.', best: 'Hassas hizalama, düz kesitler' },
    { kind: 'magnet', name: 'Neodim mıknatıs', size: 'Ø6 / Ø8 / Ø10 × 3 mm', buy: 'Neodim disk mıknatıs', body: 'İki kesite karşılıklı mıknatıs yuvası açılır. Parçalar yapıştırmadan birleşir ve tekrar sökülebilir.', best: 'Sökülebilir maket, kask, kostüm' },
    { kind: 'dowel', name: 'Ahşap kavela', size: 'Ø6 / Ø8 × 30 mm', buy: 'Ahşap kavela (dübel)', body: 'İki parçaya da kör delik açılır, araya hazır ahşap kavela girer. Yapıştırıcıyla en sağlam birleşimi verir.', best: 'Büyük, ağır parçalar' },
    { kind: 'dovetail', name: 'Kırlangıç kuyruğu', size: 'Kesit boyunca', body: 'Bir parçadaki genişleyen dil, karşı parçadaki yuvaya yandan kayarak girer; çekmeye karşı kilitlenir.', best: 'Yük taşıyan düz paneller' },
    { kind: 'lap', name: 'Bindirme', size: 'Kesitin yarısı', body: 'Kesitler basamaklı kesilir, parçalar üst üste biner. Geniş yapıştırma yüzeyi ve düz bir dış yüzey verir.', best: 'Plaka, tabela, düz yüzeyler' },
  ],
  shots: [
    shot('prepare', 1600, 1000, 'Hazırla', 'Stüdyo ışığında model, kesim düzlemleri ve eksen renkli ölçü etiketleri.'),
    shot('templates', 1920, 1080, 'Ön bölme ve şablonlar', 'Yazıcı profili, kenar payı ve canlı önizlemeli birleştirme şablonları.'),
    shot('explode', 1600, 1000, 'Ayrık görünüm', 'Pim ve dübellerle bölünmüş model; seçili parça konturlu.'),
    shot('jointedit', 1920, 1080, 'Pim / dübel düzenleme', 'Kesim yüzüne tıklayarak pim ekleme, parça listesi ve eşleşmeler.'),
    shot('labels', 1920, 1080, 'Numaralı parçalar', 'Kesim yüzlerine kazınan etiketlerle patlatılmış görünüm.'),
    shot('skirt', 1920, 1080, 'Tabla ve çubuklu skirt', 'Parçalar tablalara yerleşik; yüzeyi izleyen skirt çubukları.'),
    shot('view-menu', 1600, 1000, 'Görünüm menüsü (V)', 'Göster / gizle, ışık, gölge, arka plan ve çalışma alanı ayarları.'),
    shot('lang-ar', 1920, 1080, '10 dil · sağdan sola', 'Arapça arayüz; yerleşim sağdan sola döner.'),
  ],
  release: {
    version: '0.5.0',
    date: '31 Ekim 2026',
    items: [
      ['Stüdyo görünüm', 'Sinematik ton eşleme, sıcak ana ışık, soğuk dolgu ve kenar ışığı; zemine ve parçaların birbirine düşen yumuşak gölgeler. 3 ışık modu, 3 arka plan.'],
      ['Elle ölçülendirilen pimler', 'Çap, boy, tip, uç inceltmesi ve boşluk; canlı kesit önizlemesi. İşaretçi kesim yüzüne yapışır.'],
      ['Tabla başına renkli 3MF', 'Her baskı tablası ayrı 3MF; parçalar baskı konumunda. İsterseniz tabla başına tek STL.'],
      ['Görünüm menüsü ve odak modu', 'V ile paneli, Dot\'u, ızgarayı, ölçüleri ve hacmi göster / gizle. P ile tam genişlik sahne; panel kenarından sürükleyerek genişler.'],
      ['Sahnede ölçüler', 'X / Y / Z boyutları doğrudan modelin üzerinde.'],
      ['Daha net sihirbaz', 'Adım 1/5 … 5/5, seçili parçada yeşil kontur, sürüm rozetinden "Hakkında" ve sürüm notları; Baskı adımı 10 dile çevrildi.'],
    ],
  },
  keys: [
    ['1', 'Üstten görünüm'], ['2', 'Önden görünüm'], ['3', 'Yandan görünüm'], ['4', 'İzometrik görünüm'],
    ['F', 'Modele sığdır'], ['G', 'Izgara ve cetvel'], ['X', 'Kesit görünümü'], ['W', 'Tel kafes'],
    ['R', 'Döndür'], ['P', 'Paneli gizle / odak modu'], ['V', 'Görünüm menüsü'], ['Enter', 'Böl'],
  ],
  faq: [
    ['Ücretli mi, hesap gerekiyor mu?', 'Hayır. Fixral 3D Splitter ücretsizdir; kurulum ve hesap gerekmez. Bağlantıyı açıp kullanmaya başlarsınız.'],
    ['Modelim bir sunucuya yükleniyor mu?', 'Hayır. Tüm geometri işlemleri tarayıcınızda, WebAssembly ile yapılır; dosyanız bilgisayarınızdan çıkmaz.'],
    ['Hangi dosya biçimlerini destekliyor?', 'Girdi olarak ikili ya da ASCII STL. Çıktı olarak ZIP içinde STL, renkli 3MF, tabla başına STL / 3MF ve yazdırılabilir teklif ile montaj kılavuzu (teklif.html).'],
    ['Hangi yazıcılarla çalışır?', 'Bambu Lab, Prusa, Creality ve Elegoo profilleri hazır gelir; diğer yazıcılar için X / Y / Z baskı hacmini girip kendi profilinizi kaydedebilirsiniz.'],
    ['Telefonda ya da tablette kullanılabilir mi?', 'Evet. Uygulama bilgisayar, tablet ve telefonda çalışır; v0.5 ile üst çubuk dizüstü ve telefon ekranlarına sığar.'],
    ['Parçaları nasıl birleştiririm?', 'Şablona göre: basılmış pimler doğrudan geçer; mıknatıs ve ahşap kavela için gereken hazır parça ölçüsü şablon kartında yazılır. Kesim yüzündeki "03-07" etiketi hangi parçanın nereye takıldığını gösterir.'],
    ['Fiyat teklifi nasıl hesaplanıyor?', 'Filament, baskı süresi, malzeme, makine saati, montaj, hazırlık ve kâr payından tahmini bir teklif üretilir; ZIP içinde yazdırılabilir olarak gelir.'],
  ],
}

const EN: SplitterShowcaseData = {
  videos: [
    {
      id: 'C53xxlPbuyc', tab: 'Walkthrough · TR', lang: 'tr', uploadDate: '2026-10-29T22:08:16Z',
      title: 'Fit large 3D models on your printer: split, join, print in 5 steps',
      chapters: [
        { at: 0, label: 'Intro and splitting in 5 steps' },
        { at: 19, label: 'Smart splitting, labels and pins' },
        { at: 38, label: 'Bed layout and bar skirt' },
        { at: 51, label: 'Dot, 10 languages and privacy' },
        { at: 65, label: 'Price quote and all features' },
      ],
    },
    {
      id: 'VT2mjJMPj68', tab: 'What\'s new in v0.5', lang: 'en', uploadDate: '2026-10-31T14:34:14Z',
      title: 'v0.5: hand-sized pins, colored 3MF per bed',
      chapters: [
        { at: 0, label: 'Why a model splitter?' },
        { at: 13, label: 'What\'s new in v0.5' },
        { at: 20, label: 'The 5-step workflow' },
        { at: 49, label: 'Studio view and hand-sized pins' },
        { at: 65, label: 'View menu, shortcuts, focus mode' },
        { at: 77, label: 'Bed layout and 3MF export' },
        { at: 93, label: 'Bar skirt, Dot, 10 languages, privacy' },
        { at: 114, label: 'Price quote and link' },
      ],
    },
  ],
  shorts: [
    { id: 'lccoCLDSusY', title: 'Split a model that won\'t fit your printer in 5 steps (TR)' },
    { id: '3pn0P_-VOQ8', title: 'v0.5: size every pin by hand' },
  ],
  steps: [
    {
      key: 'prepare', title: 'Prepare', short: 'Load, repair and scale the model',
      body: 'Drag the STL file into the scene or open the sample model. The model is checked automatically; open edges and flipped faces are repaired. You set its size, orientation and fill in this step.',
      actions: [
        'Binary or ASCII STL; the mesh is repaired automatically',
        'Scale: type "850mm", "120%" or "1.5" on one axis and the others follow proportionally',
        'Rotation, simplification and hollowing (solid partitions are added at the cuts)',
        'X / Y / Z dimensions appear in the scene in the axis colors',
      ],
      tip: 'For best results use a closed (watertight) mesh. Thin details such as ears and noses can be separated into their own parts with "smart select & separate".',
      shot: 'prepare',
    },
    {
      key: 'plan', title: 'Pre-split', short: 'Pick the printer, plan the cuts',
      body: 'Pick your printer; the cut planes place themselves according to the build volume. You can drag the planes in the scene, cut along a freehand curve, and choose the joint template.',
      actions: [
        'Built-in profiles: Bambu Lab, Prusa, Creality, Elegoo, or a custom size',
        'Edge margin keeps cuts safely away from the limits of the build volume',
        'Cut optimization leaves no thin sliver parts',
        'Hover over a template card to preview the fit live',
      ],
      tip: 'Save your own printer with "Save as printer"; it takes one click to pick it on the next model.',
      shot: 'templates',
    },
    {
      key: 'split', title: 'Split', short: 'Parts in seconds',
      body: 'One click (or Enter) runs the split in the background with WebAssembly. Pin, dowel and magnet points follow the shape of the cut and are spaced across the thick regions.',
      actions: [
        'All geometry stays in the browser; the file never goes to a server',
        'Connectors are distributed along the cut, close to the thick regions',
        'A matching label is engraved on each cut face: 03-07',
        'Cuts that are too small or have no room for a pin are reported',
      ],
      tip: 'The result line summarizes parts, dowels and time; warnings such as "no room for a pin on 2 cuts" tell you where to add a connector by hand.',
      shot: 'explode',
    },
    {
      key: 'explode', title: 'Explode', short: 'Inspect, edit, download',
      body: 'Inspect the parts in the exploded view. Merge, delete or isolate parts; click a cut face to add a pin or dowel and size each one separately.',
      actions: [
        'Diameter, length, cylinder / pyramid, tip taper and clearance (v0.5)',
        '"Apply" regenerates only the two affected parts',
        'Dowels of different sizes are exported as separate STL / 3MF files',
        'Download as STL or single-color 3MF inside a ZIP',
      ],
      tip: 'Ctrl + click selects multiple parts, Del deletes, Ctrl + Z undoes. You can toggle labels (L) and colors (M).',
      shot: 'jointedit',
    },
    {
      key: 'print', title: 'Print', short: 'Place on the bed, add a skirt',
      body: 'Parts are placed on the print beds in their best-facing orientation. For filaments that warp, a bar skirt that follows the surface and mouse ears are added; each bed exports as its own STL or colored 3MF.',
      actions: [
        'Automatic best print face for each part (or pick one by hand)',
        'Several parts per bed, with a spacing setting between parts',
        '8 filament profiles: PLA, PETG, ABS, ASA, TPU, PA, PC, PLA-CF',
        'Colored 3MF per bed, parts in their print position (v0.5)',
      ],
      tip: 'Skirt bars are bent sideways and snapped off after printing; no supports are added, that is your slicer\'s job.',
      shot: 'skirt',
    },
  ],
  joints: [
    { kind: 'pyramid', name: 'Pyramid pin', size: '10 mm base', body: 'Printed on the part itself; its conical shape prints without supports and centers itself. The recommended default template.', best: 'General use, support-free printing' },
    { kind: 'cylinder', name: 'Cylinder pin', size: 'Ø6 × 8 mm', body: 'A cylinder pin embedded in one part with a socket in the mating part. Gives a tight, aligned fit; clearance can be set by hand in v0.5.', best: 'Precise alignment, flat cuts' },
    { kind: 'magnet', name: 'Neodymium magnet', size: 'Ø6 / Ø8 / Ø10 × 3 mm', buy: 'Neodymium disc magnets', body: 'Matching magnet pockets are opened on both cut faces. The parts join without glue and can be taken apart again.', best: 'Detachable models, helmets, costumes' },
    { kind: 'dowel', name: 'Wooden dowel', size: 'Ø6 / Ø8 × 30 mm', buy: 'Wooden dowels', body: 'Blind holes are drilled in both parts and a ready-made wooden dowel goes between them. With glue it gives the strongest joint.', best: 'Large, heavy parts' },
    { kind: 'dovetail', name: 'Dovetail', size: 'Along the cut', body: 'A widening tongue on one part slides sideways into the slot on the other and locks against pulling.', best: 'Load-bearing flat panels' },
    { kind: 'lap', name: 'Lap joint', size: 'Half the cut', body: 'The cuts are stepped so the parts overlap. Gives a wide glue surface and a flat outer face.', best: 'Plates, signs, flat surfaces' },
  ],
  shots: [
    shot('prepare', 1600, 1000, 'Prepare', 'The model under studio lighting, with cut planes and dimension labels in axis colors.'),
    shot('templates', 1920, 1080, 'Pre-split and templates', 'Printer profile, edge margin and joint templates with live preview.'),
    shot('explode', 1600, 1000, 'Exploded view', 'The model split with pins and dowels; the selected part is outlined.'),
    shot('jointedit', 1920, 1080, 'Editing pins / dowels', 'Click a cut face to add a pin; part list and matches.'),
    shot('labels', 1920, 1080, 'Numbered parts', 'Exploded view with labels engraved on the cut faces.'),
    shot('skirt', 1920, 1080, 'Bed and bar skirt', 'Parts placed on beds; skirt bars that follow the surface.'),
    shot('view-menu', 1600, 1000, 'View menu (V)', 'Show / hide, light, shadow, background and workspace settings.'),
    shot('lang-ar', 1920, 1080, '10 languages · right-to-left', 'Arabic interface; the layout flips right-to-left.'),
  ],
  release: {
    version: '0.5.0',
    date: 'October 31, 2026',
    items: [
      ['Studio view', 'Cinematic tone mapping, warm key light, cool fill and rim light; soft shadows on the floor and between parts. 3 light modes, 3 backgrounds.'],
      ['Hand-sized pins', 'Diameter, length, type, tip taper and clearance with a live cross-section preview. The marker snaps to the cut face.'],
      ['Colored 3MF per bed', 'Each print bed as its own 3MF, with parts in their print position. A single STL per bed if you prefer.'],
      ['View menu and focus mode', 'V shows / hides the panel, Dot, grid, dimensions and volume. P gives a full-width scene; drag the panel edge to widen it.'],
      ['Dimensions in the scene', 'X / Y / Z sizes directly on the model.'],
      ['A clearer wizard', 'Step 1/5 … 5/5, a green outline on the selected part, "About" and release notes from the version badge; the Print step is translated into 10 languages.'],
    ],
  },
  keys: [
    ['1', 'Top view'], ['2', 'Front view'], ['3', 'Side view'], ['4', 'Isometric view'],
    ['F', 'Fit to model'], ['G', 'Grid and ruler'], ['X', 'Section view'], ['W', 'Wireframe'],
    ['R', 'Rotate'], ['P', 'Hide panel / focus mode'], ['V', 'View menu'], ['Enter', 'Split'],
  ],
  faq: [
    ['Is it paid? Do I need an account?', 'No. Fixral 3D Splitter is free; no installation or account is needed. Open the link and start using it.'],
    ['Is my model uploaded to a server?', 'No. All geometry processing runs in your browser with WebAssembly; your file never leaves your computer.'],
    ['Which file formats does it support?', 'Binary or ASCII STL as input. As output: STL inside a ZIP, colored 3MF, STL / 3MF per bed, and a printable quote with an assembly guide (HTML).'],
    ['Which printers does it work with?', 'Bambu Lab, Prusa, Creality and Elegoo profiles come built in; for other printers, enter the X / Y / Z build volume and save your own profile.'],
    ['Can I use it on a phone or tablet?', 'Yes. The app works on computers, tablets and phones; in v0.5 the top bar fits laptop and phone screens.'],
    ['How do I join the parts?', 'It depends on the template: printed pins fit directly; for magnets and wooden dowels, the ready-made part size you need is written on the template card. The "03-07" label on the cut face shows which part goes where.'],
    ['How is the price quote calculated?', 'An estimated quote is generated from filament, print time, material, machine hours, assembly, prep and margin; it comes inside the ZIP as a printable file.'],
  ],
}

const DATA: Record<FxLocale, SplitterShowcaseData> = { tr: TR, en: EN }

/** Seçili dilin Splitter vitrin içeriği (bilinmeyen dil Türkçeye düşer) */
export const splitterShowcase = (L: FxLocale): SplitterShowcaseData => DATA[L] ?? TR
