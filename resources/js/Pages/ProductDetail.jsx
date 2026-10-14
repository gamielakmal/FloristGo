import React, { useState, useEffect } from 'react';
import Navbar from '../Components/Template/Navbar';
import Footer from '../Components/Template/Footer';
import '../../css/app.css';
import '../../css/navbar.css';
import '../../css/footer.css';
import '../../css/shop.css';
import '../../css/product-detail.css';
import { getProductById, getRelatedProducts, formatRupiah } from '../data/products';
import { addToCart } from '../utils/cart';

export default function ProductDetail({ productId = 1, isAuth = false, user = null }) {
    const product = getProductById(productId);
    const related = getRelatedProducts(product.id, product.kategori);

    // Selected state
    const [selectedImage, setSelectedImage] = useState(product.img || product.gallery?.[0]);
    const [selectedSize, setSelectedSize] = useState(product.sizes?.[1] || product.sizes?.[0]); // Default Deluxe (M) or S
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [isLiked, setIsLiked] = useState(false);

    // Notifications & Modals
    const [toast, setToast] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Sync image when product changes
    useEffect(() => {
        if (product) {
            setSelectedImage(product.img || product.gallery?.[0]);
            setSelectedSize(product.sizes?.[1] || product.sizes?.[0]);
            setQuantity(1);
        }
    }, [product]);

    // Toast auto-dismiss
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3500);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Price calculation based on selected size
    const currentPrice = Math.round(product.harga * (selectedSize?.multiplier || 1.0));

    function handleQtyChange(delta) {
        setQuantity((prev) => {
            const next = prev + delta;
            if (next < 1) return 1;
            if (next > product.stock) return product.stock;
            return next;
        });
    }

    function handleAddToCart() {
        if (!isAuth) {
            // User is not logged in: redirect to login
            setToast({
                type: 'warning',
                message: 'Silakan login terlebih dahulu untuk menambahkan produk ke keranjang belanja.'
            });
            setTimeout(() => {
                const currentUrl = encodeURIComponent(window.location.pathname);
                window.location.href = `/login?redirect=${currentUrl}`;
            }, 900);
            return;
        }

        // User is logged in: add to cart
        addToCart(product, selectedSize, quantity);
        setShowSuccessModal(true);
    }

    function handleShare() {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            setToast({
                type: 'success',
                message: 'Link produk berhasil disalin ke clipboard!'
            });
        }
    }

    const galleryImages = product.gallery && product.gallery.length > 0
        ? product.gallery
        : [product.img];

    return (
        <div className="prod-detail-page">
            <Navbar isAuth={isAuth} user={user} />

 {/* Top Header Banner (Matching Reference Image) */}
            <header className="prod-detail-header" aria-label="Detail Produk">
                <div className="container prod-detail-header__inner">
                    <nav className="prod-breadcrumb" aria-label="Breadcrumb">
                        <a href="/">Home</a>
                        <span className="prod-breadcrumb__sep">›</span>
                        <a href="/shop">Shop</a>
                        <span className="prod-breadcrumb__sep">›</span>
                        <span className="prod-breadcrumb__current">{product.name}</span>
                    </nav>
                    <h1 className="prod-detail-header__title">{product.name}</h1>
                </div>
            </header>

 {/* Main Detail Section */}
            <main className="prod-detail-main">
                <div className="container">
                    <div className="prod-detail-grid">
 {/* Left Column: Main Image & Gallery */}
                        <div className="prod-detail-media">
                            <div className="prod-detail-main-img-wrap">
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    className="prod-detail-main-img"
                                />
                                {product.badge && (
                                    <span className={`prod-detail-badge ${
                                        product.badge === 'Promo' ? 'prod-detail-badge--promo' :
                                        product.badge === 'Baru' ? 'prod-detail-badge--baru' : ''
                                    }`}>
                                        {product.badge}
                                    </span>
                                )}
                            </div>

                            {/* Gallery Thumbnails */}
                            <div className="prod-detail-thumbs" role="tablist" aria-label="Galeri Gambar">
                                {galleryImages.map((imgSrc, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        className={`prod-thumb-btn ${selectedImage === imgSrc ? 'prod-thumb-btn--active' : ''}`}
                                        onClick={() => setSelectedImage(imgSrc)}
                                        aria-label={`Lihat foto ${idx + 1}`}
                                    >
                                        <img src={imgSrc} alt="" className="prod-thumb-img" />
                                    </button>
                                ))}
                            </div>
                        </div>

 {/* Right Column: Info & Actions */}
                        <div className="prod-detail-info">
                            {/* Category & Status Tags */}
                            <div className="prod-detail-tag-row">
                                <span className="prod-detail-category">
                                    — {product.kategori}
                                </span>
                                <span className="prod-detail-tag prod-detail-tag--ready">
                                    Ready Stock
                                </span>
                                <span className="prod-detail-tag prod-detail-tag--featured">
                                    Featured Florist
                                </span>
                            </div>

                            {/* Product Title */}
                            <h2 className="prod-detail-name">{product.name}</h2>

                            {/* Price */}
                            <div className="prod-detail-price">
                                {formatRupiah(currentPrice)}
                                {selectedSize?.multiplier > 1.0 && (
                                    <span className="prod-detail-price-orig">
                                        {formatRupiah(product.harga)}
                                    </span>
                                )}
                            </div>

                            {/* Status Alert Box */}
                            <div className="prod-detail-status-banner">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <span>Garansi Bunga Segar • Tersedia Pengiriman Hari Ini (Same Day Delivery)</span>
                            </div>

                            {/* Size Selection */}
                            <div className="prod-option-group">
                                <div className="prod-option-label">
                                    <span>SIZE / UKURAN</span>
                                    <span className="prod-option-selected-text">
                                        {selectedSize?.label} — {selectedSize?.info}
                                    </span>
                                </div>
                                <div className="prod-size-pills">
                                    {product.sizes?.map((size) => (
                                        <button
                                            key={size.id}
                                            type="button"
                                            className={`prod-size-btn ${selectedSize?.id === size.id ? 'prod-size-btn--active' : ''}`}
                                            onClick={() => setSelectedSize(size)}
                                        >
                                            <span className="prod-size-btn__id">{size.id}</span>
                                            <span className="prod-size-btn__desc">{size.info}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Quantity */}
                            <div className="prod-qty-group">
                                <span className="prod-option-label">QUANTITY</span>
                                <div className="prod-qty-stepper-wrap">
                                    <div className="prod-qty-stepper">
                                        <button
                                            type="button"
                                            className="prod-qty-btn"
                                            onClick={() => handleQtyChange(-1)}
                                            disabled={quantity <= 1}
                                            aria-label="Kurangi jumlah"
                                        >
                                            –
                                        </button>
                                        <span className="prod-qty-val">{quantity}</span>
                                        <button
                                            type="button"
                                            className="prod-qty-btn"
                                            onClick={() => handleQtyChange(1)}
                                            disabled={quantity >= product.stock}
                                            aria-label="Tambah jumlah"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <span className="prod-qty-stock-hint">
                                        Tersedia {product.stock} stok buket segar
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="prod-actions-row">
                                <button
                                    type="button"
                                    className="prod-add-cart-btn"
                                    onClick={handleAddToCart}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="9" cy="21" r="1" />
                                        <circle cx="20" cy="21" r="1" />
                                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                                    </svg>
                                    <span>Masukkan ke Keranjang</span>
                                </button>

                                <button
                                    type="button"
                                    className="prod-icon-action-btn"
                                    onClick={handleShare}
                                    title="Bagikan produk ini"
                                    aria-label="Bagikan produk"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="18" cy="5" r="3" />
                                        <circle cx="6" cy="12" r="3" />
                                        <circle cx="18" cy="19" r="3" />
                                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                    </svg>
                                </button>

                                <button
                                    type="button"
                                    className={`prod-icon-action-btn ${isLiked ? 'prod-icon-action-btn--active' : ''}`}
                                    onClick={() => {
                                        setIsLiked(!isLiked);
                                        setToast({
                                            type: 'success',
                                            message: !isLiked ? 'Ditambahkan ke Wishlist Anda!' : 'Dihapus dari Wishlist.'
                                        });
                                    }}
                                    title="Simpan ke Wishlist"
                                    aria-label="Simpan ke Wishlist"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                    </svg>
                                </button>
                            </div>

 {/* Tabs Section (Deskripsi & Spesifikasi) */}
                            <div className="prod-tabs-container">
                                <div className="prod-tab-nav" role="tablist">
                                    <button
                                        type="button"
                                        className={`prod-tab-btn ${activeTab === 'deskripsi' ? 'prod-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('deskripsi')}
                                        role="tab"
                                        aria-selected={activeTab === 'deskripsi'}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                            <polyline points="14 2 14 8 20 8" />
                                            <line x1="16" y1="13" x2="8" y2="13" />
                                            <line x1="16" y1="17" x2="8" y2="17" />
                                            <polyline points="10 9 9 9 8 9" />
                                        </svg>
                                        <span>Deskripsi</span>
                                    </button>

                                    <button
                                        type="button"
                                        className={`prod-tab-btn ${activeTab === 'spesifikasi' ? 'prod-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('spesifikasi')}
                                        role="tab"
                                        aria-selected={activeTab === 'spesifikasi'}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="12" y1="16" x2="12" y2="12" />
                                            <line x1="12" y1="8" x2="12.01" y2="8" />
                                        </svg>
                                        <span>Spesifikasi &amp; Perawatan</span>
                                    </button>
                                </div>

                                <div className="prod-tab-content">
                                    {activeTab === 'deskripsi' ? (
                                        <div className="prod-tab-pane">
                                            <p className="prod-desc-text">
                                                {product.deskripsi}
                                            </p>
                                            <div className="prod-care-section">
                                                <div className="prod-care-title">Care Instruction (Cara Merawat Bunga):</div>
                                                <ul className="prod-care-list">
                                                    {product.careInstructions?.map((instruction, idx) => (
                                                        <li key={idx}>{instruction}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="prod-tab-pane">
                                            <table className="prod-specs-table">
                                                <tbody>
                                                    <tr>
                                                        <td className="prod-specs-key">Bunga Utama</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.bungaUtama}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Bunga Pendamping</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.pendamping}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Ketahanan Kesegaran</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.ketahanan}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Wrapping Material</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.wrapping}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Bonus Tambahan</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.bonus}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Metode Pengiriman</td>
                                                        <td className="prod-specs-val">{product.spesifikasi?.pengiriman}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

 {/* Bottom Section: You May Also Like */}
                    <section className="prod-related-section" aria-label="Rekomendasi Bunga Lainnya">
                        <h3 className="prod-related-title">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                            <span>You May Also Like</span>
                        </h3>
                        <div className="prod-related-grid">
                            {related.map((item) => (
                                <a
                                    key={item.id}
                                    href={`/shop/${item.id}`}
                                    className="prod-card"
                                    aria-label={item.name}
                                >
                                    <div className="prod-card__img-wrap">
                                        <img
                                            src={item.img}
                                            alt={item.name}
                                            className="prod-card__img"
                                            loading="lazy"
                                        />
                                        {item.badge && (
                                            <span className="prod-card__badge">{item.badge}</span>
                                        )}
                                    </div>
                                    <div className="prod-card__info">
                                        <span className="prod-card__cat">{item.kategori}</span>
                                        <span className="prod-card__name">{item.name}</span>
                                        <span className="prod-card__price">{formatRupiah(item.harga)}</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

 {/* Toast Notification */}
            {toast && (
                <div className="prod-toast-overlay" role="status">
                    <div className={`prod-toast ${toast.type === 'success' ? 'prod-toast--success' : 'prod-toast--warning'}`}>
                        {toast.type === 'success' ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                        )}
                        <span>{toast.message}</span>
                    </div>
                </div>
            )}

 {/* Added to Cart Modal */}
            {showSuccessModal && (
                <div className="prod-modal-backdrop" onClick={() => setShowSuccessModal(false)}>
                    <div className="prod-cart-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="prod-cart-modal__header">
                            <div className="prod-cart-modal__icon">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="prod-cart-modal__title">Berhasil Ditambahkan!</h4>
                                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#6d656b' }}>
                                    Bunga pilihan Anda sudah dimasukkan ke keranjang belanja.
                                </p>
                            </div>
                        </div>

                        <div className="prod-cart-modal__item-card">
                            <img src={selectedImage} alt={product.name} className="prod-cart-modal__item-img" />
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#1f1b20' }}>
                                    {product.name}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#8c7885' }}>
                                    Ukuran: {selectedSize?.label} • Qty: {quantity}
                                </div>
                                <div style={{ fontWeight: '700', color: '#e91e63', fontSize: '0.92rem', marginTop: '4px' }}>
                                    {formatRupiah(currentPrice * quantity)}
                                </div>
                            </div>
                        </div>

                        <div className="prod-cart-modal__actions">
                            <button
                                type="button"
                                className="prod-modal-btn prod-modal-btn--secondary"
                                onClick={() => setShowSuccessModal(false)}
                            >
                                Lanjut Belanja
                            </button>
                            <a
                                href="/cart"
                                className="prod-modal-btn prod-modal-btn--primary"
                            >
                                Lihat Keranjang
                            </a>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
