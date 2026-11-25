import React from 'react';
import '../../../css/admin/AdminFooter.css';

const QUICK_LINKS = [
    { label: 'Admin Portal', href: '/admin' },
    { label: 'Katalog Toko', href: '/admin/shop' },
    { label: 'Report & Stok', href: '/admin/report' },
];

export default function AdminFooter() {
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <footer className="footer">
            <div className="container footer__inner">
                {/* Copyright */}
                <div className="footer__brand">
                    <h3 className="footer__brand-title">FloristGo</h3>
                    <p className="footer__copyright">
                        &copy;2026 FloristGo - Refined Naturalism for Modern Floristry
                    </p>
                </div>

                {/* Navigasi */}
                <div className="footer__connect">
                    <h4 className="footer__connect-title">Akses Cepat</h4>
                    <p className="footer__connect-subtitle">
                        Navigasi halaman portal dan toko FloristGo.
                    </p>
                    <div className="footer__quick-links">
                        {QUICK_LINKS.map((link) => {
                            const isActive = currentPath === link.href;
                            return (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    className={`footer__quick-link ${isActive ? 'footer__quick-link--active' : ''}`}
                                >
                                    {link.label}
                                </a>
                            );
                        })}
                    </div>
                </div>
            </div>
        </footer>
    );
}
