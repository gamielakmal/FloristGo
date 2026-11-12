<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminStockController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProfileController;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    // Redirect admin
    if (auth()->check() && auth()->user()->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    return view('home');
});

Route::get('/shop', function () {
    // Data produk & kategori
    $products = Product::with('category')
        ->where('is_active', true)
        ->latest('id')
        ->get();
    $categories = Category::all();

    return view('shop', [
        'products' => $products,
        'categories' => $categories,
    ]);
})->name('shop');

Route::get('/shop/{id}', function ($id) {
    // Detail produk
    $product = Product::with('category')->find($id);
    $relatedProducts = $product
        ? Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(4)
            ->get()
        : [];

    return view('shop-detail', [
        'productId' => $id,
        'product' => $product,
        'relatedProducts' => $relatedProducts,
    ]);
})->name('shop.detail');

Route::get('/cart', function () {
    return view('cart');
})->name('cart');

Route::get('/track-order', [OrderController::class, 'trackView'])->name('track-order');
Route::get('/pesanan', [OrderController::class, 'trackView'])->name('pesanan');
Route::match(['get', 'post'], '/api/track-order', [OrderController::class, 'apiTrack'])->name('api.track-order');
Route::post('/api/checkout', [OrderController::class, 'apiCheckout'])->name('api.checkout');
Route::post('/api/orders/pay', [OrderController::class, 'apiPayOrder'])->name('api.orders.pay');
Route::post('/api/orders/receive', [OrderController::class, 'apiReceiveOrder'])->name('api.orders.receive');
Route::post('/api/orders/cancel', [OrderController::class, 'apiCancelOrder'])->name('api.orders.cancel');
Route::post('/api/orders/delete', [OrderController::class, 'apiDeleteOrder'])->name('api.orders.delete');

// Dashboard user
Route::get('/dashboard', function () {
    $user = auth()->user();

    // Redirect admin
    if ($user && $user->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    // Batalkan pesanan pending yang melewati batas 24 jam
    Order::cancelExpiredPendingOrders();

    $orders = Order::where('user_id', $user->id)
        ->orWhere('customer_email', $user->email)
        ->with('items.product')
        ->latest()
        ->take(5)
        ->get();

    $activeOrdersCount = Order::where(function ($q) use ($user) {
        $q->where('user_id', $user->id)->orWhere('customer_email', $user->email);
    })
        ->whereIn('status', ['pending', 'processing', 'shipped'])
        ->count();

    $totalOrdersCount = Order::where(function ($q) use ($user) {
        $q->where('user_id', $user->id)->orWhere('customer_email', $user->email);
    })
        ->count();

    return Inertia::render('User/DashboardUser', [
        'orders' => $orders,
        'activeOrdersCount' => $activeOrdersCount,
        'totalOrdersCount' => $totalOrdersCount,
        'status' => session('status'),
    ]);
})->middleware(['auth'])->name('dashboard');

// Rute admin
Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('admin.dashboard');
    Route::get('/dashboard', [AdminDashboardController::class, 'index']);
    Route::post('/orders/{orderNumber}/status', [AdminDashboardController::class, 'updateOrderStatus'])->name('admin.orders.status');
    Route::delete('/orders/{orderNumber}', [AdminDashboardController::class, 'deleteOrder'])->name('admin.orders.delete');
    Route::post('/orders/{orderNumber}/delete', [AdminDashboardController::class, 'deleteOrder']);

    // Katalog produk admin
    Route::get('/shop', [AdminProductController::class, 'index'])->name('admin.shop');
    Route::get('/products/create', [AdminProductController::class, 'create'])->name('admin.products.create');
    Route::post('/products', [AdminProductController::class, 'store'])->name('admin.products.store');
    Route::get('/products/{id}', [AdminProductController::class, 'show'])->name('admin.products.show');
    Route::get('/products/{id}/edit', [AdminProductController::class, 'edit'])->name('admin.products.edit');
    Route::match(['put', 'post'], '/products/{id}', [AdminProductController::class, 'update'])->name('admin.products.update');
    Route::delete('/products/{id}', [AdminProductController::class, 'destroy'])->name('admin.products.destroy');

    // Manajemen Stok Admin
    Route::get('/stock', [AdminStockController::class, 'index'])->name('admin.stock');
    Route::get('/stok', [AdminStockController::class, 'index']);
    Route::patch('/stock/{id}', [AdminStockController::class, 'updateStock'])->name('admin.stock.update');
    Route::post('/stock/batch', [AdminStockController::class, 'batchUpdate'])->name('admin.stock.batch');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::match(['patch', 'post'], '/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
