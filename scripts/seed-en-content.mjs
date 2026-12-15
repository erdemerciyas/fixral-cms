/**
 * Tek seferlik / tekrar çalıştırılabilir: İngilizce (/en) içeriklerini veritabanına yazar.
 *   node scripts/seed-en-content.mjs          → yalnız boş EN alanlarını doldurur
 *   node scripts/seed-en-content.mjs --dry    → yazmadan ne yapılacağını gösterir
 *   node scripts/seed-en-content.mjs --skip-lang → dil kaydını (LanguageRow en) eklemez;
 *     EN kodu yayına alınmadan önce canlı dil seçicisinde bozuk seçenek çıkmasın diye
 * Panelde girilmiş EN içerik ezilmez (yalnız boş alanlar doldurulur).
 *  - LanguageRow 'en'
 *  - Haber gear-clash-caglar-geliyor → translations.en (demo / GitHub bağlantısı yok)
 *  - Portfolyo fixral-cnc → translations.en
 *  - Hizmetler → translations.en (katalog EN metinleri + açıklama çevirisi)
 *  - Sayfa ayarları → config.i18n (EN başlık/açıklama, TR + EN anahtar kelimeler)
 *  - Site ayarları → seoConfig.en (+ boşsa TR globalKeywords)
 *  - Footer → copyrightInfo.mainDescriptionEn / additionalTextEn, quickLinks[].titleEn
 *
 *   node scripts/seed-en-content.mjs --reposition
 *     Site konumlandırmasını (tersine mühendislik + yazılım + oyun + interaktif 3D) iki dilde
 *     ÜZERİNE YAZAR: site adı, slogan, seoConfig (TR + EN) ve sayfa açıklama/anahtar kelimeleri;
 *     'Yazılım ve Oyun Geliştirme' ile 'İnteraktif 3D' hizmetlerini yoksa ekler (varsa dokunmaz).
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { PrismaClient } from '@prisma/client'

const DRY = process.argv.includes('--dry')
const REPOSITION = process.argv.includes('--reposition')
const SKIP_LANG = process.argv.includes('--skip-lang')
const require = createRequire(import.meta.url)
const ts = require('typescript')
const prisma = new PrismaClient()
const log = (...a) => console.log(DRY ? '[dry]' : '', ...a)
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const empty = (v) => v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0)
/** Hedefte boş olan alanları kaynaktan doldurur */
const fillEmpty = (target, src) => {
  const out = { ...(isObj(target) ? target : {}) }
  for (const [k, v] of Object.entries(src)) if (empty(out[k])) out[k] = v
  return out
}

/* ---------- Katalog (src/content/fixral.ts) → hizmetlerin EN metinleri ---------- */
const src = fs.readFileSync(path.resolve('src/content/fixral.ts'), 'utf8')
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const mod = { exports: {} }
new Function('module', 'exports', 'require', js)(mod, mod.exports, require)
const { SERVICES } = mod.exports

const SERVICE_DESC_EN = {
  'tersine-muhendislik': '<p>Recreate the original CAD models of existing parts and products from their 3D scan data. Our reverse engineering process accurately rebuilds the digital designs of parts that are no longer manufactured, unavailable or in need of modification. We deliver reverse engineering solutions at every scale, from automotive spare parts to industrial machine components.</p>',
  'cad-3d-cizim': '<p>Turn your ideas into production-ready digital designs with professional CAD and 3D modeling services. Our team, experienced in mechanical design, industrial modeling, organic shapes and technical drawings, provides parametric or surface-based modeling suited to the requirements of your project.</p>',
  '3d-tarama': '<p>Create precise digital twins of physical objects with industrial 3D scanning technologies. Our high-resolution structured-light and laser-based scanning systems capture surfaces and geometric data with micron-level accuracy. We provide professional 3D digitization for a wide range of objects, from automotive parts and industrial components to historical artifacts and architectural structures.</p>',
  'otomotiv-elektronigi': '<p>Custom, vehicle-specific automotive technologies: standalone ECU applications, custom instrument clusters and vehicle dashboard systems, and CAN-bus and K-line communication solutions. For standalone ECUs we work with our solution partner Extreme ECU. For details, visit <a href="https://extremeecu.com" target="_blank" rel="noopener">extremeecu.com</a>.</p>',
  'cnc-cam': '<p>We develop software solutions tailored to the needs of your business or your own projects. We offer end-to-end software services covering web applications, mobile apps, desktop software, API integrations and automation systems. With modern technology stacks and agile methods, we take your project from idea to launch and design sustainable, scalable software architectures.</p>',
  '3d-baski': '<p>Professional 3D printing with FDM, from prototypes to small-batch production. Using materials such as PLA, PETG, ASA, ABS, nylon and TPU, we produce functional test parts and end-use products suited to the loads and temperatures the part will face. We also help repair and restore broken or worn plastic parts.</p>',
}

