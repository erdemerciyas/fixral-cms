/**
 * FIXRAL web içeriği (redesign 2026) — hizmet, disiplin, süreç, teslimat ve
 * yazılım kataloğu. Tasarımın yapısal verisi burada; kısa arayüz metinleri
 * `messages/tr.json` içindeki `fx.*` anahtarlarında.
 *
 * Hizmet görselleri ve uzun açıklamalar yönetim panelinden (ServiceRow) gelir:
 * katalogdaki `slug` ya da `dbSlugs` ile eşleşen aktif kayıt bulunursa kapak
 * görseli ve zengin metin hizmet detay sayfasında gösterilir.
 *
 * Yazılım bilgileri GitHub README'lerinden alınmıştır (Ekim 2026).
 */

export type FxLocale = 'tr' | 'en'
export type Localized<T> = Record<FxLocale, T>

/** Site Türkçe (varsayılan) ve İngilizce; bilinmeyen dil kodu Türkçeye düşer */
export const toFxLocale = (lang?: string | null): FxLocale => (lang === 'en' ? 'en' : 'tr')

/* ---------------------------------------------------------------- Disiplinler */

export type DisciplineId = 'muhendislik' | 'tasarim' | 'uretim'

export interface DisciplineDef {
  id: DisciplineId
  en: string
  services: ServiceKey[]
  text: Localized<{ name: string; body: string }>
}

/* ------------------------------------------------------------------ Hizmetler */

export type ServiceKey = 'tarama' | 'tersine' | 'otomotiv' | 'cad' | 'pcb' | 'gomulu' | 'baski' | 'cnc'
export type PartName = 'gear' | 'bracket' | 'pcb' | 'enclosure' | 'impeller' | 'vase'
export type VizMode = 'points' | 'wire' | 'dev' | 'solid' | 'print'

export interface ServiceText {
  name: string
  short: string
  lede: string
  when: string[]
  flow: [string, string][]
  spec: [string, string][]
}

export interface ServiceDef {
  key: ServiceKey
  slug: string
  /** Yönetim panelindeki eski hizmet kayıtlarının slug'ları (görsel/metin eşleştirme) */
  dbSlugs: string[]
  discipline: DisciplineId
  files: string[]
  viz: VizMode
  part: PartName
  software: SoftwareSlug[]
  text: Localized<ServiceText>
}

