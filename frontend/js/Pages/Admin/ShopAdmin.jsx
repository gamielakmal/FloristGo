import React, { useState, useMemo, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/admin/shop.css';

// Format Rupiah
function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

function Pagination({ current, total, onChange }) {
    if (total <= 1) return null;

    const pages = [];
    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || Math.abs(i - current) <= 1) {
            pages.push(i);
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
        }
    }

    return (
        <nav className="shop-pagination" aria-label="Navigasi halaman produk">
            <button
                className="page-btn"
                onClick={() => onChange(current - 1)}
                disabled={current === 1}
                aria-label="Halaman sebelumnya"
            >
                ‹
            </button>

            {pages.map((p, idx) =>
                p === '...' ? (
                    <span key={`ellipsis-${idx}`} className="page-btn page-btn--ellipsis">
                        …
                    </span>
                ) : (
                    <button
                        key={p}
                        className={`page-btn ${current === p ? 'page-btn--active' : ''}`}
                        onClick={() => onChange(p)}
                        aria-current={current === p ? 'page' : undefined}
                    >
                        {p}
                    </button>
                )
            )}

            <button
                className="page-btn"
                onClick={() => onChange(current + 1)}
                disabled={current === total}
                aria-label="Halaman berikutnya"
            >
                ›
            </button>
        </nav>
    );
}