/* ---------- Gear Clash duyurusu (EN) ---------- */
const GC_IMG = 'https://res.cloudinary.com/dlgnbhq8l/image/upload/f_auto,q_auto,w_1200/fixral/software/gear-clash/wallpaper.png'
const NEWS_EN = {
  'gear-clash-caglar-geliyor': {
    title: 'Our new game Gear Clash: Ages is coming',
    excerpt: 'Gear Clash: Ages, our mobile strategy game that blends a gear-merging puzzle with auto battles, is coming soon to Android and the browser. 5 ages, 80 levels, 8 warrior roles.',
    metaDescription: "Gear Clash: Ages is FIXRAL's mobile strategy game of gear merging and auto battles. 5 ages, 80 levels; coming soon to Android and the web.",
    keywords: ['Gear Clash', 'Gear Clash Ages', 'mobile strategy game', 'merge game', 'auto battler', 'FIXRAL'],
    content: `<p>In the workshop we don't just measure and make parts; we also build software. This time it's a game: <strong>Gear Clash: Ages</strong>, our mobile strategy game that blends a gear-merging puzzle with auto battles. Coming soon to Android and the browser.</p>
<img src="${GC_IMG}" alt="Gear Clash: Ages wallpaper: warriors of five ages and the gear board" width="1200" height="800" />
<h2>How do you play?</h2>
<p>You place gears on the board, drop identical gears on top of each other to merge them, and turn the chain with the pulley. Every powered gear produces a warrior, and your army marches to the front to bring down the enemy fortress. Speed gears make their neighbours spin faster and coin gears produce gold; how you build your board decides the battle.</p>
<ul>
<li><strong>Build:</strong> place gears on the board.</li>
<li><strong>Merge:</strong> identical gears level up.</li>
<li><strong>Spin:</strong> the pulley powers the chain.</li>
<li><strong>Fight:</strong> your army marches on the fortress.</li>
</ul>
<h2>5 ages, from the Stone Age to the Future</h2>
<p>Stone Age, Ancient Age, Middle Ages, Industrial Age and Future. Each age has its own warriors, enemies, weapons and special powers: Ancestor Spirits, Thunderbolt of Zeus, Element Storm, Plasma Ring… 80 levels in total, each a five-stage fortress siege with bosses; clear the last age and endless mode unlocks.</p>
<h2>Highlights</h2>
<ul>
<li>8 warrior roles: soldier, archer, wrecker, mage, shaman, tamer, hunter and golem.</li>
<li>Seasons, day and night, and 15 natural disasters such as earthquakes, hurricanes, floods and meteors.</li>
<li>A rival that adapts to your army and your moves.</li>
<li>One-finger play, portrait or landscape on phones and tablets.</li>
<li>Turkish and English interface.</li>
</ul>
<h2>Videos</h2>
<ul>
<li><a href="https://www.youtube.com/shorts/kXXokvt9C9s" target="_blank" rel="noopener noreferrer">Merge the gears, build your army, conquer 5 ages</a></li>
<li><a href="https://www.youtube.com/shorts/ddQ7-ZNf4pc" target="_blank" rel="noopener noreferrer">5 ages, 80 levels, one gear board</a></li>
<li><a href="https://www.youtube.com/shorts/GjFS_X1esyc" target="_blank" rel="noopener noreferrer">Merge the gears, build your army</a></li>
</ul>
<h2>When?</h2>
<p>Gear Clash: Ages is coming soon as an Android app and an installable web version in the browser. For screenshots, videos and details, visit the <a href="/en/software/gear-clash">product page</a>.</p>`,
  },
}