export const SERVICES: ServiceDef[] = [
  {
    key: 'tarama', slug: '3d-tarama', dbSlugs: ['3d-tarama', 'plastik-restorasyon'], discipline: 'muhendislik',
    files: ['STL', 'OBJ', 'PLY', 'PDF'], viz: 'points', part: 'gear', software: ['fixral-3d-splitter'],
    text: {
      tr: {
        name: '3D Tarama', short: 'Parçanın yüzeyini ölçülebilir bir nokta bulutuna çeviriyoruz.',
        lede: 'Elinizdeki parçayı yapılandırılmış ışıkla tarıyor, hizalanmış ve temizlenmiş bir yüzey modeli olarak teslim ediyoruz. Restorasyon, kalite kontrol ve tersine mühendislik buradan başlar.',
        when: ['Parçanın çizimi ya da CAD modeli yok', 'Üretilen parçayı orijinal modelle karşılaştırmak gerekiyor', 'Kırılmadan önce bir parçanın kaydını almak istiyorsunuz', 'Montaj boşluğu ya da gövde ölçüsü alınacak'],
        flow: [['Hazırlık', 'Yüzey matlaştırma, referans hedefleri'], ['Tarama', 'Çok açıdan çekim ve hizalama'], ['Temizlik', 'Gürültü ayıklama, delik kapatma'], ['Teslim', 'Mesh dosyası ve ölçüm raporu']],
        spec: [['Tarama çözünürlüğü', '20 µm'], ['Tolerans', '±0,05 mm'], ['Yüzey', 'Parlak yüzeyler matlaştırılır'], ['Çıktı', 'STL · OBJ · PLY · PDF rapor']],      },
      en: {
        name: '3D Scanning', short: 'We turn the surface of your part into a measurable point cloud.',
        lede: 'We scan your part with structured light and deliver it as an aligned, cleaned surface model. Restoration, quality control and reverse engineering all start here.',
        when: ['The part has no drawing or CAD model', 'You need to compare a manufactured part against the original model', 'You want to record a part before it breaks', 'An assembly gap or housing dimension needs to be measured'],
        flow: [['Prep', 'Surface matting, reference targets'], ['Scan', 'Multi-angle capture and alignment'], ['Cleanup', 'Noise removal, hole filling'], ['Delivery', 'Mesh file and measurement report']],
        spec: [['Scan resolution', '20 µm'], ['Tolerance', '±0.05 mm'], ['Surface', 'Glossy surfaces are matted'], ['Output', 'STL · OBJ · PLY · PDF report']],

      },
    },
  },
  {
    key: 'tersine', slug: 'tersine-muhendislik', dbSlugs: ['tersine-muhendislik', 'restorasyon-danismanlik'], discipline: 'muhendislik',
    files: ['STEP', 'IGES', 'Parasolid', 'DWG'], viz: 'wire', part: 'gear', software: ['fixral-cfd-simulator'],
    text: {
      tr: {
        name: 'Tersine Mühendislik', short: 'Taramadan düzenlenebilir, parametrik CAD modeline.',
        lede: 'Tarama verisini ya da kumpasla alınmış ölçüleri, ölçüleri değiştirilebilen parametrik bir modele çeviriyoruz. Modül, adım ve tolerans gibi tasarım niyetini yeniden kuruyoruz; yalnızca yüzeyi kopyalamıyoruz.',
        when: ['Üreticisi parçayı artık satmıyor', 'Kırık ya da aşınmış parçanın aslı yeniden çizilecek', 'Parçada iyileştirme yapılacak: daha kalın et, farklı malzeme', 'Kalıp ya da CNC için temiz katı model gerekiyor'],
        flow: [['Ölçüm', 'Tarama veya el ölçüsü'], ['Niyet', 'Simetri, modül, standart ölçüler'], ['Modelleme', 'Parametrik katı model'], ['Doğrulama', 'Sapma haritası ve teknik resim']],
        spec: [['Model tipi', 'Parametrik katı / yüzey'], ['Sapma kontrolü', 'Renkli sapma haritası'], ['Standart', 'ISO 2768-m varsayılan'], ['Çıktı', 'STEP · IGES · native']],      },
      en: {
        name: 'Reverse Engineering', short: 'From scan data to an editable, parametric CAD model.',
        lede: 'We turn scan data or caliper measurements into a parametric model whose dimensions you can change. We rebuild the design intent, such as module, pitch and tolerance, rather than just copying the surface.',
        when: ['The manufacturer no longer sells the part', 'A broken or worn part needs to be redrawn from the original', 'The part will be improved: thicker walls, a different material', 'A clean solid model is needed for a mold or CNC'],
        flow: [['Measure', 'Scan or hand measurement'], ['Intent', 'Symmetry, module, standard sizes'], ['Modeling', 'Parametric solid model'], ['Verify', 'Deviation map and technical drawing']],
        spec: [['Model type', 'Parametric solid / surface'], ['Deviation check', 'Color deviation map'], ['Standard', 'ISO 2768-m by default'], ['Output', 'STEP · IGES · native']],

      },
    },
  },
  {
    key: 'otomotiv', slug: 'otomotiv-elektronigi', dbSlugs: ['otomotiv-elektronigi', 'extreme-ecu-cozumleri', 'arac-restorasyon'], discipline: 'muhendislik',
    files: ['CAN log', 'PCB', 'Firmware', 'PDF'], viz: 'solid', part: 'enclosure', software: ['esp32-s3-obd2'],
    text: {
      tr: {
        name: 'Otomotiv Teknolojileri', short: 'Harici beyin, custom cluster, dashboard sistemleri ve CAN-bus / K-line çözümleri.',
        lede: 'Araca özel, custom işler yapıyoruz: harici beyin (standalone ECU) uygulamaları, custom gösterge (cluster) ve araç dashboard sistemleri, CAN-bus ve K-line iletişim çözümleri. Harici beyin tarafında çözüm ortağımız extremeecu.com ile çalışıyoruz.',
        when: ['Araca harici beyin (standalone ECU) kurulacak', 'Orijinal gösterge yerine custom cluster ya da dijital dashboard isteniyor', 'CAN-bus / K-line verisini okumak, çevirmek ya da araç içinde göstermek gerekiyor', 'Araca özel bir ölçüm ya da kontrol kartı gerekiyor'],
        flow: [['Analiz', 'Araç ve bağlantı yapısı'], ['İletişim', 'CAN-bus / K-line kayıt ve çözümleme'], ['Tasarım', 'Kart, ekran ve kutu'], ['Test', 'Araç üstünde doğrulama']],
        spec: [['Kapsam', 'Harici beyin · custom cluster · dashboard'], ['Protokol', 'CAN 2.0B · K-line · OBD-II · LIN'], ['Çözüm ortağı', 'extremeecu.com'], ['Çıktı', 'Kart + firmware + rapor']],      },
      en: {
        name: 'Automotive Technologies', short: 'Standalone ECUs, custom clusters, dashboard systems and CAN-bus / K-line solutions.',
        lede: 'We do vehicle-specific custom work: standalone ECU (external brain) installations, custom instrument clusters and vehicle dashboard systems, and CAN-bus and K-line communication solutions. For standalone ECUs we work with our solution partner extremeecu.com.',
        when: ['A standalone ECU will be installed in the vehicle', 'You want a custom cluster or digital dashboard instead of the original gauges', 'CAN-bus / K-line data must be read, translated or displayed in the vehicle', 'A vehicle-specific measurement or control board is needed'],
        flow: [['Analysis', 'Vehicle and wiring layout'], ['Communication', 'CAN-bus / K-line logging and decoding'], ['Design', 'Board, display and enclosure'], ['Test', 'Validation on the vehicle']],
        spec: [['Scope', 'Standalone ECU · custom cluster · dashboard'], ['Protocol', 'CAN 2.0B · K-line · OBD-II · LIN'], ['Solution partner', 'extremeecu.com'], ['Output', 'Board + firmware + report']],

      },
    },
  },
  {
    key: 'cad', slug: 'cad-3d-cizim', dbSlugs: ['cad-3d-cizim', '3d-modelleme-hizmetleri'], discipline: 'tasarim',
    files: ['STEP', 'DXF', 'DWG', 'PDF'], viz: 'wire', part: 'bracket', software: ['fixral-cfd-simulator'],
    text: {
      tr: {
        name: 'CAD ve 3D Çizim', short: 'Eskizden, fotoğraftan ya da ölçüden üretim çizimine.',
        lede: 'Kâğıttaki eskizi, ölçülü fotoğrafı ya da tarif edilen fikri üretilebilir bir 3D modele ve teknik resme çeviriyoruz. Baskı, CNC ya da kalıp; hangi yöntemle üretileceğini baştan hesaba katıyoruz.',
        when: ['Elinizde bir eskiz ya da fikir var, model yok', 'Fason atölye teknik resim istiyor', 'Mevcut modelde montaj sorunu çıktı', 'Ürün sunumu için temiz render gerekiyor'],
        flow: [['Brif', 'Ölçü, malzeme, adet'], ['Model', 'Parametrik 3D'], ['Resim', 'Ölçülendirme, tolerans'], ['Revizyon', 'İki tur düzeltme']],
        spec: [['Yazılım', 'Fusion 360 · SolidWorks'], ['Resim', 'ISO 128'], ['Toleranslar', 'Üretim yöntemine göre'], ['Çıktı', 'STEP · DXF · PDF']],      },
      en: {
        name: 'CAD and 3D Drawing', short: 'From a sketch, photo or measurement to a production drawing.',
        lede: 'We turn a paper sketch, a photo with dimensions or a described idea into a manufacturable 3D model and technical drawing. Whether it will be printed, machined or molded, we plan for the process from the start.',
        when: ['You have a sketch or an idea but no model', 'A contract shop wants a technical drawing', 'An existing model has an assembly problem', 'You need a clean render for a product presentation'],
        flow: [['Brief', 'Dimensions, material, quantity'], ['Model', 'Parametric 3D'], ['Drawing', 'Dimensioning, tolerances'], ['Revision', 'Two rounds of corrections']],
        spec: [['Software', 'Fusion 360 · SolidWorks'], ['Drawing', 'ISO 128'], ['Tolerances', 'Per manufacturing method'], ['Output', 'STEP · DXF · PDF']],

      },
    },
  },
  {
    key: 'pcb', slug: 'pcb-gerber', dbSlugs: ['pcb-gerber'], discipline: 'tasarim',
    files: ['Gerber', 'Excellon', 'BOM', 'CPL'], viz: 'solid', part: 'pcb', software: ['router-studio'],
    text: {
      tr: {
        name: 'PCB ve Gerber', short: 'Şemadan dizgiye hazır kart dosyalarına.',
        lede: 'Devre şemasını çiziyor, kartı yerleştirip yolluyor, üreticinin doğrudan kullanacağı Gerber, delik ve dizgi dosyalarını hazırlıyoruz. Eski bir kartı fotoğraf ve ölçüden yeniden çizmek de bu işin parçası.',
        when: ['Prototip devre breadboard\'dan karta geçecek', 'Arızalı ve muadili olmayan bir kart yeniden üretilecek', 'Mevcut kart küçültülecek ya da revize edilecek', 'Dizgi firması dosya seti istiyor'],
        flow: [['Şema', 'Devre ve parça seçimi'], ['Yerleşim', 'Kart ve katman planı'], ['Yollama', 'DRC kontrolü'], ['Çıktı', 'Gerber ve dizgi seti']],
        spec: [['Katman', '2 – 4 katman'], ['Kontrol', 'DRC + ERC'], ['Prototip', 'Router Studio ile frezeleme'], ['Çıktı', 'Gerber · BOM · CPL']],      },
      en: {
        name: 'PCB and Gerber', short: 'From schematic to assembly-ready board files.',
        lede: 'We draw the schematic, place and route the board, and prepare the Gerber, drill and assembly files your manufacturer can use directly. Redrawing an old board from photos and measurements is part of the job too.',
        when: ['A prototype circuit is moving from breadboard to a board', 'A faulty board with no replacement will be remanufactured', 'An existing board will be shrunk or revised', 'The assembly house wants a file set'],
        flow: [['Schematic', 'Circuit and part selection'], ['Layout', 'Board and layer plan'], ['Routing', 'DRC check'], ['Output', 'Gerber and assembly set']],
        spec: [['Layers', '2 – 4 layers'], ['Checks', 'DRC + ERC'], ['Prototype', 'Milling with Router Studio'], ['Output', 'Gerber · BOM · CPL']],

      },
    },
  },
  {
    key: 'gomulu', slug: 'gomulu-sistemler', dbSlugs: ['gomulu-sistemler'], discipline: 'tasarim',
    files: ['Firmware', 'Source', 'PCB', 'PDF'], viz: 'solid', part: 'pcb', software: ['esp32-s3-obd2'],
    text: {
      tr: {
        name: 'Gömülü Sistemler', short: 'ESP32 tabanlı kart, firmware ve dokunmatik ekran arayüzü.',
        lede: 'ESP32 üzerinde çalışan ölçüm, kontrol ve gösterge cihazları geliştiriyoruz: sensör okuma, dokunmatik ekran arayüzü, Wi-Fi / BLE ile veri aktarma. Açık kaynak OBD-II göstergemiz bu işin bir örneği. Kartı, kutusunu ve yazılımını birlikte teslim ediyoruz.',
        when: ['Bir makineye uzaktan izleme eklenecek', 'Sensör verisi toplanıp kaydedilecek', 'Basit bir PLC işi için düşük maliyetli kart gerekiyor', 'Prototip cihaz sahaya çıkacak'],
        flow: [['Gereksinim', 'Giriş, çıkış, güç'], ['Kart', 'ESP32 ve çevre birimleri'], ['Firmware', 'Sürücü ve uygulama'], ['Saha', 'Kurulum ve test']],
        spec: [['Çip', 'ESP32 · ESP32-S3 · C3'], ['Yazılım', 'ESP-IDF · LVGL · NimBLE'], ['Bağlantı', 'Wi-Fi · BLE · CAN · RS-485'], ['Arayüz', 'I²C · SPI · UART · ADC · dokunmatik ekran']],      },
      en: {
        name: 'Embedded Systems', short: 'ESP32-based boards, firmware and touchscreen interfaces.',
        lede: 'We build measurement, control and display devices on ESP32: sensor reading, touchscreen interfaces, and data transfer over Wi-Fi / BLE. Our open-source OBD-II gauge is one example. We deliver the board, enclosure and software together.',
        when: ['Remote monitoring will be added to a machine', 'Sensor data needs to be collected and logged', 'A low-cost board is needed for a simple PLC job', 'A prototype device is going into the field'],
        flow: [['Requirements', 'Inputs, outputs, power'], ['Board', 'ESP32 and peripherals'], ['Firmware', 'Drivers and application'], ['Field', 'Installation and testing']],
        spec: [['Chip', 'ESP32 · ESP32-S3 · C3'], ['Software', 'ESP-IDF · LVGL · NimBLE'], ['Connectivity', 'Wi-Fi · BLE · CAN · RS-485'], ['Interfaces', 'I²C · SPI · UART · ADC · touchscreen']],

      },
    },
  },
  {
    key: 'baski', slug: '3d-baski', dbSlugs: ['3d-baski', '3d-baski-hizmetleri', 'prototipleme-hizmetleri'], discipline: 'uretim',
    files: ['3MF', 'STL', 'PDF'], viz: 'print', part: 'impeller', software: ['fixral-3d-splitter'],
    text: {
      tr: {
        name: '3D Baskı', short: 'FDM baskı ile prototipten küçük seriye; plastik tamiri ve restorasyonu.',
        lede: 'Doğrulanmış modeli, parçanın göreceği yük ve ısıya uygun malzemeyle FDM yöntemiyle basıyoruz. Tablaya sığmayan modelleri kendi aracımız Fixral 3D Splitter ile pimli, numaralı parçalara bölüyor, ilk parçayı ölçüp seriye öyle geçiyoruz. Kırık ya da yıpranmış plastik parçaların tamiri ve restorasyonunda da destek veriyoruz.',
        when: ['Fonksiyonel prototip lazım', 'Kalıp açmaya değmeyecek 1 – 200 adetlik iş', 'Kırık plastik parçanın tamiri ya da restorasyonu', 'Fikstür, aparat ve atölye ekipmanı'],
        flow: [['Kontrol', 'Et kalınlığı, yön'], ['Dilimleme', 'Katman ve dolgu'], ['Baskı', 'İlk parça ölçümü'], ['Son işlem', 'Destek, zımpara, boya']],
        spec: [['Yöntem', 'FDM'], ['Malzeme', 'PLA · PETG · ASA · ABS · PA · TPU'], ['Büyük modeller', 'Fixral 3D Splitter ile bölme'], ['Katman', '0,1 – 0,3 mm']],      },
      en: {
        name: '3D Printing', short: 'FDM printing from prototype to small series; plastic repair and restoration.',
        lede: 'We print the verified model by FDM in a material suited to the load and heat the part will see. Models that do not fit the bed are split into pinned, numbered pieces with our own Fixral 3D Splitter, and we measure the first part before moving to the series. We also help with the repair and restoration of broken or worn plastic parts.',
        when: ['You need a functional prototype', 'A run of 1 – 200 parts that is not worth cutting a mold for', 'Repair or restoration of a broken plastic part', 'Fixtures, jigs and workshop equipment'],
        flow: [['Check', 'Wall thickness, orientation'], ['Slicing', 'Layers and infill'], ['Printing', 'First-part measurement'], ['Finishing', 'Supports, sanding, paint']],
        spec: [['Method', 'FDM'], ['Material', 'PLA · PETG · ASA · ABS · PA · TPU'], ['Large models', 'Split with Fixral 3D Splitter'], ['Layer height', '0.1 – 0.3 mm']],

      },
    },
  },
  {
    key: 'cnc', slug: 'cnc-cam', dbSlugs: ['cnc-cam', 'kurumsal-bireysel-yazilim'], discipline: 'uretim',
    files: ['G-code', 'CAM', 'Post', 'PDF'], viz: 'solid', part: 'bracket', software: ['router-studio'],
    text: {
      tr: {
        name: 'CNC ve CAM', short: 'Takım yolu, G-kodu, post-işlemci ve makine kurulumu.',
        lede: 'Freze ve router için takım yolu ve G-kodu hazırlıyor, makinenize uygun post-işlemci yazıyoruz. Küçük atölye makineleri için kendi geliştirdiğimiz Router Studio ile tasarımdan GRBL kontrolüne kadar her adımı tarayıcıdan yönetiyoruz.',
        when: ['Makine var, takım yolu hazırlayan yok', 'Hazır post-işlemci makinenizle uyumsuz', 'Aynı parça ailesi için hızlı program üretmek istiyorsunuz', 'Fikstür ve bağlama aparatı gerekiyor'],
        flow: [['Model', 'Bağlama ve sıfır noktası'], ['Strateji', 'Kaba ve finiş'], ['Simülasyon', 'Çarpışma kontrolü'], ['Kod', 'Post ve deneme']],
        spec: [['Makine', '3 eksen freze · router'], ['Kontrol', 'GRBL · Fanuc · Mach3 · LinuxCNC'], ['Yazılım', 'Router Studio · özel post-işlemci'], ['Çıktı', 'G-kodu + post + föy']],      },
      en: {
        name: 'CNC and CAM', short: 'Toolpaths, G-code, post-processors and machine setup.',
        lede: 'We prepare toolpaths and G-code for mills and routers, and write a post-processor that fits your machine. For small shop machines we use Router Studio, which we built ourselves, to manage every step from design to GRBL control in the browser.',
        when: ['You have the machine but no one to prepare toolpaths', 'An off-the-shelf post-processor does not work with your machine', 'You want to generate programs quickly for a family of parts', 'You need fixtures and clamping jigs'],
        flow: [['Model', 'Workholding and zero point'], ['Strategy', 'Roughing and finishing'], ['Simulation', 'Collision check'], ['Code', 'Post and dry run']],
        spec: [['Machine', '3-axis mill · router'], ['Control', 'GRBL · Fanuc · Mach3 · LinuxCNC'], ['Software', 'Router Studio · custom post-processor'], ['Output', 'G-code + post + setup sheet']],

      },
    },
  },
]

