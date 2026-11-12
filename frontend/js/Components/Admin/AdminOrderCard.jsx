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

function parseCustomerNotes(rawNotes) {
    if (!rawNotes) return null;
    let cleaned = rawNotes
        .replace(/\[Metode Pembayaran:[^\]]*\]/gi, '')
        .replace(/\[Bank:[^\]]*\]/gi, '')
        .replace(/\[Estimasi Pengiriman:[^\]]*\]/gi, '')
        .replace(/\[Pengiriman:[^\]]*\]/gi, '')
        .trim();
    if (!cleaned) return null;

    const greetingMatch = cleaned.match(/Kartu Ucapan:\s*To\s*\[(.*?)\]\s*From\s*\[(.*?)\]\s*Pesan:\s*"([^"]*)"(?:\s*\(Tgl Kirim:\s*([^)]*)\))?/i);
    let greetingCard = null;
    if (greetingMatch) {
        const to = (greetingMatch[1] || '').trim();
        const from = (greetingMatch[2] || '').trim();
        const message = (greetingMatch[3] || '').trim();
        const date = (greetingMatch[4] || '').trim();

        if (message && message !== '-' && message !== '""') {
            greetingCard = {
                to: (to && to !== '-') ? to : '',
                from: (from && from !== '-') ? from : '',
                message,
                date: (date && date !== 'Segera' && date !== '-') ? date : '',
            };
        }
        cleaned = cleaned.replace(greetingMatch[0], '').replace(/\|\s*\|/g, '|').replace(/^\|\s*|\s*\|$/g, '').trim();
    }

    let addressNote = '';
    const addressMatch = cleaned.match(/Catatan Alamat:\s*([^|]+)/i);
    if (addressMatch) {
        addressNote = addressMatch[1].trim();
        cleaned = cleaned.replace(addressMatch[0], '').replace(/\|\s*\|/g, '|').replace(/^\|\s*|\s*\|$/g, '').trim();
    }

    let promoNote = '';
    const promoMatch = cleaned.match(/Promo Digunakan:\s*([^|]+)/i);
    if (promoMatch) {
        promoNote = promoMatch[1].trim();
        cleaned = cleaned.replace(promoMatch[0], '').replace(/\|\s*\|/g, '|').replace(/^\|\s*|\s*\|$/g, '').trim();
    }

    const generalNote = cleaned.replace(/^[| -]+|[| -]+$/g, '').trim();
    if (!greetingCard && !addressNote && !promoNote && !generalNote) return null;

    return { greetingCard, addressNote, promoNote, generalNote };
}

export default function AdminOrderCard({ order, isUpdating, onUpdateStatus, onDeleteOrder }) {
    const isPending = order.status === 'pending';
    const isProcessing = ['paid', 'processing'].includes(order.status);
    const isShipped = order.status === 'shipped';
    const isCompleted = order.status === 'completed';
    const isCancelled = order.status === 'cancelled';

    const payMethod = getOrderPaymentMethod(order);
    const parsedNotes = parseCustomerNotes(order.notes);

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

                {parsedNotes && (
                    <div className="admin-order-notes" style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {parsedNotes.greetingCard && (
                            <div>
                                💌 <strong>Ucapan:</strong> "{parsedNotes.greetingCard.message}"
                                {(parsedNotes.greetingCard.to || parsedNotes.greetingCard.from || parsedNotes.greetingCard.date) && (
                                    <span style={{ fontSize: '0.74rem', color: '#6b7280', marginLeft: '6px' }}>
                                        ({[
                                            parsedNotes.greetingCard.to ? `Untuk: ${parsedNotes.greetingCard.to}` : '',
                                            parsedNotes.greetingCard.from ? `Dari: ${parsedNotes.greetingCard.from}` : '',
                                            parsedNotes.greetingCard.date ? `Kirim: ${parsedNotes.greetingCard.date}` : '',
                                        ].filter(Boolean).join(' • ')})
                                    </span>
                                )}
                            </div>
                        )}
                        {parsedNotes.addressNote && (
                            <div>📍 <strong>Catatan Alamat:</strong> {parsedNotes.addressNote}</div>
                        )}
                        {parsedNotes.promoNote && (
                            <div>🏷️ <strong>Promo:</strong> {parsedNotes.promoNote}</div>
                        )}
                        {parsedNotes.generalNote && (
                            <div>💬 {parsedNotes.generalNote}</div>
                        )}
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

                    {/* Tahap 4: Selesai / Diterima (Status Terkunci, tidak dapat diubah lagi) */}
                    {isCompleted && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            <span style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: '700' }}>
                                ✓ Pesanan Selesai &amp; Diterima
                            </span>
                            <span style={{ fontSize: '0.72rem', color: '#059669', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                                🔒 Status Terkunci (Pesanan Selesai)
                            </span>
                        </div>
                    )}

                    {/* Pesanan Dibatalkan - Tombol Hapus Data Permanen */}
                    {isCancelled && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
                            <span style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: '700' }}>
                                ✕ Pesanan Telah Dibatalkan
                            </span>
                            {onDeleteOrder && (
                                <button
                                    type="button"
                                    className="admin-action-btn"
                                    disabled={isUpdating}
                                    onClick={() => onDeleteOrder(order.order_number)}
                                    title="Hapus data pesanan ini secara permanen dari sistem"
                                    style={{
                                        background: '#fee2e2',
                                        color: '#b91c1c',
                                        border: '1px solid #fca5a5',
                                        padding: '5px 12px',
                                        borderRadius: '6px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        width: 'fit-content',
                                    }}
                                >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        <line x1="10" y1="11" x2="10" y2="17"></line>
                                        <line x1="14" y1="11" x2="14" y2="17"></line>
                                    </svg>
                                    <span>Hapus Data Pesanan</span>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Dropdown status fleksibel untuk admin (hanya jika pesanan masih aktif berjalan) */}
                    {!isCompleted && !isCancelled && (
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
                    )}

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
