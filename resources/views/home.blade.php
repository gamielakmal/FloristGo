<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FloristGo - Sari Florist</title>



    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/home.jsx'])
</head>

<body>
    <div id="home-root" data-auth="{{ auth()->check() ? 'true' : 'false' }}"
        data-user="{{ auth()->check() ? json_encode(auth()->user()) : '' }}"></div>
</body>

</html>
