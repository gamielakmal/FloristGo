import React from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }) + ' WIB';
}

export default function AdminOrderCard({ order, isUpdating, onUpdateStatus }) {
    const isPending = order.status === 'pending';
    const isProcessing = ['paid', 'processing', 'shipped'].includes(order.status);
    const isCompleted = order.status === 'completed';
    const isCancelled = order.status === 'cancelled';

    return (
        <div className="admin-order-item">
            {/* Order Left: Information */}
            <div>
                <div className="admin-order-header">
                    <span className="admin-order-code">{order.order_number}</span>
                    <span className="admin-order-date">{formatDate(order.created_at)}</span>

                    {/* Status Badge */}
                    <span
                        className={`admin-status-pill ${
                            isPending
                                ? 'admin-status-pill--pending'
                                : isProcessing
                                    ? 'admin-status-pill--processing'
                                    : isCompleted
                                        ? 'admin-status-pill--completed'
                                        : 'admin-status-pill--cancelled'
                        }`}
                    >
                        {isPending
                            ? '⏳ Menunggu Pembayaran'
                            : isProcessing
                                ? '💐 Sedang Dirangkai'
                                : isCompleted
                                    ? '✅ Selesai & Diterima'
                                    : '✕ Dibatalkan'}
                    </span>
                </div>

                <div className="admin-order-customer">
                    Pemesan: <strong>{order.customer_name}</strong> • {order.customer_phone} ({order.customer_email})
                </div>

                <div className="admin-order-meta">
                    Alamat Pengiriman: {order.shipping_address}
                </div>

                {/* Products summary */}
                <div className="admin-order-meta" style={{ marginTop: '4px' }}>
                    Produk Bunga: {order.items && order.items.length > 0
                        ? order.items.map((it) => `${it.quantity}x ${it.product?.name || 'Bunga'}`).join(', ')
                        : 'Detail produk'}
                </div>

                {order.notes && (
                    <div className="admin-order-notes">
                        "{order.notes}"
                    </div>
                )}
            </div>

            {/* Order Right: Price & Admin Actions */}
            <div className="admin-order-actions-wrap">
                <div className="admin-order-price">
                    {formatRupiah(order.total_price)}
                </div>

                <div className="admin-order-btn-group">
                    {isPending && (
                        <>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--process"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'processing')}
                                title="Konfirmasi pembayaran dan mulai rangkai bunga"
                            >
                                {isUpdating ? 'Memproses...' : '⚡ Proses Pesanan'}
                            </button>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--cancel"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'cancelled')}
                                title="Batalkan pesanan ini"
                            >
                                Batalkan
                            </button>
                        </>
                    )}

                    {isProcessing && (
                        <>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--complete"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'completed')}
                                title="Tandai pesanan telah tiba dan selesai"
                            >
                                {isUpdating ? 'Memproses...' : '✓ Tandai Selesai'}
                            </button>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--cancel"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'cancelled')}
                                title="Batalkan pesanan ini"
                            >
                                Batalkan
                            </button>
                        </>
                    )}

                    {isCompleted && (
                        <span style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: '700' }}>
                            ✓ Pesanan Telah Rampung
                        </span>
                    )}

                    {isCancelled && (
                        <span style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: '700' }}>
                            ✕ Pesanan Telah Dibatalkan
                        </span>
                    )}

                    <a
                        href={`/track-order?code=${encodeURIComponent(order.order_number)}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                            fontSize: '0.78rem',
                            color: '#6b7280',
                            textDecoration: 'underline',
                            marginLeft: '4px',
                        }}
                    >
                        Lihat Detail Pelacakan ↗
                    </a>
                </div>
            </div>
        </div>
    );
}
