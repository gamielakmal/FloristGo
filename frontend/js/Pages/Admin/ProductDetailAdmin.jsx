import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/user/shop.css';
import '../../../css/user/product-detail.css';

// Format Rupiah
function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function ProductDetailAdmin({ product, relatedProducts = [], status }) {
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [selectedImage, setSelectedImage] = useState(product?.img || '/images/products/classic-mawar.jpg');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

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

    // Parse care instructions
    const careInstructions = Array.isArray(product.care_instructions) && product.care_instructions.length > 0
        ? product.care_instructions
        : [
            'Potong batang bunga 1-2 cm secara diagonal (45 derajat) sebelum diletakkan di vas air.',
            'Gunakan air bersih bersuhu sejuk dan campurkan serbuk pengawet bunga (flower food).',
            'Ganti air pada vas secara berkala setiap 1-2 hari.',
            'Jauhkan dari sinar matahari langsung, hawa panas dapur, dan hembusan angin langsung AC.'
        ];

    // Parse spesifikasi
    const spesifikasi = (product.spesifikasi && typeof product.spesifikasi === 'object')
        ? product.spesifikasi
        : {
            bungaUtama: 'Mawar Semi-Holland Segar',
            pendamping: "Baby's Breath & Daun Eucalyptus Segar",
            ketahanan: '3 - 7 Hari (dalam suhu ruangan)',
            wrapping: 'Kertas Waterproof Premium Korea & Pita Satin',
            bonus: 'Free Custom Greeting Card & Flower Food Pack',
            pengiriman: 'Bisa Instant Courier (Grab / Gojek) & Kurir Florist'
        };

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
                                style={{ background: '#e91e63', color: '#ffffff', textDecoration: 'none', padding: '10px 22px', fontSize: '0.9rem' }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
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

                            {/* Foto Thumbnail */}
                            <div className="prod-detail-thumbs">
                                <button
                                    type="button"
                                    className="prod-thumb-btn prod-thumb-btn--active"
                                    onClick={() => setSelectedImage(product.img)}
                                >
                                    <img src={product.img || '/images/products/classic-mawar.jpg'} alt="" className="prod-thumb-img" onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }} />
                                </button>
                            </div>
                        </div>

                        {/* Kolom Kanan: Informasi Produk & Tabs (Menyatu Sempurna) */}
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
                            </div>

                            <h2 className="prod-detail-name">{product.name}</h2>

                            <div className="prod-detail-price">
                                {formatRupiah(product.harga)}
                            </div>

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
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                        </svg>
                                        <span>Edit Data</span>
                                    </Link>

                                    <Link
                                        href="/admin/stock"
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
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        </svg>
                                        <span>Hapus</span>
                                    </button>
                                </div>
                            </div>

                            {/* Tabs Navigasi & Konten Persis Role User */}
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
                                                {product.description || 'Tidak ada deskripsi rinci untuk produk bunga ini.'}
                                            </p>
                                            <div className="prod-care-section">
                                                <div className="prod-care-title">Care Instruction (Cara Merawat Bunga):</div>
                                                <ul className="prod-care-list">
                                                    {careInstructions.map((instruction, idx) => (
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
                                                        <td className="prod-specs-val">{spesifikasi.bungaUtama || '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Bunga Pendamping</td>
                                                        <td className="prod-specs-val">{spesifikasi.pendamping || '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Ketahanan Kesegaran</td>
                                                        <td className="prod-specs-val">{spesifikasi.ketahanan || '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Wrapping Material</td>
                                                        <td className="prod-specs-val">{spesifikasi.wrapping || '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Bonus Tambahan</td>
                                                        <td className="prod-specs-val">{spesifikasi.bonus || '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="prod-specs-key">Metode Pengiriman</td>
                                                        <td className="prod-specs-val">{spesifikasi.pengiriman || '-'}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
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
                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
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
