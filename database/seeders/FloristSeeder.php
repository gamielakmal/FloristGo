<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FloristSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Buket Bunga' => 'Rangkaian buket bunga indah untuk berbagai momen istimewa.',
            'Bunga Wisuda' => 'Bunga ucapan kelulusan & ucapan selamat.',
            'Bunga Meja' => 'Rangkaian bunga meja segar penghias ruangan.',
            'Tanaman Hias' => 'Tanaman hias indoor & outdoor pilihan.',
            'Hampers' => 'Paket hampers bunga & bingkisan eksklusif.',
        ];

        $categoryModels = [];
        foreach ($categories as $name => $description) {
            $categoryModels[$name] = Category::create([
                'name' => $name,
                'slug' => Str::slug($name),
                'description' => $description,
            ]);
        }

        $products = [
            [
                'name' => 'Classic Mawar Merah',
                'kategori' => 'Buket Bunga',
                'harga' => 250000,
                'img' => '/images/products/classic-mawar.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Graduation Bloom',
                'kategori' => 'Buket Bunga',
                'harga' => 250000,
                'img' => '/images/products/bouquet-wisuda.jpg',
                'badge' => 'Baru',
            ],
            [
                'name' => 'Sunflower',
                'kategori' => 'Bunga Wisuda',
                'harga' => 250000,
                'img' => '/images/products/sunflowers.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Pastel Peony Dream',
                'kategori' => 'Buket Bunga',
                'harga' => 250000,
                'img' => '/images/products/pastel-peony.jpg',
                'badge' => 'Populer',
            ],
            [
                'name' => 'Rose Vase',
                'kategori' => 'Bunga Meja',
                'harga' => 250000,
                'img' => '/images/products/rose-vase.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Decorative Plants',
                'kategori' => 'Tanaman Hias',
                'harga' => 250000,
                'img' => '/images/products/decorative-plants.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Special Gift',
                'kategori' => 'Bunga Wisuda',
                'harga' => 250000,
                'img' => '/images/products/special-gift.jpg',
                'badge' => 'Promo',
            ],
            [
                'name' => 'Flower Basket',
                'kategori' => 'Hampers',
                'harga' => 250000,
                'img' => '/images/products/custom-bouquet.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Pink Tulip Delight',
                'kategori' => 'Buket Bunga',
                'harga' => 300000,
                'img' => '/images/products/pink-tulip.jpg',
                'badge' => 'Baru',
            ],
            [
                'name' => 'White Lily Bouquet',
                'kategori' => 'Buket Bunga',
                'harga' => 280000,
                'img' => '/images/products/white-lily.jpg',
                'badge' => null,
            ],
            [
                'name' => 'Anniversary Rose Box',
                'kategori' => 'Hampers',
                'harga' => 450000,
                'img' => '/images/products/anniversary-rose-box.jpg',
                'badge' => 'Populer',
            ],
            [
                'name' => 'Garden Mix Bouquet',
                'kategori' => 'Buket Bunga',
                'harga' => 220000,
                'img' => '/images/products/garden-mix.jpg',
                'badge' => null,
            ],
        ];

        foreach ($products as $prod) {
            Product::create([
                'category_id' => $categoryModels[$prod['kategori']]->id,
                'name' => $prod['name'],
                'slug' => Str::slug($prod['name']),
                'harga' => $prod['harga'],
                'stock' => 15,
                'img' => $prod['img'],
                'badge' => $prod['badge'],
                'is_active' => true,
            ]);
        }
    }
}
