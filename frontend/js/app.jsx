import '../css/app.css';
import './bootstrap';

import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';

import React from 'react';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('React ErrorBoundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '32px', fontFamily: 'system-ui, sans-serif', maxWidth: '800px', margin: '40px auto', background: '#fff', border: '1px solid #fecaca', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <span style={{ fontSize: '28px' }}>⚠️</span>
                        <h2 style={{ margin: 0, color: '#dc2626', fontSize: '1.25rem' }}>Terjadi Kesalahan Tampilan Halaman (Client Runtime Error)</h2>
                    </div>
                    <p style={{ color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.5 }}>
                        Komponen antarmuka mengalami kendala saat dimuat. Pesan kesalahan teknis:
                    </p>
                    <pre style={{ background: '#fef2f2', padding: '16px', borderRadius: '8px', color: '#991b1b', fontSize: '0.85rem', overflowX: 'auto', border: '1px solid #fee2e2' }}>
                        {String(this.state.error?.stack || this.state.error?.message || this.state.error)}
                    </pre>
                    <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            style={{ padding: '10px 20px', background: '#e11d48', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Muat Ulang Halaman
                        </button>
                        <a
                            href="/"
                            style={{ padding: '10px 20px', background: '#f3f4f6', color: '#374151', textDecoration: 'none', borderRadius: '8px', fontWeight: 600 }}
                        >
                            Kembali ke Beranda
                        </a>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

// Tangani sesi/token CSRF kedaluwarsa tanpa memunculkan modal error
router.on('invalid', (event) => {
    if (event.detail.response?.status === 419) {
        event.preventDefault();
        window.location.reload();
    }
});

const appName = import.meta.env.VITE_APP_NAME || 'FloristGo';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ErrorBoundary>
                <App {...props} />
            </ErrorBoundary>
        );
    },
    progress: {
        color: '#E91E63',
    },
});