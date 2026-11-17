<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ReviewController extends Controller
{
    /**
     * Simpan atau perbarui rating & ulasan dari pesanan yang sudah diterima (completed).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_number' => 'required|string',
            'product_id' => 'required|exists:products,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $order = Order::with('items.product')
            ->where('order_number', strtoupper(trim($validated['order_number'])))
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        if ($order->status !== 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Ulasan hanya dapat diberikan setelah pesanan berstatus selesai dan diterima.',
            ], 422);
        }

        // Pastikan produk benar-benar dibeli dalam pesanan ini
        $isItemInOrder = $order->items->contains('product_id', $validated['product_id']);
        if (!$isItemInOrder) {
            return response()->json([
                'success' => false,
                'message' => 'Produk ini tidak ada dalam daftar pesanan Anda.',
            ], 422);
        }

        $userId = Auth::id() ?: $order->user_id;
        $customerName = Auth::user()?->name ?: ($order->customer_name ?: 'Pelanggan FloristGo');

        $review = Review::updateOrCreate(
            [
                'order_id' => $order->id,
                'product_id' => $validated['product_id'],
            ],
            [
                'user_id' => $userId,
                'customer_name' => $customerName,
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
            ]
        );

        // Ambil ulasan terbaru pesanan
        $allOrderReviews = Review::where('order_id', $order->id)->get();

        return response()->json([
            'success' => true,
            'message' => 'Terima kasih! Rating & ulasan Anda berhasil disimpan.',
            'review' => $review,
            'order_reviews' => $allOrderReviews,
        ]);
    }
}

