import React, { useState, useEffect } from 'react';
import '../../../css/guest/hero.css';

export default function Hero({ heroProduct = null }) {
    const [product, setProduct] = useState(heroProduct);

    useEffect(() => {
        if (heroProduct) {
            setProduct(heroProduct);
            return;
        }

        fetch('/api/hero-product')
            .then((res) => res.json())
            .then((data) => {
                if (data?.success && data?.product) {
                    setProduct(data.product);
                }
            })
            .catch(() => {});
    }, [heroProduct]);

    const imageSrc = product?.img || '/images/products/buket-mawar-merah.jpg';
    const title = product?.name || 'Buket Mawar Merah';
    const tag = product?.badge || product?.category?.name || 'EDISI TERBARU';
    const priceFormatted = product?.harga
        ? `Rp ${Number(product.harga).toLocaleString('id-ID')}`
        : 'Rp 280.000';
    const productLink = product?.id ? `/shop/${product.id}` : '/shop';

    return (
        <section className="hero-showcase">
            <div className="container hero-showcase__inner">
                {/* Kolom teks & tombol */}
                <div className="hero-showcase__content">
                    {/* Tag koleksi */}
                    <div className="hero-showcase__tag">
                        <span className="hero-showcase__tag-dot" />
                        <span>KOLEKSI EKSKLUSIF 2026</span>
                    </div>

                    {/* Judul utama */}
                    <h1 className="hero-showcase__title">
                        Pesona Bunga <br />
                        <span className="hero-showcase__title-accent">Momen Istimewa</span>
                    </h1>

                    {/* Deskripsi */}
                    <p className="hero-showcase__desc">
                        Temukan rangkaian buket bunga segar premium yang dirancang dengan cita rasa seni tinggi dan dedikasi penuh kasih. Ciptakan momen berkesan yang abadi untuk setiap orang tersayang.
                    </p>

                    {/* Tombol aksi */}
                    <div className="hero-showcase__actions">
                        <a href="/shop" className="hero-showcase__btn-primary">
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

                    {/* Konsultasi WhatsApp */}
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

                {/* Gambar unggulan */}
                <div className="hero-showcase__visual">
                    <div className="hero-showcase__card-wrap">
                        <a
                            href={productLink}
                            className="hero-showcase__card"
                            style={{ display: 'block', textDecoration: 'none' }}
                        >
                            <img
                                src={imageSrc}
                                alt={title}
                                className="hero-showcase__card-img"
                                onError={(e) => {
                                    e.currentTarget.src = '/images/products/buket-mawar-merah.jpg';
                                }}
                            />

                            {/* Label produk */}
                            <div className="hero-showcase__card-overlay">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                                    <span className="hero-showcase__card-tag">{tag}</span>
                                    <span style={{ color: '#f5c29b', fontSize: '0.92rem', fontWeight: '700' }}>
                                        {priceFormatted}
                                    </span>
                                </div>
                                <h3 className="hero-showcase__card-title">
                                    {title}
                                </h3>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
