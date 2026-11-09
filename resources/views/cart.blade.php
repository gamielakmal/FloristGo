<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Keranjang Belanja - FloristGo | Sari Florist</title>
    <meta name="description" content="Keranjang belanja pesanan bunga Anda di FloristGo. Cek pesanan, tambahkan kartu ucapan gratis, dan lanjutkan ke pembayaran.">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <link rel="icon" type="image/png" sizes="64x64" href="{{ asset('favicon.png') }}">
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    <link rel="apple-touch-icon" href="{{ asset('apple-touch-icon.png') }}">

    @viteReactRefresh
    @vite(['frontend/css/app.css', 'frontend/js/entries/cart.jsx'])
</head>

<body>
    <div id="cart-root"
         data-auth="{{ auth()->check() ? 'true' : 'false' }}"
         data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}">
    </div>
</body>

</html>