export const DISCIPLINES: DisciplineDef[] = [
  {
    id: 'muhendislik', en: 'ENGINEERING', services: ['tarama', 'tersine', 'otomotiv'],
    text: {
      tr: { name: 'Mühendislik', body: 'Var olan parçayı ölçer, verisini çıkarırız. Çizimi olmayan parçanın da bir ölçüsü vardır.' },
      en: { name: 'Engineering', body: 'We measure the part you already have and extract its data. A part without a drawing still has dimensions.' },
    },
  },
  {
    id: 'tasarim', en: 'DESIGN', services: ['cad', 'pcb', 'gomulu'],
    text: {
      tr: { name: 'Tasarım', body: 'Ölçüyü üretilebilir dosyaya çeviririz: parametrik model, devre kartı, gömülü yazılım.' },
      en: { name: 'Design', body: 'We turn dimensions into manufacturable files: parametric models, circuit boards, embedded software.' },
    },
  },
  {
    id: 'uretim', en: 'MANUFACTURE', services: ['baski', 'cnc'],
    text: {
      tr: { name: 'Üretim', body: 'Dosyayı parçaya çeviririz. Baskı ve talaşlı imalat aynı atölyede, aynı modelden.' },
      en: { name: 'Manufacture', body: 'We turn the file into a part. Printing and machining happen in the same shop, from the same model.' },
    },
  },
]

export const getService = (key: ServiceKey) => SERVICES.find((s) => s.key === key)!
export const getServiceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug || s.dbSlugs.includes(slug))

/* ---------------------------------------------------------------------- Süreç */

export interface ProcessStep { title: string; body: string; spec: [string, string][] }

export const PROCESS: Localized<ProcessStep[]> = {
  tr: [
    { title: 'Tara', body: 'Parça yapılandırılmış ışıkla, çok açıdan taranır. Her geçişte yüzey biraz daha noktaya dönüşür.', spec: [['Çözünürlük', '20 µm'], ['Veri', '≈ 2,4 M nokta'], ['Çıktı', 'PLY · STL']] },
    { title: 'Modelle', body: 'Nokta bulutu, ölçüleri değiştirilebilen parametrik bir katı modele çevrilir. Modül, adım, delik çapı yeniden kurulur.', spec: [['Yöntem', 'Parametrik katı'], ['Kenar', 'Özellik tabanlı'], ['Çıktı', 'STEP · IGES']] },
    { title: 'Doğrula', body: 'Model, taramanın üstüne bindirilir. Her nokta için sapma hesaplanır; tolerans dışı bölge kalmayana kadar model düzeltilir.', spec: [['Tolerans', '±0,05 mm'], ['Kontrol', 'Renkli sapma haritası'], ['Çıktı', 'PDF rapor']] },
    { title: 'Üret', body: 'Doğrulanan model baskıya ya da CNC\'ye gider. İlk parça ölçülür, seri ondan sonra başlar.', spec: [['Yöntem', 'FDM · CNC'], ['Katman', '0,1 mm'], ['Çıktı', 'Parça + ölçüm']] },
  ],
  en: [
    { title: 'Scan', body: 'The part is scanned from many angles with structured light. With every pass, more of the surface becomes points.', spec: [['Resolution', '20 µm'], ['Data', '≈ 2.4 M points'], ['Output', 'PLY · STL']] },
    { title: 'Model', body: 'The point cloud is converted into a parametric solid model whose dimensions can be changed. Module, pitch and hole diameter are rebuilt.', spec: [['Method', 'Parametric solid'], ['Edges', 'Feature-based'], ['Output', 'STEP · IGES']] },
    { title: 'Verify', body: 'The model is overlaid on the scan. Deviation is computed at every point, and the model is corrected until no region is out of tolerance.', spec: [['Tolerance', '±0.05 mm'], ['Check', 'Color deviation map'], ['Output', 'PDF report']] },
    { title: 'Make', body: 'The verified model goes to printing or CNC. The first part is measured; the series starts after that.', spec: [['Method', 'FDM · CNC'], ['Layer height', '0.1 mm'], ['Output', 'Part + measurements']] },
  ],
}