export default function AdminShop({ products = [], categories = [], status }) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    // State data produk
    const [productList, setProductList] = useState(products);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [sortBy, setSortBy] = useState('terbaru');
    const [page, setPage] = useState(1);
    const PER_PAGE = 8;

    // Notifikasi & modal hapus
    const [toast, setToast] = useState(status ? { type: 'success', message: status } : null);
    const [productToDelete, setProductToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Sync products jika ada update
    useEffect(() => {
        setProductList(products);
    }, [products]);

    // Reset pagination saat filter berubah
    useEffect(() => {
        setPage(1);
    }, [search, selectedCategory, sortBy]);

    // Auto-dismiss toast 4 detik
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Filter & sort produk
    const filteredProducts = useMemo(() => {
        let result = [...productList];

        // Filter pencarian
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    (p.category?.name || '').toLowerCase().includes(q) ||
                    (p.description || '').toLowerCase().includes(q)
            );
        }

        // Filter kategori
        if (selectedCategory !== 'Semua') {
            result = result.filter(
                (p) => (p.category?.name || '') === selectedCategory
            );
        }

        // Urutkan produk
        switch (sortBy) {
            case 'termurah':
                result.sort((a, b) => Number(a.harga) - Number(b.harga));
                break;
            case 'termahal':
                result.sort((a, b) => Number(b.harga) - Number(a.harga));
                break;
            case 'stok_banyak':
                result.sort((a, b) => Number(b.stock) - Number(a.stock));
                break;
            case 'stok_sedikit':
                result.sort((a, b) => Number(a.stock) - Number(b.stock));
                break;
            case 'terbaru':
            default:
                result.sort((a, b) => b.id - a.id);
                break;
        }

        return result;
    }, [productList, search, selectedCategory, sortBy]);

    // Eksekusi hapus produk
    const confirmDelete = async () => {
        if (!productToDelete || isDeleting) return;
        setIsDeleting(true);

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

        try {
            const res = await fetch(`/admin/products/${productToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setProductList((prev) => prev.filter((item) => item.id !== productToDelete.id));
                setToast({ type: 'success', message: data.message });
                setProductToDelete(null);
            } else {
                alert(data.message || 'Gagal menghapus produk.');
            }
        } catch (err) {
            alert('Terjadi kesalahan saat menghapus produk.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="admin-shop-page">
            <Head title="Shop - Katalog Produk Admin FloristGo" />

            {/* Navigasi Utama Admin */}
            <AdminNavbar user={currentUser} />

            {/* Hero */}
            <section className="admin-shop-hero" aria-label="Shop Bunga FloristGo Admin">
                <div className="container admin-shop-hero__inner">
                    <div className="admin-shop-hero__content">
                        <h1 className="admin-shop-hero__title">Shop Admin</h1>
                        <p className="admin-shop-hero__subtitle">
                            Kelola Katalog Bunga Anda dengan Halaman Khusus.
                        </p>
                    </div>

                    {/* Tombol Tambah Produk: Navigasi ke Halaman Khusus */}
                    <Link
                        href="/admin/products/create"
                        className="admin-btn-add"
                        title="Tambah Produk Bunga Baru"
                        style={{ textDecoration: 'none' }}
                    >
                        <span>+ Tambah Bunga Baru</span>
                    </Link>
                </div>
            </section>

            {/* Filter & Pencarian */}
            <div className="shop-toolbar admin-shop-toolbar-match">
                <div className="container shop-toolbar__inner">
                    {/* Baris Header Filter & Sort */}
                    <div className="shop-filter-header">
                        <span>FILTER &amp; SORT</span>
                    </div>

                    {/* Isi Bilah Filter */}
                    <div className="shop-filter-body">
                        {/* Pencarian & Kategori */}
                        <div className="shop-filter-left">
                            {/* Kotak Pencarian */}
                            <div className="shop-search">
                                <span className="shop-search__icon" aria-hidden="true">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="11" cy="11" r="8" />
                                        <path d="m21 21-4.35-4.35" />
                                    </svg>
                                </span>
                                <input
                                    id="shop-search-input"
                                    type="search"
                                    className="shop-search__input"
                                    placeholder="Cari produk..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    aria-label="Cari produk bunga"
                                />
                            </div>

                            {/* Tombol Pilihan Kategori */}
                            <div>
                                <div className="shop-filter-label">KATEGORI</div>
                                <div className="shop-chips">
                                    <button
                                        type="button"
                                        className={`shop-chip ${selectedCategory === 'Semua' ? 'shop-chip--active' : ''}`}
                                        onClick={() => setSelectedCategory('Semua')}
                                    >
                                        Semua
                                    </button>
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            className={`shop-chip ${selectedCategory === cat.name ? 'shop-chip--active' : ''}`}
                                            onClick={() => setSelectedCategory(cat.name)}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Urutkan */}
                        <div className="shop-filter-right">
                            <div className="shop-sort-wrap">
                                <span className="shop-sort-label">SORT BY</span>
                                <select
                                    id="shop-filter-sort"
                                    className="shop-select"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    aria-label="Urutan produk"
                                >
                                    <option value="terbaru">Terbaru</option>
                                    <option value="termurah">Termurah</option>
                                    <option value="termahal">Termahal</option>
                                    <option value="stok_banyak">Stok Terbanyak</option>
                                    <option value="stok_sedikit">Stok Sedikit</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Konten produk */}
            <main className="admin-shop-main">
                <div className="container">
                    {/* Notifikasi toast */}
                    {toast && (
                        <div className="admin-shop-toast">
                            <span>✓ {toast.message}</span>
                            <button
                                type="button"
                                onClick={() => setToast(null)}
                                style={{ background: 'transparent', border: 'none', color: '#166534', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Ringkasan produk */}
                    <div className="admin-shop-summary">
                        Menampilkan <strong>{filteredProducts.length}</strong> dari <strong>{productList.length}</strong> produk bunga
                        {selectedCategory !== 'Semua' && <> dalam kategori <strong>"{selectedCategory}"</strong></>}
                    </div>

                    {/* Grid produk */}
                    {filteredProducts.length > 0 ? (
                        <>
                            <div className="admin-products-grid">
                                {filteredProducts
                                    .slice((page - 1) * PER_PAGE, page * PER_PAGE)
                                    .map((product) => {
                                        const catName = product.category?.name || 'Bunga';
                                        const isLowStock = product.stock <= 5;

                                        return (
                                            <div key={product.id} className="admin-prod-card">
                                                {/* Foto & stok */}
                                                <div className="admin-prod-card__img-wrap">
                                                    <img
                                                        src={product.img || '/images/products/classic-mawar.jpg'}
                                                        alt={product.name}
                                                        className="admin-prod-card__img"
                                                        loading="lazy"
                                                        onError={(e) => {
                                                            e.currentTarget.src = '/images/products/classic-mawar.jpg';
                                                        }}
                                                    />
                                                    {product.badge && (
                                                        <span className={`admin-prod-card__badge ${product.badge === 'Promo' ? 'admin-prod-card__badge--promo' : product.badge === 'Baru' ? 'admin-prod-card__badge--baru' : ''}`}>
                                                            {product.badge}
                                                        </span>
                                                    )}
                                                    <span className={`admin-prod-card__stock-pill ${isLowStock ? 'admin-prod-card__stock-pill--low' : ''}`}>
                                                        Stok: {product.stock}
                                                    </span>
                                                </div>

                                                {/* Info produk */}
                                                <div className="admin-prod-card__body">
                                                    <span className="admin-prod-card__cat">{catName}</span>
                                                    <h3 className="admin-prod-card__name">{product.name}</h3>
                                                    <div className="admin-prod-card__price">{formatRupiah(product.harga)}</div>
                                                    <p className="admin-prod-card__desc">
                                                        {product.description || 'Rangkaian bunga segar berkualitas pilihan florist profesional FloristGo.'}
                                                    </p>

                                                    {/* Tombol ke Halaman Detail, Halaman Edit, dan Hapus */}
                                                    <div className="admin-prod-card__actions">
                                                        <Link
                                                            href={`/admin/products/${product.id}`}
                                                            className="admin-card-btn admin-card-btn--view"
                                                            title="Lihat Halaman Detail Produk"
                                                            style={{ textDecoration: 'none', textAlign: 'center' }}
                                                        >
                                                            Detail
                                                        </Link>
                                                        <Link
                                                            href={`/admin/products/${product.id}/edit`}
                                                            className="admin-card-btn admin-card-btn--edit"
                                                            title="Buka Halaman Edit Produk"
                                                            style={{ textDecoration: 'none', textAlign: 'center' }}
                                                        >
                                                            Edit
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setProductToDelete(product)}
                                                            className="admin-card-btn admin-card-btn--delete"
                                                            title="Hapus Produk"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>

                            {/* Paginasi Admin Shop */}
                            <Pagination
                                current={page}
                                total={Math.ceil(filteredProducts.length / PER_PAGE)}
                                onChange={(p) => {
                                    setPage(p);
                                    window.scrollTo({ top: 380, behavior: 'smooth' });
                                }}
                            />
                        </>
                    ) : (
                        <div className="admin-shop-empty">
                            <h3 className="admin-shop-empty__title">Tidak Ada Produk Ditemukan</h3>
                            <p className="admin-shop-empty__text">
                                {search
                                    ? `Tidak ada produk dengan kata kunci "${search}". Silakan coba kata kunci lain.`
                                    : 'Belum ada produk bunga pada kategori ini.'}
                            </p>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal Dialog Konfirmasi Hapus Produk */}
            {productToDelete && (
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
                            Apakah Anda yakin ingin menghapus produk <strong>"{productToDelete.name}"</strong>? Data yang dihapus tidak dapat dikembalikan.
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                type="button"
                                onClick={() => setProductToDelete(null)}
                                disabled={isDeleting}
                                style={{ padding: '10px 20px', borderRadius: '10px', background: '#f3f4f6', color: '#4b5563', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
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
