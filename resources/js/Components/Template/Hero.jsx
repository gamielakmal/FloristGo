import React from 'react';
import '../../../css/hero.css';

export default function Hero() {
    const featuredBouquetImage = '/images/products/classic-mawar.jpg';

    return (
        <section className="hero-showcase">
            <div className="container hero-showcase__inner">
                {/* Left Column: Typography & CTAs */}
                <div className="hero-showcase__content">
                    {/* Tag / Badge */}
                    <div className="hero-showcase__tag">
                        <span className="hero-showcase__tag-dot" />
                        <span>KOLEKSI EKSKLUSIF 2026</span>
                    </div>

                    {/* Bold Luxury Two-Tone Headline */}
                    <h1 className="hero-showcase__title">
                        Pesona Bunga <br />
                        <span className="hero-showcase__title-accent">Momen Istimewa</span>
                    </h1>

                    {/* Subtitle / Description */}
                    <p className="hero-showcase__desc">
                        Temukan rangkaian buket bunga segar premium yang dirancang dengan cita rasa seni tinggi dan dedikasi penuh kasih. Ciptakan momen berkesan yang abadi untuk setiap orang tersayang.
                    </p>

                    {/* CTA Actions */}
                    <div className="hero-showcase__actions">
                        <a href="/katalog" className="hero-showcase__btn-primary">
                            <span>Koleksi Bunga</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </a>
                        <a href="/track-order" className="hero-showcase__btn-secondary">
                            Lacak Pesanan
                        </a>
                    </div>

                    {/* WhatsApp Florist Care Pill */}
                    <a
                        href="https://wa.me/62895385832576?text=Halo%20Sari%20Florist,%20saya%20ingin%20konsultasi%20pemesanan%20bunga"
                        target="_blank"
                        rel="noreferrer"
                        className="hero-showcase__wa-badge"
                    >
                        <div className="hero-showcase__wa-icon-wrap">
                            <img src="/images/icons/logowa.jpg" alt="WhatsApp" />
                        </div>
                        <div className="hero-showcase__wa-text">
                            <span className="hero-showcase__wa-sub">KONSULTASI GRATIS</span>
                            <span className="hero-showcase__wa-title">WhatsApp Florist Care</span>
                        </div>
                    </a>
                </div>

                {/* Right Column: Angled Luxury Product Card */}
                <div className="hero-showcase__visual">
                    <div className="hero-showcase__card-wrap">
                        <div className="hero-showcase__card">
                            {featuredBouquetImage ? (
                                <img
                                    src={featuredBouquetImage}
                                    alt="Luxury Bouquet FloristGo"
                                    className="hero-showcase__card-img"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        if (e.currentTarget.nextElementSibling) {
                                            e.currentTarget.nextElementSibling.style.display = 'flex';
                                        }
                                    }}
                                />
                            ) : null}

                            {/* Placeholder jika alamat foto belum diisi */}
                            <div
                                className="hero-showcase__card-placeholder"
                                style={{ display: featuredBouquetImage ? 'none' : 'flex' }}
                            >
                                <div className="hero-showcase__placeholder-icon">💐</div>
                                <span className="hero-showcase__placeholder-title">Area Foto Buket Bunga</span>
                                <span className="hero-showcase__placeholder-hint">
                                    Masukkan alamat foto pada <code>featuredBouquetImage</code> di Hero.jsx
                                </span>
                            </div>

                            {/* Overlay Card at the bottom */}
                            <div className="hero-showcase__card-overlay">
                                <span className="hero-showcase__card-tag">EDISI TERBARU</span>
                                <h3 className="hero-showcase__card-title">
                                    Classic Mawar Merah Premium
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
