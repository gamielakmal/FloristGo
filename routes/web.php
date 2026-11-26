<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    // Redirect admin
    if (auth()->check() && auth()->user()->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    $heroProduct = Product::with('category')
        ->where('is_active', true)
        ->orderByDesc('is_hero')
        ->latest('updated_at')
        ->first();

    return view('home', [
        'heroProduct' => $heroProduct,
    ]);
});

Route::get('/shop', function () {
    // Data produk & kategori
    $products = Product::with(['category', 'reviews.user'])
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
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
    $product = Product::with(['category', 'reviews.user'])
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
        ->find($id);
    // Rekomendasi produk
    $relatedProducts = [];
    if ($product) {
        $sameCategory = Product::with(['category', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('is_active', true)
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->latest('id')
            ->take(4)
            ->get();

        $needed = 4 - $sameCategory->count();
        if ($needed > 0) {
            $otherCategory = Product::with(['category', 'reviews'])
                ->withAvg('reviews', 'rating')
                ->withCount('reviews')
                ->where('is_active', true)
                ->where('category_id', '!=', $product->category_id)
                ->where('id', '!=', $product->id)
                ->latest('id')
                ->take($needed)
                ->get();
            $relatedProducts = $sameCategory->merge($otherCategory);
        } else {
            $relatedProducts = $sameCategory;
        }
    }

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
Route::post('/api/midtrans/callback', [OrderController::class, 'midtransCallback'])->name('api.midtrans.callback');
Route::post('/api/orders/pay', [OrderController::class, 'apiPayOrder'])->name('api.orders.pay');
Route::post('/api/orders/receive', [OrderController::class, 'apiReceiveOrder'])->name('api.orders.receive');
Route::post('/api/orders/cancel', [OrderController::class, 'apiCancelOrder'])->name('api.orders.cancel');
Route::post('/api/orders/delete', [OrderController::class, 'apiDeleteOrder'])->name('api.orders.delete');
Route::post('/api/reviews', [ReviewController::class, 'store'])->name('api.reviews.store');
Route::get('/api/hero-product', function () {
    $product = Product::with('category')
        ->where('is_active', true)
        ->orderByDesc('is_hero')
        ->latest('updated_at')
        ->first();

    return response()->json(['success' => true, 'product' => $product]);
})->name('api.hero-product');

// API Mobile Android
Route::post('/api/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    if (! Auth::attempt($credentials)) {
        return response()->json([
            'success' => false,
            'message' => 'Email atau kata sandi tidak cocok.',
        ], 401);
    }

    $user = Auth::user();

    return response()->json([
        'success' => true,
        'message' => 'Login berhasil!',
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'address' => $user->address,
            'role' => $user->role,
        ],
    ]);
})->name('api.login');

Route::post('/api/register', function (Request $request) {
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|string|email|max:255|unique:users',
        'password' => 'required|string|min:6',
        'phone' => 'nullable|string|max:30',
        'address' => 'nullable|string',
    ]);

    $user = User::create([
        'name' => $validated['name'],
        'email' => $validated['email'],
        'password' => Hash::make($validated['password']),
        'phone' => $validated['phone'] ?? null,
        'address' => $validated['address'] ?? null,
        'role' => 'user',
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Registrasi akun berhasil!',
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'address' => $user->address,
            'role' => $user->role,
        ],
    ], 201);
})->name('api.register');

Route::get('/api/user/{id}', function ($id) {
    $user = User::find($id);
    if (! $user) {
        return response()->json(['success' => false, 'message' => 'Pengguna tidak ditemukan'], 404);
    }

    return response()->json([
        'success' => true,
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'address' => $user->address,
            'role' => $user->role,
        ],
    ]);
})->name('api.user');

// Riwayat pesanan untuk akun di mobile
Route::get('/api/orders/user/{userId}', function ($userId) {
    $orders = Order::with(['items.product', 'reviews'])
        ->where('user_id', $userId)
        ->latest('id')
        ->get();

    return response()->json([
        'success' => true,
        'orders' => $orders,
    ]);
})->name('api.orders.user');

Route::get('/api/products', function () {
    $products = Product::with(['category', 'reviews.user'])
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
        ->where('is_active', true)
        ->latest('id')
        ->get();
    $categories = Category::all();

    return response()->json([
        'success' => true,
        'products' => $products,
        'categories' => $categories,
    ]);
})->name('api.products');

Route::get('/api/products/{id}', function ($id) {
    $product = Product::with(['category', 'reviews.user'])
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
        ->find($id);

    if (! $product) {
        return response()->json(['success' => false, 'message' => 'Produk tidak ditemukan'], 404);
    }

    return response()->json([
        'success' => true,
        'product' => $product,
    ]);
})->name('api.products.detail');

// Dashboard user
Route::get('/dashboard', function () {
    $user = auth()->user();

    // Redirect admin
    if ($user && $user->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    // Auto-cancel pesanan expired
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

    $heroProduct = Product::with('category')
        ->where('is_active', true)
        ->orderByDesc('is_hero')
        ->latest('updated_at')
        ->first();

    return Inertia::render('User/ProfileUser', [
        'orders' => $orders,
        'activeOrdersCount' => $activeOrdersCount,
        'totalOrdersCount' => $totalOrdersCount,
        'heroProduct' => $heroProduct,
        'status' => session('status'),
    ]);
})->middleware(['auth'])->name('dashboard');

// Rute admin
Route::middleware(['auth', 'admin', 'prevent.back'])->prefix('admin')->group(function () {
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
    Route::post('/products/{id}/toggle-hero', [AdminProductController::class, 'toggleHero'])->name('admin.products.toggle-hero');
    Route::delete('/products/{id}', [AdminProductController::class, 'destroy'])->name('admin.products.destroy');

    // Report & Stok admin
    Route::get('/report', [AdminReportController::class, 'index'])->name('admin.report');
    Route::get('/stock', [AdminReportController::class, 'index'])->name('admin.stock');
    Route::get('/stok', [AdminReportController::class, 'index']);
    Route::patch('/stock/{id}', [AdminReportController::class, 'updateStock'])->name('admin.stock.update');
    Route::post('/stock/batch', [AdminReportController::class, 'batchUpdate'])->name('admin.stock.batch');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::match(['patch', 'post'], '/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
