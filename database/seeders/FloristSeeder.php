<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class FloristSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Bunga Papan' => 'Karangan bunga papan ucapan pernikahan, duka cita, pelantikan, dan selamat sukses.',
            'Buket Bunga' => 'Rangkaian buket bunga segar mawar dan lily untuk momen spesial dan romantis.',
            'Standing Flower' => 'Rangkaian standing flower megah dan anggun untuk duka cita maupun ucapan selamat.',
            'Buket Uang' => 'Buket uang kreasi istimewa dipadukan bunga segar untuk hadiah wisuda dan perayaan.',
        ];

        $categoryModels = [];
        foreach ($categories as $name => $description) {
            $categoryModels[$name] = Category::firstOrCreate(
                ['name' => $name],
                [
                    'slug' => Str::slug($name),
                    'description' => $description,
                ]
            );
        }

        $products = [
            [
                'name' => 'Bunga Papan Duka Cita',
                'kategori' => 'Bunga Papan',
                'harga' => 500000,
                'stock' => 20,
                'img' => '/images/products/bunga-papan-duka-cita.jpg',
                'badge' => null,
                'description' => "Rangkaian bunga papan ucapan belasungkawa dan duka cita mendalam dengan nuansa warna khidmat serta rangkaian bunga segar pilihan di bagian atas dan bawah.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Simpan di tempat teduh dan siram busa bunga (oasis) secara berkala agar bunga tetap segar selama acara.',
                    'Hindari angin kencang langsung agar susunan bunga tidak rusak.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'material' => 'Styrofoam padat & rangka kayu bambu kokoh',
                    'bunga' => 'Suyok & krisan segar pilihan',
                    'waktu_pengerjaan' => '2-3 jam',
                ]),
            ],
            [
                'name' => 'Bunga Papan Pernikahan',
                'kategori' => 'Bunga Papan',
                'harga' => 650000,
                'stock' => 25,
                'img' => '/images/products/bunga-papan-pernikahan.jpg',
                'badge' => 'Populer',
                'description' => "Bunga papan pernikahan eksklusif dengan aksen motif double heart meriah, melambangkan kebahagiaan dan doa restu terbaik untuk kedua mempelai.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Simpan di tempat terbuka dengan sirkulasi udara baik.',
                    'Hindari kontak langsung terik matahari berkepanjangan.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'material' => 'Rangka bambu kuat & spon dekorasi premium',
                    'bunga' => 'Aster & krisan warna-warni pilihan',
                    'desain' => '2 Mahkota bunga atas & bawah motif cinta',
                ]),
            ],
            [
                'name' => 'Bunga Papan Ulang Tahun',
                'kategori' => 'Bunga Papan',
                'harga' => 600000,
                'stock' => 15,
                'img' => '/images/products/bunga-papan-ulang-tahun.jpg',
                'badge' => null,
                'description' => "Bunga papan peringatan hari ulang tahun atau anniversary instansi dan korporasi dengan ornamen mahkota bunga megah dan paduan warna elegan.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Letakkan di lobi atau area depan gedung acara.',
                    'Siram busa bawah bila dipajang lebih dari 1 hari.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'ornamen' => '3 Jambul bunga megah (atas kiri, tengah, kanan) & 1 bawah',
                    'material' => 'Kayu kokoh & styrofoam printing tajam',
                ]),
            ],
            [
                'name' => 'Bunga Papan Dirgahayu',
                'kategori' => 'Bunga Papan',
                'harga' => 550000,
                'stock' => 15,
                'img' => '/images/products/bunga-papan-dirgahayu.jpg',
                'badge' => null,
                'description' => "Karangan bunga papan resmi ucapan Dirgahayu dan perayaan ulang tahun instansi militer, kepolisian, kementerian, atau BUMN dengan susunan bunga rapi.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Tempatkan di posisi datar dan stabil.',
                    'Sirami busa oasis secara perlahan di bagian belakang.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'bunga' => 'Bunga suyok segar aneka warna',
                    'rangka' => 'Kayu penyangga kokoh',
                ]),
            ],
            [
                'name' => 'Bunga Papan Selamat Sukses',
                'kategori' => 'Bunga Papan',
                'harga' => 500000,
                'stock' => 20,
                'img' => '/images/products/bunga-papan-selamat-sukses.jpg',
                'badge' => 'Baru',
                'description' => "Karangan bunga papan ucapan selamat & sukses atas pencapaian gelar, wisuda, sidang promosi doktor, maupun kelulusan akademik universitas.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Cocok diletakkan di selasar kampus atau gedung wisuda.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'warna_dominan' => 'Merah & Putih cerah',
                    'bunga' => 'Krisan & aster segar',
                    'desain' => 'Huruf timbul styrofoam rapi',
                ]),
            ],
            [
                'name' => 'Bunga Papan Pelantikan',
                'kategori' => 'Bunga Papan',
                'harga' => 600000,
                'stock' => 18,
                'img' => '/images/products/bunga-papan-pelantikan.jpg',
                'badge' => null,
                'description' => "Bunga papan ucapan selamat dan sukses atas pelantikan pejabat, serah terima jabatan (sertijab), mutasi, maupun promosi jabatan instansi.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'care_instructions' => json_encode([
                    'Pastikan posisi papan stabil di area luar gedung.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.25m',
                    'bunga' => 'Rangkaian krisan penuh 4 sudut',
                    'desain' => 'Tulisan nama pejabat dan instansi ukuran besar jelas',
                ]),
            ],
            [
                'name' => 'Bunga Papan Selamat Mewah',
                'kategori' => 'Bunga Papan',
                'harga' => 700000,
                'stock' => 10,
                'img' => '/images/products/bunga-papan-selamat-mewah.jpg',
                'badge' => 'Populer',
                'description' => "Karangan bunga papan ukuran besar dengan lis bunga keliling lebat bertingkat dan kombinasi warna cerah yang mencuri perhatian di setiap acara prestisius.\n\n📏 Perkiraan Ukuran: ± 200 cm x 150 cm (2.0 m x 1.5 m - Ekstra Lebar)",
                'care_instructions' => json_encode([
                    'Pajang di area utama luar ruangan atau pintu masuk gedung acara.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => '2.0m x 1.5m (Ekstra Lebar)',
                    'bunga' => 'Full keliling bunga segar multi-warna',
                    'penyangga' => 'Rangka kayu ekstra stabil',
                ]),
            ],
            [
                'name' => 'Bunga Standing Duka Cita',
                'kategori' => 'Standing Flower',
                'harga' => 450000,
                'stock' => 15,
                'img' => '/images/products/standing-flower-duka-cita.jpg',
                'badge' => null,
                'description' => "Rangkaian standing flower duka cita elegan menggunakan kombinasi mawar putih segar, krisan putih lebat, dan selubung kain tulle premium.\n\n📏 Perkiraan Ukuran: ± Tinggi 150 cm x Lebar 55 cm (Tripod Standing Besi)",
                'care_instructions' => json_encode([
                    'Tambahkan air ke dalam oasis busa setiap pagi agar mawar putih tetap merekah indah.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 150 cm x Lebar 55 cm',
                    'tinggi' => '1.5 meter',
                    'bahan_kaki' => 'Besi standing modern kokoh',
                    'bunga' => 'Mawar putih segar, krisan putih & baby breath',
                    'pita' => 'Pita belasungkawa eksklusif',
                ]),
            ],
            [
                'name' => 'Bunga Standing Mawar Lily',
                'kategori' => 'Standing Flower',
                'harga' => 550000,
                'stock' => 12,
                'img' => '/images/products/standing-flower-mawar-lily.jpg',
                'badge' => 'Populer',
                'description' => "Standing flower mewah bertingkat dengan mahkota bunga lily putih wangi dipadukan krisan dan mawar putih segar untuk ucapan simpati berkelas.\n\n📏 Perkiraan Ukuran: ± Tinggi 160 cm x Lebar 60 cm (Tripod Standing Besi Bertingkat)",
                'care_instructions' => json_encode([
                    'Semprot kelopak bunga lily dengan spray air halus dan pastikan busa selalu lembap.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 160 cm x Lebar 60 cm',
                    'tinggi' => '1.6 meter',
                    'bunga' => 'Casablanca Lily putih, mawar putih premium, krisan salju',
                    'penyangga' => 'Rangka tripod besi hitam elegan',
                ]),
            ],
            [
                'name' => 'Buket Mawar Merah',
                'kategori' => 'Buket Bunga',
                'harga' => 280000,
                'stock' => 25,
                'img' => '/images/products/buket-mawar-merah.jpg',
                'badge' => 'Populer',
                'is_hero' => true,
                'description' => "Rangkaian buket mawar merah segar berbalut kertas pembungkus semi-transparan warna hitam mewah dengan taburan baby's breath cantik.\n\n📏 Perkiraan Ukuran: ± Tinggi 48 cm x Lebar 35 cm (Ukuran Medium / Sedang)",
                'care_instructions' => json_encode([
                    'Potong tangkai mawar secara menyerong 1-2 cm sebelum diletakkan di vas berisi air bersih.',
                    'Ganti air setiap 2 hari.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 48 cm x Lebar 35 cm (Medium)',
                    'jumlah_bunga' => '15 tangkai mawar merah segar',
                    'pelengkap' => 'Baby\'s breath & daun eucalyptus',
                    'wrapping' => 'Korean matte black waterproof',
                    'pita' => 'Satin pita hitam premium',
                ]),
            ],
            [
                'name' => 'Buket Mawar Lily Pink',
                'kategori' => 'Buket Bunga',
                'harga' => 320000,
                'stock' => 20,
                'img' => '/images/products/buket-mawar-lily-pink.jpg',
                'badge' => 'Baru',
                'description' => "Buket perpaduan bunga lily stargazer merah muda segar dan mawar soft pink dengan kemasan pita satin dan wrapping merah muda menawan.\n\n📏 Perkiraan Ukuran: ± Tinggi 52 cm x Lebar 40 cm (Ukuran Medium / Sedang)",
                'care_instructions' => json_encode([
                    'Hindari paparan langsung pendingin ruangan (AC) atau sinar matahari terik agar kelopak lily mekar maksimal.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 52 cm x Lebar 40 cm (Medium)',
                    'bunga' => '2 tangkai Lily pink mekar & 10 mawar pink pastel',
                    'pelengkap' => 'Aster putih mikro',
                    'wrapping' => 'Frosted pink film elegan',
                ]),
            ],
            [
                'name' => 'Buket Mawar Hati',
                'kategori' => 'Buket Bunga',
                'harga' => 350000,
                'stock' => 15,
                'img' => '/images/products/buket-mawar-hati.jpg',
                'badge' => 'Populer',
                'description' => "Rangkaian buket mawar istimewa berbentuk hati (heart shape) dari kombinasi mawar merah dan mawar putih, dilengkapi lilitan lampu LED peri yang bercahaya romantis.\n\n📏 Perkiraan Ukuran: ± Tinggi 48 cm x Lebar 42 cm (Ukuran Medium / Sedang)",
                'care_instructions' => json_encode([
                    'Matikan lampu LED saat tidak digunakan.',
                    'Semprot lembut mawar dengan air bersih agar tetap segar dan wangi.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 48 cm x Lebar 42 cm (Love Shape)',
                    'bunga' => '18 tangkai mawar merah & putih kombinasi hati',
                    'fitur' => 'Lampu LED fairy warm white dengan baterai on/off',
                    'wrapping' => 'Soft peach multilayer dengan pita satin',
                ]),
            ],
            [
                'name' => 'Buket Uang Kipas',
                'kategori' => 'Buket Uang',
                'harga' => 450000,
                'stock' => 15,
                'img' => '/images/products/buket-uang-kipas.jpg',
                'badge' => 'Baru',
                'description' => "Buket uang (money bouquet) eksklusif formasi kipas bertingkat berpadu bunga matahari mekar cerah dan mawar fuchsia untuk hadiah wisuda atau ulang tahun.\n\n📏 Perkiraan Ukuran: ± Tinggi 55 cm x Lebar 45 cm (Ukuran Besar / Large)",
                'care_instructions' => json_encode([
                    'Uang kertas dilapisi plastik pelindung khusus sehingga tidak rusak dan dapat diambil dengan mudah.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Tinggi ± 55 cm x Lebar 45 cm (Large)',
                    'bunga' => '1 Bunga matahari segar & mawar fuchsia segar',
                    'wrapping' => 'Abu-abu matte kombinasi gold ribbon',
                    'format' => 'Kipas bertingkat mewah',
                ]),
            ],
            [
                'name' => 'Custom Request Buket & Rangkaian Bunga',
                'kategori' => 'Buket Bunga',
                'harga' => 400000,
                'stock' => 50,
                'img' => '/images/products/custom-bouquet.jpg',
                'badge' => 'Custom',
                'description' => "Layanan pesanan rangkaian bunga custom sesuai keinginan dan tema spesial Anda (bebas request pilihan jenis bunga segar/artificial, tema warna kertas wrapping, pita satin, kartu ucapan, buket uang, buket snack, buket boneka wisuda, hingga standing flower/bunga papan khusus).\n\n📏 Pilihan Ukuran Tersedia:\n• Ukuran 2x1 : Rp 400.000\n• Ukuran 2x11¹/⁴ : Rp 700.000\n• Ukuran 2x1¹/4 : Rp 750.000\n• Ukuran 2x1¹/⁵⁰ : Rp 1.000.000\n\n💬 Info & Pemesanan Custom:\nWebsite FloristGo menyediakan produk ini dengan pilihan ukuran untuk menentukan harga pesanan Anda. Untuk konsultasi spesifikasi desain lebih lanjut, request referensi foto bunga, pemilihan warna, serta penyesuaian kartu ucapan, Anda sangat disarankan untuk langsung menghubungi WhatsApp Sari Florist (0838-9788-7135). Tim florist kami siap merangkai pesanan sesuai impian Anda!",
                'care_instructions' => json_encode([
                    'Instruksi perawatan disesuaikan dengan jenis bunga (segar/artifisial) yang Anda sepakati via WhatsApp.',
                    'Untuk bunga potong segar, potong ujung tangkai dan berikan air dingin bersih pada vas/busa.',
                ]),
                'spesifikasi' => json_encode([
                    'ukuran' => 'Bebas sesuai permintaan (Custom Size S / M / L / Jumbo)',
                    'jenis_bunga' => 'Bunga segar / artificial / dried flowers pilihan',
                    'wrapping' => 'Bebas pilih warna kertas selofan & pita satin premium',
                    'konsultasi' => 'WhatsApp Sari Florist (+62 838-9788-7135)',
                    'custom_sizes' => [
                        ['id' => '2x1', 'label' => 'Ukuran 2x1', 'price' => 400000],
                        ['id' => '2x11_4', 'label' => 'Ukuran 2x11¹/⁴', 'price' => 700000],
                        ['id' => '2x1_4', 'label' => 'Ukuran 2x1¹/4', 'price' => 750000],
                        ['id' => '2x1_50', 'label' => 'Ukuran 2x1¹/⁵⁰', 'price' => 1000000],
                    ],
                ]),
            ],
        ];

        Schema::disableForeignKeyConstraints();

        // Kosongkan produk lama
        Product::truncate();

        // Masukkan produk baru
        $createdProducts = [];
        foreach ($products as $prod) {
            $created = Product::create([
                'category_id' => $categoryModels[$prod['kategori']]->id,
                'name' => $prod['name'],
                'slug' => Str::slug($prod['name']),
                'harga' => $prod['harga'],
                'stock' => $prod['stock'],
                'img' => $prod['img'],
                'badge' => $prod['badge'],
                'is_hero' => $prod['is_hero'] ?? false,
                'description' => $prod['description'],
                'care_instructions' => $prod['care_instructions'] ?? null,
                'spesifikasi' => $prod['spesifikasi'] ?? null,
                'is_active' => true,
            ]);
            $createdProducts[] = $created;
        }

        // Hapus kategori yang tidak lagi memiliki produk
        Category::whereNotIn('name', array_keys($categories))->delete();

        // Sesuaikan relasi order_items yang ada agar merujuk ke produk baru
        $allOrderItems = OrderItem::all();
        if ($allOrderItems->count() > 0 && count($createdProducts) > 0) {
            $numProducts = count($createdProducts);
            foreach ($allOrderItems as $idx => $item) {
                $targetProduct = $createdProducts[$idx % $numProducts];
                $item->product_id = $targetProduct->id;
                $item->price = $targetProduct->harga;
                $item->subtotal = $targetProduct->harga * $item->quantity;
                $item->save();
            }
        }

        Schema::enableForeignKeyConstraints();
    }
}