/* ------------------------------------------------------------------- Teslimat */

export const DELIVERABLES: Localized<[string, string][]> = {
  tr: [['STEP / IGES', 'Düzenlenebilir katı model'], ['STL / 3MF', 'Baskıya hazır ağ'], ['Gerber', 'Kart üretim seti'], ['G-kodu', 'Makineye özel program'], ['Firmware', 'Derlenmiş + kaynak kod'], ['PDF rapor', 'Ölçüm ve sapma tablosu']],
  en: [['STEP / IGES', 'Editable solid model'], ['STL / 3MF', 'Print-ready mesh'], ['Gerber', 'Board manufacturing set'], ['G-code', 'Machine-specific program'], ['Firmware', 'Compiled + source code'], ['PDF report', 'Measurement and deviation table']],
}

export type DocLine = ['c' | 'k' | 'n', string]
export interface SampleDoc { id: 'gcode' | 'bom' | 'report'; file: string; lines: DocLine[] }
export const SAMPLE_DOCS: Localized<SampleDoc[]> = {
  tr: [
  {
    id: 'gcode', file: 'fikstur.nc', lines: [
      ['c', '; FIXRAL · FX-0412 fikstür plakası · Al 6061'], ['c', '; T3 Ø6 mm karbür freze · 3 ağız'],
      ['k', 'G21 G90 G17'], ['k', 'G54'], ['k', 'M06 T03'], ['k', 'S12000 M03'],
      ['n', 'G00 X0.000 Y0.000 Z5.000'], ['n', 'G01 Z-1.500 F320'], ['n', 'G01 X120.000 Y0.000 F800'], ['n', 'G01 X120.000 Y45.000'],
      ['n', 'G02 X110.000 Y55.000 I-10.000 J0.000'], ['n', 'G01 X0.000 Y55.000'], ['n', 'G01 X0.000 Y0.000'], ['k', 'G00 Z25.000'], ['k', 'M05'], ['k', 'M30'],
    ],
  },
  {
    id: 'bom', file: 'obd2_bom.txt', lines: [
      ['c', '# FX-OBD2 · Waveshare ESP32-S3-Touch-LCD-2.1'], ['k', 'Blok      Parça              Not'],
      ['n', 'MCU       ESP32-S3           LX7 · 240 MHz'], ['n', 'Ekran     ST7701 · 480×480   RGB arayüz'], ['n', 'Dokunma   CST226SE           kapasitif'],
      ['n', 'IMU       QMI8658            6 eksen · I²C'], ['n', 'IO        TCA9554            buzzer EXIO8'], ['n', 'Bellek    16 MB flash        octal PSRAM'],
      ['n', 'Bağlantı  NimBLE → ELM327    ATSP0'], ['c', '# 17 PID · EMA filtre · LVGL 8.4'],
    ],
  },
  {
    id: 'report', file: 'olcum_raporu.pdf', lines: [
      ['c', '# Ölçüm raporu · FX-0388 ara dişli'], ['k', 'Özellik         Nominal   Ölçülen  Sapma'],
      ['n', 'Dış çap         Ø64.00    Ø63.97   -0.03'], ['n', 'Modül           2.00      2.00      0.00'], ['n', 'Diş sayısı      30        30        —'],
      ['n', 'Göbek deliği    Ø20.00    Ø20.02   +0.02'], ['n', 'Kama genişliği  6.00      6.01     +0.01'], ['n', 'Kalınlık        18.00     17.96    -0.04'],
      ['c', '# Sonuç: tüm ölçüler ±0,05 mm içinde'],
    ],
  },
  ],
  en: [
  {
    id: 'gcode', file: 'fixture_plate.nc', lines: [
      ['c', '; FIXRAL · FX-0412 fixture plate · Al 6061'], ['c', '; T3 Ø6 mm carbide end mill · 3 flute'],
      ['k', 'G21 G90 G17'], ['k', 'G54'], ['k', 'M06 T03'], ['k', 'S12000 M03'],
      ['n', 'G00 X0.000 Y0.000 Z5.000'], ['n', 'G01 Z-1.500 F320'], ['n', 'G01 X120.000 Y0.000 F800'], ['n', 'G01 X120.000 Y45.000'],
      ['n', 'G02 X110.000 Y55.000 I-10.000 J0.000'], ['n', 'G01 X0.000 Y55.000'], ['n', 'G01 X0.000 Y0.000'], ['k', 'G00 Z25.000'], ['k', 'M05'], ['k', 'M30'],
    ],
  },
  {
    id: 'bom', file: 'obd2_bom.txt', lines: [
      ['c', '# FX-OBD2 · Waveshare ESP32-S3-Touch-LCD-2.1'], ['k', 'Block     Part               Note'],
      ['n', 'MCU       ESP32-S3           LX7 · 240 MHz'], ['n', 'Display   ST7701 · 480×480   RGB interface'], ['n', 'Touch     CST226SE           capacitive'],
      ['n', 'IMU       QMI8658            6-axis · I²C'], ['n', 'IO        TCA9554            buzzer EXIO8'], ['n', 'Memory    16 MB flash        octal PSRAM'],
      ['n', 'Link      NimBLE → ELM327    ATSP0'], ['c', '# 17 PIDs · EMA filter · LVGL 8.4'],
    ],
  },
  {
    id: 'report', file: 'measurement_report.pdf', lines: [
      ['c', '# Measurement report · FX-0388 idler gear'], ['k', 'Feature         Nominal   Measured Deviation'],
      ['n', 'Outer diameter  Ø64.00    Ø63.97   -0.03'], ['n', 'Module          2.00      2.00      0.00'], ['n', 'Tooth count     30        30        —'],
      ['n', 'Bore diameter   Ø20.00    Ø20.02   +0.02'], ['n', 'Keyway width    6.00      6.01     +0.01'], ['n', 'Thickness       18.00     17.96    -0.04'],
      ['c', '# Result: all dimensions within ±0.05 mm'],
    ],
  },
  ],
}

/* ------------------------------------------------------------------ Yazılımlar */

export type SoftwareSlug = 'gear-clash' | 'fixral-3d-splitter' | 'router-studio' | 'fixral-cfd-simulator' | 'esp32-s3-obd2'
export type SoftwareViz = 'split' | 'toolpath' | 'flow' | 'gauge' | 'game'

/** [adres, Türkçe açıklama, İngilizce açıklama] — İngilizce boşsa Türkçesi gösterilir */
export type MediaItem = [string, string, string?]
export const mediaCaption = (item: MediaItem, L: FxLocale): string => (L === 'en' ? item[2] || item[1] : item[1]) || ''

/** Görsel içerik: kapak (manşet + kart), simge, paylaşım görseli, ekran görüntüleri, YouTube */
export interface SoftwareMedia {
  cover?: string
  icon?: string
  /** 1200 × 630 paylaşım (Open Graph) görseli */
  share?: string
  /** Duvar kağıdı / afiş: manşette büyük görsel, ürün sayfasında indirilebilir */
  wallpaper?: string
  /** [görsel adresi, açıklama (TR), açıklama (EN)] */
  gallery?: MediaItem[]
  /** [YouTube adresi ya da kimliği, başlık (TR), başlık (EN)] */
  videos?: MediaItem[]
}

export interface SoftwareText {
  /** Bu dildeki ürün adı (boşsa genel ad kullanılır), ör. Gear Clash: Ages */
  name?: string
  kicker: string
  status: string
  tagline: string
  lede: string
  chips: string[]
  facts: [string, string][]
  features: [string, string][]
  flow: [string, string][]
}

