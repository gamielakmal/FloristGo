import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.jsx',
                'resources/js/home.jsx',
                'resources/js/shop.jsx',
                'resources/js/shop-detail.jsx',
                'resources/js/cart.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
});