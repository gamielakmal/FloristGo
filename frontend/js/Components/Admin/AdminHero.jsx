import React from 'react';
import '../../../css/admin/AdminHero.css';

export default function AdminHero({ user }) {
    return (
        <section className="hero-showcase">
            <div className="container hero-showcase__inner">
                <div className="hero-showcase__content">
                    {/* Centered Tag / Pill Badge */}
                    <div className="hero-showcase__tag">
                        <span className="hero-showcase__tag-dot" />
                        <span>PORTAL ADMINISTRATOR FLORISTGO</span>
                    </div>

                    {/* Centered Headline */}
                    <h1 className="hero-showcase__title">
                        Kelola Operasional <br />
                        <span className="hero-showcase__title-accent">Admin Sari Florist</span>
                    </h1>

                    {/* Centered Description */}
                    <p className="hero-showcase__desc">
                        Selamat datang, <strong>{user?.name || 'Admin'}</strong>. Pantau transaksi pesanan bunga masuk, kendalikan status perangkaian florist, dan kelola operasional toko secara realtime dan terpusat.
                    </p>

                    {/* Centered Action Buttons */}
                    <div className="hero-showcase__actions">
                        <a href="#admin-orders-section" className="hero-showcase__btn-primary">
                            <span>Kelola Pesanan Toko</span>
                        </a>
                        <a href="/admin/shop" className="hero-showcase__btn-secondary">
                            Katalog Toko
                        </a>
                        <a href="/admin/report" className="hero-showcase__btn-secondary">
                            Laporan &amp; Stok
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
