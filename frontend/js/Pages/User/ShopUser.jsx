import React, { useState, useMemo } from 'react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import '../../../css/common/App.css';
import '../../../css/common/Navbar.css';
import '../../../css/common/Footer.css';
import '../../../css/user/ShopUser.css';
import { SEMUA_PRODUK, KATEGORI_LIST, formatRupiah } from '../../data/products';

const SORT_LIST = [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'termurah', label: 'Termurah' },
    { value: 'termahal', label: 'Termahal' },
    { value: 'populer', label: 'Populer' },
];

const PER_PAGE = 8;

function badgeClass(badge) {
    if (!badge) return '';
    if (badge === 'Promo') return 'prod-card__badge prod-card__badge--promo';
    if (badge === 'Baru') return 'prod-card__badge prod-card__badge--baru';
    return 'prod-card__badge';
}

// Komponen kartu produk
function ProductCard({ product }) {
    const isOutOfStock = (product.stock !== undefined && product.stock !== null) ? Number(product.stock) <= 0 : false;

    return (
        <a
            href={`/shop/${product.id}`}
            className={`prod-card ${isOutOfStock ? 'prod-card--out-of-stock' : ''}`}
            aria-label={product.name}
        >
            <div className="prod-card__img-wrap">
                {product.img ? (
                    <img
                        src={product.img}
                        alt={product.name}
                        className="prod-card__img"
                        loading="lazy"
                    />
                ) : (
                    <div className="prod-card__img-placeholder">Foto Produk</div>
                )}
                {product.badge && (
                    <span className={badgeClass(product.badge)}>{product.badge}</span>
                )}
                {isOutOfStock && (
                    <div className="prod-card__stock-overlay">
                        <span className="prod-card__stock-badge">Stok Habis</span>
                    </div>
                )}
            </div>
            <div className="prod-card__info">
                <div className="prod-card__header-meta">
                    <span className="prod-card__cat">{product.kategori}</span>
                    {isOutOfStock && (
                        <span className="prod-card__status-tag prod-card__status-tag--out">
                            Stok Habis
                        </span>
                    )}
                </div>
                <span className="prod-card__name">{product.name}</span>
                <div className="prod-card__bottom-row">
                    <span className={`prod-card__price ${isOutOfStock ? 'prod-card__price--out' : ''}`}>
                        {formatRupiah(product.harga)}
                    </span>
                    {isOutOfStock ? (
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
        <nav className="shop-pagination" aria-label="Paginasi produk">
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

// Halaman utama katalog produk
export default function Shop({ isAuth, user, initialProducts = null, initialCategories = null }) {
    const [search, setSearch] = useState('');
    const [kategori, setKategori] = useState('Semua');
    const [sortBy, setSortBy] = useState('terbaru');
    const [page, setPage] = useState(1);

    // Sinkronisasi data produk database
    const productDataList = useMemo(() => {
        if (Array.isArray(initialProducts) && initialProducts.length > 0) {
            return initialProducts.map((p) => ({
                id: p.id,
                name: p.name,
                kategori: p.category?.name || p.kategori || 'Buket Bunga',
                harga: Number(p.harga || 0),
                stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : 10,
                img: p.img || '/images/products/classic-mawar.jpg',
                badge: p.badge || null,
                shortDesc: p.description || '',
                deskripsi: p.description || '',
            }));
        }
        return SEMUA_PRODUK;
    }, [initialProducts]);

    // Pilihan kategori produk
    const categoryOptions = useMemo(() => {
        if (Array.isArray(initialCategories) && initialCategories.length > 0) {
            const names = initialCategories.map((c) => c.name);
            return ['Semua', ...names];
        }
        return KATEGORI_LIST;
    }, [initialCategories]);

    // Filter dan urutkan produk
    const filtered = useMemo(() => {
        let result = productDataList;

        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    (p.kategori || '').toLowerCase().includes(q)
            );
        }

        if (kategori !== 'Semua') {
            result = result.filter((p) => p.kategori === kategori);
        }

        switch (sortBy) {
            case 'termurah':
                result = [...result].sort((a, b) => a.harga - b.harga);
                break;
            case 'termahal':
                result = [...result].sort((a, b) => b.harga - a.harga);
                break;
            case 'populer':
                result = [...result].filter((p) => p.badge === 'Populer').concat(
                    result.filter((p) => p.badge !== 'Populer')
                );
                break;
            case 'terbaru':
            default:
                result = [...result].sort((a, b) => b.id - a.id);
                break;
        }

        return result;
    }, [productDataList, search, kategori, sortBy]);

    const totalPages = Math.ceil(filtered.length / PER_PAGE);
    const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    function handleFilter(newKat) {
        setKategori(newKat);
        setPage(1);
    }

    function handleSort(e) {
        setSortBy(e.target.value);
        setPage(1);
    }

    function handleSearch(e) {
        setSearch(e.target.value);
        setPage(1);
    }

    return (
        <>
            <Navbar isAuth={isAuth} user={user} />

            {/* Header halaman */}
            <section className="shop-hero" aria-label="Shop Bunga FloristGo">
                <div className="shop-hero__bg" />
                <div className="shop-hero__overlay" />
                <div className="container">
                    <div className="shop-hero__content">
                        <h1 className="shop-hero__title">Shop</h1>
                        <p className="shop-hero__subtitle">
                            Temukan rangkaian bunga sempurna untuk setiap momen spesial Anda.
                        </p>
                    </div>
                </div>
            </section>

            {/* Toolbar filter & urutan */}
            <div className="shop-toolbar">
                <div className="container shop-toolbar__inner">
                    {/* Header Row */}
                    <div className="shop-filter-header">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="4" y1="6" x2="20" y2="6" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                            <line x1="11" y1="18" x2="13" y2="18" />
                        </svg>
                        <span>FILTER &amp; SORT</span>
                    </div>

                    {/* Filter Body */}
                    <div className="shop-filter-body">
                        {/* Left: Search bar + Category chips */}
                        <div className="shop-filter-left">
                            {/* Search */}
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
                                    onChange={handleSearch}
                                    aria-label="Cari produk bunga"
                                    style={{ width: '100%' }}
                                />
                            </div>

                            {/* Category Chips */}
                            <div>
                                <div className="shop-filter-label" style={{ marginBottom: '8px' }}>KATEGORI</div>
                                <div className="shop-chips">
                                    {categoryOptions.map((k) => (
                                        <button
                                            key={k}
                                            type="button"
                                            className={`shop-chip ${kategori === k ? 'shop-chip--active' : ''}`}
                                            onClick={() => handleFilter(k)}
                                        >
                                            {k}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right: Sort dropdown */}
                        <div className="shop-filter-right">
                            <div className="shop-sort-wrap">
                                <span className="shop-sort-label">SORT BY</span>
                                <select
                                    id="shop-filter-sort"
                                    className="shop-select"
                                    value={sortBy}
                                    onChange={handleSort}
                                    aria-label="Urutan produk"
                                >
                                    {SORT_LIST.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Konten produk */}
            <main className="shop-main">
                <div className="container">
                    <p className="shop-summary">
                        Menampilkan{' '}
                        <strong>
                            {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–
                            {Math.min(page * PER_PAGE, filtered.length)}
                        </strong>{' '}
                        dari <strong>{filtered.length}</strong> produk
                        {kategori !== 'Semua' && <> dalam <strong>{kategori}</strong></>}
                    </p>

                    {paginated.length > 0 ? (
                        <>
                            <div className="shop-grid" role="list" aria-label="Daftar produk">
                                {paginated.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>

                            <Pagination
                                current={page}
                                total={totalPages}
                                onChange={(p) => {
                                    setPage(p);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            />
                        </>
                    ) : (
                        <div className="shop-empty" role="status">
                            <div className="shop-empty__icon">🌸</div>
                            <p className="shop-empty__title">Produk tidak ditemukan</p>
                            <p className="shop-empty__text">
                                Coba kata kunci lain atau pilih kategori yang berbeda.
                            </p>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}
