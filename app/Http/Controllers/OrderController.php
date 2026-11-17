<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    // Halaman lacak pesanan
    public function trackView(Request $request): Response
    {
        // Otomatis batalkan pesanan pending yang sudah melewati batas waktu 24 jam
        Order::cancelExpiredPendingOrders();

        $code = trim($request->query('code', ''));
        $searchedOrder = null;

        if (!empty($code)) {
            $searchedOrder = Order::with(['items.product', 'reviews'])
                ->where('order_number', strtoupper($code))
                ->first();
        }

        $userOrders = [];
        if ($request->user()) {
            $userOrders = Order::with(['items.product', 'reviews'])
                ->where(function ($q) use ($request) {
                    $q->where('user_id', $request->user()->id)
                      ->orWhere('customer_email', $request->user()->email);
                })
                ->latest()
                ->get();
        }

        return Inertia::render('User/TrackOrderUser', [
            'userOrders' => $userOrders,
            'initialSearchedOrder' => $searchedOrder,
            'initialCode' => $code,
        ]);
    }

    // API lacak pesanan
    public function apiTrack(Request $request)
    {
        // Otomatis batalkan pesanan pending yang sudah melewati batas waktu 24 jam
        Order::cancelExpiredPendingOrders();

        $code = strtoupper(trim($request->input('code', $request->query('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan masukkan nomor atau kode pesanan.',
            ], 422);
        }

        $order = Order::with(['items.product', 'reviews'])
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

    // API konfirmasi pembayaran
    public function apiPayOrder(Request $request)
    {
        // Otomatis batalkan pesanan pending yang sudah melewati batas waktu 24 jam
        Order::cancelExpiredPendingOrders();

        $code = strtoupper(trim($request->input('order_number', $request->input('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan sertakan kode pesanan yang valid.',
            ], 422);
        }

        $order = Order::with(['items.product', 'reviews'])
            ->where('order_number', $code)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan dengan kode "' . $code . '" tidak ditemukan.',
            ], 404);
        }

        if ($order->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini sudah dibatalkan atau masa tenggat pembayaran 24 jam telah berakhir.',
                'order' => $order,
            ], 400);
        }

        // Update status ke processing
        $order->status = 'processing';
        $order->save();
        $order->load(['items.product', 'reviews']);

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran berhasil diverifikasi! Pesanan Anda kini sedang diproses dan dirangkai florist.',
            'order' => $order,
        ]);
    }

    // API konfirmasi pesanan diterima oleh pelanggan
    public function apiReceiveOrder(Request $request)
    {
        $code = strtoupper(trim($request->input('order_number', $request->input('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan sertakan kode pesanan yang valid.',
            ], 422);
        }

        $order = Order::with(['items.product', 'reviews'])
            ->where('order_number', $code)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan dengan kode "' . $code . '" tidak ditemukan.',
            ], 404);
        }

        if ($order->status === 'completed') {
            return response()->json([
                'success' => true,
                'message' => 'Pesanan sudah berstatus diterima sebelumnya.',
                'order' => $order,
            ]);
        }

        if ($order->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan yang telah dibatalkan tidak dapat dikonfirmasi.',
            ], 400);
        }

        // Update status ke completed (Diterima)
        $order->status = 'completed';
        $order->save();
        $order->load(['items.product', 'reviews']);

        return response()->json([
            'success' => true,
            'message' => 'Terima kasih! Pesanan ' . $order->order_number . ' telah berhasil dikonfirmasi diterima.',
            'order' => $order,
        ]);
    }

    // API batalkan pesanan
    public function apiCancelOrder(Request $request)
    {
        $code = strtoupper(trim($request->input('order_number', $request->input('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan sertakan kode pesanan yang valid.',
            ], 422);
        }

        $order = Order::with(['items.product', 'reviews'])
            ->where('order_number', $code)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan dengan kode "' . $code . '" tidak ditemukan.',
            ], 404);
        }

        if ($order->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan yang sudah selesai tidak dapat dibatalkan.',
            ], 400);
        }

        if ($order->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini sudah dibatalkan sebelumnya.',
            ], 400);
        }

        // Update status ke cancelled
        $order->status = 'cancelled';
        $order->save();
        $order->load(['items.product', 'reviews']);

        // Kembalikan stok produk
        foreach ($order->items as $item) {
            if ($item->product) {
                $item->product->increment('stock', $item->quantity);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Pesanan ' . $order->order_number . ' berhasil dibatalkan dan stok dikembalikan.',
            'order' => $order,
        ]);
    }

    // API hapus pesanan yang dibatalkan
    public function apiDeleteOrder(Request $request)
    {
        $code = strtoupper(trim($request->input('order_number', $request->input('code', ''))));

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan sertakan kode pesanan yang valid.',
            ], 422);
        }

        $order = Order::where('order_number', $code)->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan dengan kode "' . $code . '" tidak ditemukan.',
            ], 404);
        }

        // Hanya pesanan yang dibatalkan yang boleh dihapus
        if ($order->status !== 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya pesanan yang telah dibatalkan yang dapat dihapus.',
            ], 422);
        }

        $orderNum = $order->order_number;
        $order->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data pesanan ' . $orderNum . ' berhasil dihapus.',
            'order_number' => $orderNum,
        ]);
    }

    // API checkout pesanan baru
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

        // Simpan item & kurangi stok
        foreach ($validated['items'] as $item) {
            $order->items()->create([
                'product_id' => $item['productId'],
                'price' => $item['unitPrice'],
                'quantity' => $item['quantity'],
                'subtotal' => $item['subtotal'],
            ]);

            $productModel = \App\Models\Product::find($item['productId']);
            if ($productModel) {
                $productModel->decrement('stock', $item['quantity']);
            }
        }

        $order->load(['items.product', 'reviews']);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat!',
            'order_number' => $orderNumber,
            'order' => $order,
        ], 201);
    }
}