export interface SoftwareDef {
  slug: SoftwareSlug
  name: string
  version?: string
  viz: SoftwareViz
  url?: string
  repo: string
  services: ServiceKey[]
  /** Anasayfa manşetinde gösterilir (kapak görseli gerekir) */
  featured?: boolean
  media?: SoftwareMedia
  text: Localized<SoftwareText>
}

/** Cloudinary görsel adresine dönüşüm ekler (ör. 'f_auto,q_auto,w_1200'); dönüşümlü ya da başka adreslere dokunmaz */
export function cld(url: string, t: string): string {
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/)
  if (!m) return url
  const first = m[2].split('/')[0]
  return /^v\d+$/.test(first) || !/^[a-z]{1,3}_/.test(first) ? `${m[1]}${t}/${m[2]}` : url
}

/** Gear Clash görselleri: Cloudinary → fixral/software/gear-clash */
const GC = 'https://res.cloudinary.com/dlgnbhq8l/image/upload'
const gc = (id: string, t = 'f_auto,q_auto') => `${GC}/${t}/fixral/software/gear-clash/${id}`

export const SOFTWARE: SoftwareDef[] = [
  {
    slug: 'gear-clash', name: 'Gear Clash: Çağlar', viz: 'game',
    // Kaynak kod deposu sitede paylaşılmıyor (boş repo → GitHub düğmesi görünmez)
    repo: '',
    services: [],
    featured: true,
    media: {
      cover: gc('cover', 'f_auto,q_auto,w_1600'), icon: gc('icon', 'f_auto,q_auto,w_256'), share: gc('og.jpg', 'q_auto'),
      wallpaper: `${GC}/fixral/software/gear-clash/wallpaper.png`,
      gallery: [
        [gc('screen-menu'), 'Ana menü', 'Main menu'],
        [gc('screen-tas-devri'), 'Taş Devri · Ata Ruhları ve Çakmaktaşı Yağmuru', 'Stone Age · Ancestor Spirits and Flint Rain'],
        [gc('screen-antik-cag'), 'Antik Çağ · Zeus Yıldırımı', 'Ancient Age · Thunderbolt of Zeus'],
        [gc('screen-orta-cag'), 'Orta Çağ · Element Fırtınası', 'Middle Ages · Element Storm'],
        [gc('screen-sanayi-cagi'), 'Sanayi Çağı · kale kuşatması', 'Industrial Age · fortress siege'],
        [gc('screen-gelecek'), 'Gelecek · Plazma Halkası', 'Future · Plasma Ring'],
      ],
      videos: [
        ['https://www.youtube.com/shorts/kXXokvt9C9s', 'Çarkları birleştir, ordunu kur, 5 çağı fethet', 'Merge the gears, build your army, conquer 5 ages'],
        ['https://www.youtube.com/shorts/ddQ7-ZNf4pc', '5 çağ, 80 seviye, tek dişli tahtası', '5 ages, 80 levels, one gear board'],
        ['https://www.youtube.com/shorts/GjFS_X1esyc', 'Dişlileri birleştir, ordunu kur', 'Merge gears, build your army'],
      ],
    },
    text: {
      tr: {
        kicker: 'Mobil + web oyun · strateji', status: 'Web\'de oynanabilir · Android yakında', tagline: 'Dişlileri birleştir, orduyu kur, çağları fethet.',
        lede: 'Gear Clash: Çağlar, dişli birleştirme bulmacasını otomatik savaşla buluşturan mobil strateji oyunumuz. Dişlileri tahtaya yerleştirip birleştiriyor, kasnakla zinciri döndürüyorsunuz; güç alan her dişli bir savaşçı üretir ve ordunuz Taş Devri\'nden Gelecek\'e uzanan 5 çağ ve 80 seviye boyunca düşman kalesini yıkmaya yürür. Telefonda, tablette ve tarayıcıda; dikey ya da yatay oynanır.',
        chips: ['5 çağ · 80 seviye', '8 savaşçı rolü', 'Merge + auto-battler', 'Web\'de oyna · Android yakında', 'TR · EN'],
        facts: [
          ['Tür', 'Dişli birleştirme (merge) + otomatik savaş (auto-battler) strateji'],
          ['Platform', 'Web: tarayıcıda hemen oyna, kurulum yok (PWA) · Android: Google Play\'de çok yakında · telefon ve tablet, dikey + yatay'],
          ['İçerik', '5 çağ · 80 seviye · her seviye 5 bölümlük kale kuşatması · bosslar · son çağdan sonra sonsuz mod'],
          ['Motor', 'three.js · Vite · WebAudio ile kendi ses motoru · Capacitor (Android)'],
          ['Dil', 'Türkçe · English'],
          ['Kalite', 'Birim testleri ve mobil dikey / yatay uçtan uca testler; bot simülasyonuyla ölçülen seviye dengesi'],
        ],
        features: [
          ['Dişli tahtası', 'Tahtada sürükle-bırak; aynı dişliyi üstüne bırakınca birleşir ve seviye atlar. Yalnız motora bağlı zincire dişleri değen çarklar döner: hız dişlileri komşularını hızlandırır, para dişlileri altın üretir.'],
          ['Otomatik savaş', 'Güç alan her savaşçı dişlisi cepheye asker gönderir: asker, okçu, yıkıcı, büyücü, şaman, terbiyeci, avcı ve golem olmak üzere 8 rol. Ok Yağmuru, Zeus Yıldırımı, Element Fırtınası, Plazma Halkası gibi çağa özel güçlerle savaşın gidişini siz çevirirsiniz.'],
          ['5 çağ, 80 seviye', 'Taş Devri, Antik Çağ, Orta Çağ, Sanayi Çağı ve Gelecek. Her çağın kendi savaşçıları, düşmanları, silahları, haritası ve efektleri var; son bossu yenen sonsuz moda geçer.'],
          ['Bosslar ve taktik', 'Her 8 seviyede bir dev canavar ya da çağ komutanı. Saldırısı yere çizilen kırmızı uyarıyla önceden belli olur. Dalga istihbaratı hangi birliğinizin hangi düşmana etkili olduğunu söyler.'],
          ['Yaşayan dünya', 'Mevsimler, gece / gündüz ve deprem, kasırga, sel, meteor gibi 15 doğal afet. 3D zaman çizelgesi haritası çağdan çağa akarak açılır; rakip, ordunuza ve hamlelerinize göre kendini ayarlar.'],
          ['Mobil öncelikli', 'Tek parmakla oynanır. Cihaz kademeleri, LOD modeller ve önceden işlenmiş ses sayesinde giriş seviyesi telefonlarda da akıcı; tarayıcıda hemen oynanan web sürümü ve Google Play\'de çok yakında çıkacak Android uygulaması.'],
        ],
        flow: [['Kur', 'Dişlileri tahtaya yerleştir'], ['Birleştir', 'Aynı dişliler seviye atlar'], ['Döndür', 'Kasnak zinciri güçlendirir'], ['Savaş', 'Ordun kaleye yürür']],      },
      en: {
        name: 'Gear Clash: Ages',
        kicker: 'Mobile + web game · strategy', status: 'Playable on the web · Android coming soon', tagline: 'Merge gears, build an army, conquer the ages.',
        lede: 'Gear Clash: Ages is our mobile strategy game that pairs a gear-merging puzzle with auto-battles. You place and merge gears on the board and spin the chain with a pulley; every powered gear spawns a fighter, and your army marches to destroy the enemy fortress across 5 ages and 80 levels, from the Stone Age to the Future. It plays on phone, tablet and browser, in portrait or landscape.',
        chips: ['5 ages · 80 levels', '8 fighter roles', 'Merge + auto-battler', 'Play on web · Android soon', 'TR · EN'],
        facts: [
          ['Genre', 'Gear-merging + auto-battler strategy'],
          ['Platform', 'Web: play now in your browser, no install (PWA) · Android: coming soon to Google Play · phone and tablet, portrait + landscape'],
          ['Content', '5 ages · 80 levels · each level a 5-stage fortress siege · bosses · endless mode after the final age'],
          ['Engine', 'three.js · Vite · custom audio engine on WebAudio · Capacitor (Android)'],
          ['Language', 'Türkçe · English'],
          ['Quality', 'Unit tests and mobile portrait / landscape end-to-end tests; level balance measured with bot simulations'],
        ],
        features: [
          ['Gear board', 'Drag and drop on the board; dropping a gear onto an identical one merges them and levels up. Only gears touching the motor-driven chain spin: speed gears accelerate their neighbors, coin gears generate gold.'],
          ['Auto-battle', 'Every powered fighter gear sends units to the front: 8 roles, from soldier, archer, breaker and mage to shaman, tamer, hunter and golem. Era-specific powers such as Arrow Rain, Thunderbolt of Zeus, Element Storm and Plasma Ring let you turn the tide of battle.'],
          ['5 ages, 80 levels', 'Stone Age, Ancient Age, Middle Ages, Industrial Age and Future. Each age has its own fighters, enemies, weapons, map and effects; beat the final boss and you enter endless mode.'],
          ['Bosses and tactics', 'A giant beast or an age commander every 8 levels. Its attack is telegraphed by a red warning drawn on the ground. Wave intel tells you which of your units is effective against which enemy.'],
          ['A living world', 'Seasons, day / night and 15 natural disasters such as earthquakes, hurricanes, floods and meteors. The 3D timeline map unfolds from age to age; the opponent adapts to your army and your moves.'],
          ['Mobile first', 'Playable with one finger. Device tiers, LOD models and pre-rendered audio keep it smooth even on entry-level phones. Play the web version in your browser now; the Android app is coming soon to Google Play.'],
        ],
        flow: [['Build', 'Place gears on the board'], ['Merge', 'Identical gears level up'], ['Spin', 'The pulley powers the chain'], ['Fight', 'Your army marches on the fortress']],

      },
    },
  },
  {
    slug: 'fixral-3d-splitter', name: 'Fixral 3D Splitter', version: '0.5.0', viz: 'split',
    url: 'https://fixral3d.github.io/fixral-3d-splitter/', repo: 'https://github.com/fixral3d/fixral-3d-splitter',
    services: ['baski', 'tarama'],
    text: {
      tr: {
        kicker: '3D baskı · tarayıcıda', status: 'Canlı · ücretsiz', tagline: 'Büyük 3D modelleri yazıcınıza sığdırır.',
        lede: 'Tablaya sığmayan STL modeli yazıcı profilinize göre parçalara böler, kesitlere pim, kavela ya da mıknatıs yuvası ekler, parçaları numaralayıp tabla başına baskıya hazır dışa aktarır. CAD\'de saatler süren iş yaklaşık bir dakikada biter. Model hiçbir sunucuya yüklenmez; bütün geometri işlemleri tarayıcıda, WebAssembly ile yapılır.',
        chips: ['v0.5 · stüdyo görünüm', 'STL → renkli 3MF', '10 dil', 'Kurulum yok'],
        facts: [['Girdi', 'STL'], ['Çıktı', 'STL (ZIP) · tabla başına renkli 3MF ya da STL · teklif.html'], ['Yazıcı profili', 'Bambu Lab · Prusa · Creality · Elegoo · özel'], ['Arayüz', '10 dil · Arapça sağdan sola · sesli asistan Dot'], ['Platform', 'Bilgisayar, tablet, telefon']],
        features: [
          ['Otomatik bölme', 'Yazıcı profiline göre kesim; ince şerit bırakmayan kesim optimizasyonu. Kesit düzlemlerini sürükleyin ya da serbest eğriyle kesin.'],
          ['Kesiti izleyen bağlantılar', 'Piramit ya da silindir pim, Ø6 / Ø8 / Ø10 mıknatıs yuvası, ahşap kavela, kırlangıç kuyruğu ve bindirme; şablon kartında birleşme canlı önizlenir. Kesit yüzüne "03-07" gibi eş etiket kazınır: 03 numaralı parça 07\'ye takılır.'],
          ['Elle ölçülendirilen pimler', 'Her pim ve kavelanın çapı, boyu, tipi, uç inceltmesi ve boşluğu canlı kesit önizlemesiyle ayrı ayarlanır. Uygula yalnızca etkilenen iki parçayı yeniden üretir; farklı ölçülü kavelalar ayrı STL / 3MF olarak çıkar.'],
          ['Stüdyo görünüm', 'Sıcak ana ışık, soğuk dolgu ve kenar ışığı, yumuşak gölgeler, seçili parçada kontur. Görünüm menüsü (V), odak modu (P), sahnede X / Y / Z ölçüleri ve 12 klavye kısayolu.'],
          ['Model ve baskı hazırlığı', 'Mesh onarma, sadeleştirme, ölçek, döndürme, içini boşaltma, akıllı seçip ayırma. Parçalar en iyi yüzleriyle tablalara yerleşir; yüzeyi izleyen skirt, mouse ear ve 8 filament profili.'],
          ['Yerleşik teklif', 'Filament, baskı süresi, makine, montaj, hazırlık ve kâr payından maliyet hesabı; yazdırılabilir montaj kılavuzu.'],
        ],
        flow: [['Hazırla', 'STL\'i onar, ölçekle'], ['Ön böl', 'Yazıcı profiline göre'], ['Böl', 'Parçalar saniyeler içinde'], ['Parçala', 'Pim ekle, ölçülendir; ZIP / 3MF'], ['Bas', 'Tabla başına STL ya da 3MF']],      },
      en: {
        kicker: '3D printing · in the browser', status: 'Live · free', tagline: 'Fits large 3D models onto your printer.',
        lede: 'It splits an STL that does not fit the bed into pieces for your printer profile, adds pins, dowels or magnet pockets to the cut faces, numbers the parts and exports them ready to print, bed by bed. Work that takes hours in CAD finishes in about a minute. The model is never uploaded to a server; all geometry processing runs in your browser with WebAssembly.',
        chips: ['v0.5 · studio view', 'STL → colored 3MF', '10 languages', 'No install'],
        facts: [['Input', 'STL'], ['Output', 'STL (ZIP) · colored 3MF or STL per bed · printable quote (HTML)'], ['Printer profile', 'Bambu Lab · Prusa · Creality · Elegoo · custom'], ['Interface', '10 languages · Arabic right-to-left · voice assistant Dot'], ['Platform', 'Computer, tablet, phone']],
        features: [
          ['Automatic splitting', 'Cuts follow the printer profile, with cut optimization that avoids thin slivers. Drag the cut planes or cut along a freehand curve.'],
          ['Connectors that follow the cut', 'Pyramid or cylinder pins, Ø6 / Ø8 / Ø10 magnet pockets, wooden dowels, dovetails and lap joints; the template card previews the fit live. A matching label such as "03-07" is engraved on the cut face: part 03 plugs into 07.'],
          ['Hand-sized pins', 'Each pin and dowel gets its own diameter, length, type, tip taper and clearance, with a live cross-section preview. Apply regenerates only the two affected parts; dowels of different sizes come out as separate STL / 3MF files.'],
          ['Studio view', 'Warm key light, cool fill and rim light, soft shadows, an outline on the selected part. A view menu (V), focus mode (P), X / Y / Z dimensions in the scene and 12 keyboard shortcuts.'],
          ['Model and print prep', 'Mesh repair, simplification, scaling, rotation, hollowing, smart select and separate. Parts are placed on beds in their best-facing orientation; surface-following skirt, mouse ears and 8 filament profiles.'],
          ['Built-in quote', 'Cost calculation from filament, print time, machine, assembly, prep and margin; a printable assembly guide.'],
        ],
        flow: [['Prepare', 'Repair and scale the STL'], ['Pre-split', 'Per printer profile'], ['Split', 'Parts in seconds'], ['Explode', 'Add and size pins; ZIP / 3MF'], ['Print', 'STL or 3MF per bed']],

      },
    },
  },
  {
    slug: 'router-studio', name: 'Router Studio', version: '2.0.0', viz: 'toolpath',
    url: 'https://fixral3d.github.io/cnc-controller/', repo: 'https://github.com/fixral3d/cnc-controller',
    services: ['cnc', 'pcb'],
    text: {
      tr: {
        kicker: 'CNC · CAM · GRBL', status: 'Canlı · ücretsiz', tagline: 'Tarayıcıda CNC tasarım, CAM ve GRBL kontrolü.',
        lede: 'Çizimden G-koduna, G-kodundan makineye tek uygulama. Şekil ve yazıyla tasarlar, V-oyma, cep ve 3D oyma takım yollarını üretir, simülasyonda kontrol edip makinenizi Web Serial üzerinden GRBL ile sürersiniz. Oyma sınırı yok; dosyalarınız bilgisayarınızdan çıkmaz.',
        chips: ['GRBL', 'PCB frezeleme', 'TR · EN · DE'],
        facts: [['Girdi', 'STL · OBJ · 3MF · fotoğraf · DXF · SVG · Gerber'], ['Çıktı', 'G-kodu'], ['Kontrolcü', 'GRBL · Web Serial'], ['Tarayıcı', 'Makine kontrolü Chrome / Edge · indirme her tarayıcıda'], ['Örnek donanım', 'Arduino CNC Shield · 3018 router']],
        features: [
          ['Tasarım editörü', 'Şekiller, 6 yazı tipiyle metin, serbest çizim, nokta düzenleme, ofset; birleştir, çıkar, kesiştir.'],
          ['2D ve V-oyma', 'Düz taban temizlemeli V-oyma, V-inlay, dokulu cep, raster cep, rampalı dalış.'],
          ['3D oyma', 'Kaba işleme ve küresel uçla finiş, kalıp, parçayı serbest kesme.'],
          ['PCB frezeleme', 'Gerber ve Excellon girişi; izolasyon, delme ve köprülü dış kontur.'],
          ['Yerleşim ve üreticiler', 'Nesting, stoğu doldurma, döşeme. Kutu, dişli, labirent, petek, delik ızgarası, radyal dizi, dog-bone.'],
          ['Simülasyon ve kontrol', '3D simülasyon, jog, Z sıfır / prob, auto-level, ilerleme override, satırdan devam, makine profilleri.'],
        ],
        flow: [['Tasarla', 'Şekil, yazı, DXF / SVG'], ['Takım yolu', 'Cep, V-oyma, 3D'], ['Simüle et', '3D önizleme'], ['Kes', 'GRBL ile Web Serial']],      },
      en: {
        kicker: 'CNC · CAM · GRBL', status: 'Live · free', tagline: 'CNC design, CAM and GRBL control in the browser.',
        lede: 'One app from drawing to G-code and from G-code to machine. Design with shapes and text, generate V-carve, pocket and 3D carving toolpaths, check them in simulation, and drive your machine over Web Serial with GRBL. There is no carving limit, and your files never leave your computer.',
        chips: ['GRBL', 'PCB milling', 'TR · EN · DE'],
        facts: [['Input', 'STL · OBJ · 3MF · photo · DXF · SVG · Gerber'], ['Output', 'G-code'], ['Controller', 'GRBL · Web Serial'], ['Browser', 'Machine control in Chrome / Edge · download in any browser'], ['Sample hardware', 'Arduino CNC Shield · 3018 router']],
        features: [
          ['Design editor', 'Shapes, text with 6 fonts, freehand drawing, node editing, offset; union, subtract, intersect.'],
          ['2D and V-carve', 'V-carve with flat-bottom clearing, V-inlay, textured pocket, raster pocket, ramped plunge.'],
          ['3D carving', 'Roughing and ball-nose finishing, molds, free cut-out of the part.'],
          ['PCB milling', 'Gerber and Excellon input; isolation routing, drilling and outline with tabs.'],
          ['Layout and generators', 'Nesting, stock filling, tiling. Box, gear, maze, honeycomb, hole grid, radial array, dog-bone.'],
          ['Simulation and control', '3D simulation, jog, Z zero / probe, auto-level, feed override, resume from line, machine profiles.'],
        ],
        flow: [['Design', 'Shapes, text, DXF / SVG'], ['Toolpath', 'Pocket, V-carve, 3D'], ['Simulate', '3D preview'], ['Cut', 'Web Serial with GRBL']],

      },
    },
  },
  {
    slug: 'fixral-cfd-simulator', name: 'Fixral CFD Simulator', version: '0.4.0', viz: 'flow',
    url: 'https://fixral3d.github.io/fixral-cfd-simulator/', repo: 'https://github.com/fixral3d/fixral-cfd-simulator',
    services: ['cad', 'tersine'],
    text: {
      tr: {
        kicker: 'CFD · rüzgâr ve su tüneli', status: 'Canlı · ücretsiz', tagline: 'Tarayıcıda çalışan rüzgâr ve su tüneli.',
        lede: 'STL, OBJ, 3MF ya da STEP modelinizi yükleyin; hava ya da su akışında sürükleme ve kaldırma katsayılarını (Cd, Cl), kuvvetleri, basınç dağılımını, akım çizgilerini ve serbest yüzeyli suyu görün. Yeni v0.4 ile manifold, boru ve kanal gibi içi boş parçaların içinden geçen akış da çözülür: girişi işaretleyin, hangi porttan ne kadar akış çıktığını görün. Hesap WebGPU ile kendi cihazınızda yapılır; kurulum, hesap ya da dosya yükleme yok. Tasarımları ve eğilimleri karşılaştırmak için bir ön tasarım aracıdır, sertifikasyon için değildir.',
        chips: ['v0.4 · iç akış · port analizi', 'Hava + su', 'STEP / IGES', 'TR · EN · DE'],
        facts: [['Girdi', 'STL (ikili / ASCII) · OBJ · 3MF · STEP · IGES'], ['Analiz', 'Dış akış (rüzgâr / su tüneli) · iç akış · port analizi'], ['Çıktı', 'Cd · Cl · kuvvet · sürükleme gücü · port debisi, pay, basınç kaybı; PNG · CSV · JSON'], ['Çözücü', 'D3Q19 Lattice Boltzmann (düzenlenmiş BGK + Smagorinsky LES) · serbest yüzey için MLS-MPM, ~340 bin parçacık'], ['Hesap', 'WebGPU (WGSL) · desteklemeyen tarayıcıda Web Worker ile CPU'], ['Arayüz', 'Türkçe · English · Deutsch · asistan Vorti'], ['Tarayıcı', 'Chrome / Edge · Safari 26+ · Firefox 141+ (macOS 145+)']],
        features: [
          ['İç akış · port analizi', 'Emme manifoldu, boru dağıtıcı, hava kanalı, valf gövdesi ya da nozul gibi içi boş parçalarda iç hacim ve tüm açıklıklar otomatik bulunur. Girişi işaretleyin, kullanmadığınız portları kapatın, giriş hızını ya da debisini (L/s, m³/h, L/min, CFM) verin; port başına debi ve pay, eşit paydan sapma, basınç kaybı (K katsayısı) ve kütle dengesi ölçülür. Duman, akım çizgisi ve kesit görünümleri parça duvarlarının içinden izlenir.'],
          ['Model ve örnekler', 'STL, OBJ, 3MF, STEP ve IGES; STEP / IGES için OpenCascade yalnızca gerektiğinde yüklenir. Birim (mm, cm, m, inç), döndürme, hücum ve sapma açısı. Hazır örnekler: otomobil, Ahmed gövdesi, NACA 2412 kanat, silindir, küre, 44 mm küp.'],
          ['Hava ve su akışı', '3D Lattice Boltzmann (D3Q19), düzenlenmiş BGK ve Smagorinsky LES türbülans modeli; hız m/s, km/sa, mph, knot ya da ft/s, altı akış yönü. Suda kanal / havuz, dış akım ve tamamen batık olmak üzere üç mod; serbest yüzeyli su MLS-MPM parçacık çözücüsüyle hesaplanır, viskozite 0,5–10.000 mPa·s.'],
          ['Görselleştirme', 'Akım çizgileri, yüzey basıncı, yüzey hızı, boya / duman, partikül izleri ve kesit düzlemi; su yüzeyi için ayrı görünüm modları. Prob (I) bir noktadaki hızı, Cp\'yi ve basıncı okur.'],
          ['Canlı ölçüm ve sonuç', 'Adım, FPS, MLUPS, Cd, Re ve Cd geçmişi canlı izlenir. Dış akışta Cd, Cl, kuvvetler, sürükleme gücü, hız ve basınç aralıkları, suda kavitasyon riski ve Froude sayısı; iç akışta port debileri, dağılım düzgünlüğü ve yakınsama. Her sürüm 69 otomatik doğrulama testinden geçer.'],
          ['Asistan Vorti ve arayüz', 'Nokta matrisli asistan Vorti, 11 adımlık sihirbazla programı baştan sona anlatır. Arayüz Türkçe, İngilizce ve Almanca. Performans modları, ışık, gölge ve görünürlük ayarları (V); sonuçlar PNG, CSV ve JSON olarak iner.'],
        ],
        flow: [['Model', 'Dış ya da iç akış; dosya veya örnek'], ['Ortam', 'Hava ya da su, hız veya debi'], ['Simülasyon', 'Çözücüyü başlat, görünüm seç'], ['Sonuç', 'Cd, Cl, port debisi; PNG · CSV · JSON']],      },
      en: {
        kicker: 'CFD · wind and water tunnel', status: 'Live · free', tagline: 'A wind and water tunnel that runs in your browser.',
        lede: 'Load your STL, OBJ, 3MF or STEP model and see drag and lift coefficients (Cd, Cl), forces, pressure distribution, streamlines and free-surface water in air or water flow. New in v0.4, flow through hollow parts such as manifolds, pipes and ducts is solved too: mark the inlet and see how much flow leaves through which port. Computation runs on your own device with WebGPU; there is no installation, account or file upload. It is a preliminary design tool for comparing designs and trends, not for certification.',
        chips: ['v0.4 · internal flow · port analysis', 'Air + water', 'STEP / IGES', 'TR · EN · DE'],
        facts: [['Input', 'STL (binary / ASCII) · OBJ · 3MF · STEP · IGES'], ['Analysis', 'External flow (wind / water tunnel) · internal flow · port analysis'], ['Output', 'Cd · Cl · force · drag power · port flow rate, share, pressure loss; PNG · CSV · JSON'], ['Solver', 'D3Q19 Lattice Boltzmann (regularized BGK + Smagorinsky LES) · MLS-MPM for the free surface, ~340k particles'], ['Compute', 'WebGPU (WGSL) · CPU via Web Worker in browsers without support'], ['Interface', 'Türkçe · English · Deutsch · assistant Vorti'], ['Browser', 'Chrome / Edge · Safari 26+ · Firefox 141+ (macOS 145+)']],
        features: [
          ['Internal flow · port analysis', 'In hollow parts such as an intake manifold, pipe distributor, air duct, valve body or nozzle, the internal volume and all openings are found automatically. Mark the inlet, close the ports you do not use, and set the inlet velocity or flow rate (L/s, m³/h, L/min, CFM); flow rate and share per port, deviation from an even split, pressure loss (K coefficient) and mass balance are measured. Smoke, streamline and section views can be followed through the part walls.'],
          ['Models and examples', 'STL, OBJ, 3MF, STEP and IGES; OpenCascade loads only when needed for STEP / IGES. Units (mm, cm, m, inch), rotation, angle of attack and yaw. Built-in examples: car, Ahmed body, NACA 2412 wing, cylinder, sphere, 44 mm cube.'],
          ['Air and water flow', '3D Lattice Boltzmann (D3Q19), regularized BGK and the Smagorinsky LES turbulence model; speed in m/s, km/h, mph, knots or ft/s, six flow directions. Water has three modes: channel / pool, external flow and fully submerged; free-surface water is computed with the MLS-MPM particle solver, viscosity 0.5–10,000 mPa·s.'],
          ['Visualization', 'Streamlines, surface pressure, surface velocity, dye / smoke, particle trails and a section plane; separate view modes for the water surface. The probe (I) reads velocity, Cp and pressure at a point.'],
          ['Live metrics and results', 'Step, FPS, MLUPS, Cd, Re and the Cd history are tracked live. External flow gives Cd, Cl, forces, drag power, velocity and pressure ranges, and in water the cavitation risk and Froude number; internal flow gives port flow rates, distribution uniformity and convergence. Every release passes 69 automated validation tests.'],
          ['Assistant Vorti and interface', 'The dot-matrix assistant Vorti walks you through the program in an 11-step wizard. The interface is in Turkish, English and German. Performance modes, light, shadow and visibility settings (V); results download as PNG, CSV and JSON.'],
        ],
        flow: [['Model', 'External or internal flow; file or example'], ['Environment', 'Air or water, velocity or flow rate'], ['Simulation', 'Start the solver, pick a view'], ['Results', 'Cd, Cl, port flow; PNG · CSV · JSON']],

      },
    },
  },
  {
    slug: 'esp32-s3-obd2', name: 'ESP32-S3 OBD-II', viz: 'gauge',
    repo: 'https://github.com/erdemerciyas/ESP32-S3-OBD2',
    services: ['gomulu', 'otomotiv'],
    text: {
      tr: {
        kicker: 'Gömülü · otomotiv', status: 'Açık kaynak FIRMWARE', tagline: 'Aracın verisini yuvarlak bir ekranda canlı gösterir.',
        lede: 'ESP32-S3 tabanlı 2,1" yuvarlak dokunmatik ekran için firmware. Bluetooth LE ile ELM327 adaptörüne bağlanır, protokolü kendisi bulur, 17 PID\'i okuyup filtreler; devir, hız, su sıcaklığı ve akü gerilimini gösterge olarak çizer.',
        chips: ['ESP-IDF 5.3', 'LVGL 8.4', 'BLE · ELM327'],
        facts: [['Kart', 'Waveshare ESP32-S3-Touch-LCD-2.1'], ['Ekran', '480 × 480 yuvarlak · kapasitif dokunmatik'], ['Bağlantı', 'BLE (NimBLE) → ELM327 · ATSP0'], ['Veri', '17 PID · EMA filtre'], ['Sensör', 'QMI8658 6 eksen IMU']],
        features: [
          ['Ana gösterge', '270° yay üzerinde devir ya da hız; çift dokunuşla değişir. 9 segment vites ışığı ve kırmızı bölge.'],
          ['Canlı veri', '3 × 3 ızgarada dokuz PID. Her değerde EMA filtre ve sıçrama ayıklama.'],
          ['Off-road ekranı', 'IMU ile eğim, yalpa ve yön; jiroskop kalibrasyonu.'],
          ['Sıcaklık uyarısı', 'Su sıcaklığı kritik seviyeye çıkınca sesli uyarı.'],
          ['Ayarlar', 'Araç profilleri, birimler, otomatik bağlanma, gösterge kaynağı.'],
          ['PC simülatörü', 'Aynı arayüz kodu Visual Studio\'da çalışır; donanım olmadan tasarım.'],
        ],
        flow: [['Bağlan', 'BLE tarama, ELM327'], ['Bul', 'Protokol ve PID keşfi'], ['Oku', '17 PID, filtre'], ['Göster', '5 ekran, kaydırarak']],      },
      en: {
        kicker: 'Embedded · automotive', status: 'Open source FIRMWARE', tagline: 'Shows your vehicle\'s data live on a round display.',
        lede: 'Firmware for the ESP32-S3-based 2.1" round touchscreen. It connects to an ELM327 adapter over Bluetooth LE, detects the protocol on its own, reads and filters 17 PIDs, and draws RPM, speed, coolant temperature and battery voltage as gauges.',
        chips: ['ESP-IDF 5.3', 'LVGL 8.4', 'BLE · ELM327'],
        facts: [['Board', 'Waveshare ESP32-S3-Touch-LCD-2.1'], ['Display', '480 × 480 round · capacitive touch'], ['Connection', 'BLE (NimBLE) → ELM327 · ATSP0'], ['Data', '17 PIDs · EMA filter'], ['Sensor', 'QMI8658 6-axis IMU']],
        features: [
          ['Main gauge', 'RPM or speed on a 270° arc; double-tap to switch. 9-segment shift light and a red zone.'],
          ['Live data', 'Nine PIDs in a 3 × 3 grid. EMA filtering and spike rejection on every value.'],
          ['Off-road screen', 'Pitch, roll and heading from the IMU; gyroscope calibration.'],
          ['Temperature warning', 'An audible alert when coolant temperature reaches a critical level.'],
          ['Settings', 'Vehicle profiles, units, auto-connect, gauge source.'],
          ['PC simulator', 'The same UI code runs in Visual Studio; design without hardware.'],
        ],
        flow: [['Connect', 'BLE scan, ELM327'], ['Detect', 'Protocol and PID discovery'], ['Read', '17 PIDs, filtered'], ['Display', '5 screens, swipe']],

      },
    },
  },
]

export const getSoftware = (slug: string) => SOFTWARE.find((s) => s.slug === slug)

/* ----------------------------------------------------------------- Linkler */

export const fxPath = (lang: string, path = '') => `/${toFxLocale(lang)}${path}`
export const serviceHref = (lang: string, s: { slug: string }) => fxPath(lang, `/services/${s.slug}`)
export const softwareHref = (lang: string, s: { slug: string }) => fxPath(lang, `/software/${s.slug}`)
/** Haberler: Türkçede /tr/haberler, İngilizcede /en/news (proxy /en/news → [lang]/haberler) */
export const newsSegment = (lang?: string | null) => (toFxLocale(lang) === 'en' ? 'news' : 'haberler')
export const newsBase = (lang?: string | null) => `/${toFxLocale(lang)}/${newsSegment(lang)}`
/** Ürün adı: dile özel ad varsa o, yoksa genel ad */
export const softwareName = (s: { name: string; text: Partial<Localized<{ name?: string }>> }, L: FxLocale) => s.text[L]?.name?.trim() || s.name
