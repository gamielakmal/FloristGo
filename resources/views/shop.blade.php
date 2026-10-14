<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shop Bunga - FloristGo | Sari Florist</title>
    <meta name="description" content="Temukan rangkaian bunga sempurna di FloristGo. Buket bunga, bunga wisuda, hampers, dan lebih banyak lagi dengan kualitas premium.">



    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/shop.jsx'])
</head>

<body>
    <div id="shop-root" data-auth="{{ auth()->check() ? 'true' : 'false' }}" data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}"></div>
</body>

</html>
