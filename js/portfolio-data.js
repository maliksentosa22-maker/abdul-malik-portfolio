// Edit this file to update the portfolio content; script.js renders the page from this data.
window.PORTFOLIO_DATA = {
  navigation: [
    { label: "Beranda", id: "home" },
    { label: "Profil", id: "about" },
    { label: "Pendidikan", id: "education" },
    { label: "Keahlian", id: "skills" },
    { label: "Proyek", id: "projects" },
    { label: "Usaha", id: "business" },
    { label: "Organisasi", id: "organization" },
    { label: "Komentar", id: "comments" },
    { label: "Kontak", id: "contact" }
  ],
  profile: {
    name: "Abdul Malik",
    roles: ["Mahasiswa Teknologi Informasi", "Web & IoT Enthusiast", "Wirausaha"],
    tagline: "Belajar, Berkarya, dan Bertumbuh Lewat Teknologi",
    heroHeadline: "Building Digital Experiences That Make an Impact.",
    heroSubheadline: "I'm a passionate Information Technology student, developer, and digital innovator who transforms ideas into functional digital solutions.",
    availability: "Available for Projects",
    introduction: "Saya mahasiswa Teknologi Informasi Universitas Annuqayah yang senang mengeksplorasi web, IoT, dan robotika. Di luar teknologi, saya juga terlibat dalam usaha distribusi LPG, ritel, dan pengiriman tembakau Madura.",
    heroImage: "assets/images/hero-portrait.jpg",
    aboutImage: "assets/images/about-portrait.png",
    aboutImageAlt: "Abdul Malik di dalam ruangan berlatar kota",
    biography: "Saya menempuh Program Studi Teknologi Informasi di Universitas Annuqayah dan mengeksplorasi pengembangan web, Internet of Things (IoT), serta robotika melalui proyek pribadi dan pembelajaran mandiri. Saya juga terlibat dalam beberapa kegiatan usaha: agen LPG, toko kelontong, toko pakaian, dan pengiriman tembakau Madura. Di bidang organisasi, saya aktif sebagai Wakil Sekretaris PSHT Ranting Guluk-Guluk.",
    facts: [
      { label: "Status", value: "Mahasiswa" },
      { label: "Program Studi", value: "Teknologi Informasi" },
      { label: "Fokus", value: "Web, IoT, dan Robotika" },
      { label: "Kegiatan Usaha", value: "LPG, ritel, dan pengiriman" },
      { label: "Organisasi", value: "Wakil Sekretaris PSHT" }
    ],
    tags: ["Teknologi Informasi", "Pengembangan Web", "Internet of Things", "Robotika", "Kewirausahaan"]
  },
  education: {
    subtitle: "Latar belakang pendidikan dan fokus studi saya.",
    items: [
      {
        title: "Teknologi Informasi",
        image: "assets/images/formal.jpg",
        imageAlt: "Foto formal Abdul Malik",
        details: [
          { label: "Perguruan Tinggi", value: "Universitas Annuqayah, Sumenep" },
          { label: "Program Studi", value: "Teknologi Informasi" },
          { label: "Fakultas", value: "Teknik dan Transformasi Digital" }
        ]
      }
    ]
  },
  skills: {
    subtitle: "Area teknologi yang sedang saya pelajari melalui perkuliahan dan proyek.",
    items: [
      { title: "Web Development", description: "Membangun website dengan fondasi web modern.", image: "assets/images/3d-web-development.svg", imageAlt: "Ilustrasi isometrik laptop pengembangan web", tags: ["HTML", "CSS", "JavaScript", "PHP", "Website Development"] },
      { title: "IoT Development", description: "Perangkat yang saling terhubung dan dapat dipantau.", image: "assets/images/3d-iot-systems.svg", imageAlt: "Ilustrasi isometrik papan IoT dan sensor", tags: ["ESP32", "Arduino", "Internet of Things", "IoT Monitoring"] },
      { title: "Robotics", description: "Merancang dan menguji prototipe robot.", image: "assets/images/3d-robotics.svg", imageAlt: "Ilustrasi isometrik lengan robot", tags: ["Robotika", "Pengembangan prototipe", "Sistem kendali robot"] }
    ]
  },
  projects: {
    subtitle: "Pilihan karya dan eksplorasi yang mencerminkan minat serta proses belajar saya.",
    filters: [
      { label: "Semua Proyek", value: "all" },
      { label: "Web", value: "web" },
      { label: "IoT", value: "iot" },
      { label: "Robotika", value: "robotics" },
      { label: "Analisis Data", value: "analysis" }
    ],
    items: [
      {
        title: "Robot MALIK",
        category: "iot",
        featured: true,
        image: "assets/images/robot-malik.jpg",
        imageAlt: "Prototipe Robot MALIK berbasis ESP32",
        description: "Pengembangan robot mini berbasis ESP32 dengan konsep integrasi teknologi, sensor, kamera, dan kecerdasan buatan.",
        tags: ["ESP32", "Sensor", "Kamera", "AI"],
        detail: "Eksplorasi prototipe robot mini dengan ESP32 serta sensor, kamera, dan konsep kecerdasan buatan. Fokusnya pada pengenalan integrasi perangkat dan sistem."
      },
      {
        title: "Smart River Cleaner",
        category: "robotics",
        image: "assets/images/smart-river-cleaner.jpg",
        imageAlt: "Prototipe Smart River Cleaner",
        description: "Pengembangan prototipe sistem atau robot pembersih sungai untuk membantu mengatasi permasalahan sampah di lingkungan perairan.",
        tags: ["Prototipe", "Robotika", "Lingkungan"],
        detail: "Konsep prototipe robot atau sistem untuk membantu mengangkat sampah dari area sungai. Proyek ini mengeksplorasi teknologi yang berorientasi pada permasalahan lingkungan."
      },
      {
        title: "MADURAGO — Pemesanan & Pengantaran",
        category: "web",
        featured: true,
        image: "assets/images/madurago-home.jpg",
        imageAlt: "Tangkapan layar halaman beranda MADURAGO",
        imageLayout: "wide",
        description: "Platform layanan lokal untuk menjelajah katalog, memesan produk, dan memantau pengantaran.",
        tags: ["PHP", "JavaScript", "MySQL", "GPS", "Leaflet"],
        detail: "Proyek web layanan lokal dengan katalog dan pencarian produk, keranjang, checkout, akun pemesan, serta dashboard admin dan kurir. Fitur pelacakan menampilkan status pesanan dan lokasi GPS kurir di peta ketika kurir mengaktifkan GPS. Dikembangkan menggunakan PHP, JavaScript, MySQL, dan Leaflet dengan peta OpenStreetMap. Galeri menampilkan antarmuka publik; dashboard admin dan kurir memerlukan lingkungan PHP/MySQL lokal.",
        screenshots: [
          {
            src: "assets/images/madurago-home.jpg",
            alt: "Beranda MADURAGO dengan navigasi, layanan, dan ilustrasi kurir",
            label: "Beranda"
          },
          {
            src: "assets/images/madurago-categories.jpg",
            alt: "Daftar kategori layanan MADURAGO",
            label: "Kategori layanan"
          },
          {
            src: "assets/images/madurago-catalog-1.jpg",
            alt: "Katalog MADURAGO dengan filter kategori dan produk",
            label: "Katalog produk"
          },
          {
            src: "assets/images/madurago-catalog-2.jpg",
            alt: "Bagian lanjutan katalog produk MADURAGO",
            label: "Katalog produk (lanjutan)"
          },
          {
            src: "assets/images/madurago-tracking.jpg",
            alt: "Formulir pelacakan pesanan MADURAGO",
            label: "Pelacakan pesanan"
          },
          {
            src: "assets/images/madurago-about.jpg",
            alt: "Bagian Tentang MADURAGO dan footer situs",
            label: "Tentang & footer"
          },
          {
            src: "assets/images/madurago-login.jpg",
            alt: "Formulir masuk akun pemesan MADURAGO",
            label: "Masuk akun pemesan"
          }
        ]
      },
      {
        title: "Analisis Saham & Aset Digital",
        category: "analysis",
        images: [
          { src: "assets/images/investment-stocks.jpg", alt: "Tampilan terkait saham" },
          { src: "assets/images/investment-bitcoin.jpg", alt: "Tampilan terkait Bitcoin" }
        ],
        description: "Pembelajaran mandiri untuk memahami pergerakan pasar melalui riset informasi, pengamatan tren, dan pengelolaan risiko.",
        tags: ["Saham", "Aset digital", "Riset", "Manajemen risiko"],
        detail: "Catatan pembelajaran pribadi tentang saham dan aset digital, mencakup riset informasi, pengamatan tren, serta manajemen risiko."
      }
    ]
  },
  businesses: {
    subtitle: "Kegiatan usaha yang saya jalani di bidang distribusi, ritel, dan pengiriman.",
    items: [
      {
        icon: "lpg",
        category: "Distribusi LPG",
        title: "Agen LPG UUN",
        description: "Usaha agen LPG yang saat ini dikenal dengan nama Agen UUN. Sistem informasinya menggunakan nama CV Tabung Berkah Jaya.",
        tags: ["Agen LPG UUN", "Sistem informasi: CV Tabung Berkah Jaya"],
        link: { label: "Lihat Sistem Informasi", url: "https://cvtabungberkahjaya.great-site.net/" }
      },
      {
        icon: "store",
        category: "Toko kelontong",
        title: "Toko Sinar Jaya",
        description: "Toko kelontong yang menyediakan berbagai kebutuhan sehari-hari.",
        tags: ["Ritel", "Kebutuhan sehari-hari"]
      },
      {
        icon: "clothing",
        category: "Toko pakaian",
        title: "Sinar Jaya 1, 2, dan 3",
        description: "Tiga toko pakaian untuk pria dan wanita, dari anak-anak hingga dewasa, serta menyediakan sarung.",
        tags: ["Pakaian pria dan wanita", "Anak-anak hingga dewasa", "Sarung"]
      },
      {
        icon: "delivery",
        category: "Pengiriman",
        title: "Pengiriman Tembakau Madura",
        description: "Kegiatan pengiriman tembakau Madura.",
        tags: ["Tembakau Madura", "Pengiriman"]
      }
    ]
  },
  organization: {
    title: "Persaudaraan Setia Hati Terate (PSHT)",
    positions: ["Wakil Sekretaris", "Ranting Guluk-Guluk"],
    description: "Saya aktif dalam organisasi Persaudaraan Setia Hati Terate (PSHT) dan menjalankan tanggung jawab organisasi sebagai Wakil Sekretaris di Ranting Guluk-Guluk.",
    values: ["Kepemimpinan", "Administrasi", "Komunikasi", "Koordinasi", "Disiplin", "Tanggung jawab", "Persaudaraan", "Pengembangan karakter"],
    photos: [
      { src: "assets/images/psht-organization-1.jpe", alt: "Abdul Malik dalam kegiatan PSHT" },
      { src: "assets/images/psht-organization-2.png", alt: "Abdul Malik bersama anggota PSHT" },
      { src: "assets/images/psht-organization-3.jpe", alt: "Dokumentasi kegiatan organisasi PSHT" }
    ]
  },
  interests: [
    { title: "Kewirausahaan" },
    { title: "Teknologi" },
    { title: "Pengembangan Web" },
    { title: "IoT" },
    { title: "Robotika" },
    { title: "Analisis Pasar" },
    { title: "Organisasi" },
    { title: "Pengembangan Diri" }
  ],
  gallery: [
    { src: "assets/images/seminar-b.jpg", alt: "Presentasi analisis grafik" },
    { src: "assets/images/pier.jpg", alt: "Di dermaga" },
    { src: "assets/images/seminar-a.jpg", alt: "Di ruang kelas" },
    { src: "assets/images/moment-workshop.png", alt: "Analisis grafik bersama teman" },
    { src: "assets/images/desk-trading.jpg", alt: "Meja kerja" },
    { src: "assets/images/moment-abdul-malik.jpg", alt: "Momen terbaru Abdul Malik" },
    { src: "assets/images/moment-market-analysis.png", alt: "Analisis pasar dengan dua laptop" },
    { src: "assets/images/moment-night-coding.png", alt: "Bekerja dengan laptop pada malam hari" }
  ],
  contacts: [
    { type: "email", label: "Email", value: "maliksentosa22@gmail.com" },
    { type: "whatsapp", label: "WhatsApp", value: "081225964103" },
    { type: "instagram", label: "Instagram", value: "4_d_3_k_54p4h" },
    { type: "github", label: "GitHub", value: "github.com/rajaratu22", url: "https://github.com/rajaratu22" }
  ],
  footer: {
    tagline: "Mahasiswa Teknologi Informasi | Teknologi dan Kewirausahaan",
    quote: "Belajar, membangun, dan memberi dampak melalui teknologi.",
    links: ["about", "skills", "projects", "business", "organization", "contact"]
  }
};