/* ---------- Portfolyo (EN) ---------- */
const PORTFOLIO_EN = {
  'fixral-cnc': {
    title: 'FIXRAL CNC — Open-Source 3D-Printed DIY CNC Router',
    excerpt: 'A 500 × 500 mm desktop CNC router built from 2020 aluminium extrusion, induction-hardened rods, lead screws and 3D-printed parts. RS775 motor, ESP32 + GRBL/FluidNC control; STL, STEP and Fusion 360 files are open source.',
    metaDescription: 'FIXRAL CNC: an open-source, 3D-printed DIY CNC router. 500×500 mm bed, RS775 spindle, ESP32 GRBL/FluidNC; STL, STEP, Fusion 360 files and an assembly guide.',
    keywords: ['DIY CNC', '3D printed CNC', 'DIY CNC router', 'open source CNC', 'CNC STL files', 'Fusion 360 CNC', 'ESP32 CNC', 'GRBL', 'FluidNC', 'RS775 spindle', '2020 sigma profile CNC', 'wood CNC router'],
    description: `<p><strong>FIXRAL CNC</strong> is a desktop DIY CNC router built from 2020 aluminium extrusion, induction-hardened rods, lead screws and <strong>parts printed on a 3D printer</strong>. The whole design is open source: print-ready STLs, per-part STEP files, the full assembly STEP and the Fusion 360 archive are shared on <a href="https://github.com/fixral3d/Fixral-CNC" target="_blank" rel="noopener">GitHub</a>.</p>
<h3>One body, swappable adapters</h3>
<p>The printed parts are designed to fit whatever hardware you can find. Carriages and holders are printed once; only the small orange adapters change with the rod, bearing and screw size.</p>
<ul>
<li><strong>Three rod sets:</strong> Ø8 mm (LM8UU), Ø10 mm (LM10UU), Ø12 mm (LM12UU)</li>
<li><strong>Three screw sets:</strong> T8 (608 bearing), TR10 (6000 bearing), TR12 (6001 bearing)</li>
<li><strong>Motor:</strong> RS775 DC, 24 V, 15,000 rpm with ER11 extension</li>
<li><strong>Control:</strong> ESP32 D1 R32 + CNC Shield V3 and 4× DRV8825; GRBL_ESP32 or FluidNC, dual motors on the Y axis</li>
<li><strong>Support-free design:</strong> every part is a single body, ready in its print orientation; rounded corners, 45° top chamfer, 0.8 mm bottom chamfer</li>
</ul>
<h3>Technical specifications</h3>
<table>
<tbody>
<tr><th>Bed</th><td>500 × 500 × 9 mm (plywood or MDF)</td></tr>
<tr><th>Frame</th><td>2020 sigma profile: 2 × 500 mm and 5 × 460 mm</td></tr>
<tr><th>Axes</th><td>X, Y (dual motor), Z — NEMA 17 stepper motors and flexible couplings</td></tr>
<tr><th>Linear motion</th><td>Ø8 / Ø10 / Ø12 induction-hardened rods and LMxxUU bearings (12 pcs)</td></tr>
<tr><th>Lead screw</th><td>T8 / TR10 / TR12. Y: 2 × 400 mm, X: 425 mm, Z: 112 mm</td></tr>
<tr><th>Rod lengths</th><td>Y: 2 × 425 mm, X: 2 × 460 mm, Z: 2 × 140 mm</td></tr>
<tr><th>Motor</th><td>RS775 DC, 24 V, 15,000 rpm, Ø42 body, Ø5 shaft, ER11 extension</td></tr>
<tr><th>Electronics</th><td>ESP32 D1 R32, CNC Shield V3, 4 × DRV8825, 15 A MOSFET module, 24 V 15 A PSU (S‑360)</td></tr>
<tr><th>Fasteners</th><td>DIN 933 M5 bolts and DIN 934 nuts (a single 8 mm wrench), 2 × DIN 912 M4×6 for the motor</td></tr>
<tr><th>Safety</th><td>Ø16 power switch, Ø16 NC emergency stop, 4 mechanical limit switches</td></tr>
</tbody>
</table>
<h3>What to print?</h3>
<p>For one machine, print both common folders in full plus <strong>one rod set</strong> and <strong>one screw set</strong>: 29 designs, 62 parts in total. The <code>NNx_</code> prefix in the file name is the quantity to print.</p>
<ul>
<li><strong>Body and carriages (10):</strong> X carriage and its plate, spindle carriage, Z slide, RS775 motor holder, right/left Y rod and motor holders, corner bracket</li>
<li><strong>Electronics and accessories (17):</strong> electronics box and lid, 2 PSU brackets, MOSFET plate, 4 limit holders, 4 corner feet (+ 4 TPU pads)</li>
<li><strong>Rod set (27):</strong> fixed adapters L8 ×5, L13 ×2, L15 ×2, L20 ×2, L33 ×4; bearing adapter ×12</li>
<li><strong>Screw set (8):</strong> nut adapter ×4, end bearing adapter ×4</li>
</ul>
<p><strong>Print settings:</strong> PETG or ASA, 0.2 mm layers, 4 walls, 40% gyroid infill; 60% or more for the adapters. Foot pads in TPU. No supports needed; slice the files without rotating them.</p>
<h3>Assembly</h3>
<ol>
<li><strong>Frame and bed:</strong> join the extrusions at right angles, fit the corner bracket and the 4 feet with TPU pads, and place the bed.</li>
<li><strong>Y axis:</strong> push the nuts into their slots; fit L20 adapters on the rod holders and L8 adapters on the motor holders; install the 425 mm rods, motors, couplings and 400 mm screws.</li>
<li><strong>X gantry:</strong> 2 bearing adapters, one nut adapter and 2 × L33 on each carriage; slide the spindle carriage on before the 460 mm rods.</li>
<li><strong>Z and motor:</strong> bearing and nut adapters, 140 mm rods and the 112 mm screw; mount the RS775 to its holder with 2 × M4×6 and fit the ER11 extension.</li>
<li><strong>Electronics:</strong> PSU brackets and MOSFET plate, ESP32 + CNC Shield and 4 DRV8825, fan, power switch, emergency stop, PG7 cable glands and 4 limit switches.</li>
</ol>
<p>Renders for every step, a print/buy list that changes with your set selection, the wiring diagram, a bolt map and a first-run checklist are in the <a href="https://fixral3d.github.io/Fixral-CNC/Kurulum/kurulum_semasi.html" target="_blank" rel="noopener">interactive assembly guide</a>.</p>
<h3>Wiring and safety</h3>
<p><code>230 V AC → power switch → emergency stop (NC) → PSU 24 V 15 A</code>. The 24 V line feeds the CNC Shield V3 and the MOSFET module; the MOSFET module drives the RS775 with the ESP32's SpnEn/PWM signal. The motors connect to the X, Y1 → Y, Y2 → A (Y clone) and Z sockets.</p>
<ul>
<li>The AC side must be insulated and grounded; if you are not sure, have an electrician do this part.</li>
<li>Add an anti-parallel Schottky diode (SR560) and a 100 nF capacitor across the RS775 terminals, and a 10 A fuse on the 24 V line.</li>
<li>The 40 mm fan in the model is 12 V: use a 24→12 V step-down converter or a 24 V fan.</li>
</ul>
<h3>First run</h3>
<p>Before powering up, push each axis by hand from end to end and check that the gantry is square and the emergency stop works. Set the DRV8825 current, enter steps/mm (<strong>400 steps/mm</strong> with a T8 screw at 1/16 microstepping), test the limit switches and home the machine, then start the RS775 at low PWM.</p>
<h3>Design details</h3>
<ul>
<li>Corner radii were calculated separately for each corner and never touch bolt or washer seats.</li>
<li>The 45° top chamfer removes the need for supports; the 0.8 mm bottom chamfer eliminates elephant's foot.</li>
<li>A 1 mm decorative line on the large bodies; the FX logo is a 0.6 mm recess that can be filled with white and orange paint.</li>
<li>All 24 adapters have a 0.5 mm lead-in chamfer. Every hole is a Ø5.5 clearance hole, so no tapping is needed.</li>
</ul>
<h3>Files</h3>
<ul>
<li><strong>STL/</strong> — 45 STL files, ready in print orientation</li>
<li><strong>CAD/FIXRAL_CNC_Assembly.step</strong> — full assembly; opens in SolidWorks, Fusion, FreeCAD, Onshape and Inventor</li>
<li><strong>CAD/FIXRAL_CNC.f3d</strong> — Autodesk Fusion archive</li>
<li><strong>CAD/STEP/</strong> — 45 per-part STEP files for editing and remixing</li>
</ul>
<p>All files: <a href="https://github.com/fixral3d/Fixral-CNC" target="_blank" rel="noopener">github.com/fixral3d/Fixral-CNC</a></p>`,
  },
}

