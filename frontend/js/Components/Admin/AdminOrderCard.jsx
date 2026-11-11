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

function getOrderPaymentMethod(ord) {
    if (!ord) return 'qris';
    const raw = (ord.payment_method || '').toLowerCase();
    if (raw === 'cod' || raw.includes('cod')) return 'cod';
    if (raw.startsWith('bank_') || raw === 'bank_transfer') return 'bank_transfer';
    if (raw === 'qris') return 'qris';
    const notes = (ord.notes || '').toUpperCase();
    if (notes.includes('[METODE PEMBAYARAN: COD]') || notes.includes('PEMBAYARAN: COD')) return 'cod';
    if (notes.includes('[METODE PEMBAYARAN: BANK_') || notes.includes('BANK_TRANSFER')) return 'bank_transfer';
    return 'qris';
}

function cleanNotes(notes) {
    if (!notes) return '';
    return notes
        .replace(/\[Metode Pembayaran:[^\]]*\]/gi, '')
        .replace(/\[Bank:[^\]]*\]/gi, '')
        .replace(/\[Estimasi Pengiriman:[^\]]*\]/gi, '')
        .replace(/\[Pengiriman:[^\]]*\]/gi, '')
        .trim();
}

export default function AdminOrderCard({ order, isUpdating, onUpdateStatus }) {
    const isPending = order.status === 'pending';
    const isProcessing = ['paid', 'processing'].includes(order.status);
    const isShipped = order.status === 'shipped';
    const isCompleted = order.status === 'completed';
    const isCancelled = order.status === 'cancelled';

    const payMethod = getOrderPaymentMethod(order);
    const cleanedNotes = cleanNotes(order.notes);

    return (
        <div className="admin-order-item">
            {/* Order Left: Information */}
            <div>
                <div className="admin-order-header">
                    <span className="admin-order-code">{order.order_number}</span>
                    <span className="admin-order-date">{formatDate(order.created_at)}</span>

                    {/* Status Badge 4 Tahap */}
                    <span
                        className={`admin-status-pill ${
                            isPending
                                ? 'admin-status-pill--pending'
                                : isProcessing
                                    ? 'admin-status-pill--processing'
                                    : isShipped
                                        ? 'admin-status-pill--shipped'
                                        : isCompleted
                                            ? 'admin-status-pill--completed'
                                            : 'admin-status-pill--cancelled'
                        }`}
                    >
                        {isPending && '⏳ 1. Pesanan Dibuat'}
                        {isProcessing && '💐 2. Dirangkai'}
                        {isShipped && '🛵 3. Dikirim'}
                        {isCompleted && '✅ 4. Diterima'}
                        {isCancelled && '✕ Dibatalkan'}
                    </span>

                    {/* Metode Pembayaran Badge */}
                    <span
                        style={{
                            fontSize: '0.72rem',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: payMethod === 'cod' ? '#ecfdf5' : payMethod === 'bank_transfer' ? '#eff6ff' : '#fdf2f8',
                            color: payMethod === 'cod' ? '#047857' : payMethod === 'bank_transfer' ? '#1d4ed8' : '#be185d',
                            border: `1px solid ${payMethod === 'cod' ? '#a7f3d0' : payMethod === 'bank_transfer' ? '#bfdbfe' : '#fbcfe8'}`,
                        }}
                    >
                        {payMethod === 'cod' ? '💵 COD' : payMethod === 'bank_transfer' ? '🏦 Transfer Bank' : '📱 QRIS'}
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

                {cleanedNotes && (
                    <div className="admin-order-notes">
                        "{cleanedNotes}"
                    </div>
                )}
            </div>

            {/* Order Right: Price & Admin Actions */}
            <div className="admin-order-actions-wrap">
                <div className="admin-order-price">
                    {formatRupiah(order.total_price)}
                </div>

                <div className="admin-order-btn-group">
                    {/* Tahap 1: Pesanan Dibuat -> Konfirmasi & Mulai Rangkai */}
                    {isPending && (
                        <>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--process"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'processing')}
                                title="Konfirmasi pesanan dan ubah status menjadi Dirangkai"
                            >
                                {isUpdating ? 'Memproses...' : '⚡ Konfirmasi & Mulai Rangkai'}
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

                    {/* Tahap 2: Dirangkai -> Kirim Pesanan (Serahkan Kurir) */}
                    {isProcessing && (
                        <>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--ship"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'shipped')}
                                title="Bunga sudah selesai dirangkai, ubah status menjadi Dikirim"
                            >
                                {isUpdating ? 'Memproses...' : '🛵 Kirim Pesanan (Kurir)'}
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

                    {/* Tahap 3: Dikirim -> Tandai Diterima (Bisa oleh admin ataupun user di track order) */}
                    {isShipped && (
                        <>
                            <button
                                type="button"
                                className="admin-action-btn admin-action-btn--complete"
                                disabled={isUpdating}
                                onClick={() => onUpdateStatus(order.order_number, 'completed')}
                                title="Konfirmasi bahwa bunga telah sampai & diterima pelanggan"
                            >
                                {isUpdating ? 'Memproses...' : '✅ Tandai Diterima'}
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

                    {/* Tahap 4: Selesai / Diterima */}
                    {isCompleted && (
                        <span style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: '700' }}>
                            ✓ Pesanan Selesai &amp; Diterima
                        </span>
                    )}

                    {isCancelled && (
                        <span style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: '700' }}>
                            ✕ Pesanan Telah Dibatalkan
                        </span>
                    )}

                    {/* Dropdown status fleksibel untuk admin */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', width: '100%' }}>
                        <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>Ubah status:</span>
                        <select
                            value={order.status}
                            disabled={isUpdating}
                            onChange={(e) => onUpdateStatus(order.order_number, e.target.value)}
                            style={{
                                fontSize: '0.74rem',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                border: '1px solid #d1d5db',
                                background: '#ffffff',
                                color: '#374151',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="pending">1. Pesanan Dibuat</option>
                            <option value="processing">2. Dirangkai</option>
                            <option value="shipped">3. Dikirim</option>
                            <option value="completed">4. Diterima</option>
                            <option value="cancelled">✕ Dibatalkan</option>
                        </select>
                    </div>

                    <a
                        href={`/track-order?code=${encodeURIComponent(order.order_number)}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                            fontSize: '0.78rem',
                            color: '#6b7280',
                            textDecoration: 'underline',
                            marginTop: '2px',
                        }}
                    >
                        Buka Halaman Pelacakan ↗
                    </a>
                </div>
            </div>
        </div>
    );
}
