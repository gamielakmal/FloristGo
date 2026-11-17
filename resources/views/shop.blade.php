<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shop Bunga - FloristGo | Sari Florist</title>
    <meta name="description" content="Temukan rangkaian bunga sempurna di FloristGo. Bunga papan, buket bunga segar, standing flower, dan buket uang dengan kualitas premium.">

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <link rel="icon" type="image/png" sizes="64x64" href="{{ asset('favicon.png') }}">
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    <link rel="apple-touch-icon" href="{{ asset('apple-touch-icon.png') }}">

    @viteReactRefresh
    @vite(['frontend/css/app.css', 'frontend/js/entries/shop.jsx'])
</head>

<body>
    <div id="shop-root"
        data-auth="{{ auth()->check() ? 'true' : 'false' }}"
        data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}"
        data-products="{{ json_encode($products ?? []) }}"
        data-categories="{{ json_encode($categories ?? []) }}">
    </div>
</body>

</html>