/* ---------- Sayfa ayarları (EN başlık/açıklama + iki dilde anahtar kelime) ---------- */
const PAGES = {
  home: {
    trDescription: 'Tersine mühendislikten oyun geliştirmeye: mühendislik, yazılım ve interaktif 3D projelerimizi keşfedin',
    en: { title: 'Home', description: 'From reverse engineering to game development: discover our engineering, software and interactive 3D work', keywords: ['reverse engineering', '3D scanning', 'game development', 'software development', 'interactive 3D', '3D projects', 'engineering studio', 'FIXRAL'] },
    tr: ['tersine mühendislik', '3D tarama', 'oyun geliştirme', 'yazılım geliştirme', 'interaktif 3D', '3D projeler', 'mühendislik stüdyosu', 'FIXRAL'],
  },
  services: {
    trDescription: 'Tersine mühendislik, 3D tarama, CAD, üretim ve elektronik hizmetlerimizi inceleyin',
    en: { title: 'Services', description: 'Explore our reverse engineering, 3D scanning, CAD, manufacturing and electronics services', keywords: ['engineering services', 'reverse engineering service', '3D scanning service', 'CAD modeling', '3D printing', 'CNC machining', 'PCB design', 'embedded systems', 'automotive technologies'] },
    tr: ['mühendislik hizmetleri', 'tersine mühendislik hizmeti', '3D tarama hizmeti', 'CAD modelleme', '3D baskı', 'CNC işleme', 'PCB tasarımı', 'gömülü sistemler', 'otomotiv teknolojileri'],
  },
  software: {
    trDescription: 'Kendi geliştirdiğimiz yazılımlar, oyunlar ve interaktif 3D araçlar: kurulum yok, tarayıcıda açın',
    en: { title: 'Software', description: 'Software, games and interactive 3D tools we build: no install, open them in your browser', keywords: ['software development', 'game development', 'mobile game', 'browser-based software', 'interactive 3D', 'WebGL', 'CAM software', 'CFD simulator', 'STL splitter', 'Gear Clash'] },
    tr: ['yazılım geliştirme', 'oyun geliştirme', 'mobil oyun', 'tarayıcı tabanlı yazılım', 'interaktif 3D', 'WebGL', 'CAM yazılımı', 'CFD simülatörü', 'STL bölücü', 'Gear Clash'],
  },
  portfolio: {
    trDescription: 'Mühendislik, yazılım, oyun ve 3D projelerimizi inceleyin',
    en: { title: 'Projects', description: 'See our engineering, software, game and 3D projects', keywords: ['engineering projects', 'reverse engineering projects', '3D projects', 'interactive projects', 'game projects', 'software projects', 'open source hardware', 'DIY CNC'] },
    tr: ['mühendislik projeleri', 'tersine mühendislik projeleri', '3D projeler', 'interaktif projeler', 'oyun projeleri', 'yazılım projeleri', 'açık kaynak donanım', 'DIY CNC'],
  },
  news: {
    en: { title: 'News', description: 'News on our engineering, software and game projects', keywords: ['FIXRAL news', 'announcements', 'new software', 'game news', 'Gear Clash'] },
    tr: ['FIXRAL haberleri', 'duyurular', 'yeni yazılımlar', 'oyun haberleri', 'Gear Clash'],
  },
  videos: {
    en: { title: 'Videos', description: 'Watch the videos on our YouTube channel', keywords: ['FIXRAL videos', '3D scanning videos', 'reverse engineering videos', 'game videos', 'YouTube'] },
    tr: ['FIXRAL videoları', '3D tarama videoları', 'tersine mühendislik videoları', 'oyun videoları', 'YouTube'],
  },
  contact: {
    trDescription: 'Tersine mühendislik, yazılım, oyun ya da interaktif 3D projeniz için bize ulaşın',
    en: { title: 'Contact', description: 'Get in touch about your reverse engineering, software, game or interactive 3D project', keywords: ['contact FIXRAL', 'request a quote', 'reverse engineering quote', 'game development quote', 'software development quote', 'interactive 3D project'] },
    tr: ['FIXRAL iletişim', 'teklif al', 'tersine mühendislik teklifi', 'oyun geliştirme teklifi', 'yazılım geliştirme teklifi', 'interaktif 3D proje'],
  },
}

