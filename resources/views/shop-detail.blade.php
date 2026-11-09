<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Detail Produk - FloristGo | Sari Florist</title>
    <meta name="description" content="Detail rangkaian bunga premium FloristGo. Kualitas bunga segar dengan wrapping eksklusif, garansi kesegaran, dan pengiriman cepat.">

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <link rel="icon" type="image/png" sizes="64x64" href="{{ asset('favicon.png') }}">
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    <link rel="apple-touch-icon" href="{{ asset('apple-touch-icon.png') }}">

    @viteReactRefresh
    @vite(['frontend/css/app.css', 'frontend/js/entries/shop-detail.jsx'])
</head>

<body>
    <div id="product-detail-root"
         data-auth="{{ auth()->check() ? 'true' : 'false' }}"
         data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}"
         data-product-id="{{ $productId ?? 1 }}"
         data-product="{{ isset($product) ? json_encode($product) : '' }}"
         data-related="{{ isset($relatedProducts) ? json_encode($relatedProducts) : '' }}">
    </div>
</body>

</html>
