<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * Render the Track Order / Lihat Pesanan page.
     */
    public function trackView(Request $request): Response
    {
        $code = trim($request->query('code', ''));
        $searchedOrder = null;

        if (!empty($code)) {
            $searchedOrder = Order::with('items.product')
                ->where('order_number', strtoupper($code))
                ->first();
        }

        $userOrders = [];
        if ($request->user()) {
            $userOrders = Order::with('items.product')
                ->where('user_id', $request->user()->id)
                ->latest()
                ->get();
        }

        return Inertia::render('TrackOrder', [
            'userOrders' => $userOrders,
            'initialSearchedOrder' => $searchedOrder,
            'initialCode' => $code,
        ]);
    }

    /**
     * API to search and track an order by order_number.
     */
    public function apiTrack(Request $request)
    {
        $code = strtoupper(trim($request->input('code', $request->query('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan masukkan nomor atau kode pesanan.',
            ], 422);
        }

        $order = Order::with('items.product')
            ->where('order_number', $code)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan dengan kode "' . $code . '" tidak ditemukan. Pastikan format penulisan sudah benar (contoh: FLG-2026-1024).',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'order' => $order,
        ]);
    }

    /**
     * API to create a new order from checkout.
     */
    public function apiCheckout(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:50',
            'customer_email' => 'nullable|string|email|max:255',
            'shipping_address' => 'required|string',
            'total_price' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.productId' => 'required|integer',
            'items.*.unitPrice' => 'required|numeric',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.subtotal' => 'required|numeric',
            'notes' => 'nullable|string',
        ]);

        $orderNumber = 'FLG-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -4));

        $user = $request->user();
        $email = !empty($validated['customer_email']) 
            ? $validated['customer_email'] 
            : ($user ? $user->email : 'pelanggan@floristgo.id');

        $notesWithPayment = trim(
            ($validated['payment_method'] ? "[Metode Pembayaran: " . strtoupper($validated['payment_method']) . "] " : '') .
            ($validated['notes'] ?? '')
        );

        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => $user ? $user->id : null,
            'customer_name' => $validated['customer_name'],
            'customer_email' => $email,
            'customer_phone' => $validated['customer_phone'],
            'shipping_address' => $validated['shipping_address'],
            'total_price' => $validated['total_price'],
            'status' => 'pending',
            'notes' => $notesWithPayment ?: null,
        ]);

        foreach ($validated['items'] as $item) {
            $order->items()->create([
                'product_id' => $item['productId'],
                'price' => $item['unitPrice'],
                'quantity' => $item['quantity'],
                'subtotal' => $item['subtotal'],
            ]);
        }

        $order->load('items.product');

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat!',
            'order_number' => $orderNumber,
            'order' => $order,
        ], 201);
    }
}

