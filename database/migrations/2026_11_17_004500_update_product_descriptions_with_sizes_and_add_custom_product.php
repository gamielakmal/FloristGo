<?php

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        $sizeMap = [
            'Bunga Papan Duka Cita' => [
                'desc' => "Rangkaian bunga papan ucapan belasungkawa dan duka cita mendalam dengan nuansa warna khidmat serta rangkaian bunga segar pilihan di bagian atas dan bawah.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Pernikahan' => [
                'desc' => "Bunga papan pernikahan eksklusif dengan aksen motif double heart meriah, melambangkan kebahagiaan dan doa restu terbaik untuk kedua mempelai.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Ulang Tahun' => [
                'desc' => "Bunga papan peringatan hari ulang tahun atau anniversary instansi dan korporasi dengan ornamen mahkota bunga megah dan paduan warna elegan.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Dirgahayu' => [
                'desc' => "Karangan bunga papan resmi ucapan Dirgahayu dan perayaan ulang tahun instansi militer, kepolisian, kementerian, atau BUMN dengan susunan bunga rapi.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Selamat Sukses' => [
                'desc' => "Karangan bunga papan ucapan selamat & sukses atas pencapaian gelar, wisuda, sidang promosi doktor, maupun kelulusan akademik universitas.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Pelantikan' => [
                'desc' => "Bunga papan ucapan selamat dan sukses atas pelantikan pejabat, serah terima jabatan (sertijab), mutasi, maupun promosi jabatan instansi.\n\n📏 Perkiraan Ukuran: ± 200 cm x 125 cm (2.0 m x 1.25 m)",
                'ukuran' => '2.0m x 1.25m',
            ],
            'Bunga Papan Selamat Mewah' => [
                'desc' => "Karangan bunga papan ukuran besar dengan lis bunga keliling lebat bertingkat dan kombinasi warna cerah yang mencuri perhatian di setiap acara prestisius.\n\n📏 Perkiraan Ukuran: ± 200 cm x 150 cm (2.0 m x 1.5 m - Ekstra Lebar)",
                'ukuran' => '2.0m x 1.5m (Ekstra Lebar)',
            ],
            'Bunga Standing Duka Cita' => [
                'desc' => "Rangkaian standing flower duka cita elegan menggunakan kombinasi mawar putih segar, krisan putih lebat, dan selubung kain tulle premium.\n\n📏 Perkiraan Ukuran: ± Tinggi 150 cm x Lebar 55 cm (Tripod Standing Besi)",
                'ukuran' => 'Tinggi ± 150 cm x Lebar 55 cm',
            ],
            'Bunga Standing Mawar Lily' => [
                'desc' => "Standing flower mewah bertingkat dengan mahkota bunga lily putih wangi dipadukan krisan dan mawar putih segar untuk ucapan simpati berkelas.\n\n📏 Perkiraan Ukuran: ± Tinggi 160 cm x Lebar 60 cm (Tripod Standing Besi Bertingkat)",
                'ukuran' => 'Tinggi ± 160 cm x Lebar 60 cm',
            ],
            'Buket Mawar Merah' => [
                'desc' => "Rangkaian buket mawar merah segar berbalut kertas pembungkus semi-transparan warna hitam mewah dengan taburan baby's breath cantik.\n\n📏 Perkiraan Ukuran: ± Tinggi 48 cm x Lebar 35 cm (Ukuran Medium / Sedang)",
                'ukuran' => 'Tinggi ± 48 cm x Lebar 35 cm (Medium)',
            ],
            'Buket Mawar Lily Pink' => [
                'desc' => "Buket perpaduan bunga lily stargazer merah muda segar dan mawar soft pink dengan kemasan pita satin dan wrapping merah muda menawan.\n\n📏 Perkiraan Ukuran: ± Tinggi 52 cm x Lebar 40 cm (Ukuran Medium / Sedang)",
                'ukuran' => 'Tinggi ± 52 cm x Lebar 40 cm (Medium)',
            ],
            'Buket Mawar Hati' => [
                'desc' => "Rangkaian buket mawar istimewa berbentuk hati (heart shape) dari kombinasi mawar merah dan mawar putih, dilengkapi lilitan lampu LED peri yang bercahaya romantis.\n\n📏 Perkiraan Ukuran: ± Tinggi 48 cm x Lebar 42 cm (Ukuran Medium / Sedang)",
                'ukuran' => 'Tinggi ± 48 cm x Lebar 42 cm (Love Shape)',
            ],
            'Buket Uang Kipas' => [
                'desc' => "Buket uang (money bouquet) eksklusif formasi kipas bertingkat berpadu bunga matahari mekar cerah dan mawar fuchsia untuk hadiah wisuda atau ulang tahun.\n\n📏 Perkiraan Ukuran: ± Tinggi 55 cm x Lebar 45 cm (Ukuran Besar / Large)",
                'ukuran' => 'Tinggi ± 55 cm x Lebar 45 cm (Large)',
            ],
        ];

        // Perbarui deskripsi dan spesifikasi produk yang ada
        foreach ($sizeMap as $name => $info) {
            $product = Product::where('name', $name)->first();
            if ($product) {
                $product->description = $info['desc'];
                $specs = is_array($product->spesifikasi) ? $product->spesifikasi : (json_decode($product->spesifikasi ?? '', true) ?: []);
                $specs['ukuran'] = $info['ukuran'];
                $product->spesifikasi = $specs;
                $product->save();
            }
        }

        // Tambah produk Custom jika belum ada
        $customName = 'Custom Request Buket & Rangkaian Bunga';
        $existingCustom = Product::where('name', 'LIKE', '%Custom Request%')->orWhere('name', 'LIKE', '%Custom Buket%')->first();

        if (!$existingCustom) {
            $buketCat = Category::where('name', 'Buket Bunga')->first() ?? Category::first();
            if ($buketCat) {
                // Tentukan next ID yang pas
                $maxId = (int) (Product::max('id') ?: 0);
                Product::create([
                    'category_id' => $buketCat->id,
                    'name' => $customName,
                    'slug' => Str::slug($customName),
                    'harga' => 150000,
                    'stock' => 50,
                    'img' => '/images/products/custom-bouquet.jpg',
                    'badge' => 'Custom',
                    'is_hero' => false,
                    'is_active' => true,
                    'description' => "Layanan pesanan rangkaian bunga custom sesuai keinginan dan tema spesial Anda (bebas request pilihan jenis bunga segar/artificial, tema warna kertas wrapping, pita satin, kartu ucapan, buket uang, buket snack, buket boneka wisuda, hingga standing flower/bunga papan khusus).\n\n📏 Perkiraan Ukuran: Disesuaikan dengan kebutuhan & preferensi Anda (mulai dari Small ± 30 cm, Medium ± 45 cm, Large ± 60 cm, hingga ukuran Jumbo).\n\n💬 Info & Pemesanan Custom:\nWebsite FloristGo menyediakan produk ini untuk pemesanan antrean buket custom. Untuk konsultasi spesifikasi desain lebih lanjut, request referensi foto bunga, pemilihan warna, serta penyesuaian budget, Anda sangat disarankan untuk langsung menghubungi WhatsApp Sari Florist (0895-3858-32576). Tim florist kami siap merangkai pesanan sesuai impian Anda!",
                    'care_instructions' => [
                        'Instruksi perawatan disesuaikan dengan jenis bunga (segar/artifisial) yang Anda sepakati via WhatsApp.',
                        'Untuk bunga potong segar, potong ujung tangkai dan berikan air dingin bersih pada vas/busa.',
                    ],
                    'spesifikasi' => [
                        'ukuran' => 'Bebas sesuai permintaan (Custom Size S / M / L / Jumbo)',
                        'jenis_bunga' => 'Bunga segar / artificial / dried flowers pilihan',
                        'wrapping' => 'Bebas pilih warna kertas selofan & pita satin premium',
                        'konsultasi' => 'WhatsApp Sari Florist (+62 895-3858-32576)',
                    ],
                ]);
            }
        }
    }

    public function down(): void
    {
        Product::where('name', 'Custom Request Buket & Rangkaian Bunga')->delete();
    }
};
