import React, { useMemo } from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

function detectPaymentMethod(order) {
    if (!order) return 'qris';
    const raw = (order.payment_method || '').toLowerCase();
    if (raw === 'cod' || raw.includes('cod')) return 'cod';
    if (raw.startsWith('bank_') || raw === 'bank_transfer') return 'bank_transfer';
    if (raw === 'qris') return 'qris';

    const notes = (order.notes || '').toUpperCase();
    if (notes.includes('[METODE PEMBAYARAN: COD]') || notes.includes('PEMBAYARAN: COD')) return 'cod';
    if (notes.includes('[METODE PEMBAYARAN: BANK_') || notes.includes('BANK_TRANSFER')) return 'bank_transfer';
    return 'qris';
}

export default function AdminStoreInsights({ productSales = [], orders = [] }) {
    // Top 3 produk terlaris (yang sudah terjual > 0)
    const topProducts = useMemo(() => {
        return (productSales || [])
            .filter((p) => Number(p.total_sold || 0) > 0)
            .slice(0, 3);
    }, [productSales]);

    const maxSold = topProducts.length > 0 ? Math.max(...topProducts.map((p) => Number(p.total_sold || 0)), 1) : 1;

    // Breakdown metode pembayaran dari pesanan aktif (non-cancelled)
    const paymentStats = useMemo(() => {
        const activeOrders = (orders || []).filter((o) => o.status !== 'cancelled');
        const total = activeOrders.length;
        const counts = { qris: 0, bank_transfer: 0, cod: 0 };

        activeOrders.forEach((o) => {
            const method = detectPaymentMethod(o);
            counts[method] = (counts[method] || 0) + 1;
        });

        const pct = (val) => (total > 0 ? Math.round((val / total) * 100) : 0);

        return {
            total,
            items: [
                { key: 'qris', label: 'QRIS', count: counts.qris, pct: pct(counts.qris), color: '#e91e63' },
                { key: 'bank_transfer', label: 'Transfer Bank', count: counts.bank_transfer, pct: pct(counts.bank_transfer), color: '#2d1724' },
                { key: 'cod', label: 'COD', count: counts.cod, pct: pct(counts.cod), color: '#10b981' },
            ],
        };
    }, [orders]);

    return (
        <div className="admin-analytics-card admin-insights-card">
            {/* Header */}
            <div className="admin-analytics-card__header">
                <div>
                    <div className="admin-analytics-card__badge">INSIGHT TOKO</div>
                    <h3 className="admin-analytics-card__title">Produk Terlaris &amp; Pembayaran</h3>
                </div>
                <span className="admin-goals-pill">Live Data</span>
            </div>

            {/* Bagian 1: Top Produk Terlaris */}
            <div className="admin-insights-section">
                <div className="admin-insights-subtitle">
                    <span>Buket Paling Laris</span>
                    <a href="/admin/report" className="admin-insights-link">Lihat Laporan →</a>
                </div>

                {topProducts.length > 0 ? (
                    <div className="admin-top-products">
                        {topProducts.map((prod, idx) => {
                            const barPct = Math.round((Number(prod.total_sold || 0) / maxSold) * 100);
                            return (
                                <div key={prod.id} className="admin-top-prod-item">
                                    <div className="admin-top-prod-row">
                                        <span className={`admin-top-rank admin-top-rank--${idx + 1}`}>
                                            {idx + 1}
                                        </span>
                                        <img
                                            src={prod.image || '/images/products/classic-mawar.jpg'}
                                            alt={prod.name}
                                            className="admin-top-prod-img"
                                            onError={(e) => {
                                                e.currentTarget.src = '/images/products/classic-mawar.jpg';
                                            }}
                                        />
                                        <div className="admin-top-prod-info">
                                            <div className="admin-top-prod-name" title={prod.name}>
                                                {prod.name}
                                            </div>
                                            <div className="admin-top-prod-meta">
                                                <span>{prod.total_sold} terjual</span>
                                                <span>•</span>
                                                <span className={prod.stock <= 3 ? 'admin-top-stock-low' : ''}>
                                                    Stok: {prod.stock}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="admin-top-prod-rev">
                                            {formatRupiah(prod.total_revenue)}
                                        </div>
                                    </div>
                                    <div className="admin-top-bar-bg">
                                        <div
                                            className="admin-top-bar-fill"
                                            style={{ width: `${barPct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="admin-insights-empty">
                        Belum ada produk yang terjual saat ini.
                    </div>
                )}
            </div>

            {/* Bagian 2: Metode Pembayaran */}
            <div className="admin-insights-section admin-insights-section--bordered">
                <div className="admin-insights-subtitle">
                    <span>Metode Pembayaran</span>
                    <span className="admin-insights-count-muted">{paymentStats.total} transaksi aktif</span>
                </div>

                {/* Stacked Bar */}
                <div className="admin-pay-stacked-bar">
                    {paymentStats.total > 0 ? (
                        paymentStats.items.map((item) =>
                            item.count > 0 ? (
                                <div
                                    key={item.key}
                                    className="admin-pay-stacked-seg"
                                    style={{
                                        width: `${(item.count / paymentStats.total) * 100}%`,
                                        backgroundColor: item.color,
                                    }}
                                    title={`${item.label}: ${item.count} (${item.pct}%)`}
                                />
                            ) : null
                        )
                    ) : (
                        <div className="admin-pay-stacked-seg" style={{ width: '100%', backgroundColor: '#e5e7eb' }} />
                    )}
                </div>

                {/* Legend */}
                <div className="admin-pay-legend">
                    {paymentStats.items.map((item) => (
                        <div key={item.key} className="admin-pay-legend-item">
                            <span className="admin-pay-dot" style={{ backgroundColor: item.color }} />
                            <span className="admin-pay-label">{item.label}</span>
                            <span className="admin-pay-val">
                                {item.count} <small>({item.pct}%)</small>
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
