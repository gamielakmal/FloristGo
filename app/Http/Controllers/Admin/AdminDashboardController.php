<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    // Dashboard admin
    public function index(): Response
    {
        // Otomatis batalkan pesanan pending yang melewati batas 24 jam
        Order::cancelExpiredPendingOrders();

        // Data pesanan
        $orders = Order::with(['items.product.category', 'reviews'])
            ->latest()
            ->get();

        // Statistik operasional 4 Tahap
        $totalOrdersCount = $orders->count();
        $pendingOrdersCount = $orders->where('status', 'pending')->count();
        $dirangkaiOrdersCount = $orders->whereIn('status', ['paid', 'processing'])->count();
        $shippedOrdersCount = $orders->where('status', 'shipped')->count();
        $processingOrdersCount = $dirangkaiOrdersCount + $shippedOrdersCount;
        $completedOrdersCount = $orders->where('status', 'completed')->count();
        $cancelledOrdersCount = $orders->where('status', 'cancelled')->count();

        // Total pendapatan
        $totalRevenue = $orders->where('status', '!=', 'cancelled')->sum('total_price');

        $totalCustomersCount = User::where('role', 'user')->count();
        $totalProductsCount = Product::count();

        // Rekapitulasi hasil penjualan produk
        $productSales = Product::with('category')
            ->get()
            ->map(function ($product) use ($orders) {
                $totalSold = 0;
                $totalRevenueItem = 0;

                foreach ($orders as $order) {
                    if ($order->status === 'cancelled') {
                        continue;
                    }

                    if ($order->items) {
                        foreach ($order->items as $item) {
                            if ($item->product_id === $product->id) {
                                $qty = (int) ($item->quantity ?? 1);
                                $unitPrice = (float) ($item->price ?? $product->harga ?? 0);
                                $subtotal = (float) ($item->subtotal ?? ($unitPrice * $qty));
                                $totalSold += $qty;
                                $totalRevenueItem += $subtotal;
                            }
                        }
                    }
                }

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'category' => $product->category->name ?? 'Buket Bunga',
                    'price' => (float) $product->harga,
                    'stock' => (int) $product->stock,
                    'image' => $product->img,
                    'total_sold' => $totalSold,
                    'total_revenue' => $totalRevenueItem,
                ];
            })
            ->sortByDesc('total_sold')
            ->values();

        return Inertia::render('Admin/DashboardAdmin', [
            'orders' => $orders,
            'productSales' => $productSales,
            'stats' => [
                'totalOrders' => $totalOrdersCount,
                'pendingOrders' => $pendingOrdersCount,
                'dirangkaiOrders' => $dirangkaiOrdersCount,
                'shippedOrders' => $shippedOrdersCount,
                'processingOrders' => $processingOrdersCount,
                'completedOrders' => $completedOrdersCount,
                'cancelledOrders' => $cancelledOrdersCount,
                'totalRevenue' => $totalRevenue,
                'totalCustomers' => $totalCustomersCount,
                'totalProducts' => $totalProductsCount,
            ],
        ]);
    }

    // Update status pesanan
    public function updateOrderStatus(Request $request, string $orderNumber)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,paid,processing,shipped,completed,cancelled',
        ]);

        $order = Order::with('items.product')
            ->where('order_number', strtoupper($orderNumber))
            ->firstOrFail();

        // Pesanan yang sudah selesai & diterima tidak dapat diubah statusnya lagi
        if ($order->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ' . $order->order_number . ' sudah selesai & diterima. Status tidak dapat diubah lagi.',
            ], 422);
        }

        $order->status = $validated['status'];
        $order->save();
        $order->load('items.product.category');

        return response()->json([
            'success' => true,
            'message' => 'Status pesanan ' . $order->order_number . ' berhasil diubah menjadi ' . $order->status . '.',
            'order' => $order,
        ]);
    }

    // Hapus data pesanan (hanya untuk pesanan yang dibatalkan)
    public function deleteOrder(string $orderNumber)
    {
        $order = Order::where('order_number', strtoupper($orderNumber))->firstOrFail();

        if ($order->status !== 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya pesanan dengan status dibatalkan yang dapat dihapus dari sistem.',
            ], 422);
        }

        $orderNum = $order->order_number;
        $order->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data pesanan ' . $orderNum . ' berhasil dihapus secara permanen.',
            'order_number' => $orderNum,
        ]);
    }
}
