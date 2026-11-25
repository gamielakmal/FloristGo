import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/App.css';
import '../../../css/user/ShopUser.css';
import '../../../css/user/ProductDetailUser.css';

// Format Rupiah
function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function ProductDetailAdmin({ product, relatedProducts = [], status }) {
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [selectedImage, setSelectedImage] = useState(product?.img || '/images/products/classic-mawar.jpg');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Parse spesifikasi & custom sizes
    const specs = useMemo(() => {
        let s = product?.spesifikasi;
        if (typeof s === 'string') {
            try { s = JSON.parse(s); } catch (e) { s = null; }
        }
        return s && typeof s === 'object' ? s : null;
    }, [product?.spesifikasi]);

    const isCustom = useMemo(() => {
        const name = (product?.name || '').toLowerCase();
        const badge = (product?.badge || '').toLowerCase();
        return name.includes('custom') || badge.includes('custom') || Boolean(specs?.custom_sizes);
    }, [product?.name, product?.badge, specs]);

    const displaySizes = useMemo(() => {
        if (specs?.custom_sizes && Array.isArray(specs.custom_sizes) && specs.custom_sizes.length > 0) {
            return specs.custom_sizes;
        }
        if (isCustom) {
            return [
                { id: '2x1', label: 'Ukuran 2x1', price: Number(product?.harga) || 400000 },
                { id: '2x11_4', label: 'Ukuran 2x11¹/⁴', price: 700000 },
                { id: '2x1_4', label: 'Ukuran 2x1¹/4', price: 750000 },
                { id: '2x1_50', label: 'Ukuran 2x1¹/⁵⁰', price: 1000000 },
            ];
        }
        return null;
    }, [specs, isCustom, product?.harga]);

    if (!product) {
        return (
            <div className="prod-detail-page">
                <AdminNavbar />
                <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
                    <h2>Produk tidak ditemukan</h2>
                    <Link href="/admin/shop" className="prod-add-cart-btn" style={{ display: 'inline-flex', marginTop: '20px' }}>
                        Kembali ke Katalog
                    </Link>
                </div>
                <AdminFooter />
            </div>
        );
    }

    const handleDelete = () => {
        setIsDeleting(true);
        router.delete(`/admin/products/${product.id}`, {
            onFinish: () => {
                setIsDeleting(false);
                setShowDeleteModal(false);
            }
        });
    };

    return (
        <div className="prod-detail-page">
            <Head title={`Detail: ${product.name} - Admin FloristGo`} />
            <AdminNavbar />

            {/* Banner Header */}
            <header className="prod-detail-header" aria-label="Detail Produk Admin">
                <div className="container prod-detail-header__inner">
                    <nav className="prod-breadcrumb" aria-label="Breadcrumb">
                        <Link href="/admin">Admin</Link>
                        <span className="prod-breadcrumb__sep">›</span>
                        <Link href="/admin/shop">Katalog Toko</Link>
                        <span className="prod-breadcrumb__sep">›</span>
                        <span className="prod-breadcrumb__current">{product.name}</span>
                    </nav>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(233,30,99,0.2)', border: '1px solid rgba(233,30,99,0.4)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: '#ff6599', letterSpacing: '0.04em', marginBottom: '8px' }}>
                                MODE LIHAT DETAIL ADMIN
                            </div>
                            <h1 className="prod-detail-header__title" style={{ margin: 0 }}>{product.name}</h1>
                        </div>

                        {/* Tombol aksi atas */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <Link
                                href={`/admin/products/${product.id}/edit`}
                                className="prod-add-cart-btn"
                                style={{ background: '#e91e63', color: '#ffffff', textDecoration: 'none', padding: '10px 22px', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                            >
                                <img src="/images/icons/edit1.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                                <span>Edit Produk Ini</span>
                            </Link>

                            <Link
                                href="/admin/shop"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 18px',
                                    background: 'rgba(255,255,255,0.1)',
                                    color: '#ffffff',
                                    borderRadius: '50px',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                ← Kembali ke Katalog
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Notifikasi Status */}
            {status && (
                <div className="container" style={{ marginTop: '24px' }}>
                    <div style={{
                        background: '#e8f5e9',
                        color: '#2e7d32',
                        border: '1px solid #c8e6c9',
                        padding: '12px 18px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>{status}</span>
                    </div>
                </div>
            )}

            {/* Main Detail Content */}
            <main className="prod-detail-main">
                <div className="container">
                    <div className="prod-detail-grid">
                        {/* Kolom Kiri: Galeri Foto */}
                        <div className="prod-detail-media">
                            <div className="prod-detail-main-img-wrap">
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    className="prod-detail-main-img"
                                    onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                                />
                                {product.badge && (
                                    <span className={`prod-detail-badge ${product.badge === 'Promo' ? 'prod-detail-badge--promo' :
                                            product.badge === 'Baru' ? 'prod-detail-badge--baru' : ''
                                        }`}>
                                        {product.badge}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Info produk & tabs */}
                        <div className="prod-detail-info">
                            <div className="prod-detail-tag-row">
                                <span className="prod-detail-category">
                                    — {product.category?.name || 'Katalog Bunga'}
                                </span>
                                <span className="prod-detail-tag prod-detail-tag--ready">
                                    {product.stock > 0 ? `Ready Stock (${product.stock})` : 'Stok Kosong'}
                                </span>
                                <span className="prod-detail-tag prod-detail-tag--featured">
                                    SKU #{product.id}
                                </span>
                                <span className="prod-detail-tag" style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}>
                                    <span>⭐</span>
                                    <span>{product.reviews_avg_rating ? Number(product.reviews_avg_rating).toFixed(1) : (product.average_rating > 0 ? Number(product.average_rating).toFixed(1) : '5.0')}</span>
                                    <span style={{ color: '#92400e', fontWeight: 500, fontSize: '0.75rem' }}>
                                        ({product.reviews_count || product.reviews?.length || 0} Ulasan)
                                    </span>
                                </span>
                            </div>

                            <h2 className="prod-detail-name">{product.name}</h2>

                            <div className="prod-detail-price">
                                {formatRupiah(product.harga)}
                            </div>

                            {/* Daftar Harga Pilihan Ukuran Produk */}
                            {displaySizes && displaySizes.length > 0 && (
                                <div style={{ marginTop: '16px', marginBottom: '16px', background: '#fdf2f8', border: '1.5px solid #fbcfe8', borderRadius: '14px', padding: '16px 18px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ fontSize: '1rem' }}>📏</span>
                                            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#be185d', letterSpacing: '0.04em' }}>
                                                DAFTAR HARGA UKURAN / VARIASI:
                                            </span>
                                        </div>
                                        <Link
                                            href={`/admin/products/${product.id}/edit`}
                                            style={{ fontSize: '0.8rem', color: '#e91e63', fontWeight: 700, textDecoration: 'underline' }}
                                        >
                                            Ubah di Halaman Edit ›
                                        </Link>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                                        {displaySizes.map((s) => (
                                            <div
                                                key={s.id}
                                                style={{
                                                    background: '#ffffff',
                                                    border: '1.5px solid #f472b6',
                                                    borderRadius: '10px',
                                                    padding: '10px 12px',
                                                    boxShadow: '0 2px 6px rgba(233, 30, 99, 0.06)'
                                                }}
                                            >
                                                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                                                    {s.label}
                                                </div>
                                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#e91e63' }}>
                                                    {formatRupiah(s.price || product.harga)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Kotak Info Ringkas Toko */}
                            <div className="prod-detail-status-banner">
                                <img src="/images/icons/guarantee.png" alt="" style={{ width: '20px', height: '20px', flexShrink: 0 }} />
                                <span>Status Toko: Produk aktif dan tampil di etalase belanja pelanggan.</span>
                            </div>

                            {/* Info Stok & Aksi Kelola Admin */}
                            <div style={{ background: '#fdf3f8', border: '1px solid #f9d6e8', borderRadius: '16px', padding: '18px 20px', margin: '16px 0 24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8c2d58', letterSpacing: '0.04em' }}>
                                        KONTROL MANAJEMEN ADMIN
                                    </span>
                                    <span style={{ fontSize: '0.85rem', color: '#555', fontWeight: 600 }}>
                                        Tersedia: <strong>{product.stock} pcs</strong>
                                    </span>
                                </div>

                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <Link
                                        href={`/admin/products/${product.id}/edit`}
                                        style={{
                                            flex: '1',
                                            minWidth: '140px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            background: '#e91e63',
                                            color: '#ffffff',
                                            padding: '12px 18px',
                                            borderRadius: '10px',
                                            fontWeight: 700,
                                            fontSize: '0.9rem',
                                            textDecoration: 'none',
                                            boxShadow: '0 4px 12px rgba(233,30,99,0.3)'
                                        }}
                                    >
                                        <img src="/images/icons/edit1.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                                        <span>Edit Data</span>
                                    </Link>

                                    <Link
                                        href="/admin/report"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            background: '#ffffff',
                                            color: '#2d1724',
                                            border: '1.5px solid #d4c0ce',
                                            padding: '12px 18px',
                                            borderRadius: '10px',
                                            fontWeight: 700,
                                            fontSize: '0.9rem',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        <span>Kelola Stok</span>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => setShowDeleteModal(true)}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            background: '#fff0f3',
                                            color: '#d32f2f',
                                            border: '1.5px solid #ffcdd2',
                                            padding: '12px 18px',
                                            borderRadius: '10px',
                                            fontWeight: 700,
                                            fontSize: '0.9rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <img src="/images/icons/trash.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                                        <span>Hapus</span>
                                    </button>
                                </div>
                            </div>

                            {/* Tabs konten */}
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
                                        <span>Ulasan &amp; Rating ({product.reviews_count || product.reviews?.length || 0})</span>
                                    </button>
                                </div>

                                <div className="prod-tab-content">
                                    {activeTab === 'deskripsi' ? (
                                        <div className="prod-tab-pane">
                                            <p className="prod-desc-text">
                                                {product.description || 'Tidak ada deskripsi rinci untuk produk bunga ini.'}
                                            </p>

                                            {(product.badge === 'Custom' || (product.name && product.name.toLowerCase().includes('custom'))) && (
                                                <div className="prod-custom-consultation-card">
                                                    <div className="prod-custom-consultation-header">
                                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                                                        <h4 className="prod-custom-consultation-title">Layanan Request Custom via WhatsApp</h4>
                                                    </div>
                                                    <p className="prod-custom-consultation-desc">
                                                        Produk ini melayani pesanan custom sesuai permintaan pelanggan dengan konsultasi spesifikasi lanjutan via WhatsApp Sari Florist (0838-9788-7135).
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="prod-tab-pane">
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Rata-rata Rating Produk</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                                        <span style={{ fontSize: '2rem', fontWeight: 900, color: '#b45309', lineHeight: 1 }}>
                                                            {product.reviews_avg_rating ? Number(product.reviews_avg_rating).toFixed(1) : (product.average_rating > 0 ? Number(product.average_rating).toFixed(1) : '5.0')}
                                                        </span>
                                                        <div>
                                                            <div style={{ color: '#f59e0b', fontSize: '1.2rem', lineHeight: 1 }}>
                                                                {'★'.repeat(Math.round(product.reviews_avg_rating || product.average_rating || 5))}
                                                                {'☆'.repeat(5 - Math.round(product.reviews_avg_rating || product.average_rating || 5))}
                                                            </div>
                                                            <div style={{ fontSize: '0.78rem', color: '#78350f', marginTop: '2px' }}>
                                                                Berdasarkan {product.reviews_count || product.reviews?.length || 0} ulasan pelanggan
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
                                                    <h4 style={{ margin: '0 0 4px', color: '#374151', fontSize: '0.95rem' }}>Belum Ada Ulasan Pembeli</h4>
                                                    <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.82rem' }}>
                                                        Ulasan dan penilaian dari pembeli untuk bunga ini akan otomatis ditampilkan di sini setelah pesanan diselesaikan.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Konfirmasi Hapus */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(25, 10, 20, 0.75)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 99999,
                    padding: '20px'
                }}>
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '20px',
                        padding: '30px',
                        maxWidth: '440px',
                        width: '100%',
                        textAlign: 'center',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                    }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fff0f5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <img src="/images/icons/warning.png" alt="Peringatan" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1f1f1f', marginBottom: '8px' }}>
                            Hapus Produk Ini?
                        </h3>
                        <p style={{ fontSize: '0.9rem', color: '#666', lineHeight: 1.5, marginBottom: '24px' }}>
                            Apakah Anda yakin ingin menghapus produk <strong>"{product.name}"</strong>? Data yang dihapus tidak dapat dikembalikan.
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                style={{ padding: '10px 20px', borderRadius: '10px', background: '#f3f4f6', color: '#4b5563', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isDeleting}
                                style={{ padding: '10px 24px', borderRadius: '10px', background: '#ef4444', color: '#ffffff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AdminFooter />
        </div>
    );
}
