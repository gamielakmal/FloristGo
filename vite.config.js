import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    server: {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,
        cors: true,
        hmr: {
            host: '127.0.0.1',
        },
    },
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