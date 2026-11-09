<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first();

        // 1. Logged in user order 1: In progress / Sedang Dirangkai
        if ($user && !Order::where('order_number', 'FLG-2026-8821')->exists()) {
            $order1 = Order::create([
                'order_number' => 'FLG-2026-8821',
                'user_id' => $user->id,
                'customer_name' => $user->name,
                'customer_email' => $user->email,
                'customer_phone' => '081234567890',
                'shipping_address' => 'Jl. Dago Asri No. 12, Bandung, Jawa Barat',
                'total_price' => 550000,
                'status' => 'processing',
                'notes' => 'Tolong sertakan kartu ucapan selamat ulang tahun warna pink.',
            ]);

            OrderItem::create([
                'order_id' => $order1->id,
                'product_id' => 1, // Classic Mawar Merah
                'price' => 250000,
                'quantity' => 1,
                'subtotal' => 250000,
            ]);

            OrderItem::create([
                'order_id' => $order1->id,
                'product_id' => 9, // Pink Tulip Delight
                'price' => 300000,
                'quantity' => 1,
                'subtotal' => 300000,
            ]);
        }

        // 2. Logged in user order 2: Completed / Selesai
        if ($user && !Order::where('order_number', 'FLG-2026-7510')->exists()) {
            $order2 = Order::create([
                'order_number' => 'FLG-2026-7510',
                'user_id' => $user->id,
                'customer_name' => $user->name,
                'customer_email' => $user->email,
                'customer_phone' => '081234567890',
                'shipping_address' => 'Jl. Riau No. 45, Bandung, Jawa Barat',
                'total_price' => 450000,
                'status' => 'completed',
                'notes' => 'Bunga tiba dalam kondisi sangat harum dan segar.',
            ]);

            OrderItem::create([
                'order_id' => $order2->id,
                'product_id' => 11, // Anniversary Rose Box
                'price' => 450000,
                'quantity' => 1,
                'subtotal' => 450000,
            ]);
        }

        // 3. Guest order 1: Sedang Dikirim (Shipped)
        if (!Order::where('order_number', 'FLG-2026-1024')->exists()) {
            $order3 = Order::create([
                'order_number' => 'FLG-2026-1024',
                'user_id' => null,
                'customer_name' => 'Siti Rahma',
                'customer_email' => 'siti.rahma@gmail.com',
                'customer_phone' => '085712345678',
                'shipping_address' => 'Jl. Setiabudi No. 88, Sukasari, Kota Bandung',
                'total_price' => 250000,
                'status' => 'shipped',
                'notes' => 'Kirim sebelum jam 2 siang untuk wisuda.',
            ]);

            OrderItem::create([
                'order_id' => $order3->id,
                'product_id' => 2, // Graduation Bloom
                'price' => 250000,
                'quantity' => 1,
                'subtotal' => 250000,
            ]);
        }

        // 4. Guest order 2: Pembayaran Diterima / Paid
        if (!Order::where('order_number', 'FLG-2026-3398')->exists()) {
            $order4 = Order::create([
                'order_number' => 'FLG-2026-3398',
                'user_id' => null,
                'customer_name' => 'Budi Santoso',
                'customer_email' => 'budi.santoso@yahoo.com',
                'customer_phone' => '081398765432',
                'shipping_address' => 'Jl. Asia Afrika No. 10, Sumur Bandung',
                'total_price' => 250000,
                'status' => 'paid',
                'notes' => 'Pita warna kuning keemasan.',
            ]);

            OrderItem::create([
                'order_id' => $order4->id,
                'product_id' => 3, // Sunflower
                'price' => 250000,
                'quantity' => 1,
                'subtotal' => 250000,
            ]);
        }

        // 5. Complete set of demo orders for Gamiel Akmal (id 5 or matching email)
        $gamielUser = User::where('email', 'gamielakmal2024@gmail.com')->first() ?: $user;
        if ($gamielUser) {
            // Completed Order
            if (!Order::where('order_number', 'FLG-20261015-88A1')->exists()) {
                $completedOrd = Order::create([
                    'order_number' => 'FLG-20261015-88A1',
                    'user_id' => $gamielUser->id,
                    'customer_name' => $gamielUser->name,
                    'customer_email' => $gamielUser->email,
                    'customer_phone' => '081383187998',
                    'shipping_address' => 'Jalan Gajah III No 7 Komplek Suaka Indah, Cimahi Selatan, Kota Cimahi',
                    'total_price' => 450000,
                    'status' => 'completed',
                    'notes' => 'Pesanan diterima tepat waktu, buket sangat cantik dan harum.',
                ]);

                OrderItem::create([
                    'order_id' => $completedOrd->id,
                    'product_id' => 11,
                    'price' => 450000,
                    'quantity' => 1,
                    'subtotal' => 450000,
                ]);
            }

            // Cancelled Order
            if (!Order::where('order_number', 'FLG-20261014-11C3')->exists()) {
                $cancelledOrd = Order::create([
                    'order_number' => 'FLG-20261014-11C3',
                    'user_id' => $gamielUser->id,
                    'customer_name' => $gamielUser->name,
                    'customer_email' => $gamielUser->email,
                    'customer_phone' => '081383187998',
                    'shipping_address' => 'Jalan Gajah III No 7 Komplek Suaka Indah, Cimahi Selatan, Kota Cimahi',
                    'total_price' => 250000,
                    'status' => 'cancelled',
                    'notes' => 'Pesanan dibatalkan oleh pelanggan.',
                ]);

                OrderItem::create([
                    'order_id' => $cancelledOrd->id,
                    'product_id' => 1,
                    'price' => 250000,
                    'quantity' => 1,
                    'subtotal' => 250000,
                ]);
            }
        }
    }
}
