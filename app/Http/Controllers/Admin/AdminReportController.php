<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminReportController extends Controller
{
    /**
     * Tampilkan halaman manajemen stok inventaris admin
     */
    public function index(Request $request)
    {
        $products = Product::with('category')
            ->orderBy('id', 'desc')
            ->get();

        $categories = Category::all();

        // Pesanan
        $orders = Order::with(['items.product.category'])
            ->latest()
            ->get();

        // Metrik
        $totalItems = $products->count();
        $totalUnits = (int) $products->sum('stock');
        $outOfStockCount = $products->where('stock', '<=', 0)->count();
        $lowStockCount = $products->where('stock', '>', 0)->where('stock', '<=', 10)->count();
        $inStockCount = $products->where('stock', '>', 10)->count();
        $totalValuation = (float) $products->sum(function ($p) {
            return ($p->stock ?? 0) * ($p->harga ?? 0);
        });

        $stats = [
            'totalItems' => $totalItems,
            'totalUnits' => $totalUnits,
            'inStock' => $inStockCount,
            'lowStock' => $lowStockCount,
            'outOfStock' => $outOfStockCount,
            'totalValuation' => $totalValuation,
        ];

        // Rekapitulasi Penjualan
        $productSales = $products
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

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'products' => $products,
                'categories' => $categories,
                'stats' => $stats,
                'productSales' => $productSales,
                'orders' => $orders,
            ]);
        }

        return Inertia::render('Admin/ReportAdmin', [
            'products' => $products,
            'categories' => $categories,
            'stats' => $stats,
            'productSales' => $productSales,
            'orders' => $orders,
        ]);
    }

    /**
     * Perbarui jumlah stok produk
     */
    public function updateStock(Request $request, $id)
    {
        $validated = $request->validate([
            'stock' => 'required|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $product = Product::with('category')->findOrFail($id);
        $oldStock = $product->stock;
        $product->stock = $validated['stock'];

        if (isset($validated['is_active'])) {
            $product->is_active = $validated['is_active'];
        }

        $product->save();

        return response()->json([
            'success' => true,
            'message' => "Stok produk \"{$product->name}\" berhasil diubah dari {$oldStock} menjadi {$product->stock} unit.",
            'product' => $product,
        ]);
    }

    /**
     * Perbarui stok secara massal (batch update)
     */
    public function batchUpdate(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:products,id',
            'items.*.stock' => 'required|integer|min:0',
        ]);

        foreach ($validated['items'] as $item) {
            Product::where('id', $item['id'])->update(['stock' => $item['stock']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Seluruh perubahan stok berhasil disimpan ke database.',
        ]);
    }
}
