import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'frontend/css/app.css',
                'frontend/js/app.jsx',
                'frontend/js/entries/home.jsx',
                'frontend/js/entries/shop.jsx',
                'frontend/js/entries/shop-detail.jsx',
                'frontend/js/entries/cart.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'frontend/js'),
        },
    },
});