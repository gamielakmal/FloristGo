import React, { useState, useEffect, useMemo } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import AdminProductSalesTable from '../../Components/Admin/AdminProductSalesTable';
import '../../../css/common/App.css';
import '../../../css/admin/DashboardAdmin.css';
import '../../../css/admin/ReportAdmin.css';

export default function ReportAdmin({
    products = [],
    categories = [],
    stats: initialStats = {},
    productSales = [],
    orders = [],
}) {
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

    // Fungsi unduh PDF laporan stok
    const handleDownloadStockPDF = () => {
        const printWindow = window.open('', '_blank', 'width=950,height=750');
        if (!printWindow) {
            alert('Mohon izinkan popup di browser Anda untuk mengunduh laporan PDF.');
            return;
        }

        const now = new Date();
        const formattedDate = now.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        const formattedTime = now.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
        });

        // Filter list produk
        const dataToPrint = filteredProducts.length > 0 ? filteredProducts : productsList;

        const tableRowsHtml = dataToPrint
            .map((item, index) => {
                const isEven = index % 2 === 0;
                const stock = Number(item.stock || 0);
                const price = Number(item.harga || 0);
                const subtotal = stock * price;
                let statusLabel = 'Aman';
                let statusColor = '#059669';
                let statusBg = '#ecfdf5';

                if (stock <= 0) {
                    statusLabel = 'Habis';
                    statusColor = '#dc2626';
                    statusBg = '#fef2f2';
                } else if (stock <= 10) {
                    statusLabel = 'Menipis';
                    statusColor = '#d97706';
                    statusBg = '#fffbeb';
                }

                const catName = item.category?.name || categories.find((c) => c.id === item.category_id)?.name || 'Buket Bunga';

                return `
                <tr style="background-color: ${isEven ? '#ffffff' : '#faf7f9'}; border-bottom: 1px solid #ede5ec;">
                    <td style="padding: 10px 12px; font-size: 12px; text-align: center; color: #64748b;">${index + 1}</td>
                    <td style="padding: 10px 12px; font-size: 13px; font-weight: 600; color: #1e293b;">
                        ${item.name}
                    </td>
                    <td style="padding: 10px 12px; font-size: 12px; color: #64748b;">
                        ${catName}
                    </td>
                    <td style="padding: 10px 12px; font-size: 12px; text-align: right; color: #475569;">
                        ${formatRp(price)}
                    </td>
                    <td style="padding: 10px 12px; font-size: 13px; text-align: center; font-weight: 700; color: #1e293b;">
                        ${stock} pcs
                    </td>
                    <td style="padding: 10px 12px; font-size: 11px; text-align: center;">
                        <span style="display: inline-block; padding: 2px 8px; border-radius: 6px; font-weight: 700; background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusColor}33;">
                            ${statusLabel}
                        </span>
                    </td>
                    <td style="padding: 10px 12px; font-size: 13px; text-align: right; font-weight: 700; color: #9f1239;">
                        ${formatRp(subtotal)}
                    </td>
                </tr>
            `;
            })
            .join('');

        const totalStockQty = dataToPrint.reduce((acc, p) => acc + Number(p.stock || 0), 0);
        const totalStockVal = dataToPrint.reduce((acc, p) => acc + Number(p.stock || 0) * Number(p.harga || 0), 0);

        const htmlContent = `
            <!DOCTYPE html>
            <html lang="id">
            <head>
                <meta charset="UTF-8">
                <title>Laporan Ketersediaan & Stok Produk - FloristGo</title>
                <style>
                    @page {
                        size: A4;
                        margin: 15mm;
                    }
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        color: #1e293b;
                        background: #ffffff;
                        margin: 0;
                        padding: 20px;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .header {
                        border-bottom: 2px solid #be185d;
                        padding-bottom: 16px;
                        margin-bottom: 24px;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                    }
                    .brand {
                        font-size: 24px;
                        font-weight: 800;
                        letter-spacing: 0.05em;
                        color: #9f1239;
                    }
                    .report-title {
                        font-size: 16px;
                        font-weight: 700;
                        color: #2d1724;
                        margin-top: 4px;
                    }
                    .meta-info {
                        text-align: right;
                        font-size: 11px;
                        color: #64748b;
                        line-height: 1.5;
                    }
                    .summary-grid {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 14px;
                        margin-bottom: 24px;
                    }
                    .summary-card {
                        background: #fdf2f8;
                        border: 1px solid #fbcfe8;
                        border-radius: 10px;
                        padding: 12px 14px;
                    }
                    .summary-card__label {
                        font-size: 11px;
                        font-weight: 700;
                        letter-spacing: 0.05em;
                        text-transform: uppercase;
                        color: #9f1239;
                    }
                    .summary-card__value {
                        font-size: 17px;
                        font-weight: 800;
                        color: #2d1724;
                        margin-top: 4px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 24px;
                    }
                    th {
                        background-color: #fce7f3;
                        color: #831843;
                        font-size: 11px;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                        padding: 10px 12px;
                        border-bottom: 2px solid #f472b6;
                    }
                    .footer-total {
                        background-color: #fdf2f8 !important;
                        border-top: 2px solid #be185d;
                    }
                    .footer-total td {
                        padding: 12px;
                        font-size: 13px;
                        font-weight: 800;
                        color: #9f1239;
                    }
                    .report-footer {
                        margin-top: 40px;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-end;
                        font-size: 11px;
                        color: #64748b;
                        border-top: 1px dashed #ede5ec;
                        padding-top: 16px;
                    }
                    .signature-box {
                        text-align: center;
                        min-width: 160px;
                    }
                    .signature-line {
                        margin-top: 50px;
                        border-bottom: 1px solid #1e293b;
                    }
                    @media print {
                        body {
                            padding: 0;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <div class="brand">FLORISTGO</div>
                        <div class="report-title">Laporan Ketersediaan & Stok Produk</div>
                    </div>
                    <div class="meta-info">
                        <div><strong>Tanggal:</strong> ${formattedDate}</div>
                        <div><strong>Waktu:</strong> ${formattedTime} WIB</div>
                        <div><strong>Dicetak Oleh:</strong> Admin FloristGo</div>
                    </div>
                </div>

                <div class="summary-grid">
                    <div class="summary-card">
                        <div class="summary-card__label">Total Varian</div>
                        <div class="summary-card__value">${dataToPrint.length} Jenis</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-card__label">Total Unit Stok</div>
                        <div class="summary-card__value">${totalStockQty} Pcs</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-card__label">Estimasi Nilai Stok</div>
                        <div class="summary-card__value">${formatRp(totalStockVal)}</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-card__label">Kondisi Stok</div>
                        <div class="summary-card__value" style="font-size: 13px; margin-top: 6px;">
                            ${currentStats.inStock} Aman / ${currentStats.lowStock} Menipis / ${currentStats.outOfStock} Habis
                        </div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 40px; text-align: center;">No</th>
                            <th style="text-align: left;">Nama Produk</th>
                            <th style="text-align: left;">Kategori</th>
                            <th style="text-align: right;">Harga Satuan</th>
                            <th style="text-align: center;">Sisa Stok</th>
                            <th style="text-align: center;">Status</th>
                            <th style="text-align: right;">Estimasi Nilai</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRowsHtml}
                        <tr class="footer-total">
                            <td colspan="4" style="text-align: right;">TOTAL ESTIMASI NILAI STOK FISIK</td>
                            <td style="text-align: center;">${totalStockQty} pcs</td>
                            <td></td>
                            <td style="text-align: right;">${formatRp(totalStockVal)}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="report-footer">
                    <div>
                        <div>Dokumen ini sah dan dicetak secara otomatis dari Portal Admin FloristGo.</div>
                        <div style="margin-top: 3px;">Sistem FloristGo &copy; ${now.getFullYear()}</div>
                    </div>
                    <div class="signature-box">
                        <div>Penanggung Jawab Inventori</div>
                        <div class="signature-line"></div>
                        <div style="margin-top: 4px; font-weight: 600;">Admin FloristGo</div>
                    </div>
                </div>

                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                        }, 250);
                    };
                </script>
            </body>
            </html>
        `;

        printWindow.document.open();
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
    };

    return (
        <div className="stock-page">
            <Head title="Laporan & Manajemen Stok - FloristGo Admin" />

            {/* Navbar Admin */}
            <AdminNavbar user={currentUser} />

            {/* Hero */}
            <section className="stock-hero" aria-label="Manajemen Stok FloristGo Admin">
                <div className="container stock-hero__inner">
                    <div className="stock-hero__content">
                        <h1 className="stock-hero__title">Laporan & Manajemen Stok</h1>
                        <p className="stock-hero__subtitle">
                            Pantau jumlah ketersediaan bunga FloristGo secara detail, sesuaikan kuantitas stok realtime, dan unduh laporan inventori ke PDF.
                        </p>
                    </div>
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
                            </div>
                            <div className="stock-stat-card__value">{currentStats.totalItems}</div>
                            <div className="stock-stat-card__sub">Produk bunga terdaftar</div>
                        </div>

                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Total Fisik Stok</span>
                            </div>
                            <div className="stock-stat-card__value">{currentStats.totalUnits} <span className="stock-stat-unit">Unit</span></div>
                            <div className="stock-stat-card__sub stock-stat-card__sub--success">
                                {currentStats.inStock} varian stok aman (&gt;10)
                            </div>
                        </div>

                        <div className="stock-stat-card">
                            <div className="stock-stat-card__top">
                                <span className="stock-stat-card__label">Perlu Restock</span>
                            </div>
                            <div className={`stock-stat-card__value ${currentStats.outOfStock > 0 ? 'stock-stat-alert' : 'stock-stat-warning'}`}>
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
                            </div>
                            <div className="stock-stat-card__value stock-stat-valuation">
                                {formatRp(currentStats.totalValuation)}
                            </div>
                            <div className="stock-stat-card__sub">Total estimasi nilai barang</div>
                        </div>
                    </div>

                    {/* Laporan Penjualan */}
                    <div className="stock-sales-report-wrap">
                        <AdminProductSalesTable initialProductSales={productSales} orders={orders} />
                    </div>

                    {/* Header Bagian Inventaris Stok */}
                    <div className="stock-section-header">
                        <div className="stock-section-header__info">
                            <h2 className="stock-section-title">Daftar Stok Produk Bunga</h2>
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
                            <div className="stock-filter-pills" role="tablist" aria-label="Filter status stok">
                                <button
                                    type="button"
                                    className={`stock-filter-pill ${statusFilter === 'all' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('all')}
                                >
                                    <span>Semua</span>
                                    <span className="stock-filter-pill__count">{productsList.length}</span>
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill stock-filter-pill--safe ${statusFilter === 'safe' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('safe')}
                                >
                                    <span className="stock-filter-pill__dot stock-filter-pill__dot--safe" />
                                    <span>Aman</span>
                                    <span className="stock-filter-pill__count">{currentStats.inStock}</span>
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill stock-filter-pill--low ${statusFilter === 'low' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('low')}
                                >
                                    <span className="stock-filter-pill__dot stock-filter-pill__dot--low" />
                                    <span>Menipis</span>
                                    <span className="stock-filter-pill__count">{currentStats.lowStock}</span>
                                </button>
                                <button
                                    type="button"
                                    className={`stock-filter-pill stock-filter-pill--out ${statusFilter === 'out' ? 'stock-filter-pill--active' : ''}`}
                                    onClick={() => setStatusFilter('out')}
                                >
                                    <span className="stock-filter-pill__dot stock-filter-pill__dot--out" />
                                    <span>Habis</span>
                                    <span className="stock-filter-pill__count">{currentStats.outOfStock}</span>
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

                            {/* Unduh PDF Stok */}
                            <button
                                type="button"
                                onClick={handleDownloadStockPDF}
                                className="stock-btn-pdf-toolbar"
                                title="Unduh laporan inventaris stok produk ke format PDF"
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                <span>Unduh PDF Stok</span>
                            </button>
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
                                        <th className="stock-th-center">Rincian</th>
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

                                            // Progress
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

                                                    {/* Harga */}
                                                    <td className="stock-td-bold">
                                                        {formatRp(p.harga)}
                                                    </td>

                                                    {/* Stok */}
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

                                                        {/* Indikator */}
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

                                                    {/* Status */}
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

                                                    {/* Subtotal */}
                                                    <td className="stock-td-subtotal">
                                                        {formatRp(stockVal * (p.harga || 0))}
                                                    </td>

                                                    {/* Aksi */}
                                                    <td className="stock-actions-cell stock-td-center">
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
                                    <div className="stock-modal-adjust-group">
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
                                        className="stock-hero__btn-secondary stock-btn-close"
                                        onClick={() => setModalStockInput(String(detailProduct.stock || 0))}
                                    >
                                        Batal
                                    </button>
                                </div>
                            </form>

                            {/* Info */}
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
                                    <div className="stock-detail-item__val stock-detail-val-pink">
                                        {formatRp((detailProduct.stock || 0) * (detailProduct.harga || 0))}
                                    </div>
                                </div>

                                <div className="stock-detail-item">
                                    <div className="stock-detail-item__label">Slug URL</div>
                                    <div className="stock-detail-item__val stock-detail-val-mono">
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

                            {/* Deskripsi */}
                            {detailProduct.description ? (
                                <div className="stock-modal-desc">
                                    <div className="stock-modal-desc__title">Deskripsi Produk</div>
                                    <p className="stock-modal-desc__text">{detailProduct.description}</p>
                                </div>
                            ) : null}
                        </div>

                        <div className="stock-modal-footer">
                            <a
                                href={`/admin/products/${detailProduct.id}/edit`}
                                className="stock-hero__btn-secondary stock-btn-modal-cancel"
                            >
                                Edit Produk Lengkap &rarr;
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
