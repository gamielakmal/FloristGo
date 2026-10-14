<?php

use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return view('home');
});

Route::get('/shop', function () {
    return view('shop');
})->name('shop');

Route::get('/shop/{id}', function ($id) {
    return view('shop-detail', ['productId' => $id]);
})->name('shop.detail');

Route::get('/cart', function () {
    return view('cart');
})->name('cart');

Route::get('/track-order', [OrderController::class, 'trackView'])->name('track-order');
Route::get('/pesanan', [OrderController::class, 'trackView'])->name('pesanan');
Route::match(['get', 'post'], '/api/track-order', [OrderController::class, 'apiTrack'])->name('api.track-order');
Route::post('/api/checkout', [OrderController::class, 'apiCheckout'])->name('api.checkout');

Route::get('/dashboard', function () {
    $user = auth()->user();
    $orders = \App\Models\Order::where('user_id', $user->id)
        ->orWhere('customer_email', $user->email)
        ->with('items.product')
        ->latest()
        ->take(5)
        ->get();

    $activeOrdersCount = \App\Models\Order::where(function ($q) use ($user) {
            $q->where('user_id', $user->id)->orWhere('customer_email', $user->email);
        })
        ->whereIn('status', ['pending', 'processing', 'shipped'])
        ->count();

    $totalOrdersCount = \App\Models\Order::where(function ($q) use ($user) {
            $q->where('user_id', $user->id)->orWhere('customer_email', $user->email);
        })
        ->count();

    return Inertia::render('Dashboard', [
        'orders' => $orders,
        'activeOrdersCount' => $activeOrdersCount,
        'totalOrdersCount' => $totalOrdersCount,
        'status' => session('status'),
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::match(['patch', 'post'], '/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