// Site geneli SEO: kodda önerilen değerlerle (src/models/_factory.ts → seoDefaults) aynıdır
const SITE_TR = {
  siteName: 'FIXRAL',
  slogan: 'Tersine mühendislikten oyun geliştirmeye: 3D tarama, CAD, 3D baskı, CNC, yazılım, mobil oyun ve interaktif 3D projeler tek stüdyoda.',
  metaTitleSuffix: ' | Tersine Mühendislik, Yazılım, Oyun ve 3D Projeler',
  globalMetaDescription: 'Tersine mühendislik ve 3D taramadan yazılım, oyun geliştirme ve interaktif 3D projelere: FIXRAL fikri çalışan ürüne dönüştüren mühendislik stüdyosu.',
  globalKeywords: ['tersine mühendislik', '3D tarama', '3D tarama hizmeti', 'CAD modelleme', '3D modelleme', '3D model tasarımı', '3D baskı', 'CNC işleme', 'prototipleme', 'yedek parça üretimi', 'oyun geliştirme', 'mobil oyun geliştirme', 'indie oyun stüdyosu', 'yazılım geliştirme', 'web uygulaması geliştirme', 'tarayıcı tabanlı yazılım', 'interaktif 3D', 'interaktif web deneyimi', 'WebGL 3D', '3D görselleştirme', 'simülasyon yazılımı', 'CAD/CAM yazılımı', 'otomotiv teknolojileri', 'ECU çözümleri', 'PCB tasarımı', 'gömülü sistem'],
}
const SEO_EN = {
  slogan: 'From reverse engineering to game development: 3D scanning, CAD, 3D printing, CNC, software, mobile games and interactive 3D projects in one studio.',
  metaTitleSuffix: ' | Reverse Engineering, Software, Games and 3D Projects',
  globalMetaDescription: 'From reverse engineering and 3D scanning to software, game development and interactive 3D projects: FIXRAL is the engineering studio that turns ideas into working products.',
  globalKeywords: ['reverse engineering', '3D scanning', '3D scanning service', 'CAD modeling', '3D modeling', '3D model design', '3D printing', 'CNC machining', 'prototyping', 'spare part manufacturing', 'game development', 'mobile game development', 'indie game studio', 'software development', 'web application development', 'browser-based software', 'interactive 3D', 'interactive web experience', 'WebGL 3D', '3D visualization', 'simulation software', 'CAD/CAM software', 'automotive technologies', 'ECU solutions', 'PCB design', 'embedded systems'],
}
/* ---------- Yeni hizmetler: yazılım / oyun ve interaktif 3D (yalnız --reposition) ---------- */
const NEW_SERVICES = [
  {
    slug: 'yazilim-oyun-gelistirme', order: 9,
    fx: { enabled: true, discipline: 'tasarim', icon: 'gomulu', viz: 'dev', part: 'gear', files: ['Web', 'PWA', 'Android', 'Kaynak kod'], software: ['gear-clash', 'fixral-cfd-simulator', 'router-studio'] },
    tr: {
      title: 'Yazılım ve Oyun Geliştirme',
      excerpt: 'Tarayıcıda çalışan araçlar, web uygulamaları ve mobil oyunlar.',
      lede: 'Fikri çalışan bir yazılıma ya da oyuna çeviriyoruz. Mühendislik araçlarından web uygulamalarına, Android ve tarayıcıda oynanan mobil oyunlara kadar tasarımı, kodu ve yayını tek elden yürütüyoruz.',
      when: ['Atölyeniz ya da makineniz için özel bir araç gerekiyor', 'Kurulum gerektirmeyen, tarayıcıda çalışan bir web uygulaması istiyorsunuz', 'Mobil ya da tarayıcı oyunu fikriniz var', 'Mevcut bir aracın arayüzü ya da performansı iyileştirilecek'],
      flow: [['Keşif', 'Amaç, kullanıcı ve kapsam'], ['Prototip', 'Oynanabilir ya da tıklanabilir ilk sürüm'], ['Geliştirme', 'Kod, arayüz, test'], ['Yayın', 'Web, PWA ya da Android mağazası']],
      spec: [['Platform', 'Web · PWA · Android'], ['Arayüz', 'TR · EN ve diğer diller'], ['Teslim', 'Kaynak kod ve dokümantasyon'], ['Örnek', 'Gear Clash: Çağlar, Fixral CFD Simulator']],
      description: '<p>Kendi atölyemiz için yazdığımız araçlardan doğan bir hizmet: <strong>tarayıcıda çalışan mühendislik yazılımları</strong>, web uygulamaları ve <strong>mobil oyunlar</strong> geliştiriyoruz. Gear Clash: Çağlar oyunumuz, Fixral CFD Simulator ve Router Studio bu işlerden birkaçı. Fikir aşamasından yayına kadar tasarım, kod, test ve yayın sürecini birlikte yürütüyoruz.</p>',
      keywords: ['yazılım geliştirme', 'oyun geliştirme', 'mobil oyun geliştirme', 'web uygulaması geliştirme', 'tarayıcı tabanlı yazılım', 'PWA'],
    },
    en: {
      title: 'Software and Game Development',
      excerpt: 'Browser-based tools, web applications and mobile games.',
      lede: 'We turn an idea into working software or a game. From engineering tools to web applications and mobile games played on Android and in the browser, we handle design, code and release in one place.',
      when: ['You need a custom tool for your workshop or machine', 'You want a web application that runs in the browser with no install', 'You have an idea for a mobile or browser game', 'An existing tool needs a better interface or more performance'],
      flow: [['Discovery', 'Goal, users and scope'], ['Prototype', 'A first playable or clickable build'], ['Development', 'Code, interface, testing'], ['Release', 'Web, PWA or the Android store']],
      spec: [['Platform', 'Web · PWA · Android'], ['Interface', 'TR · EN and other languages'], ['Delivery', 'Source code and documentation'], ['Examples', 'Gear Clash: Ages, Fixral CFD Simulator']],
      description: '<p>A service born from the tools we write for our own workshop: we build <strong>browser-based engineering software</strong>, web applications and <strong>mobile games</strong>. Our game Gear Clash: Ages, Fixral CFD Simulator and Router Studio are a few examples. We run design, code, testing and release together with you, from idea to launch.</p>',
      keywords: ['software development', 'game development', 'mobile game development', 'web application development', 'browser-based software', 'PWA'],
    },
  },
  {
    slug: 'interaktif-3d', order: 10,
    fx: { enabled: true, discipline: 'tasarim', icon: 'cad', viz: 'wire', part: 'vase', files: ['WebGL', 'GLB', 'STL', 'Web'], software: ['fixral-3d-splitter', 'fixral-cfd-simulator'] },
    tr: {
      title: 'İnteraktif 3D ve Web Deneyimleri',
      excerpt: 'Tarayıcıda döndürülen 3D modeller, yapılandırıcılar ve görselleştirmeler.',
      lede: '3D modelleri ve teknik verileri tarayıcıda dokunulabilir hale getiriyoruz: döndürülen ürün modelleri, parça yapılandırıcılar, simülasyon görselleri ve WebGL tabanlı interaktif sayfalar.',
      when: ['Ürününüzü web sitesinde 3D olarak göstermek istiyorsunuz', 'Müşterinin seçenekleri kendisinin denediği bir yapılandırıcı gerekiyor', 'Teknik veriyi (akış, ölçüm, tarama) görsel olarak anlatmak istiyorsunuz', 'Fuar, sunum ya da eğitim için interaktif bir 3D içerik gerekiyor'],
      flow: [['Model', 'Tarama, CAD ya da sıfırdan 3D model'], ['Optimizasyon', 'Web için hafif GLB / doku'], ['Etkileşim', 'Döndürme, seçim, animasyon'], ['Yayın', 'Sitenize gömülen sayfa ya da bileşen']],
      spec: [['Teknoloji', 'WebGL · Three.js'], ['Model', 'GLB · glTF · STL'], ['Cihaz', 'Masaüstü ve mobil tarayıcı'], ['Örnek', 'Sitedeki 3D FX işareti, 3D Splitter']],
      description: '<p>Tarama ve CAD tarafındaki birikimimizi web ile birleştiriyoruz: <strong>interaktif 3D</strong> ürün gösterimleri, yapılandırıcılar ve teknik görselleştirmeler. Modeli web için hafifletiyor, döndürme, seçim ve animasyon gibi etkileşimleri ekliyor ve sitenize gömülebilir bir sayfa ya da bileşen olarak teslim ediyoruz.</p>',
      keywords: ['interaktif 3D', '3D web deneyimi', 'WebGL', 'Three.js', '3D ürün gösterimi', '3D yapılandırıcı', '3D görselleştirme'],
    },
    en: {
      title: 'Interactive 3D and Web Experiences',
      excerpt: '3D models you rotate in the browser, configurators and visualizations.',
      lede: 'We make 3D models and technical data hands-on in the browser: rotatable product models, part configurators, simulation visuals and WebGL-based interactive pages.',
      when: ['You want to show your product in 3D on your website', 'You need a configurator where customers try options themselves', 'You want to explain technical data (flow, measurement, scans) visually', 'You need interactive 3D content for a fair, presentation or training'],
      flow: [['Model', 'Scan, CAD or a 3D model from scratch'], ['Optimization', 'Lightweight GLB / textures for the web'], ['Interaction', 'Rotation, selection, animation'], ['Release', 'A page or component embedded in your site']],
      spec: [['Technology', 'WebGL · Three.js'], ['Model', 'GLB · glTF · STL'], ['Devices', 'Desktop and mobile browsers'], ['Examples', 'The 3D FX mark on this site, 3D Splitter']],
      description: '<p>We combine our scanning and CAD experience with the web: <strong>interactive 3D</strong> product showcases, configurators and technical visualizations. We optimize the model for the web, add interactions such as rotation, selection and animation, and deliver it as a page or component you can embed in your site.</p>',
      keywords: ['interactive 3D', '3D web experience', 'WebGL', 'Three.js', '3D product viewer', '3D configurator', '3D visualization'],
    },
  },
]

