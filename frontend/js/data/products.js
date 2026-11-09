// Data Produk Bunga FloristGo
export const SEMUA_PRODUK = [
    {
        id: 1,
        name: 'Classic Mawar Merah',
        kategori: 'Buket Bunga',
        harga: 250000,
        stock: 15,
        img: '/images/products/classic-mawar.jpg',
        badge: 'Favorit',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Buket bunga mawar merah segar pilihan dengan balutan kertas premium dan pita satin merah yang mewah.',
        deskripsi: 'Classic Mawar Merah adalah simbol cinta sejati dan ketulusan hati yang abadi. Menggunakan mawar merah semi-Holland pilihan berukuran besar yang baru dipetik di hari pengiriman. Dirangkai dengan harmoni daun eucalyptus segar dan baby’s breath putih yang anggun, dibungkus rapi dengan kertas pembungkus premium ala florist Korea dan pita satin berkualitas tinggi.',
        spesifikasi: {
            bungaUtama: 'Mawar Merah Semi-Holland Segar',
            pendamping: "Baby's Breath & Daun Eucalyptus Segar",
            ketahanan: '3 - 7 Hari (dalam suhu ruangan)',
            wrapping: 'Kertas Waterproof Premium Korea & Pita Satin',
            bonus: 'Free Custom Greeting Card & Flower Food Pack',
            pengiriman: 'Bisa Instant Courier (Grab / Gojek) & Kurir Florist'
        },
        careInstructions: [
            'Potong batang bunga 1-2 cm secara diagonal (45 derajat) sebelum diletakkan di vas air.',
            'Gunakan air bersih bersuhu sejuk dan campurkan serbuk pengawet bunga (flower food).',
            'Ganti air pada vas secara berkala setiap 1-2 hari.',
            'Jauhkan dari sinar matahari langsung, hawa panas dapur, dan hembusan angin langsung AC.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '7 Tangkai Mawar', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '12 Tangkai Mawar', multiplier: 1.35 },
            { id: 'L', label: 'Premium (L)', info: '20 Tangkai Mawar', multiplier: 1.75 },
            { id: 'XL', label: 'Grand (XL)', info: '35 Tangkai Mawar', multiplier: 2.30 }
        ],
        gallery: [
            '/images/products/classic-mawar.jpg',
            '/images/products/anniversary-rose-box.jpg',
            '/images/products/rose-vase.jpg',
            '/images/products/custom-bouquet.jpg',
            '/images/products/bouquet-wisuda.jpg',
            '/images/products/special-gift.jpg'
        ]
    },
    {
        id: 2,
        name: 'Graduation Bloom',
        kategori: 'Bunga Wisuda',
        harga: 250000,
        stock: 12,
        img: '/images/products/bouquet-wisuda.jpg',
        badge: 'Baru',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Buket kelulusan spektakuler dengan kombinasi bunga cerah dan boneka toga wisuda mini.',
        deskripsi: 'Rayakan momen wisuda dan kelulusan berharga dengan buket Graduation Bloom. Dirancang khusus menghadirkan energi sukacita melalui perpaduan bunga gerbera, krisan putih, mawar kuning dan ornamen wisuda yang ceria. Hadiah paling istimewa untuk mengabadikan foto wisuda terbaik bersama keluarga dan teman tercinta.',
        spesifikasi: {
            bungaUtama: 'Mawar Kuning & Krisan Putih Segar',
            pendamping: 'Bunga Caspea, Aster & Daun Ruscus',
            ketahanan: '4 - 7 Hari (bunga segar)',
            wrapping: 'Kertas Selofan Navy & Emas Mewah',
            bonus: 'Free Boneka Wisuda Mini & Kartu Ucapan Toga',
            pengiriman: 'Siap antar tepat waktu ke lokasi wisuda / rumah'
        },
        careInstructions: [
            'Buka plastik pelindung setelah sesi foto selesai.',
            'Semprotkan air halus pada bagian spons atau pangkal tangkai agar tetap lembap.',
            'Letakkan di tempat yang sejuk dan teduh.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '5 Tangkai + Boneka Mini', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '10 Tangkai + Boneka Toga', multiplier: 1.30 },
            { id: 'L', label: 'Premium (L)', info: '18 Tangkai + Selempang Custom', multiplier: 1.70 },
            { id: 'XL', label: 'Grand (XL)', info: '25 Tangkai Bunga + Teddy Bear Besar', multiplier: 2.20 }
        ],
        gallery: [
            '/images/products/bouquet-wisuda.jpg',
            '/images/products/special-gift.jpg',
            '/images/products/sunflowers.jpg',
            '/images/products/custom-bouquet.jpg',
            '/images/products/garden-mix.jpg'
        ]
    },
    {
        id: 3,
        name: 'Sunflower Sunshine',
        kategori: 'Bunga Wisuda',
        harga: 250000,
        stock: 18,
        img: '/images/products/sunflowers.jpg',
        badge: 'Populer',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Buket bunga matahari cerah yang melambangkan kebahagiaan, optimisme, dan semangat baru.',
        deskripsi: 'Sunflower Sunshine menghadirkan kehangatan matahari pagi ke dalam pelukan orang yang Anda sayangi. Setiap kelopak bunga matahari segar memancarkan pesona cerah, dipadukan serasi dengan foliage hijau alami dan aksen rustic yang menawan. Cocok untuk wisuda, ucapan lekas sembuh, maupun penyemangat hari.',
        spesifikasi: {
            bungaUtama: 'Bunga Matahari Segar Grade A',
            pendamping: "Solidago Kuning, Baby's Breath & Daun Pakis",
            ketahanan: '5 - 8 Hari',
            wrapping: 'Artisan Craft Paper Cokelat & Pita Rami',
            bonus: 'Free Greeting Card Kraft & Vitamin Bunga',
            pengiriman: 'Pengiriman aman dengan waterbag di pangkal batang'
        },
        careInstructions: [
            'Bunga matahari membutuhkan asupan air yang cukup banyak, pastikan vas terisi separuh.',
            'Potong pangkal batang setiap 2 hari untuk memaksimalkan penyerapan nutrisi.',
            'Letakkan di ruangan ber-ventilasi baik dengan cahaya tidak langsung.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '3 Bunga Matahari', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '5 Bunga Matahari', multiplier: 1.35 },
            { id: 'L', label: 'Premium (L)', info: '8 Bunga Matahari', multiplier: 1.75 },
            { id: 'XL', label: 'Grand (XL)', info: '12 Bunga Matahari Megah', multiplier: 2.30 }
        ],
        gallery: [
            '/images/products/sunflowers.jpg',
            '/images/products/bouquet-wisuda.jpg',
            '/images/products/garden-mix.jpg',
            '/images/products/custom-bouquet.jpg',
            '/images/products/special-gift.jpg'
        ]
    },
    {
        id: 4,
        name: 'Pastel Peony Dream',
        kategori: 'Buket Bunga',
        harga: 280000,
        stock: 10,
        img: '/images/products/pastel-peony.jpg',
        badge: 'Populer',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Rangkaian mewah bunga peony merah muda pastel dengan aroma harum yang lembut memikat.',
        deskripsi: 'Pastel Peony Dream adalah perwujudan keanggunan sejati. Bunga peony yang rimbun dengan kelopak bertumpuk halus berwarna pink pastel lembut, dipadukan dengan kuncup eucalyptus dan pita satin sutra. Sangat disukai untuk hadiah ulang tahun, perayaan anniversary, maupun lamaran romantis.',
        spesifikasi: {
            bungaUtama: 'Bunga Peony Impor Segar & Mawar Pastel',
            pendamping: 'Daun Eucalyptus Baby Blue & Waxflower',
            ketahanan: '4 - 6 Hari',
            wrapping: 'Soft Pink Korean Matte Paper & Pita Sutra',
            bonus: 'Amplop Eksklusif & Kartu Ucapan Foil Emas',
            pengiriman: 'Dikirim dalam paper bag khusus florist berpenjaga'
        },
        careInstructions: [
            'Bunga peony mekar indah saat terkena suhu ruangan normal.',
            'Ganti air vas setiap hari dengan air dingin yang segar.',
            'Hindari menyentuh langsung kelopak bunga agar tidak mudah layu.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '5 Tangkai Peony + Rose', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '9 Tangkai Peony Rimbun', multiplier: 1.40 },
            { id: 'L', label: 'Premium (L)', info: '15 Tangkai Peony Mewah', multiplier: 1.85 },
            { id: 'XL', label: 'Grand (XL)', info: '22 Tangkai Peony Eksklusif', multiplier: 2.50 }
        ],
        gallery: [
            '/images/products/pastel-peony.jpg',
            '/images/products/pink-tulip.jpg',
            '/images/products/white-lily.jpg',
            '/images/products/classic-mawar.jpg',
            '/images/products/anniversary-rose-box.jpg'
        ]
    },
    {
        id: 5,
        name: 'Rose Vase Luxury',
        kategori: 'Bunga Meja',
        harga: 250000,
        stock: 14,
        img: '/images/products/rose-vase.jpg',
        badge: null,
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Rangkaian bunga meja vas keramik dengan mawar warna-warni yang memperindah sudut ruangan.',
        deskripsi: 'Rose Vase Luxury diciptakan untuk menghidupkan suasana meja ruang tamu, meja kerja, maupun resepsionis kantor. Dilengkapi vas keramik marmer berglasir halus dengan bunga mawar segar berwarna merah dan peach, dipadukan daun eucalyptus aromatik yang memberikan kesegaran alami sepanjang hari.',
        spesifikasi: {
            bungaUtama: 'Mawar Merah & Peach Import',
            pendamping: 'Bunga Statice, Baby Breath & Daun Salal',
            ketahanan: '5 - 9 Hari (dalam vas air bernutrisi)',
            wrapping: 'Termasuk Vas Keramik Artisan Bernuansa Marmer',
            bonus: 'Free Kartu Ucapan & Nutrisi Bunga Cair',
            pengiriman: 'Pengemasan khusus anti tumpah dengan kurir mobil'
        },
        careInstructions: [
            'Tambahkan air bersih ke dalam vas setiap 2 hari sekali hingga batas leher vas.',
            'Buang daun yang rontok dan tenggelam di dalam air agar air tetap higienis.',
            'Posisikan di area yang mendapat sirkulasi udara baik.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Vas Keramik + 10 Mawar', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Vas Keramik + 18 Mawar', multiplier: 1.35 },
            { id: 'L', label: 'Premium (L)', info: 'Vas Keramik Besar + 28 Mawar', multiplier: 1.80 },
            { id: 'XL', label: 'Grand (XL)', info: 'Vas Luxury + 40 Mawar Mewah', multiplier: 2.40 }
        ],
        gallery: [
            '/images/products/rose-vase.jpg',
            '/images/products/classic-mawar.jpg',
            '/images/products/white-lily.jpg',
            '/images/products/decorative-plants.jpg',
            '/images/products/anniversary-rose-box.jpg'
        ]
    },
    {
        id: 6,
        name: 'Decorative Indoor Plants',
        kategori: 'Tanaman Hias',
        harga: 250000,
        stock: 16,
        img: '/images/products/decorative-plants.jpg',
        badge: null,
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Koleksi tanaman hias pot estetik pilihan untuk menyegarkan dan mempercantik interior rumah.',
        deskripsi: 'Tanaman hias indoor pilihan dari FloristGo siap menambah nuansa asri, hijau, dan menenangkan di ruangan Anda. Ditanam dalam pot terakota dan keramik artisan modern dengan media tanam organik premium yang kaya nutrisi. Mudah dirawat dan berfungsi sebagai pembersih udara alami ruangan.',
        spesifikasi: {
            bungaUtama: 'Monstera Deliciosa / Sansevieria / Calathea',
            pendamping: 'Pot Keramik Minimalis & Tatakan Drainase',
            ketahanan: 'Tanaman hidup jangka panjang (tahunan)',
            wrapping: 'Packaging gift box kokoh dengan pita hias',
            bonus: 'Panduan Perawatan Tanaman & Semprotan Air Mini',
            pengiriman: 'Aman dikirim ke seluruh wilayah kota'
        },
        careInstructions: [
            'Siram 2-3 kali seminggu saat lapisan atas tanah terasa kering.',
            'Letakkan di tempat dengan cahaya matahari terang tidak langsung.',
            'Lap daun secara berkala dengan kain lembap agar kilau hijau tetap bersinar.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Pot 15cm (Meja / Rak)', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Pot 20cm (Sudut Meja)', multiplier: 1.30 },
            { id: 'L', label: 'Premium (L)', info: 'Pot 25cm (Lantai Ruang Tamu)', multiplier: 1.70 },
            { id: 'XL', label: 'Grand (XL)', info: 'Set 3 Pot Tanaman Variatif', multiplier: 2.20 }
        ],
        gallery: [
            '/images/products/decorative-plants.jpg',
            '/images/products/rose-vase.jpg',
            '/images/products/garden-mix.jpg',
            '/images/products/custom-bouquet.jpg',
            '/images/products/sunflowers.jpg'
        ]
    },
    {
        id: 7,
        name: 'Special Gift Hamper',
        kategori: 'Hampers',
        harga: 350000,
        stock: 9,
        img: '/images/products/special-gift.jpg',
        badge: 'Promo',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Paket bingkisan mewah berisi rangkaian bunga segar, boneka wisuda/beruang, dan kotak kado elegan.',
        deskripsi: 'Kado lengkap tanpa perlu repot! Special Gift Hamper memadukan cantiknya bunga segar premium, boneka teddy bear lembut berkualitas, dan kotak hadiah eksklusif dengan pita satin berlapis emas. Pilihan sempurna untuk merayakan kelulusan, promosi jabatan, atau kejutan ulang tahun yang berkesan mendalam.',
        spesifikasi: {
            bungaUtama: 'Bunga Segar Campuran (Rose, Hydrangea, Peony)',
            pendamping: 'Boneka Teddy Wisuda / Romantis & Box Eksklusif',
            ketahanan: '4 - 7 Hari (bunga basah terhidrasi)',
            wrapping: 'Keranjang Anyam Premium dengan Lining Kain Katun',
            bonus: 'Free Gift Card Eksklusif & Cokelat Pilihan',
            pengiriman: 'Kurir khusus bingkisan aman sampai tujuan'
        },
        careInstructions: [
            'Tambahkan air sedikit pada busa floral foam setiap hari agar bunga tetap segar.',
            'Letakkan hampers di tempat yang tidak terkena terik matahari langsung.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Keranjang Mini + Bunga + Boneka', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Keranjang Medium + Cokelat Ferrero', multiplier: 1.35 },
            { id: 'L', label: 'Premium (L)', info: 'Keranjang Eksklusif + Gift Box Set', multiplier: 1.75 },
            { id: 'XL', label: 'Grand (XL)', info: 'Hamper Mewah Komplit VIP Edition', multiplier: 2.30 }
        ],
        gallery: [
            '/images/products/special-gift.jpg',
            '/images/products/bouquet-wisuda.jpg',
            '/images/products/anniversary-rose-box.jpg',
            '/images/products/custom-bouquet.jpg',
            '/images/products/sunflowers.jpg'
        ]
    },
    {
        id: 8,
        name: 'Flower Basket Bloom',
        kategori: 'Hampers',
        harga: 250000,
        stock: 11,
        img: '/images/products/custom-bouquet.jpg',
        badge: null,
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Rangkaian bunga rimbun di dalam keranjang rotan anyaman alami bernuansa vintage modern.',
        deskripsi: 'Flower Basket Bloom memancarkan keindahan suasana taman pedesaan Eropa yang damai. Rangkaian bunga berwarna-warni yang tertata apik di atas keranjang rotan natural dengan pegangan pita. Hadiah yang sangat manis untuk hari ibu, ucapan lekas sembuh, atau bingkisan syukuran rumah baru.',
        spesifikasi: {
            bungaUtama: 'Mawar Pastel, Carnation & Bunga Krisan',
            pendamping: 'Baby Breath, Daun Ivy & Bunga Liar Segar',
            ketahanan: '5 - 8 Hari (menggunakan floral foam basah)',
            wrapping: 'Keranjang Rotan Alami dengan Pita Rustic',
            bonus: 'Greeting Card & Kartu Tag Personalisasi',
            pengiriman: 'Pengiriman aman terlindung'
        },
        careInstructions: [
            'Tuangkan setengah cangkir air dingin ke tengah busa rangkaian setiap 2 hari.',
            'Jauhkan dari sumber panas dan simpan di ruangan berpendingin.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Keranjang 20cm', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Keranjang 25cm Rimbun', multiplier: 1.30 },
            { id: 'L', label: 'Premium (L)', info: 'Keranjang 30cm Penuh Bunga', multiplier: 1.70 },
            { id: 'XL', label: 'Grand (XL)', info: 'Keranjang Dua Tingkat Megah', multiplier: 2.20 }
        ],
        gallery: [
            '/images/products/custom-bouquet.jpg',
            '/images/products/garden-mix.jpg',
            '/images/products/special-gift.jpg',
            '/images/products/white-lily.jpg',
            '/images/products/classic-mawar.jpg'
        ]
    },
    {
        id: 9,
        name: 'Pink Tulip Delight',
        kategori: 'Buket Bunga',
        harga: 300000,
        stock: 13,
        img: '/images/products/pink-tulip.jpg',
        badge: 'Baru',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Buket tulip merah muda import Belanda segar yang elegan, murni, dan penuh pesona kemewahan.',
        deskripsi: 'Bunga tulip selalu memancarkan keanggunan berkelas yang tak tertandingi. Pink Tulip Delight didatangkan langsung dari perkebunan tulip terbaik di Belanda dengan kuncup yang segar dan batang yang kokoh. Dibungkus kertas kraft artistik berikat pita katun putih lembut, sempurna untuk merayakan hari kasih sayang, ulang tahun, atau permohonan maaf yang tulus.',
        spesifikasi: {
            bungaUtama: 'Tulip Asli Import Belanda Grade AAA',
            pendamping: 'Daun Eucalyptus & Daun Hijau Alami Tulip',
            ketahanan: '5 - 9 Hari',
            wrapping: 'Artisan Craft Paper & Ribbon Cotton Ivory',
            bonus: 'Free Custom Greeting Card & Flower Food',
            pengiriman: 'Dikirim dengan pendingin khusus agar kuncup terjaga'
        },
        careInstructions: [
            'Tulip akan terus tumbuh 1-2 cm setelah dipetik, potong batangnya secara berkala.',
            'Gunakan air dingin bersuhu sejuk atau tambahkan beberapa butir es batu.',
            'Hindari mencampurkan tulip dengan bunga bakung dalam satu vas.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '10 Tangkai Tulip Belanda', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '15 Tangkai Tulip Belanda', multiplier: 1.45 },
            { id: 'L', label: 'Premium (L)', info: '20 Tangkai Tulip Belanda', multiplier: 1.90 },
            { id: 'XL', label: 'Grand (XL)', info: '30 Tangkai Tulip Super Mewah', multiplier: 2.60 }
        ],
        gallery: [
            '/images/products/pink-tulip.jpg',
            '/images/products/pastel-peony.jpg',
            '/images/products/white-lily.jpg',
            '/images/products/garden-mix.jpg',
            '/images/products/classic-mawar.jpg'
        ]
    },
    {
        id: 10,
        name: 'White Lily Bouquet',
        kategori: 'Buket Bunga',
        harga: 280000,
        stock: 10,
        img: '/images/products/white-lily.jpg',
        badge: null,
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Buket bunga lili putih anggun dengan keharuman lembut yang melambangkan kesucian dan ketenangan.',
        deskripsi: 'Bunga lili putih mekar besar dengan kelopak anggun yang memancarkan aura ketenangan dan rasa hormat yang mendalam. White Lily Bouquet memadukan keindahan oriental lily putih dengan mawar putih avalanche dan pita hijau zamrud yang kontras dan mewah. Pilihan utama untuk pernikahan, anniversary, atau ungkapan simpati yang terhormat.',
        spesifikasi: {
            bungaUtama: 'Oriental White Lily & Mawar Putih Avalanche',
            pendamping: "Baby's Breath & Daun Eucalyptus Segar",
            ketahanan: '6 - 10 Hari (kuncup mekar bergantian)',
            wrapping: 'Kertas Selofan Ivory & Pita Satin Emerald Green',
            bonus: 'Kartu Ucapan Kaligrafi Eksklusif',
            pengiriman: 'Kurir berhati-hati agar kelopak tidak terlipat'
        },
        careInstructions: [
            'Keluarkan serbuk sari kuning pada kepala putik agar kelopak putih tidak ternoda.',
            'Letakkan di vas tinggi yang menopang batangnya dengan kokoh.',
            'Ganti air setiap 2 hari dengan air bersih sejuk.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: '3 Tangkai Lili (6-9 Kuncup) + Mawar', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: '5 Tangkai Lili (12-15 Kuncup)', multiplier: 1.40 },
            { id: 'L', label: 'Premium (L)', info: '8 Tangkai Lili Megah Rimbun', multiplier: 1.85 },
            { id: 'XL', label: 'Grand (XL)', info: '12 Tangkai Lili + Rose Cascade', multiplier: 2.45 }
        ],
        gallery: [
            '/images/products/white-lily.jpg',
            '/images/products/pastel-peony.jpg',
            '/images/products/pink-tulip.jpg',
            '/images/products/classic-mawar.jpg',
            '/images/products/custom-bouquet.jpg'
        ]
    },
    {
        id: 11,
        name: 'Anniversary Rose Box',
        kategori: 'Hampers',
        harga: 450000,
        stock: 8,
        img: '/images/products/anniversary-rose-box.jpg',
        badge: 'Populer',
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Kotak bundar eksklusif bernuansa hitam matte berisi mawar beludru merah pekat dan pita emas.',
        deskripsi: 'Simbol kemewahan dan cinta sejati untuk perayaan hari ulang tahun pernikahan atau hari jadian Anda. Kotak tabung bundar matte black eksklusif dengan cetakan emas "Happy Anniversary", diisi rapat dengan mawar merah beludru pilihan yang ditata presisi oleh master florist FloristGo. Memberikan kesan glamor dan tak terlupakan.',
        spesifikasi: {
            bungaUtama: 'Mawar Merah Beludru Grade Premium',
            pendamping: 'Pita Emas Satin Halus & Kotak Hardbox Silinder',
            ketahanan: '5 - 9 Hari (dengan oasis busa terhidrasi)',
            wrapping: 'Luxury Matte Black Round Hatbox dengan Tutup',
            bonus: 'Free Custom Greeting Card Berlapis Amplop Segel Lilin',
            pengiriman: 'Kurir khusus VIP berpendingin'
        },
        careInstructions: [
            'Tidak perlu memindahkan bunga ke vas lain, bunganya sudah tertata di media hidrasi.',
            'Teteskan air bersih 100ml ke bagian sela-sela batang setiap 2 hari.',
            'Simpan di tempat ber-AC sejuk untuk menjaga ketahanan maksimal.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Box 20cm (16-18 Mawar)', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Box 25cm (24-28 Mawar)', multiplier: 1.35 },
            { id: 'L', label: 'Premium (L)', info: 'Box 30cm (36-40 Mawar Mewah)', multiplier: 1.75 },
            { id: 'XL', label: 'Grand (XL)', info: 'Box Jumbo VIP (50+ Mawar Emas)', multiplier: 2.30 }
        ],
        gallery: [
            '/images/products/anniversary-rose-box.jpg',
            '/images/products/classic-mawar.jpg',
            '/images/products/special-gift.jpg',
            '/images/products/rose-vase.jpg',
            '/images/products/pastel-peony.jpg'
        ]
    },
    {
        id: 12,
        name: 'Garden Mix Bouquet',
        kategori: 'Buket Bunga',
        harga: 220000,
        stock: 14,
        img: '/images/products/garden-mix.jpg',
        badge: null,
        status: 'Ready Stock',
        preorder: false,
        shortDesc: 'Kombinasi warna-warni bunga segar pilihan dengan pesona ceria bagai taman bunga bermekaran.',
        deskripsi: 'Kombinasi harmoni warna ceria dari aneka bunga segar pilihan: krisan, mawar semprot, gerbera, chamomile, dan daun segar aromatik. Garden Mix Bouquet memancarkan semangat positif dan kebahagiaan murni, sangat disukai untuk ungkapan selamat, kado sahabat, maupun hadiah spontan untuk orang terkasih.',
        spesifikasi: {
            bungaUtama: 'Campuran Bunga Segar Pilihan Multi-Color',
            pendamping: 'Chamomile, Statice & Daun Eucalyptus',
            ketahanan: '4 - 7 Hari',
            wrapping: 'Kertas Artisan Warna Sage Green & Pita Katun',
            bonus: 'Free Custom Greeting Card',
            pengiriman: 'Bisa dikirim di hari yang sama'
        },
        careInstructions: [
            'Potong pangkal batang bunga 1 cm secara miring sebelum masuk ke air.',
            'Ganti air pada vas minimal 2 hari sekali.',
            'Hindari meletakkan bunga di dekat buah-buahan matang karena gas etilen dapat mempercepat layu.'
        ],
        sizes: [
            { id: 'S', label: 'Standard (S)', info: 'Rangkaian 8-10 Bunga Campur', multiplier: 1.0 },
            { id: 'M', label: 'Deluxe (M)', info: 'Rangkaian 15-18 Bunga Segar', multiplier: 1.30 },
            { id: 'L', label: 'Premium (L)', info: 'Rangkaian 25+ Bunga Rimbun', multiplier: 1.70 },
            { id: 'XL', label: 'Grand (XL)', info: 'Rangkaian Super Rimbun Multi-layer', multiplier: 2.20 }
        ],
        gallery: [
            '/images/products/garden-mix.jpg',
            '/images/products/sunflowers.jpg',
            '/images/products/pastel-peony.jpg',
            '/images/products/white-lily.jpg',
            '/images/products/custom-bouquet.jpg'
        ]
    }
];

export const KATEGORI_LIST = ['Semua', 'Buket Bunga', 'Bunga Wisuda', 'Bunga Meja', 'Tanaman Hias', 'Hampers'];

export function getProductById(id) {
    const numId = parseInt(id, 10);
    return SEMUA_PRODUK.find((p) => p.id === numId) || SEMUA_PRODUK[0];
}

export function getRelatedProducts(currentId, kategori) {
    const numId = parseInt(currentId, 10);
    let list = SEMUA_PRODUK.filter((p) => p.id !== numId && p.kategori === kategori);
    if (list.length < 4) {
        const others = SEMUA_PRODUK.filter((p) => p.id !== numId && p.kategori !== kategori);
        list = [...list, ...others];
    }
    return list.slice(0, 4);
}

export function formatRupiah(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}
