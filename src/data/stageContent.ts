export type Lang = 'id' | 'en';

/** Kunci ikon yang digambar manual di atas canvas tekstur 3D. */
export type IconKey = 'web' | 'erp' | 'app' | 'shop' | 'ai' | 'it';

export interface ServiceItem {
  /** kunci ikon untuk tekstur planet & kartu */
  k: IconKey;
  /** warna aksen dalam format heksadesimal angka (dipakai Three.js) */
  c: number;
  t: string;
  d: string;
  b: string[];
  f: string;
}

export interface FeatureItem {
  t: string;
  /** fungsi */
  f: string;
  /** nilai jual */
  s: string;
  /** manfaat untuk klien */
  m: string;
}

export interface ProductItem {
  c: number;
  t: string;
  d: string;
  b: string[];
}

export interface StepItem {
  t: string;
  d: string;
  /** hasil dari langkah ini */
  r: string;
}

export interface PageCopy {
  /** label tombol navigasi */
  nav: string;
  /** teks bantuan di bawah panggung */
  hint: string;
}

export interface UiCopy {
  brand: string;
  brandSuffix: string;
  cta: string;
  canvasLabel: string;
  preloader: string;
  prev: string;
  next: string;
  serviceEyebrow: string;
  serviceCta: string;
  bestFor: string;
  featureEyebrow: string;
  featureFn: string;
  featureSell: string;
  featureBenefit: string;
  productEyebrow: string;
  productCta: string;
  productNote: string;
  stepEyebrow: string;
  stepResult: string;
  stepNext: string;
  stepStart: string;
  heroEyebrow: string;
  heroLead: string;
  heroAccent: string;
  heroDesc: string;
  heroPrimary: string;
  heroSecondary: string;
  heroTags: string[];
  contactEyebrow: string;
  contactTitle: string;
  contactLead: string;
  contactLocations: string[];
  fieldName: string;
  fieldNamePlaceholder: string;
  fieldNeed: string;
  fieldNeedOther: string;
  fieldMessage: string;
  fieldMessagePlaceholder: string;
  contactSubmit: string;
  toastOpening: string;
  toastCopied: string;
  globeLabel: string;
  globeSub: string;
  globePin: string;
  langSwitch: string;
  menuLabel: string;
}

export interface StageCopy {
  pages: PageCopy[];
  ui: UiCopy;
  services: ServiceItem[];
  features: FeatureItem[];
  products: ProductItem[];
  steps: StepItem[];
}

export const SERVICE_COLORS = {
  web: 0x3fe0d0,
  erp: 0xffc15e,
  app: 0x8b7cff,
  shop: 0xff7a3d,
  ai: 0xff5d8f,
  it: 0xb6f061,
} as const;

/** Daftar aksen yang dipakai untuk fitur, langkah, dan serpihan 3D. */
export const ACCENTS = [0xff7a3d, 0xffc15e, 0x3fe0d0, 0x8b7cff, 0xff5d8f, 0xb6f061] as const;

/** Nomor WhatsApp format internasional. */
export const WA_NUMBER = '6283844575235';

/** Urutan panggung, dipakai juga untuk hash URL. */
export const PAGE_SLUGS = ['beranda', 'layanan', 'fitur', 'produk', 'proses', 'kontak'] as const;

/** Latar belakang & jarak kamera tiap panggung. */
export const PAGE_BG = [0x0e0c14, 0x0b1017, 0x140c10, 0x0b1411, 0x110f1c, 0x0a1118];
export const PAGE_CZ = [13, 12.5, 20.5, 12, 18, 14];
export const PAGE_SIDE: ('L' | 'R')[] = ['L', 'R', 'R', 'L', 'L', 'L'];

