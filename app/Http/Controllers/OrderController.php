<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    // Halaman lacak pesanan
    public function trackView(Request $request): Response
    {
        // Auto-cancel pesanan expired
        Order::cancelExpiredPendingOrders();

        $code = trim($request->query('code', ''));
        $searchedOrder = null;

        if (!empty($code)) {
            $searchedOrder = Order::with(['items.product', 'reviews'])
                ->where('order_number', strtoupper($code))
                ->first();
            if ($searchedOrder) {
                $this->syncMidtransStatus($searchedOrder);
            }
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

            foreach ($userOrders as $uo) {
                if ($uo->status === 'pending') {
                    $this->syncMidtransStatus($uo);
                }
            }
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
        // Auto-cancel pesanan expired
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

        $this->syncMidtransStatus($order);

        return response()->json([
            'success' => true,
            'order' => $order,
        ]);
    }

    // API konfirmasi pembayaran (Hanya Admin)
    public function apiPayOrder(Request $request)
    {
        // Auto-cancel pesanan expired
        Order::cancelExpiredPendingOrders();

        // Khusus admin
        if (!auth()->check() || (auth()->user()->role !== 'admin' && !auth()->user()->is_admin)) {
            return response()->json([
                'success' => false,
                'message' => 'Hanya Admin yang berwenang untuk mengonfirmasi pembayaran pesanan.',
            ], 403);
        }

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

    // Konfirmasi pesanan diterima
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

        // Validasi hapus pesanan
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
            'user_id' => 'nullable|integer|exists:users,id',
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

        // Pembayaran diatas 500rb tidak diizinkan COD
        if (strtolower($validated['payment_method'] ?? '') === 'cod' && $validated['total_price'] > 500000) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan di atas Rp 500.000 tidak mendukung pembayaran COD untuk mencegah penipuan / pesanan fiktif. Silakan gunakan QRIS atau Transfer Bank.',
            ], 422);
        }

        // Cek stok setiap produk mencukupi sebelum pesanan dibuat
        foreach ($validated['items'] as $item) {
            $productModel = \App\Models\Product::find($item['productId']);
            if ($productModel && $productModel->stock < $item['quantity']) {
                return response()->json([
                    'success' => false,
                    'message' => "Stok bunga '{$productModel->name}' tidak mencukupi (Tersisa: {$productModel->stock} pcs). Silakan sesuaikan jumlah pesanan Anda.",
                ], 422);
            }
        }

        $orderNumber = 'FLG-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -4));

        $user = $request->user();
        $userId = $user ? $user->id : ($request->input('user_id') ?: null);
        $email = !empty($validated['customer_email']) 
            ? $validated['customer_email'] 
            : ($user ? $user->email : 'pelanggan@floristgo.id');

        $notesWithPayment = trim(
            ($validated['payment_method'] ? "[Metode Pembayaran: " . strtoupper($validated['payment_method']) . "] " : '') .
            ($validated['notes'] ?? '')
        );

        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => $userId,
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

        $qrisData = null;
        $methodLower = strtolower($validated['payment_method'] ?? 'qris');
        if ($methodLower === 'qris' && !empty(config('midtrans.server_key'))) {
            $qrisData = $this->ensureMidtransQris($order);
        }

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat!',
            'order_number' => $orderNumber,
            'order' => $order->fresh(['items.product', 'reviews']),
            'qris_string' => $qrisData['qr_string'] ?? null,
            'qris_url' => $qrisData['qr_url'] ?? null,
        ], 201);
    }

    // Webhook notifikasi otomatis dari Midtrans
    public function midtransCallback(Request $request)
    {
        $serverKey = config('midtrans.server_key');
        if (empty($serverKey)) {
            return response()->json(['message' => 'Midtrans not configured'], 400);
        }

        $orderId = $request->input('order_id');
        $statusCode = $request->input('status_code');
        $grossAmount = $request->input('gross_amount');
        $signatureKey = $request->input('signature_key');

        $expectedSignature = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);
        if (!hash_equals($expectedSignature, (string) $signatureKey)) {
            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $order = Order::with('items.product')->where('order_number', $orderId)->first();
        if (!$order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        $this->applyMidtransTransactionStatus($order, $request->input('transaction_status'), $request->input('fraud_status'));

        return response()->json(['message' => 'OK']);
    }

    // Helper: buat / ambil QRIS Midtrans Core API untuk pesanan QRIS pending
    protected function ensureMidtransQris(Order $order): ?array
    {
        $notes = $order->notes ?? '';
        if (preg_match('/\[MidtransQR:\s*([^\]]+)\]/i', $notes, $m)) {
            preg_match('/\[MidtransQRUrl:\s*([^\]]+)\]/i', $notes, $u);
            return ['qr_string' => trim($m[1]), 'qr_url' => isset($u[1]) ? trim($u[1]) : null];
        }

        $serverKey = config('midtrans.server_key');
        if (empty($serverKey) || $order->status !== 'pending') {
            return null;
        }

        $isProd = (bool) config('midtrans.is_production', false);
        $chargeUrl = $isProd
            ? 'https://api.midtrans.com/v2/charge'
            : 'https://api.sandbox.midtrans.com/v2/charge';

        $grossAmount = max(1, (int) round((float) $order->total_price));

        try {
            $response = Http::withBasicAuth($serverKey, '')
                ->acceptJson()
                ->timeout(10)
                ->post($chargeUrl, [
                    'payment_type' => 'qris',
                    'transaction_details' => [
                        'order_id' => $order->order_number,
                        'gross_amount' => $grossAmount,
                    ],
                    'customer_details' => [
                        'first_name' => $order->customer_name,
                        'email' => $order->customer_email ?: 'floristgo2026@gmail.com',
                        'phone' => $order->customer_phone,
                    ],
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $qrString = $data['qr_string'] ?? null;
                $qrUrl = $data['actions'][0]['url'] ?? null;

                if ($qrString) {
                    $extra = "[MidtransQR: {$qrString}]";
                    if ($qrUrl) {
                        $extra .= " [MidtransQRUrl: {$qrUrl}]";
                    }
                    $order->notes = trim(($order->notes ? $order->notes . ' ' : '') . $extra);
                    $order->save();

                    return ['qr_string' => $qrString, 'qr_url' => $qrUrl];
                }
            }
        } catch (\Throwable $e) {
            // Silent fallback
        }

        return null;
    }

    // Helper: cek status Midtrans langsung (penting untuk localhost tanpa webhook)
    protected function syncMidtransStatus(Order $order): void
    {
        if ($order->status !== 'pending') {
            return;
        }

        $notesUpper = strtoupper($order->notes ?? '');
        if (str_contains($notesUpper, 'PEMBAYARAN: COD')) {
            return;
        }

        if (str_contains($notesUpper, 'PEMBAYARAN: QRIS') && !str_contains($notesUpper, '[MIDTRANSQR:')) {
            $this->ensureMidtransQris($order);
        }

        $serverKey = config('midtrans.server_key');
        if (empty($serverKey)) {
            return;
        }

        $isProd = (bool) config('midtrans.is_production', false);
        $statusUrl = ($isProd ? 'https://api.midtrans.com/v2/' : 'https://api.sandbox.midtrans.com/v2/')
            . urlencode($order->order_number) . '/status';

        try {
            $res = Http::withBasicAuth($serverKey, '')
                ->acceptJson()
                ->timeout(3)
                ->get($statusUrl);

            if ($res->successful()) {
                $data = $res->json();
                if (!empty($data['transaction_status'])) {
                    $this->applyMidtransTransactionStatus(
                        $order,
                        $data['transaction_status'],
                        $data['fraud_status'] ?? null
                    );
                }
            }
        } catch (\Throwable $e) {
            // Abaikan timeout agar halaman tetap cepat
        }
    }

    // Helper: perbarui status order & pulihkan stok jika gagal
    protected function applyMidtransTransactionStatus(Order $order, ?string $txStatus, ?string $fraudStatus): void
    {
        if ($txStatus === 'settlement' || ($txStatus === 'capture' && $fraudStatus !== 'challenge')) {
            if ($order->status === 'pending') {
                $order->status = 'processing';
                $order->save();
            }
        } elseif (in_array($txStatus, ['expire', 'cancel', 'deny'], true)) {
            if ($order->status === 'pending') {
                $order->status = 'cancelled';
                $order->save();

                foreach ($order->items as $item) {
                    if ($item->product) {
                        $item->product->increment('stock', $item->quantity);
                    }
                }
            }
        }
    }
}