const QUICK_LINK_EN = { Anasayfa: 'Home', 'Ana Sayfa': 'Home', Hizmetler: 'Services', Projeler: 'Projects', 'İletişim': 'Contact', Haberler: 'News', Videolar: 'Videos', 'Yazılımlar': 'Software' }

async function main() {
  // 1) Dil kaydı
  const en = SKIP_LANG ? true : await prisma.languageRow.findUnique({ where: { code: 'en' } })
  if (!en) {
    log('LanguageRow en oluşturuluyor')
    if (!DRY) await prisma.languageRow.create({ data: { code: 'en', label: 'English', nativeLabel: 'English', flag: 'GB', isDefault: false, isActive: true, direction: 'ltr' } })
  } else if (en !== true && !en.isActive) {
    log('LanguageRow en etkinleştiriliyor')
    if (!DRY) await prisma.languageRow.update({ where: { code: 'en' }, data: { isActive: true } })
  }

  // 2) Haberler
  for (const [slug, t] of Object.entries(NEWS_EN)) {
    const row = await prisma.newsRow.findUnique({ where: { slug } })
    if (!row) { log('haber yok:', slug); continue }
    const tr = isObj(row.translations) ? row.translations : {}
    const next = { ...tr, en: fillEmpty(tr.en, t) }
    log('haber EN:', slug)
    if (!DRY) await prisma.newsRow.update({ where: { slug }, data: { translations: next } })
  }

  // 3) Portfolyo
  for (const [slug, t] of Object.entries(PORTFOLIO_EN)) {
    const row = await prisma.portfolioRow.findUnique({ where: { slug } })
    if (!row) { log('portfolyo yok:', slug); continue }
    const tr = isObj(row.translations) ? row.translations : {}
    log('portfolyo EN:', slug)
    if (!DRY) await prisma.portfolioRow.update({ where: { slug }, data: { translations: { ...tr, en: fillEmpty(tr.en, t) } } })
  }

  // 4) Hizmetler: katalog EN metinleri (+ açıklama çevirisi)
  for (const row of await prisma.serviceRow.findMany()) {
    const def = SERVICES.find((s) => s.slug === row.slug || s.dbSlugs.includes(row.slug))
    const tx = def?.text?.en
    if (!tx) { log('katalog EN yok, atlandı:', row.slug); continue }
    const src = { title: tx.name, excerpt: tx.short, lede: tx.lede, when: tx.when, flow: tx.flow, spec: tx.spec }
    if (SERVICE_DESC_EN[row.slug]) src.description = SERVICE_DESC_EN[row.slug]
    const tr = isObj(row.translations) ? row.translations : {}
    log('hizmet EN:', row.slug)
    if (!DRY) await prisma.serviceRow.update({ where: { id: row.id }, data: { translations: { ...tr, en: fillEmpty(tr.en, src) } } })
  }

  // 4b) Yeni hizmetler (yalnız --reposition; varsa dokunulmaz)
  if (REPOSITION) {
    for (const sv of NEW_SERVICES) {
      if (await prisma.serviceRow.findUnique({ where: { slug: sv.slug } })) { log('hizmet zaten var:', sv.slug); continue }
      log('yeni hizmet:', sv.slug)
      if (!DRY) await prisma.serviceRow.create({
        data: { title: sv.tr.title, slug: sv.slug, description: sv.tr.description, icon: sv.fx.icon, isActive: true, order: sv.order, translations: { _fx: sv.fx, tr: sv.tr, en: sv.en } },
      })
    }
  }

  // 5) Sayfa ayarları
  for (const [pageId, v] of Object.entries(PAGES)) {
    const row = await prisma.pageSettingRow.findUnique({ where: { pageId } })
    if (!row) { log('sayfa yok:', pageId); continue }
    const config = isObj(row.config) ? row.config : {}
    const i18n = isObj(config.i18n) ? config.i18n : {}
    const next = REPOSITION
      ? { ...config, i18n: { ...i18n, tr: { ...(isObj(i18n.tr) ? i18n.tr : {}), keywords: v.tr }, en: { ...(isObj(i18n.en) ? i18n.en : {}), ...v.en } } }
      : { ...config, i18n: { ...i18n, tr: fillEmpty(i18n.tr, { keywords: v.tr }), en: fillEmpty(i18n.en, v.en) } }
    const data = { config: next }
    if (REPOSITION && v.trDescription) data.description = v.trDescription
    log(REPOSITION ? 'sayfa (yeniden konumlandırma):' : 'sayfa i18n:', pageId)
    if (!DRY) await prisma.pageSettingRow.update({ where: { pageId }, data })
  }

  // 6) Site SEO
  const site = await prisma.siteSettingsRow.findFirst()
  if (site) {
    const seo = isObj(site.seoConfig) ? site.seoConfig : {}
    const { siteName, slogan, ...trSeo } = SITE_TR
    if (REPOSITION) {
      const next = { ...seo, ...trSeo, en: { ...(isObj(seo.en) ? seo.en : {}), ...SEO_EN } }
      log('site SEO (yeniden konumlandırma): ad, slogan, seoConfig TR + EN')
      if (!DRY) await prisma.siteSettingsRow.update({ where: { id: site.id }, data: { siteName, slogan, seoConfig: next } })
    } else {
      const next = { ...seo, en: fillEmpty(seo.en, SEO_EN) }
      if (empty(seo.globalKeywords)) next.globalKeywords = trSeo.globalKeywords
      log('site seoConfig.en')
      if (!DRY) await prisma.siteSettingsRow.update({ where: { id: site.id }, data: { seoConfig: next } })
    }
  }

  // 7) Footer
  const footer = await prisma.footerSettingsRow.findFirst()
  if (footer) {
    const ci = isObj(footer.copyrightInfo) ? footer.copyrightInfo : {}
    const copyrightInfo = fillEmpty(ci, {
      mainDescriptionEn: 'We bring your projects to life with innovative solutions in engineering and technology.',
      additionalTextEn: 'All rights reserved.',
    })
    const quickLinks = (Array.isArray(footer.quickLinks) ? footer.quickLinks : []).map((l) =>
      isObj(l) && empty(l.titleEn) && QUICK_LINK_EN[l.title] ? { ...l, titleEn: QUICK_LINK_EN[l.title] } : l,
    )
    log('footer EN')
    if (!DRY) await prisma.footerSettingsRow.update({ where: { id: footer.id }, data: { copyrightInfo, quickLinks } })
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
