import React, { useState, useEffect, useMemo } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/admin/stock.css';

export default function Stock({ products = [], categories = [], stats: initialStats = {} }) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const [productsList, setProductsList] = useState(products);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all'); // all, safe, low, out
    const [sortBy, setSortBy] = useState('stock_asc');

    // Detail Modal State
    const [detailProduct, setDetailProduct] = useState(null);
    const [modalStockInput, setModalStockInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Toast feedback
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Format mata uang Rupiah
    const formatRp = (num) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(num || 0);
    };

    // Helper CSRF Token
    const getCsrfToken = () => {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    };

    // Quick Update Stock (+1 or -1)
    const handleQuickAdjust = async (productId, delta) => {
        const product = productsList.find((p) => p.id === productId);
        if (!product) return;

        const newStock = Math.max(0, (product.stock || 0) + delta);
        if (newStock === product.stock) return;

        // Optimistic UI update
        setProductsList((prev) =>
            prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
        );

        try {
            const token = getCsrfToken();
            const res = await fetch(`/admin/stock/${productId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(token ? { 'X-CSRF-TOKEN': token } : {}),
                },
                body: JSON.stringify({ stock: newStock }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setToast({
                    msg: `Stok "${product.name}" kini ${newStock} unit.`,
                });
            } else {
                // Rollback on error
                setProductsList((prev) =>
                    prev.map((p) => (p.id === productId ? { ...p, stock: product.stock } : p))
                );
                alert(data.message || 'Gagal mengubah stok.');
            }
        } catch (err) {
            setProductsList((prev) =>
                prev.map((p) => (p.id === productId ? { ...p, stock: product.stock } : p))
            );
            alert('Terjadi kesalahan koneksi.');
        }
    };

    // Buka Modal Detail
    const handleOpenDetail = (product) => {
        setDetailProduct(product);
        setModalStockInput(product.stock != null ? String(product.stock) : '0');
    };

    // Tutup Modal
    const handleCloseDetail = () => {
        setDetailProduct(null);
        setModalStockInput('');
    };

    // Simpan dari Modal Detail
    const handleSaveDetailStock = async (e) => {
        e?.preventDefault();
        if (!detailProduct) return;

        const parsed = parseInt(modalStockInput, 10);
        if (isNaN(parsed) || parsed < 0) {
            alert('Jumlah stok harus berupa angka minimal 0.');
            return;
        }

        setIsSaving(true);
        try {
            const token = getCsrfToken();
            const res = await fetch(`/admin/stock/${detailProduct.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(token ? { 'X-CSRF-TOKEN': token } : {}),
                },
                body: JSON.stringify({ stock: parsed }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setProductsList((prev) =>
                    prev.map((p) => (p.id === detailProduct.id ? { ...p, stock: parsed } : p))
                );
                setDetailProduct((prev) => (prev ? { ...prev, stock: parsed } : null));
                setToast({
                    msg: `Stok "${detailProduct.name}" berhasil diperbarui menjadi ${parsed} unit.`,
                });
            } else {
                alert(data.message || 'Gagal memperbarui stok.');
            }
        } catch (err) {
            alert('Terjadi kesalahan koneksi.');
        } finally {
            setIsSaving(false);
        }
    };

    // Kalkulasi Statistik Realtime
    const currentStats = useMemo(() => {
        const totalItems = productsList.length;
        const totalUnits = productsList.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
        const outOfStock = productsList.filter((p) => (p.stock || 0) <= 0).length;
        const lowStock = productsList.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 10).length;
        const inStock = productsList.filter((p) => (p.stock || 0) > 10).length;
        const totalValuation = productsList.reduce(
            (sum, p) => sum + (Number(p.stock) || 0) * (Number(p.harga) || 0),
            0
        );

        return {
            totalItems,
            totalUnits,
            outOfStock,
            lowStock,
            inStock,
            totalValuation,
        };
    }, [productsList]);

    // Filter dan Pengurutan Produk
    const filteredProducts = useMemo(() => {
        let result = [...productsList];

        // Search
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name?.toLowerCase().includes(q) ||
                    p.category?.name?.toLowerCase().includes(q) ||
                    String(p.id).includes(q) ||
                    p.slug?.toLowerCase().includes(q)
            );
        }

        // Category filter
        if (selectedCategory !== 'all') {
            result = result.filter((p) => String(p.category_id) === String(selectedCategory));
        }

        // Status filter
        if (statusFilter === 'safe') {
            result = result.filter((p) => (p.stock || 0) > 10);
        } else if (statusFilter === 'low') {
            result = result.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 10);
        } else if (statusFilter === 'out') {
            result = result.filter((p) => (p.stock || 0) <= 0);
        }

        // Sorting
        result.sort((a, b) => {
            if (sortBy === 'stock_asc') return (a.stock || 0) - (b.stock || 0);
            if (sortBy === 'stock_desc') return (b.stock || 0) - (a.stock || 0);
            if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '');
            if (sortBy === 'price_desc') return (b.harga || 0) - (a.harga || 0);
            if (sortBy === 'price_asc') return (a.harga || 0) - (b.harga || 0);
            return b.id - a.id;
        });

        return result;
    }, [productsList, searchQuery, selectedCategory, statusFilter, sortBy]);

    return (
        <div className="stock-page">
            <Head title="Manajemen & Detail Stok - FloristGo Admin" />

            {/* Navbar Admin */}
            <AdminNavbar user={currentUser} />

            {/* Hero */}
            <section className="stock-hero" aria-label="Manajemen Stok FloristGo Admin">
                <div className="container stock-hero__inner">
                    <div className="stock-hero__content">
                        <h1 className="stock-hero__title">Detail & Manajemen Stok</h1>
                        <p className="stock-hero__subtitle">
                            Pantau jumlah ketersediaan bunga FloristGo secara detail, sesuaikan kuantitas stok realtime, dan antisipasi kehabisan varian pesanan.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="stock-btn-refresh"
                        title="Refresh data stok"
                    >
                        <img
                            src="/images/icons/refresh.png"
                            alt="Refresh"
                            className="stock-btn-refresh__icon"
                        />
                        <span>Refresh Data</span>
                    </button>
                </div>
            </section>

            {/* Konten Utama */}
            <main className="stock-main">
                <div className="container">

                    {/* Statistik */}
                    <div className="stock-stats">
                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Total Varian</span>
                                <div className="stock-stat-card__icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="7" height="7" />
                                        <rect x="14" y="3" width="7" height="7" />
                                        <rect x="14" y="14" width="7" height="7" />
                                        <rect x="3" y="14" width="7" height="7" />
                                    </svg>
                                </div>
                            </div>
                            <div className="stock-stat-card__value">{currentStats.totalItems}</div>
                            <div className="stock-stat-card__sub">Produk bunga terdaftar</div>
                        </div>

                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Total Fisik Stok</span>
                                <div className="stock-stat-card__icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="stock-stat-card__value">{currentStats.totalUnits} <span style={{ fontSize: '1rem', fontWeight: 500, color: '#8c8289' }}>Unit</span></div>
                            <div className="stock-stat-card__sub stock-stat-card__sub--success">
                                {currentStats.inStock} varian stok aman (&gt;10)
                            </div>
                        </div>

                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Perlu Restock</span>
                                <div className="stock-stat-card__icon" style={{ color: currentStats.outOfStock > 0 ? '#c2185b' : '#b78103' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                </div>
                            </div>
                            <div className="stock-stat-card__value" style={{ color: currentStats.outOfStock > 0 ? '#c2185b' : '#b78103' }}>
                                {currentStats.lowStock + currentStats.outOfStock}
                            </div>
                            <div className="stock-stat-card__sub">
                                <span className="stock-stat-card__sub--warning">{currentStats.lowStock} menipis</span>
                                <span>&bull;</span>
                                <span className="stock-stat-card__sub--danger">{currentStats.outOfStock} habis</span>
                            </div>
                        </div>

                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Valuasi Inventaris</span>
                                <div className="stock-stat-card__icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="12" y1="1" x2="12" y2="23" />
                                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                    </svg>
                                </div>
                            </div>
                            <div className="stock-stat-card__value" style={{ fontSize: '1.45rem' }}>
                                {formatRp(currentStats.totalValuation)}
                            </div>
                            <div className="stock-stat-card__sub">Total estimasi nilai barang</div>
                        </div>
                    </div>

                    {/* Filter & Pencarian */}
                    <div className="stock-toolbar">
                        <div className="stock-toolbar__left">
                            {/* Input Pencarian */}
                            <div className="stock-search">
                                <svg className="stock-search__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    type="text"
                                    className="stock-search__input"
                                    placeholder="Cari nama bunga, kategori, atau ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            {/* Filter Status Pills */}
                            <div className="stock-filter-pills">
                                <button
                                    type="button"
                                    className={`stock-filter-pill ${statusFilter === 'all' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('all')}
                                >
                                    Semua ({productsList.length})
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill ${statusFilter === 'safe' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('safe')}
                                >
                                    Aman ({currentStats.inStock})
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill ${statusFilter === 'low' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('low')}
                                >
                                    Menipis ({currentStats.lowStock})
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill ${statusFilter === 'out' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('out')}
                                >
                                    Habis ({currentStats.outOfStock})
                                </button>
                            </div>
                        </div>

                        <div className="stock-toolbar__right">
                            {/* Filter Kategori */}
                            <select
                                className="stock-select"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="all">Semua Kategori</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>

                            {/* Sorting */}
                            <select
                                className="stock-select"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="stock_asc">Stok: Terendah &rarr; Tertinggi</option>
                                <option value="stock_desc">Stok: Tertinggi &rarr; Terendah</option>
                                <option value="name_asc">Nama Produk: A - Z</option>
                                <option value="price_desc">Harga: Tertinggi &rarr; Terendah</option>
                                <option value="price_asc">Harga: Terendah &rarr; Tertinggi</option>
                            </select>
                        </div>
                    </div>

                    {/* Tabel Detail Inventaris */}
                    <div className="stock-card">
                        <div className="stock-table-wrap">
                            <table className="stock-table">
                                <thead>
                                    <tr>
                                        <th>Produk Bunga</th>
                                        <th>Kategori</th>
                                        <th>Harga Satuan</th>
                                        <th>Jumlah Stok Fisik</th>
                                        <th>Status Ketersediaan</th>
                                        <th>Subtotal Valuasi</th>
                                        <th style={{ textAlign: 'center' }}>Rincian</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.length === 0 ? (
                                        <tr>
                                            <td colSpan="7">
                                                <div className="stock-empty">
                                                    <div className="stock-empty__icon">
                                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <circle cx="11" cy="11" r="8" />
                                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                                        </svg>
                                                    </div>
                                                    <h3 className="stock-empty__title">Tidak ada produk ditemukan</h3>
                                                    <p className="stock-empty__desc">
                                                        Coba ubah kata kunci pencarian atau sesuaikan filter status inventaris.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredProducts.map((p) => {
                                            const stockVal = p.stock || 0;
                                            const isOut = stockVal <= 0;
                                            const isLow = stockVal > 0 && stockVal <= 10;
                                            const isSafe = stockVal > 10;

                                            // Hitung progress
                                            const barPercent = Math.min(100, Math.round((stockVal / 40) * 100));

                                            return (
                                                <tr key={p.id}>
                                                    {/* Produk */}
                                                    <td>
                                                        <div className="stock-prod-cell">
                                                            <img
                                                                src={p.img || '/images/products/classic-mawar.jpg'}
                                                                alt={p.name}
                                                                className="stock-prod-img"
                                                                onError={(e) => {
                                                                    e.currentTarget.src = '/images/products/classic-mawar.jpg';
                                                                }}
                                                            />
                                                            <div className="stock-prod-info">
                                                                <div className="stock-prod-name">{p.name}</div>
                                                                <div className="stock-prod-meta">
                                                                    <span className="stock-prod-sku">#ID-{p.id}</span>
                                                                    {p.badge ? (
                                                                        <span className="stock-badge-tag">{p.badge}</span>
                                                                    ) : null}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Kategori */}
                                                    <td>
                                                        <span className="stock-cat-pill">
                                                            {p.category?.name || 'Bunga Segar'}
                                                        </span>
                                                    </td>

                                                    {/* Harga Satuan */}
                                                    <td style={{ fontWeight: 600 }}>
                                                        {formatRp(p.harga)}
                                                    </td>

                                                    {/* Jumlah Stok & Quick Adjust */}
                                                    <td className="stock-qty-cell">
                                                        <div className="stock-qty-controls">
                                                            <button
                                                                type="button"
                                                                className="stock-qty-btn"
                                                                title="Kurangi stok (-1)"
                                                                onClick={() => handleQuickAdjust(p.id, -1)}
                                                                disabled={stockVal <= 0}
                                                            >
                                                                -
                                                            </button>
                                                            <span className="stock-qty-number">{stockVal}</span>
                                                            <button
                                                                type="button"
                                                                className="stock-qty-btn"
                                                                title="Tambah stok (+1)"
                                                                onClick={() => handleQuickAdjust(p.id, 1)}
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        {/* Mini visual indicator */}
                                                        <div className="stock-bar-wrap">
                                                            <div
                                                                className={`stock-bar ${isOut
                                                                    ? 'stock-bar--danger'
                                                                    : isLow
                                                                        ? 'stock-bar--warning'
                                                                        : 'stock-bar--safe'
                                                                    }`}
                                                                style={{ width: `${isOut ? 100 : Math.max(8, barPercent)}%` }}
                                                            />
                                                        </div>
                                                    </td>

                                                    {/* Status Badge */}
                                                    <td>
                                                        {isOut ? (
                                                            <span className="stock-status-pill stock-status-pill--danger">
                                                                <span className="stock-status-dot" />
                                                                Stok Habis
                                                            </span>
                                                        ) : isLow ? (
                                                            <span className="stock-status-pill stock-status-pill--warning">
                                                                <span className="stock-status-dot" />
                                                                Menipis ({stockVal} tersisa)
                                                            </span>
                                                        ) : (
                                                            <span className="stock-status-pill stock-status-pill--safe">
                                                                <span className="stock-status-dot" />
                                                                Tersedia
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Subtotal Valuasi */}
                                                    <td style={{ color: '#4a3f47', fontWeight: 600 }}>
                                                        {formatRp(stockVal * (p.harga || 0))}
                                                    </td>

                                                    {/* Aksi Detail */}
                                                    <td style={{ textAlign: 'center' }} className="stock-actions-cell">
                                                        <button
                                                            type="button"
                                                            className="stock-btn-detail"
                                                            onClick={() => handleOpenDetail(p)}
                                                        >
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                                <circle cx="12" cy="12" r="3" />
                                                            </svg>
                                                            Detail Stok
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Detail Stok */}
            {detailProduct && (
                <div className="stock-modal-overlay" onClick={handleCloseDetail}>
                    <div className="stock-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="stock-modal-header">
                            <h3 className="stock-modal-header__title">Rincian & Informasi Stok Produk</h3>
                            <button
                                type="button"
                                className="stock-modal-close-btn"
                                onClick={handleCloseDetail}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        <div className="stock-modal-body">
                            {/* Summary Produk */}
                            <div className="stock-modal-prod-summary">
                                <img
                                    src={detailProduct.img || '/images/products/classic-mawar.jpg'}
                                    alt={detailProduct.name}
                                    className="stock-modal-img"
                                    onError={(e) => {
                                        e.currentTarget.src = '/images/products/classic-mawar.jpg';
                                    }}
                                />
                                <div className="stock-modal-info">
                                    <h4 className="stock-modal-prod-name">{detailProduct.name}</h4>
                                    <div className="stock-modal-price">{formatRp(detailProduct.harga)}</div>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span className="stock-cat-pill">
                                            {detailProduct.category?.name || 'Bunga Segar'}
                                        </span>
                                        <span className="stock-prod-sku">ID #{detailProduct.id}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Form Stok */}
                            <form onSubmit={handleSaveDetailStock} className="stock-adjust-box">
                                <h5 className="stock-adjust-box__title">Penyesuaian Kuantitas Stok Fisik</h5>
                                <div className="stock-adjust-row">
                                    <input
                                        type="number"
                                        min="0"
                                        className="stock-adjust-input"
                                        value={modalStockInput}
                                        onChange={(e) => setModalStockInput(e.target.value)}
                                        placeholder="0"
                                    />
                                    <button
                                        type="submit"
                                        className="stock-hero__btn-primary"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Menyimpan...' : 'Simpan Stok Baru'}
                                    </button>
                                    <button
                                        type="button"
                                        className="stock-hero__btn-secondary"
                                        style={{ color: '#2d1724', borderColor: '#dcd5da', background: '#ffffff' }}
                                        onClick={() => setModalStockInput(String(detailProduct.stock || 0))}
                                    >
                                        Batal
                                    </button>
                                </div>
                            </form>

                            {/* Info Tambahan */}
                            <div className="stock-modal-details-grid">
                                <div className="stock-detail-item">
                                    <div className="stock-detail-item__label">Status Stok</div>
                                    <div className="stock-detail-item__val">
                                        {(detailProduct.stock || 0) <= 0
                                            ? 'Habis (0 Unit)'
                                            : (detailProduct.stock || 0) <= 10
                                                ? `Menipis (${detailProduct.stock} Unit)`
                                                : `Aman (${detailProduct.stock} Unit)`}
                                    </div>
                                </div>

                                <div className="stock-detail-item">
                                    <div className="stock-detail-item__label">Total Valuasi Item</div>
                                    <div className="stock-detail-item__val" style={{ color: '#e91e63' }}>
                                        {formatRp((detailProduct.stock || 0) * (detailProduct.harga || 0))}
                                    </div>
                                </div>

                                <div className="stock-detail-item">
                                    <div className="stock-detail-item__label">Slug URL</div>
                                    <div className="stock-detail-item__val" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                                        {detailProduct.slug || '-'}
                                    </div>
                                </div>

                                <div className="stock-detail-item">
                                    <div className="stock-detail-item__label">Status Etalase</div>
                                    <div className="stock-detail-item__val">
                                        {detailProduct.is_active ? 'Aktif (Tampil di Toko)' : 'Nonaktif'}
                                    </div>
                                </div>
                            </div>

                            {/* Deskripsi Produk */}
                            {detailProduct.description ? (
                                <div className="stock-modal-desc">
                                    <div className="stock-modal-desc__title">Deskripsi Produk</div>
                                    <p className="stock-modal-desc__text">{detailProduct.description}</p>
                                </div>
                            ) : null}

                            {/* Spesifikasi Produk jika ada */}
                            {detailProduct.spesifikasi ? (
                                <div className="stock-modal-desc">
                                    <div className="stock-modal-desc__title">Spesifikasi Rangkaian</div>
                                    <div className="stock-modal-desc__text">
                                        {typeof detailProduct.spesifikasi === 'object' ? (
                                            Object.entries(detailProduct.spesifikasi).map(([key, val]) => (
                                                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                                                    <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{key}:</span>
                                                    <span>{String(val)}</span>
                                                </div>
                                            ))
                                        ) : (
                                            String(detailProduct.spesifikasi)
                                        )}
                                    </div>
                                </div>
                            ) : null}
                        </div>

                        <div className="stock-modal-footer">
                            <a
                                href="/admin/shop"
                                className="stock-hero__btn-secondary"
                                style={{ color: '#2d1724', borderColor: '#dcd5da', background: '#ffffff', textDecoration: 'none' }}
                            >
                                Edit Produk Lengkap di Katalog &rarr;
                            </a>
                            <button
                                type="button"
                                className="stock-hero__btn-primary"
                                onClick={handleCloseDetail}
                            >
                                Selesai
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="stock-toast">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5b3c5" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{toast.msg}</span>
                </div>
            )}

            {/* Footer Admin */}
            <AdminFooter />
        </div>
    );
}
