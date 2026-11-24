import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import '../../../css/common/App.css';
import '../../../css/common/Navbar.css';
import '../../../css/common/Footer.css';
import '../../../css/user/ShopUser.css';
import '../../../css/user/ProductDetailUser.css';
import { SEMUA_PRODUK, getProductById, getRelatedProducts, formatRupiah } from '../../data/products';
import { addToCart } from '../../utils/cart';

// Pilihan ukuran khusus untuk produk Custom Request
const CUSTOM_PRODUCT_SIZES = [
    { id: '2x1', label: 'Ukuran 2x1', price: 400000 },
    { id: '2x11_4', label: 'Ukuran 2x11¹/⁴', price: 700000 },
    { id: '2x1_4', label: 'Ukuran 2x1¹/4', price: 750000 },
    { id: '2x1_50', label: 'Ukuran 2x1¹/⁵⁰', price: 1000000 },
];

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
            let parsedSpecs = initialProduct.spesifikasi;
            if (typeof parsedSpecs === 'string') {
                try {
                    parsedSpecs = JSON.parse(parsedSpecs);
                } catch (e) {
                    parsedSpecs = null;
                }
            }
            return {
                ...fallbackProduct,
                id: initialProduct.id,
                name: initialProduct.name,
                kategori: initialProduct.category?.name || initialProduct.kategori || fallbackProduct.kategori || 'Buket Bunga',
                harga: Number(initialProduct.harga || fallbackProduct.harga || 0),
                stock: initialProduct.stock !== undefined && initialProduct.stock !== null ? Number(initialProduct.stock) : (fallbackProduct.stock ?? 10),
                img: initialProduct.img || fallbackProduct.img || '/images/products/classic-mawar.jpg',
                badge: initialProduct.badge || fallbackProduct.badge,
                deskripsi: initialProduct.description || fallbackProduct.deskripsi || '',
                shortDesc: initialProduct.description || fallbackProduct.shortDesc || '',
                spesifikasi: parsedSpecs || fallbackProduct.spesifikasi || null,
                reviews: initialProduct.reviews || [],
                reviews_count: initialProduct.reviews_count || initialProduct.reviews?.length || 0,
                reviews_avg_rating: initialProduct.reviews_avg_rating || initialProduct.average_rating || 5.0,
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
                stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : 10,
                img: p.img || '/images/products/classic-mawar.jpg',
                badge: p.badge,
            }));
        }
        return getRelatedProducts(product.id, product.kategori);
    }, [initialRelated, product.id, product.kategori]);

    // Cek apakah produk custom
    const isCustomProduct = useMemo(() => {
        const name = (product.name || '').toLowerCase();
        const badge = (product.badge || '').toLowerCase();
        return name.includes('custom') || badge.includes('custom');
    }, [product.name, product.badge]);

    const availableSizes = useMemo(() => {
        if (product.spesifikasi?.custom_sizes && Array.isArray(product.spesifikasi.custom_sizes) && product.spesifikasi.custom_sizes.length > 0) {
            return product.spesifikasi.custom_sizes;
        }
        if (isCustomProduct) {
            return CUSTOM_PRODUCT_SIZES;
        }
        return product.sizes || null;
    }, [isCustomProduct, product.sizes, product.spesifikasi]);

    const [selectedSize, setSelectedSize] = useState(null);

    useEffect(() => {
        if (availableSizes && availableSizes.length > 0) {
            setSelectedSize(availableSizes[0]);
        } else {
            setSelectedSize(null);
        }
    }, [availableSizes]);

    // Cek stok habis
    const isOutOfStock = useMemo(() => {
        return (product.stock !== undefined && product.stock !== null) ? Number(product.stock) <= 0 : false;
    }, [product.stock]);

    // Selected state
    const [selectedImage, setSelectedImage] = useState(product.img || '/images/products/classic-mawar.jpg');
    const [quantity, setQuantity] = useState(product.stock > 0 ? 1 : 0);
    const [activeTab, setActiveTab] = useState('deskripsi');

    // Notifications & Modals
    const [toast, setToast] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Sync gambar
    useEffect(() => {
        if (product) {
            setSelectedImage(product.img || '/images/products/classic-mawar.jpg');
            setQuantity(Number(product.stock ?? 1) > 0 ? 1 : 0);
        }
    }, [product]);

    // Auto-dismiss toast 3 detik
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Harga produk dinamis berdasarkan ukuran
    const currentPrice = useMemo(() => {
        if (selectedSize) {
            if (selectedSize.price !== undefined) {
                return selectedSize.price;
            }
            if (selectedSize.multiplier !== undefined) {
                return Math.round(Number(product.harga || 0) * selectedSize.multiplier);
            }
        }
        return Number(product.harga || 0);
    }, [selectedSize, product.harga]);

    function handleQtyChange(delta) {
        if (isOutOfStock) return;
        setQuantity((prev) => {
            const next = prev + delta;
            if (next < 1) return 1;
            if (next > product.stock) return product.stock;
            return next;
        });
    }

    function handleAddToCart() {
        if (isOutOfStock) {
            setToast({
                type: 'warning',
                message: 'Mohon maaf, stok bunga ini sedang habis sehingga belum dapat dipesan.'
            });
            return;
        }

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

        // Tambah ke cart dengan ukuran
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
                        {/* Foto produk utama */}
                        <div className="prod-detail-media">
                            <div className="prod-detail-main-img-wrap">
                                <img
                                    src={selectedImage || product.img || '/images/products/classic-mawar.jpg'}
                                    alt={product.name}
                                    className="prod-detail-main-img"
                                    onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                                    style={isOutOfStock ? { filter: 'grayscale(35%) contrast(95%)' } : {}}
                                />
                                {product.badge && (
                                    <span className={`prod-detail-badge ${product.badge === 'Promo' ? 'prod-detail-badge--promo' :
                                            product.badge === 'Baru' ? 'prod-detail-badge--baru' : ''
                                        }`}>
                                        {product.badge}
                                    </span>
                                )}
                                {isOutOfStock && (
                                    <div className="prod-detail-out-badge">
                                        Stok Habis
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Info & aksi */}
                        <div className="prod-detail-info">
                            {/* Category & Status Tags */}
                            <div className="prod-detail-tag-row">
                                <span className="prod-detail-category">
                                    — {product.kategori}
                                </span>
                                {isOutOfStock ? (
                                    <span className="prod-detail-tag prod-detail-tag--outofstock">
                                        ● Stok Habis
                                    </span>
                                ) : (
                                    <span className="prod-detail-tag prod-detail-tag--ready">
                                        Ready Stock
                                    </span>
                                )}
                                <span className="prod-detail-tag prod-detail-tag--featured">
                                    Featured Florist
                                </span>
                                <span className="prod-detail-tag" style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}>
                                    <span>⭐</span>
                                    <span>{product.reviews_avg_rating ? Number(product.reviews_avg_rating).toFixed(1) : '5.0'}</span>
                                    <span style={{ color: '#92400e', fontWeight: 500, fontSize: '0.75rem' }}>
                                        ({product.reviews_count || product.reviews?.length || 0} Ulasan)
                                    </span>
                                </span>
                            </div>

                            {/* Product Title */}
                            <h2 className="prod-detail-name">{product.name}</h2>

                            {/* Price */}
                            <div className="prod-detail-price">
                                {formatRupiah(currentPrice)}
                            </div>

                            {/* Status Alert Box */}
                            {isOutOfStock ? (
                                <div className="prod-detail-status-banner prod-detail-status-banner--danger">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                    <span><strong>Stok Habis:</strong> Rangkaian bunga ini sedang tidak tersedia untuk dipesan sementara waktu. Silakan cek kembali nanti atau hubungi kami via WhatsApp.</span>
                                </div>
                            ) : (
                                <div className="prod-detail-status-banner">
                                    <img src="/images/icons/guarantee.png" alt="" style={{ width: '20px', height: '20px', flexShrink: 0 }} />
                                    <span>Garansi Bunga Segar • Tersedia Pengiriman Hari Ini (Same Day Delivery)</span>
                                </div>
                            )}

                            {/* Pilihan Ukuran Produk */}
                            {availableSizes && availableSizes.length > 0 && (
                                <div className="prod-size-group" style={{ marginBottom: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span className="prod-option-label" style={{ fontWeight: 700, fontSize: '0.8rem', color: '#6d656b', letterSpacing: '0.06em' }}>
                                            PILIH UKURAN {isCustomProduct && <span style={{ color: '#e91e63' }}>*</span>}
                                        </span>
                                        {selectedSize && (
                                            <span style={{ fontSize: '0.82rem', color: '#be185d', fontWeight: 600 }}>
                                                {selectedSize.label} • {formatRupiah(selectedSize.price || currentPrice)}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                                        {availableSizes.map((s) => {
                                            const isSelected = selectedSize?.id === s.id;
                                            const sPrice = s.price !== undefined ? s.price : Math.round(product.harga * (s.multiplier || 1));
                                            return (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    onClick={() => setSelectedSize(s)}
                                                    style={{
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'flex-start',
                                                        gap: '4px',
                                                        padding: '12px 14px',
                                                        borderRadius: '12px',
                                                        border: isSelected ? '2px solid #e91e63' : '1.5px solid #e5e7eb',
                                                        background: isSelected ? '#fdf2f8' : '#ffffff',
                                                        cursor: 'pointer',
                                                        textAlign: 'left',
                                                        transition: 'all 0.2s ease',
                                                        boxShadow: isSelected ? '0 4px 12px rgba(233, 30, 99, 0.12)' : 'none',
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: isSelected ? '#be185d' : '#1f2937' }}>
                                                            {s.label}
                                                        </span>
                                                        {isSelected && <span style={{ color: '#e91e63', fontSize: '0.85rem', fontWeight: 800 }}>✓</span>}
                                                    </div>
                                                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: isSelected ? '#e91e63' : '#6b7280' }}>
                                                        {formatRupiah(sPrice)}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Quantity */}
                            <div className="prod-qty-group">
                                <span className="prod-option-label">QUANTITY</span>
                                <div className="prod-qty-stepper-wrap">
                                    <div className="prod-qty-stepper">
                                        <button
                                            type="button"
                                            className="prod-qty-btn"
                                            onClick={() => handleQtyChange(-1)}
                                            disabled={isOutOfStock || quantity <= 1}
                                            aria-label="Kurangi jumlah"
                                        >
                                            –
                                        </button>
                                        <span className="prod-qty-val">{isOutOfStock ? 0 : quantity}</span>
                                        <button
                                            type="button"
                                            className="prod-qty-btn"
                                            onClick={() => handleQtyChange(1)}
                                            disabled={isOutOfStock || quantity >= product.stock}
                                            aria-label="Tambah jumlah"
                                        >
                                            +
                                        </button>
                                    </div>
                                    {isOutOfStock ? (
                                        <span className="prod-qty-stock-hint prod-qty-stock-hint--danger">
                                            ● Stok sedang habis (0 tersisa)
                                        </span>
                                    ) : (
                                        <span className="prod-qty-stock-hint">
                                            Tersedia {product.stock} stok buket segar
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="prod-actions-row">
                                <button
                                    type="button"
                                    className={`prod-add-cart-btn ${isOutOfStock ? 'prod-add-cart-btn--disabled' : ''}`}
                                    onClick={handleAddToCart}
                                    disabled={isOutOfStock}
                                    title={isOutOfStock ? 'Stok produk sedang habis' : 'Masukkan ke Keranjang'}
                                >
                                    {isOutOfStock ? (
                                        <>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                                            </svg>
                                            <span>Stok Habis (Belum Bisa Dipesan)</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="9" cy="21" r="1" />
                                                <circle cx="20" cy="21" r="1" />
                                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                                            </svg>
                                            <span>Masukkan ke Keranjang</span>
                                        </>
                                    )}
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
                            </div>

                            {/* Banner WA custom */}
                            {(product.badge === 'Custom' || (product.name && product.name.toLowerCase().includes('custom'))) && (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: '12px',
                                    background: '#f0fdf4',
                                    border: '1.5px solid #86efac',
                                    borderRadius: '12px',
                                    padding: '14px 18px',
                                    marginBottom: '20px'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0 }} />
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#166534', fontSize: '0.94rem' }}>Konsultasi Request Bunga via WhatsApp</div>
                                            <div style={{ color: '#15803d', fontSize: '0.82rem', marginTop: '2px' }}>Diskusikan request bunga, warna wrapping &amp; budget langsung bersama florist kami.</div>
                                        </div>
                                    </div>
                                    <a
                                        href="https://wa.me/6283897887135?text=Halo%20Sari%20Florist,%20saya%20ingin%20konsultasi%20pesanan%20bunga%20custom%20di%20FloristGo."
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            background: '#22c55e',
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            fontSize: '0.85rem',
                                            padding: '9px 16px',
                                            borderRadius: '8px',
                                            textDecoration: 'none',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        Chat WhatsApp &rarr;
                                    </a>
                                </div>
                            )}

                            {/* Tabs Section (Deskripsi & Ulasan) */}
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
                                        className={`prod-tab-btn ${activeTab === 'ulasan' ? 'prod-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('ulasan')}
                                        role="tab"
                                        aria-selected={activeTab === 'ulasan'}
                                    >
                                        <span style={{ fontSize: '1rem' }}>⭐</span>
                                        <span>Ulasan Pembeli ({product.reviews_count || product.reviews?.length || 0})</span>
                                    </button>
                                </div>

                                <div className="prod-tab-content">
                                    {activeTab === 'deskripsi' ? (
                                        <div className="prod-tab-pane">
                                            <p className="prod-desc-text">
                                                {product.deskripsi}
                                            </p>

                                            {/* Konsultasi WA */}
                                            {(product.badge === 'Custom' || (product.name && product.name.toLowerCase().includes('custom'))) && (
                                                <div className="prod-custom-consultation-card">
                                                    <div className="prod-custom-consultation-header">
                                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                                                        <h4 className="prod-custom-consultation-title">Konsultasi Desain &amp; Request Custom</h4>
                                                    </div>
                                                    <p className="prod-custom-consultation-desc">
                                                        Punya ide karangan bunga impian atau budget tertentu? Silakan hubungi langsung florist kami di WhatsApp untuk kirim foto referensi, pilihan bunga, dan konfirmasi kartu ucapan.
                                                    </p>
                                                    <a
                                                        href="https://wa.me/6283897887135?text=Halo%20Sari%20Florist,%20saya%20tertarik%20dengan%20pesanan%20bunga%20custom%20di%20FloristGo,%20saya%20ingin%20konsultasi%20spesifikasi%20dan%20desainnya."
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="prod-custom-consultation-btn"
                                                    >
                                                        <img src="/images/icons/logowa.jpg" alt="" style={{ width: '18px', height: '18px', borderRadius: '50%' }} />
                                                        <span>Lanjut ke WhatsApp Sari Florist</span>
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="prod-tab-pane">
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Rata-rata Penilaian Pembeli</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                                        <span style={{ fontSize: '2rem', fontWeight: 900, color: '#b45309', lineHeight: 1 }}>
                                                            {product.reviews_avg_rating ? Number(product.reviews_avg_rating).toFixed(1) : '5.0'}
                                                        </span>
                                                        <div>
                                                            <div style={{ color: '#f59e0b', fontSize: '1.2rem', lineHeight: 1 }}>
                                                                {'★'.repeat(Math.round(product.reviews_avg_rating || 5))}
                                                                {'☆'.repeat(5 - Math.round(product.reviews_avg_rating || 5))}
                                                            </div>
                                                            <div style={{ fontSize: '0.78rem', color: '#78350f', marginTop: '2px' }}>
                                                                Berdasarkan {product.reviews_count || product.reviews?.length || 0} ulasan terverifikasi
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Daftar Ulasan */}
                                            {product.reviews && product.reviews.length > 0 ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                    {product.reviews.map((rev) => {
                                                        const avatarSrc = rev.avatar_url || rev.user?.avatar || rev.customer_avatar || null;
                                                        const initialLetter = (rev.customer_name || rev.user?.name || 'P')[0].toUpperCase();
                                                        return (
                                                            <div key={rev.id} style={{ background: '#ffffff', border: '1px solid #f3f4f6', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                        <div style={{ position: 'relative', width: '38px', height: '38px', flexShrink: 0 }}>
                                                                            {avatarSrc ? (
                                                                                <img
                                                                                    src={avatarSrc}
                                                                                    alt={rev.customer_name || rev.user?.name || 'Pelanggan'}
                                                                                    referrerPolicy="no-referrer"
                                                                                    style={{
                                                                                        width: '100%',
                                                                                        height: '100%',
                                                                                        borderRadius: '50%',
                                                                                        objectFit: 'cover',
                                                                                        border: '1.5px solid #fbcfe8',
                                                                                        display: 'block'
                                                                                    }}
                                                                                    onError={(e) => {
                                                                                        e.currentTarget.style.display = 'none';
                                                                                        if (e.currentTarget.nextElementSibling) {
                                                                                            e.currentTarget.nextElementSibling.style.display = 'flex';
                                                                                        }
                                                                                    }}
                                                                                />
                                                                            ) : null}
                                                                            <div
                                                                                style={{
                                                                                    width: '100%',
                                                                                    height: '100%',
                                                                                    borderRadius: '50%',
                                                                                    background: '#fce7f3',
                                                                                    color: '#be185d',
                                                                                    display: avatarSrc ? 'none' : 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    fontWeight: 700,
                                                                                    fontSize: '0.9rem',
                                                                                    border: '1.5px solid #fbcfe8'
                                                                                }}
                                                                            >
                                                                                {initialLetter}
                                                                            </div>
                                                                        </div>
                                                                        <div>
                                                                            <strong style={{ fontSize: '0.92rem', color: '#1f2937', display: 'block' }}>
                                                                                {rev.customer_name || rev.user?.name || 'Pelanggan Florist'}
                                                                            </strong>
                                                                            <span style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginTop: '2px' }}>
                                                                                {rev.created_at ? new Date(rev.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ color: '#f59e0b', fontSize: '1.1rem', letterSpacing: '1px' }}>
                                                                        {'★'.repeat(rev.rating)}
                                                                        {'☆'.repeat(5 - rev.rating)}
                                                                    </div>
                                                                </div>
                                                                <p style={{ margin: '8px 0 0', fontSize: '0.88rem', color: '#4b5563', lineHeight: 1.55 }}>
                                                                    {rev.comment || <em style={{ color: '#9ca3af' }}>Tidak ada komentar tertulis.</em>}
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div style={{ textAlign: 'center', padding: '36px 20px', background: '#fafafa', borderRadius: '12px', border: '1px dashed #e5e7eb' }}>
                                                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💐</div>
                                                    <h4 style={{ margin: '0 0 4px', color: '#374151', fontSize: '0.95rem' }}>Belum Ada Ulasan</h4>
                                                    <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.82rem' }}>
                                                        Jadilah yang pertama memberikan ulasan dan rating setelah menerima bunga segar ini!
                                                    </p>
                                                </div>
                                            )}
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
                            {related.map((item) => {
                                const itemOutOfStock = (item.stock !== undefined && item.stock !== null) ? Number(item.stock) <= 0 : false;
                                return (
                                    <a
                                        key={item.id}
                                        href={`/shop/${item.id}`}
                                        className={`prod-card ${itemOutOfStock ? 'prod-card--out-of-stock' : ''}`}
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
                                            {itemOutOfStock && (
                                                <div className="prod-card__stock-overlay">
                                                    <span className="prod-card__stock-badge">Stok Habis</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="prod-card__info">
                                            <div className="prod-card__header-meta">
                                                <span className="prod-card__cat">{item.kategori}</span>
                                                {itemOutOfStock && (
                                                    <span className="prod-card__status-tag prod-card__status-tag--out">
                                                        Stok Habis
                                                    </span>
                                                )}
                                            </div>
                                            <span className="prod-card__name">{item.name}</span>
                                            <div className="prod-card__bottom-row">
                                                <span className={`prod-card__price ${itemOutOfStock ? 'prod-card__price--out' : ''}`}>
                                                    {formatRupiah(item.harga)}
                                                </span>
                                                {itemOutOfStock ? (
                                                    <span className="prod-card__buy-hint prod-card__buy-hint--disabled">
                                                        Habis
                                                    </span>
                                                ) : (
                                                    <span className="prod-card__buy-hint">
                                                        Beli &rarr;
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </a>
                                );
                            })}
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
