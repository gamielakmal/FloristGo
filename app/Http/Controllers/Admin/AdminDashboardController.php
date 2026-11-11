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
        $orders = Order::with('items.product.category')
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

        return Inertia::render('Admin/DashboardAdmin', [
            'orders' => $orders,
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

        $order->status = $validated['status'];
        $order->save();
        $order->load('items.product.category');

        return response()->json([
            'success' => true,
            'message' => 'Status pesanan ' . $order->order_number . ' berhasil diubah menjadi ' . $order->status . '.',
            'order' => $order,
        ]);
    }
}