export const stageContent: Record<Lang, StageCopy> = {
  id: {
    pages: [
      {
        nav: 'Beranda',
        hint: 'Arahkan mouse ke planet · seret untuk memutar · klik untuk masuk',
      },
      {
        nav: 'Layanan',
        hint: 'Seret ke kiri-kanan atau gunakan ← → · klik kartu untuk memilih',
      },
      {
        nav: 'Fitur',
        hint: 'Arahkan mouse ke modul · klik untuk membaca · ← → untuk berganti',
      },
      {
        nav: 'Produk',
        hint: 'Seret meja putar · klik perangkat untuk melihat contoh',
      },
      {
        nav: 'Proses',
        hint: 'Seret atau scroll untuk berjalan di jalur · klik tiang untuk melompat',
      },
      {
        nav: 'Kontak',
        hint: 'Seret bola dunia · isi form di samping',
      },
    ],
    ui: {
      brand: 'bren',
      brandSuffix: '.digital',
      cta: 'Konsultasi Gratis',
      canvasLabel: 'Pemandangan 3D interaktif',
      preloader: 'BREN DIGITAL',
      prev: 'Sebelumnya',
      next: 'Berikutnya',
      serviceEyebrow: 'Layanan',
      serviceCta: 'Konsultasikan',
      bestFor: 'Cocok untuk',
      featureEyebrow: 'Fitur',
      featureFn: 'Fungsi',
      featureSell: 'Nilai jual',
      featureBenefit: 'Manfaat untuk klien',
      productEyebrow: 'Contoh produk',
      productCta: 'Minta demo',
      productNote: 'Tampilan layar adalah ilustrasi contoh.',
      stepEyebrow: 'Langkah',
      stepResult: 'Hasil',
      stepNext: 'Langkah berikutnya',
      stepStart: 'Mulai konsultasi',
      heroEyebrow: 'Software House & IT Consultant',
      heroLead: 'Solusi digital yang ',
      heroAccent: 'terasa nyata.',
      heroDesc:
        'Website, sistem ERP, aplikasi, e-commerce, hingga otomatisasi AI. Dirancang dan dibangun dari Tanjungpinang dan Batam, Kepulauan Riau, untuk bisnis yang ingin tumbuh.',
      heroPrimary: 'Jelajahi Layanan',
      heroSecondary: 'Lihat Fitur',
      heroTags: ['Website', 'ERP', 'Aplikasi', 'E-Commerce', 'AI', 'Konsultasi IT'],
      contactEyebrow: 'Kontak',
      contactTitle: 'Ceritakan kebutuhan Anda',
      contactLead: 'Konsultasi awal gratis. Pesan Anda dikirim lewat WhatsApp.',
      contactLocations: ['Tanjungpinang', 'Batam', 'Kepulauan Riau'],
      fieldName: 'Nama',
      fieldNamePlaceholder: 'Nama Anda',
      fieldNeed: 'Kebutuhan',
      fieldNeedOther: 'Lainnya / belum tahu',
      fieldMessage: 'Pesan',
      fieldMessagePlaceholder: 'Ceritakan singkat tentang bisnis dan target Anda',
      contactSubmit: 'Kirim via WhatsApp',
      toastOpening: 'Membuka WhatsApp…',
      toastCopied: 'Pesan disalin. Nomor WhatsApp belum diatur.',
      globeLabel: 'BREN Digital',
      globeSub: 'Tanjungpinang · Batam · Kepri',
      globePin: 'Kepulauan Riau',
      langSwitch: 'Ganti bahasa',
      menuLabel: 'Buka menu',
    },
    services: [
      {
        k: 'web',
        c: SERVICE_COLORS.web,
        t: 'Website Profesional',
        d: 'Website perusahaan yang cepat, rapi, dan membangun kepercayaan calon klien sejak kunjungan pertama.',
        b: [
          'Desain responsif untuk semua perangkat',
          'Performa cepat dan SEO dasar',
          'Mudah dikelola tanpa keahlian teknis',
        ],
        f: 'perusahaan, klinik, sekolah, dan UMKM yang ingin tampil kredibel.',
      },
      {
        k: 'erp',
        c: SERVICE_COLORS.erp,
        t: 'Sistem ERP Custom',
        d: 'Satukan keuangan, stok, penjualan, SDM, dan laporan dalam satu sistem yang mengikuti alur kerja perusahaan Anda.',
        b: [
          'Modul disesuaikan dengan proses bisnis',
          'Laporan real-time untuk keputusan cepat',
          'Hak akses per peran dan per cabang',
        ],
        f: 'bisnis yang operasionalnya masih tersebar di banyak file dan aplikasi.',
      },
      {
        k: 'app',
        c: SERVICE_COLORS.app,
        t: 'Aplikasi Web & Mobile',
        d: 'Aplikasi khusus untuk operasional, layanan pelanggan, atau produk digital baru milik Anda.',
        b: [
          'Dashboard dan portal pelanggan',
          'Integrasi dengan sistem yang sudah ada',
          'Dibangun agar mudah dikembangkan',
        ],
        f: 'perusahaan yang punya proses unik dan butuh solusi yang pas.',
      },
      {
        k: 'shop',
        c: SERVICE_COLORS.shop,
        t: 'E-Commerce & Toko Online',
        d: 'Toko online siap berjualan: katalog, keranjang, pembayaran, dan pengelolaan pesanan dalam satu tempat.',
        b: [
          'Katalog dan checkout yang ringkas',
          'Integrasi berbagai metode pembayaran',
          'Pengelolaan stok dan pesanan terpusat',
        ],
        f: 'UMKM dan brand yang ingin menjual online secara mandiri.',
      },
      {
        k: 'ai',
        c: SERVICE_COLORS.ai,
        t: 'AI & Automation',
        d: 'Chatbot, otomatisasi dokumen, dan pengolahan data supaya tim fokus pada pekerjaan yang bernilai.',
        b: [
          'Chatbot untuk pertanyaan pelanggan',
          'Otomatisasi laporan dan tugas berulang',
          'Ringkasan data yang mudah dibaca',
        ],
        f: 'tim yang banyak menghabiskan waktu pada pekerjaan administratif berulang.',
      },
      {
        k: 'it',
        c: SERVICE_COLORS.it,
        t: 'Konsultasi IT',
        d: 'Pendampingan transformasi digital: audit sistem, perencanaan, sampai pemilihan teknologi yang tepat.',
        b: [
          'Audit sistem dan peta jalan digital',
          'Pemilihan teknologi sesuai anggaran',
          'Pendampingan sampai implementasi',
        ],
        f: 'pemilik bisnis yang ingin mulai digitalisasi tapi belum tahu dari mana.',
      },
    ],
    features: [
      {
        t: 'Desain Responsif',
        f: 'Tampilan menyesuaikan HP, tablet, dan desktop secara otomatis.',
        s: 'Satu website untuk semua perangkat.',
        m: 'Calon klien nyaman membuka dari mana saja, kapan saja.',
      },
      {
        t: 'Animasi & Interaksi 3D',
        f: 'Elemen bergerak mengikuti mouse, sentuhan, dan scroll.',
        s: 'Kesan modern yang mudah diingat.',
        m: 'Brand terlihat profesional dan pengunjung bertahan lebih lama.',
      },
      {
        t: 'Dashboard Real-time',
        f: 'Memantau penjualan, stok, dan kinerja tim dalam satu layar.',
        s: 'Angka penting tampil saat itu juga.',
        m: 'Keputusan bisnis berbasis data, bukan perkiraan.',
      },
      {
        t: 'Manajemen Hak Akses',
        f: 'Mengatur siapa boleh melihat dan mengubah data apa.',
        s: 'Peran dan izin yang fleksibel per pengguna.',
        m: 'Data lebih aman dan tanggung jawab tiap orang jelas.',
      },
      {
        t: 'Integrasi Pembayaran',
        f: 'Menerima pembayaran online lewat berbagai metode.',
        s: 'Checkout mulus tanpa pindah-pindah aplikasi.',
        m: 'Pelanggan mudah membayar dan pencatatan lebih cepat.',
      },
      {
        t: 'Notifikasi Otomatis',
        f: 'Mengirim pesan otomatis untuk pesanan, tagihan, dan pengingat.',
        s: 'Komunikasi berjalan tanpa dikerjakan manual.',
        m: 'Admin hemat waktu dan pelanggan selalu terinformasi.',
      },
      {
        t: 'Laporan & Ekspor',
        f: 'Menyusun laporan dan mengunduhnya ke PDF atau Excel.',
        s: 'Laporan siap pakai dalam beberapa klik.',
        m: 'Rapat, audit, dan evaluasi jadi lebih mudah disiapkan.',
      },
      {
        t: 'Chatbot & Asisten AI',
        f: 'Menjawab pertanyaan umum pelanggan sepanjang hari.',
        s: 'Layanan tetap responsif di luar jam kerja.',
        m: 'Respon lebih cepat tanpa menambah beban tim.',
      },
      {
        t: 'SEO & Kecepatan',
        f: 'Struktur halaman dan performa yang ramah mesin pencari.',
        s: 'Website cepat dan mudah ditemukan.',
        m: 'Peluang dikenal calon klien baru lebih besar.',
      },
      {
        t: 'Dukungan & Pemeliharaan',
        f: 'Pembaruan, pencadangan, dan bantuan teknis berkelanjutan.',
        s: 'Ada tim yang mendampingi setelah peluncuran.',
        m: 'Sistem tetap stabil dan Anda tenang menjalankan bisnis.',
      },
    ],
    products: [
      {
        c: 0xff7a3d,
        t: 'Dashboard ERP',
        d: 'Pusat kendali bisnis: penjualan, stok, keuangan, dan laporan terangkum dalam satu dashboard yang mudah dibaca.',
        b: [
          'Ringkasan angka penting secara real-time',
          'Modul stok, penjualan, dan keuangan terhubung',
          'Akses berbeda untuk setiap peran',
        ],
      },
      {
        c: 0xffc15e,
        t: 'Toko Online',
        d: 'Etalase digital yang rapi: pelanggan memilih produk, memasukkan keranjang, dan membayar dengan nyaman.',
        b: [
          'Katalog produk dan promo yang menarik',
          'Keranjang dan checkout yang ringkas',
          'Pesanan masuk langsung ke sistem',
        ],
      },
      {
        c: 0x8b7cff,
        t: 'Aplikasi Mobile',
        d: 'Aplikasi di genggaman pelanggan atau tim lapangan: cek status, terima notifikasi, dan lakukan transaksi.',
        b: [
          'Tampilan sederhana dan cepat',
          'Notifikasi otomatis untuk pengguna',
          'Terhubung dengan sistem pusat',
        ],
      },
      {
        c: 0x3fe0d0,
        t: 'SantriQ',
        d: 'Aplikasi manajemen pesantren: data santri, setoran hafalan, absensi, dan keuangan dalam satu sistem terpadu.',
        b: [
          'Data santri dan asrama terpusat',
          'Setoran hafalan dan absensi tercatat rapi',
          'Tagihan dan pembayaran pesantren otomatis',
        ],
      },
      {
        c: 0xb6f061,
        t: 'Aplikasi Sekolah',
        d: 'Sistem sekolah terpadu: PPDB, jadwal, nilai, SPP, dan komunikasi guru-orang tua dalam satu aplikasi.',
        b: [
          'Pendaftaran siswa baru (PPDB) online',
          'Jadwal, nilai, dan rapor digital',
          'Pembayaran SPP dan informasi ke orang tua',
        ],
      },
    ],
    steps: [
      {
        t: 'Konsultasi',
        d: 'Kami mendengar kebutuhan, kendala, dan target bisnis Anda sebelum bicara teknologi.',
        r: 'Ringkasan kebutuhan dan ruang lingkup awal.',
      },
      {
        t: 'Analisis & Desain',
        d: 'Alur kerja dipetakan, lalu diterjemahkan menjadi wireframe dan desain visual untuk Anda setujui.',
        r: 'Wireframe, desain antarmuka, dan rencana kerja.',
      },
      {
        t: 'Pengembangan',
        d: 'Sistem dibangun bertahap dengan demo berkala, sehingga Anda bisa memberi masukan sejak awal.',
        r: 'Versi berjalan yang bisa dicoba tiap tahap.',
      },
      {
        t: 'Uji & Peluncuran',
        d: 'Pengujian menyeluruh, pelatihan pengguna, lalu peluncuran dengan pendampingan.',
        r: 'Sistem siap pakai dan tim yang paham cara menggunakannya.',
      },
      {
        t: 'Dukungan',
        d: 'Pemeliharaan, pencadangan, dan pengembangan lanjutan agar sistem tumbuh bersama bisnis Anda.',
        r: 'Dukungan teknis dan peta pengembangan berikutnya.',
      },
    ],
  },

  en: {
    pages: [
      {
        nav: 'Home',
        hint: 'Point at a planet · drag to rotate · click to enter',
      },
      {
        nav: 'Services',
        hint: 'Drag left or right, or use ← → · click a card to select',
      },
      {
        nav: 'Features',
        hint: 'Point at a module · click to read · ← → to switch',
      },
      {
        nav: 'Products',
        hint: 'Drag the turntable · click a device for a sample',
      },
      {
        nav: 'Process',
        hint: 'Drag or scroll to walk the track · click a pillar to jump',
      },
      {
        nav: 'Contact',
        hint: 'Drag the globe · fill in the form beside it',
      },
    ],
    ui: {
      brand: 'bren',
      brandSuffix: '.digital',
      cta: 'Free Consultation',
      canvasLabel: 'Interactive 3D scene',
      preloader: 'BREN DIGITAL',
      prev: 'Previous',
      next: 'Next',
      serviceEyebrow: 'Services',
      serviceCta: 'Consult this',
      bestFor: 'Best for',
      featureEyebrow: 'Feature',
      featureFn: 'Function',
      featureSell: 'Selling point',
      featureBenefit: 'Benefit for clients',
      productEyebrow: 'Sample product',
      productCta: 'Request a demo',
      productNote: 'Screen previews are illustrative examples.',
      stepEyebrow: 'Step',
      stepResult: 'Outcome',
      stepNext: 'Next step',
      stepStart: 'Start consultation',
      heroEyebrow: 'Software House & IT Consultant',
      heroLead: 'Digital solutions that ',
      heroAccent: 'feel real.',
      heroDesc:
        'Websites, ERP systems, apps, e-commerce, and AI automation. Designed and built from Tanjungpinang and Batam, Riau Islands, for businesses ready to grow.',
      heroPrimary: 'Explore Services',
      heroSecondary: 'See Features',
      heroTags: ['Website', 'ERP', 'Apps', 'E-Commerce', 'AI', 'IT Consulting'],
      contactEyebrow: 'Contact',
      contactTitle: 'Tell us what you need',
      contactLead: 'Free initial consultation. Your message is sent through WhatsApp.',
      contactLocations: ['Tanjungpinang', 'Batam', 'Riau Islands'],
      fieldName: 'Name',
      fieldNamePlaceholder: 'Your name',
      fieldNeed: 'Need',
      fieldNeedOther: 'Other / not sure yet',
      fieldMessage: 'Message',
      fieldMessagePlaceholder: 'Briefly describe your business and its goals',
      contactSubmit: 'Send via WhatsApp',
      toastOpening: 'Opening WhatsApp…',
      toastCopied: 'Message copied. WhatsApp number is not configured.',
      globeLabel: 'BREN Digital',
      globeSub: 'Tanjungpinang · Batam · Kepri',
      globePin: 'Riau Islands',
      langSwitch: 'Switch language',
      menuLabel: 'Open menu',
    },
    services: [
      {
        k: 'web',
        c: SERVICE_COLORS.web,
        t: 'Professional Website',
        d: 'A fast, tidy company website that builds trust with prospects from the very first visit.',
        b: [
          'Responsive design for every device',
          'Fast performance and basic SEO',
          'Easy to manage without technical skills',
        ],
        f: 'companies, clinics, schools, and small businesses that want to look credible.',
      },
      {
        k: 'erp',
        c: SERVICE_COLORS.erp,
        t: 'Custom ERP System',
        d: 'Unite finance, inventory, sales, HR, and reporting in one system that follows your company workflow.',
        b: [
          'Modules tailored to your business process',
          'Real-time reports for faster decisions',
          'Access rights per role and per branch',
        ],
        f: 'businesses still running operations across scattered files and apps.',
      },
      {
        k: 'app',
        c: SERVICE_COLORS.app,
        t: 'Web & Mobile Apps',
        d: 'Purpose-built applications for operations, customer service, or your next digital product.',
        b: [
          'Dashboards and customer portals',
          'Integration with your existing systems',
          'Built to be extended easily',
        ],
        f: 'companies with unique processes that need a made-to-fit solution.',
      },
      {
        k: 'shop',
        c: SERVICE_COLORS.shop,
        t: 'E-Commerce & Online Store',
        d: 'A store ready to sell: catalog, cart, payments, and order management in a single place.',
        b: [
          'Streamlined catalog and checkout',
          'Multiple payment method integrations',
          'Centralized stock and order management',
        ],
        f: 'small businesses and brands that want to sell online independently.',
      },
      {
        k: 'ai',
        c: SERVICE_COLORS.ai,
        t: 'AI & Automation',
        d: 'Chatbots, document automation, and data processing so your team focuses on valuable work.',
        b: [
          'Chatbot for customer questions',
          'Automated reports and repetitive tasks',
          'Data summaries that are easy to read',
        ],
        f: 'teams spending too much time on repetitive administrative work.',
      },
      {
        k: 'it',
        c: SERVICE_COLORS.it,
        t: 'IT Consulting',
        d: 'Digital transformation guidance: system audits, planning, and choosing the right technology.',
        b: [
          'System audit and digital roadmap',
          'Technology selection within budget',
          'Support through implementation',
        ],
        f: 'business owners who want to go digital but do not know where to start.',
      },
    ],
    features: [
      {
        t: 'Responsive Design',
        f: 'The layout adapts to phones, tablets, and desktops automatically.',
        s: 'One website for every device.',
        m: 'Prospects can open it comfortably anytime, anywhere.',
      },
      {
        t: '3D Animation & Interaction',
        f: 'Elements respond to mouse, touch, and scroll.',
        s: 'A modern impression that is easy to remember.',
        m: 'Your brand looks professional and visitors stay longer.',
      },
      {
        t: 'Real-time Dashboard',
        f: 'Track sales, stock, and team performance on one screen.',
        s: 'Key numbers appear instantly.',
        m: 'Business decisions based on data, not guesswork.',
      },
      {
        t: 'Role & Access Management',
        f: 'Control who can view and change which data.',
        s: 'Flexible roles and permissions per user.',
        m: 'Data is safer and everyone knows their responsibility.',
      },
      {
        t: 'Payment Integration',
        f: 'Accept online payments through multiple methods.',
        s: 'A smooth checkout without switching apps.',
        m: 'Customers pay easily and records stay up to date.',
      },
      {
        t: 'Automated Notifications',
        f: 'Send automatic messages for orders, invoices, and reminders.',
        s: 'Communication runs without manual work.',
        m: 'Admins save time and customers stay informed.',
      },
      {
        t: 'Reports & Export',
        f: 'Build reports and download them as PDF or Excel.',
        s: 'Ready-to-use reports in a few clicks.',
        m: 'Meetings, audits, and reviews are easier to prepare.',
      },
      {
        t: 'Chatbot & AI Assistant',
        f: 'Answer common customer questions all day long.',
        s: 'Service stays responsive outside office hours.',
        m: 'Faster responses without adding team workload.',
      },
      {
        t: 'SEO & Speed',
        f: 'Page structure and performance that search engines love.',
        s: 'A fast website that is easy to find.',
        m: 'More chances to be discovered by new prospects.',
      },
      {
        t: 'Support & Maintenance',
        f: 'Updates, backups, and continuous technical assistance.',
        s: 'A team standing by after launch.',
        m: 'Systems stay stable so you can run your business calmly.',
      },
    ],
    products: [
      {
        c: 0xff7a3d,
        t: 'ERP Dashboard',
        d: 'A business control center: sales, stock, finance, and reports summarized on one easy-to-read dashboard.',
        b: [
          'Real-time summary of key numbers',
          'Connected stock, sales, and finance modules',
          'Different access for each role',
        ],
      },
      {
        c: 0xffc15e,
        t: 'Online Store',
        d: 'A tidy digital storefront: customers browse products, add to cart, and pay comfortably.',
        b: [
          'Attractive product catalog and promos',
          'Streamlined cart and checkout',
          'Orders flow straight into the system',
        ],
      },
      {
        c: 0x8b7cff,
        t: 'Mobile App',
        d: 'An app in your customers’ or field team’s hands: check status, receive notifications, and transact.',
        b: [
          'Simple and fast interface',
          'Automatic notifications for users',
          'Connected to the central system',
        ],
      },
      {
        c: 0x3fe0d0,
        t: 'SantriQ',
        d: 'A boarding-school (pesantren) management app: student records, memorization progress, attendance, and finance in one system.',
        b: [
          'Centralized student and dormitory data',
          'Memorization and attendance tracked neatly',
          'Automated tuition billing and payments',
        ],
      },
      {
        c: 0xb6f061,
        t: 'School App',
        d: 'A unified school system: admissions, schedules, grades, tuition, and teacher–parent communication in one app.',
        b: [
          'Online new-student admissions',
          'Digital schedules, grades, and report cards',
          'Tuition payments and updates for parents',
        ],
      },
    ],
    steps: [
      {
        t: 'Consultation',
        d: 'We listen to your needs, constraints, and business targets before talking about technology.',
        r: 'A summary of needs and the initial scope.',
      },
      {
        t: 'Analysis & Design',
        d: 'Workflows are mapped, then translated into wireframes and visual designs for your approval.',
        r: 'Wireframes, interface designs, and a work plan.',
      },
      {
        t: 'Development',
        d: 'The system is built in stages with regular demos, so you can give feedback from day one.',
        r: 'A running version you can try at every stage.',
      },
      {
        t: 'Testing & Launch',
        d: 'Thorough testing, user training, and then a launch with hands-on assistance.',
        r: 'A production-ready system and a team that knows how to use it.',
      },
      {
        t: 'Support',
        d: 'Maintenance, backups, and further development so the system grows with your business.',
        r: 'Technical support and a roadmap for what comes next.',
      },
    ],
  },
};
