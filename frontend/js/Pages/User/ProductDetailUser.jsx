import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import '../../../css/common/app.css';
import '../../../css/common/navbar.css';
import '../../../css/common/footer.css';
import '../../../css/user/shop.css';
import '../../../css/user/product-detail.css';
import { SEMUA_PRODUK, getProductById, getRelatedProducts, formatRupiah } from '../../data/products';
import { addToCart } from '../../utils/cart';

export default function ProductDetail({
    productId = 1,
    isAuth = false,
    user = null,
    initialProduct = null,
    initialRelated = null,
}) {
    const fallbackProduct = useMemo(() => {
        return getProductById(productId) || SEMUA_PRODUK[0] || {};
    }, [productId]);

    const product = useMemo(() => {
        if (initialProduct) {
            const careInstructions = (Array.isArray(initialProduct.care_instructions) && initialProduct.care_instructions.length > 0)
                ? initialProduct.care_instructions
                : (fallbackProduct.careInstructions || [
                    'Potong batang bunga 1-2 cm secara diagonal (45 derajat) sebelum diletakkan di vas air.',
                    'Gunakan air bersih bersuhu sejuk dan campurkan serbuk pengawet bunga (flower food).',
                    'Ganti air pada vas secara berkala setiap 1-2 hari.',
                    'Jauhkan dari sinar matahari langsung, hawa panas dapur, dan hembusan angin langsung AC.'
                ]);

            const spesifikasi = (initialProduct.spesifikasi && typeof initialProduct.spesifikasi === 'object' && Object.keys(initialProduct.spesifikasi).length > 0)
                ? { ...(fallbackProduct.spesifikasi || {}), ...initialProduct.spesifikasi }
                : (fallbackProduct.spesifikasi || {
                    bungaUtama: 'Mawar Semi-Holland Segar',
                    pendamping: "Baby's Breath & Daun Eucalyptus Segar",
                    ketahanan: '3 - 7 Hari (dalam suhu ruangan)',
                    wrapping: 'Kertas Waterproof Premium & Pita Satin',
                    bonus: 'Free Custom Greeting Card & Flower Food Pack',
                    pengiriman: 'Bisa Instant Courier (Grab / Gojek) & Kurir Florist'
                });

            return {
                ...fallbackProduct,
                id: initialProduct.id,
                name: initialProduct.name,
                kategori: initialProduct.category?.name || initialProduct.kategori || fallbackProduct.kategori || 'Buket Bunga',
                harga: Number(initialProduct.harga || fallbackProduct.harga || 0),
                stock: initialProduct.stock ?? fallbackProduct.stock ?? 10,
                img: initialProduct.img || fallbackProduct.img || '/images/products/classic-mawar.jpg',
                badge: initialProduct.badge || fallbackProduct.badge,
                deskripsi: initialProduct.description || fallbackProduct.deskripsi || '',
                shortDesc: initialProduct.description || fallbackProduct.shortDesc || '',
                careInstructions,
                spesifikasi,
            };
        }
        return fallbackProduct;
    }, [initialProduct, fallbackProduct]);

    // Produk terkait
    const related = useMemo(() => {
        if (Array.isArray(initialRelated) && initialRelated.length > 0) {
            return initialRelated.map((p) => ({
                id: p.id,
                name: p.name,
                kategori: p.category?.name || p.kategori || 'Buket Bunga',
                harga: Number(p.harga || 0),
                img: p.img || '/images/products/classic-mawar.jpg',
                badge: p.badge,
            }));
        }
        return getRelatedProducts(product.id, product.kategori);
    }, [initialRelated, product.id, product.kategori]);

    // Selected state
    const [selectedImage, setSelectedImage] = useState(product.img || product.gallery?.[0]);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [isLiked, setIsLiked] = useState(false);

    // Notifications & Modals
    const [toast, setToast] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Sync gambar
    useEffect(() => {
        if (product) {
            setSelectedImage(product.img || product.gallery?.[0]);
            setQuantity(1);
        }
    }, [product]);

    // Auto-dismiss toast 3 detik
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Harga produk
    const currentPrice = Number(product.harga || 0);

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
            // Cek login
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

        // Tambah ke cart
        addToCart(product, null, quantity);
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

            {/* Banner */}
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

            {/* Detail produk */}
            <main className="prod-detail-main">
                <div className="container">
                    <div className="prod-detail-grid">
                        {/* Galeri foto */}
                        <div className="prod-detail-media">
                            <div className="prod-detail-main-img-wrap">
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    className="prod-detail-main-img"
                                />
                                {product.badge && (
                                    <span className={`prod-detail-badge ${product.badge === 'Promo' ? 'prod-detail-badge--promo' :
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

                        {/* Info & aksi */}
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
                            </div>

                            {/* Status Alert Box */}
                            <div className="prod-detail-status-banner">
                                <img src="/images/icons/guarantee.png" alt="" style={{ width: '20px', height: '20px', flexShrink: 0 }} />
                                <span>Garansi Bunga Segar • Tersedia Pengiriman Hari Ini (Same Day Delivery)</span>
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
                                        <img src="/images/icons/desc.png" alt="" style={{ width: '18px', height: '18px' }} />
                                        <span>Deskripsi</span>
                                    </button>

                                    <button
                                        type="button"
                                        className={`prod-tab-btn ${activeTab === 'spesifikasi' ? 'prod-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('spesifikasi')}
                                        role="tab"
                                        aria-selected={activeTab === 'spesifikasi'}
                                    >
                                        <img src="/images/icons/info.png" alt="" style={{ width: '18px', height: '18px' }} />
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

                    {/* Produk terkait */}
                    <section className="prod-related-section" aria-label="Rekomendasi Bunga Lainnya">
                        <h3 className="prod-related-title">
                            <img src="/images/icons/heart.png" alt="" style={{ width: '22px', height: '22px', objectFit: 'contain' }} />
                            <span>Mungkin Anda Juga Suka</span>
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
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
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
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#e91e63" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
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
                                    Jumlah: {quantity} Pesanan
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
