import React, { useMemo } from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function AdminProductSalesTable({ initialProductSales = [], orders = [] }) {
    // Rekapitulasi Penjualan
    const salesData = useMemo(() => {
        const productMap = new Map();

        // Produk Terdaftar
        if (Array.isArray(initialProductSales)) {
            initialProductSales.forEach((p) => {
                productMap.set(p.id, {
                    id: p.id,
                    name: p.name || 'Produk',
                    category: p.category || 'Buket Bunga',
                    image: p.image || '/images/products/classic-mawar.jpg',
                    price: Number(p.price || 0),
                    totalSold: 0,
                    totalRevenue: 0,
                });
            });
        }

        // Akumulasi Pesanan
        if (Array.isArray(orders)) {
            orders.forEach((ord) => {
                if (ord.status === 'cancelled') return;

                if (Array.isArray(ord.items)) {
                    ord.items.forEach((item) => {
                        const prod = item.product || {};
                        const id = item.product_id || prod.id;
                        if (!id) return;

                        const qty = Number(item.quantity || 1);
                        const unitPrice = Number(item.price || prod.harga || 0);
                        const subtotal = Number(item.subtotal || unitPrice * qty);

                        if (productMap.has(id)) {
                            const current = productMap.get(id);
                            current.totalSold += qty;
                            current.totalRevenue += subtotal;
                        } else {
                            productMap.set(id, {
                                id,
                                name: prod.name || item.name || 'Produk Florist',
                                category: prod.category?.name || 'Buket Bunga',
                                image: prod.img || '/images/products/classic-mawar.jpg',
                                price: unitPrice,
                                totalSold: qty,
                                totalRevenue: subtotal,
                            });
                        }
                    });
                }
            });
        }

        // Urutkan Penjualan
        return Array.from(productMap.values()).sort((a, b) => {
            if (b.totalSold !== a.totalSold) {
                return b.totalSold - a.totalSold;
            }
            return b.totalRevenue - a.totalRevenue;
        });
    }, [initialProductSales, orders]);

    // Ringkasan
    const totalUnitsSold = useMemo(() => {
        return salesData.reduce((acc, curr) => acc + curr.totalSold, 0);
    }, [salesData]);

    const totalSalesRevenue = useMemo(() => {
        return salesData.reduce((acc, curr) => acc + curr.totalRevenue, 0);
    }, [salesData]);

    // Unduh PDF
    const handleDownloadPDF = () => {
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

        // Buat baris tabel HTML
        const tableRowsHtml = salesData
            .map((item, index) => {
                const isEven = index % 2 === 0;
                return `
                <tr style="background-color: ${isEven ? '#ffffff' : '#faf7f9'}; border-bottom: 1px solid #ede5ec;">
                    <td style="padding: 10px 12px; font-size: 12px; text-align: center; color: #64748b;">${index + 1}</td>
                    <td style="padding: 10px 12px; font-size: 13px; font-weight: 600; color: #1e293b;">
                        ${item.name}
                    </td>
                    <td style="padding: 10px 12px; font-size: 12px; color: #64748b;">
                        ${item.category}
                    </td>
                    <td style="padding: 10px 12px; font-size: 12px; text-align: right; color: #475569;">
                        ${formatRupiah(item.price)}
                    </td>
                    <td style="padding: 10px 12px; font-size: 12px; text-align: center; font-weight: 700; color: #be185d;">
                        ${item.totalSold} pcs
                    </td>
                    <td style="padding: 10px 12px; font-size: 13px; text-align: right; font-weight: 700; color: #9f1239;">
                        ${formatRupiah(item.totalRevenue)}
                    </td>
                </tr>
            `;
            })
            .join('');

        const htmlContent = `
            <!DOCTYPE html>
            <html lang="id">
            <head>
                <meta charset="UTF-8">
                <title>Laporan Hasil Penjualan Produk - FloristGo</title>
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
                        grid-template-columns: repeat(3, 1fr);
                        gap: 16px;
                        margin-bottom: 24px;
                    }
                    .summary-card {
                        background: #fdf2f8;
                        border: 1px solid #fbcfe8;
                        border-radius: 10px;
                        padding: 12px 16px;
                    }
                    .summary-card__label {
                        font-size: 11px;
                        font-weight: 700;
                        letter-spacing: 0.05em;
                        text-transform: uppercase;
                        color: #9f1239;
                    }
                    .summary-card__value {
                        font-size: 18px;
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
                        <div class="report-title">Laporan Hasil Penjualan Produk</div>
                    </div>
                    <div class="meta-info">
                        <div><strong>Tanggal:</strong> ${formattedDate}</div>
                        <div><strong>Waktu:</strong> ${formattedTime} WIB</div>
                        <div><strong>Dicetak Oleh:</strong> Admin FloristGo</div>
                    </div>
                </div>

                <div class="summary-grid">
                    <div class="summary-card">
                        <div class="summary-card__label">Total Produk</div>
                        <div class="summary-card__value">${salesData.length} Jenis</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-card__label">Total Kuantitas Terjual</div>
                        <div class="summary-card__value">${totalUnitsSold} Pcs</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-card__label">Total Pendapatan Omset</div>
                        <div class="summary-card__value">${formatRupiah(totalSalesRevenue)}</div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 40px; text-align: center;">No</th>
                            <th style="text-align: left;">Nama Produk</th>
                            <th style="text-align: left;">Kategori</th>
                            <th style="text-align: right;">Harga Satuan</th>
                            <th style="text-align: center;">Terjual</th>
                            <th style="text-align: right;">Total Omset</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRowsHtml}
                        <tr class="footer-total">
                            <td colspan="4" style="text-align: right;">GRAND TOTAL PENJUALAN</td>
                            <td style="text-align: center;">${totalUnitsSold} pcs</td>
                            <td style="text-align: right;">${formatRupiah(totalSalesRevenue)}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="report-footer">
                    <div>
                        <div>Dokumen ini sah dan dicetak secara otomatis dari Portal Admin FloristGo.</div>
                        <div style="margin-top: 3px;">Sistem FloristGo &copy; ${now.getFullYear()}</div>
                    </div>
                    <div class="signature-box">
                        <div>Penanggung Jawab Toko</div>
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
        <div className="admin-analytics-card admin-sales-card">
            {/* Header */}
            <div className="admin-analytics-card__header">
                <div>
                    <span className="admin-analytics-card__badge">HASIL PENJUALAN</span>
                    <h2 className="admin-analytics-card__title">Hasil Penjualan Produk</h2>
                    <p className="admin-sales-card__subtitle">
                        Rekapitulasi unit terjual dan omset per produk
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleDownloadPDF}
                    className="admin-sales-btn-pdf"
                    title="Unduh laporan rekapitulasi hasil penjualan ke PDF"
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <span>Unduh PDF Penjualan</span>
                </button>
            </div>

            {/* Tabel */}
            <div className="admin-sales-table-wrapper">
                <table className="admin-sales-table">
                    <thead>
                        <tr>
                            <th className="admin-sales-table__th admin-sales-table__th--left">Produk</th>
                            <th className="admin-sales-table__th admin-sales-table__th--right">Harga</th>
                            <th className="admin-sales-table__th admin-sales-table__th--center">Terjual</th>
                            <th className="admin-sales-table__th admin-sales-table__th--right">Omset</th>
                        </tr>
                    </thead>
                    <tbody>
                        {salesData.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="admin-sales-table__empty">
                                    Belum ada data penjualan produk.
                                </td>
                            </tr>
                        ) : (
                            salesData.map((item) => (
                                <tr key={item.id} className="admin-sales-table__tr">
                                    {/* Produk */}
                                    <td className="admin-sales-table__td">
                                        <div className="admin-sales-table__product-wrap">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="admin-sales-table__img"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                            <div className="admin-sales-table__product-info">
                                                <span className="admin-sales-table__product-name" title={item.name}>
                                                    {item.name}
                                                </span>
                                                <span className="admin-sales-table__product-cat">
                                                    {item.category}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Harga */}
                                    <td className="admin-sales-table__td admin-sales-table__td--right">
                                        <span className="admin-sales-table__price">
                                            {formatRupiah(item.price)}
                                        </span>
                                    </td>

                                    {/* Terjual */}
                                    <td className="admin-sales-table__td admin-sales-table__td--center">
                                        <span className="admin-sales-table__sold-badge">
                                            {item.totalSold} pcs
                                        </span>
                                    </td>

                                    {/* Omset */}
                                    <td className="admin-sales-table__td admin-sales-table__td--right">
                                        <span className="admin-sales-table__revenue">
                                            {formatRupiah(item.totalRevenue)}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Ringkasan */}
            <div className="admin-sales-card__footer">
                <span className="admin-sales-card__footer-label">
                    {salesData.length} Jenis Produk
                </span>
                <span className="admin-sales-card__footer-total">
                    Total: <strong>{totalUnitsSold} pcs</strong> • <strong>{formatRupiah(totalSalesRevenue)}</strong>
                </span>
            </div>
        </div>
    );
}
