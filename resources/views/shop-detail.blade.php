<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Detail Produk - FloristGo | Sari Florist</title>
    <meta name="description" content="Detail rangkaian bunga premium FloristGo. Kualitas bunga segar dengan wrapping eksklusif, garansi kesegaran, dan pengiriman cepat.">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/shop-detail.jsx'])
</head>

<body>
    <div id="product-detail-root"
         data-auth="{{ auth()->check() ? 'true' : 'false' }}"
         data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}"
         data-product-id="{{ $productId ?? 1 }}">
    </div>
</body>

</html>
