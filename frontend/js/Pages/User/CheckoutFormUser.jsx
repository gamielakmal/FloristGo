import React from 'react';

const BANK_OPTIONS = [
    { id: 'bca', name: 'Bank BCA', logo: '/images/icons/bca.webp', badge: 'BCA', badgeColor: '#0060af' },
    { id: 'mandiri', name: 'Bank Mandiri', logo: '/images/icons/mandiri.webp', badge: 'MANDIRI', badgeColor: '#003d79' },
    { id: 'bri', name: 'Bank BRI', logo: '/images/icons/bri.webp', badge: 'BRI', badgeColor: '#00529c' },
    { id: 'seabank', name: 'SeaBank', logo: '/images/icons/seabank.webp', badge: 'SEABANK', badgeColor: '#f97316' },
    { id: 'cimbniaga', name: 'Bank CIMB Niaga', logo: '/images/icons/cimbniaga.webp', badge: 'CIMB NIAGA', badgeColor: '#b91c1c' },
];

export default function CheckoutForm({
    selectedItems,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    shippingAddress,
    setShippingAddress,
    shippingNotes,
    setShippingNotes,
    greeting,
    setGreeting,
    paymentMethod,
    setPaymentMethod,
    selectedBank = 'bca',
    setSelectedBank,
    voucherCode,
    setVoucherCode,
    handleApplyVoucher,
    voucherMessage,
    selectedCount,
    selectedSubtotal,
    appliedDiscount,
    discountAmount,
    grandTotal,
    checkoutError,
    submitting,
    handleSubmitOrder,
    onBack,
    formatRupiah,
}) {
    // Jadwal kirim: same-day (05:00 - 15:00) atau next-day
    const currentHour = new Date().getHours();
    const isSameDayDelivery = currentHour >= 5 && currentHour < 15;

    const currentBankName = BANK_OPTIONS.find((b) => b.id === selectedBank)?.name || 'Bank BCA';

    return (
        <div>
            {/* Tombol kembali ke keranjang */}
            <button
                type="button"
                className="checkout-back-btn"
                onClick={onBack}
            >
                ← Kembali ke Keranjang
            </button>

            <form onSubmit={handleSubmitOrder} className="cart-grid">
                <div className="cart-items-section">

                    {/* Produk yang mau di-checkout */}
                    <div className="checkout-card">
                        <div className="checkout-card-header">
                            <img src="/images/icons/order-history.png" alt="Produk" className="checkout-card-icon" />
                            <h3 className="checkout-card-title">Produk yang Mau Di-Checkout ({selectedItems.length} Produk)</h3>
                        </div>

                        <div className="checkout-items-list">
                            {selectedItems.map((item) => (
                                <div key={item.cartItemId} className="checkout-item-row">
                                    <img src={item.img} alt={item.name} className="checkout-item-thumb" />
                                    <div className="checkout-item-details">
                                        <div className="checkout-item-name">{item.name}</div>
                                        <div className="checkout-item-meta">
                                            {item.size ? `${item.size.label} • ` : ''}
                                            {item.quantity} pcs x {formatRupiah(item.unitPrice)}
                                        </div>
                                    </div>
                                    <div className="checkout-item-price">
                                        {formatRupiah(item.subtotal)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Informasi penerima & alamat pengiriman */}
                    <div className="checkout-card">
                        <div className="checkout-card-header">
                            <img src="/images/icons/order-id.png" alt="Alamat" className="checkout-card-icon" />
                            <h3 className="checkout-card-title">Informasi Penerima &amp; Lokasi Pengiriman</h3>
                        </div>

                        <div className="cart-greeting-grid">
                            <div className="cart-input-group">
                                <label className="cart-input-label">Nama Lengkap Penerima *</label>
                                <input
                                    type="text"
                                    className="cart-input"
                                    placeholder="Nama orang yang menerima bunga"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="cart-input-group">
                                <label className="cart-input-label">Nomor WhatsApp / Telepon Aktif *</label>
                                <input
                                    type="tel"
                                    className="cart-input"
                                    placeholder="Contoh: 081234567890"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="cart-input-group" style={{ marginBottom: '14px' }}>
                            <label className="cart-input-label">Alamat Lengkap Pengiriman *</label>
                            <textarea
                                className="cart-textarea"
                                rows="3"
                                placeholder="Sebutkan nama jalan, no rumah, RT/RW, gedung/kantor, kecamatan & kota..."
                                value={shippingAddress}
                                onChange={(e) => setShippingAddress(e.target.value)}
                                required
                            />
                        </div>

                        <div className="cart-input-group">
                            <label className="cart-input-label">Catatan Tambahan (Opsional)</label>
                            <input
                                type="text"
                                className="cart-input"
                                placeholder="Contoh: Telepon sebelum sampai"
                                value={shippingNotes}
                                onChange={(e) => setShippingNotes(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Estimasi pengiriman */}
                    <div className="checkout-card">
                        <div className="checkout-card-header">
                            <img src="/images/icons/delivery.png" alt="Pengiriman" className="checkout-card-icon" />
                            <h3 className="checkout-card-title">Informasi Pengiriman Bunga</h3>
                        </div>

                        <div className="checkout-shipping-info">
                            <img src="/images/icons/delivery1.png" alt="Kurir" className="checkout-shipping-img" />
                            <div className="checkout-shipping-text">
                                <h4>Pengiriman Langsung</h4>
                                <p>
                                    Bunga dirangkai fresh dan diantar langsung oleh kami ke alamat tujuan setelah pesanan selesai dibuat.
                                </p>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span className="checkout-shipping-badge checkout-shipping-badge--sameday">
                                        ✓ Langsung Diantar
                                    </span>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#16a34a' }}>
                                        Ongkir: GRATIS
                                    </span>
                                </div>
                                <p className="checkout-shipping-time-note">
                                    Pesanan akan langsung diproses dan dikirim ke lokasi Anda setelah pembayaran dikonfirmasi.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Metode pembayaran */}
                    <div className="checkout-card">
                        <div className="checkout-card-header">
                            <img src="/images/icons/payment.png" alt="Pembayaran" className="checkout-card-icon" />
                            <h3 className="checkout-card-title">Pilih Metode Pembayaran</h3>
                        </div>

                        <div className="checkout-methods-grid">
                            {/* Opsi 1: QRIS */}
                            <div
                                className={`checkout-method-opt ${paymentMethod === 'qris' ? 'checkout-method-opt--active' : ''}`}
                                onClick={() => setPaymentMethod('qris')}
                            >
                                <div className="checkout-method-top">
                                    <div className="checkout-method-icon-wrap">
                                        <img src="/images/icons/logoqris.jpg" alt="QRIS" className="checkout-method-icon" style={{ borderRadius: '4px' }} />
                                    </div>
                                    <div className="checkout-method-radio">
                                        {paymentMethod === 'qris' && <span className="checkout-method-radio-dot" />}
                                    </div>
                                </div>
                                <div className="checkout-method-info">
                                    <div className="checkout-method-title">QRIS</div>
                                    <div className="checkout-method-desc">BCA, Mandiri, GoPay, OVO, ShopeePay dll</div>
                                </div>
                            </div>

                            {/* Opsi 2: Transfer Bank */}
                            <div
                                className={`checkout-method-opt ${paymentMethod === 'bank_transfer' ? 'checkout-method-opt--active' : ''}`}
                                onClick={() => setPaymentMethod('bank_transfer')}
                            >
                                <div className="checkout-method-top">
                                    <div className="checkout-method-icon-wrap">
                                        <img src="/images/icons/bank.png" alt="Bank" className="checkout-method-icon" />
                                    </div>
                                    <div className="checkout-method-radio">
                                        {paymentMethod === 'bank_transfer' && <span className="checkout-method-radio-dot" />}
                                    </div>
                                </div>
                                <div className="checkout-method-info">
                                    <div className="checkout-method-title">Transfer Bank</div>
                                    <div className="checkout-method-desc">BCA, Mandiri, BRI, SeaBank, CIMB Niaga</div>
                                </div>
                            </div>

                            {/* Opsi 3: Bayar COD */}
                            <div
                                className={`checkout-method-opt ${paymentMethod === 'cod' ? 'checkout-method-opt--active' : ''}`}
                                onClick={() => setPaymentMethod('cod')}
                            >
                                <div className="checkout-method-top">
                                    <div className="checkout-method-icon-wrap">
                                        <img src="/images/icons/cod.png" alt="COD" className="checkout-method-icon" />
                                    </div>
                                    <div className="checkout-method-radio">
                                        {paymentMethod === 'cod' && <span className="checkout-method-radio-dot" />}
                                    </div>
                                </div>
                                <div className="checkout-method-info">
                                    <div className="checkout-method-title">Bayar COD (Tunai)</div>
                                    <div className="checkout-method-desc">Bayar ke kurir saat bunga diterima</div>
                                </div>
                            </div>
                        </div>

                        {/* Pilihan bank */}
                        {paymentMethod === 'bank_transfer' && (
                            <div className="checkout-bank-selector">
                                <h4 className="checkout-bank-selector-title">
                                    <img src="/images/icons/bank.png" alt="Bank" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                                    Pilih Bank Transfer
                                </h4>
                                <div className="checkout-bank-options">
                                    {BANK_OPTIONS.map((bank) => (
                                        <div
                                            key={bank.id}
                                            className={`checkout-bank-opt ${selectedBank === bank.id ? 'checkout-bank-opt--active' : ''}`}
                                            onClick={() => setSelectedBank && setSelectedBank(bank.id)}
                                        >
                                            <div className="checkout-bank-opt-left">
                                                <div className="checkout-bank-opt-radio">
                                                    {selectedBank === bank.id && <span className="checkout-bank-opt-radio-dot" />}
                                                </div>
                                                <div className="checkout-bank-logo-wrap">
                                                    <img
                                                        src={bank.logo}
                                                        alt={bank.name}
                                                        className="checkout-bank-logo-img"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                                <span className="checkout-bank-opt-name">{bank.name}</span>
                                            </div>
                                            {selectedBank === bank.id && (
                                                <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#e91e63' }}>
                                                    Dipilih ✓
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Petunjuk sebelum bayar */}
                        <div className="checkout-method-pre-info">
                            {paymentMethod === 'qris' && (
                                <span>
                                    Kode barcode <strong>QRIS</strong> resmi akan langsung ditampilkan di layar setelah Anda menekan tombol <strong>Bayar Sekarang</strong>.
                                </span>
                            )}
                            {paymentMethod === 'bank_transfer' && (
                                <span>
                                    Nomor rekening <strong>{currentBankName}</strong> dan panduan transfer akan ditampilkan di layar setelah Anda menekan tombol <strong>Bayar Sekarang</strong>.
                                </span>
                            )}
                            {paymentMethod === 'cod' && (
                                <span>
                                    Silakan siapkan uang pas sebesar <strong>{formatRupiah(grandTotal)}</strong> kepada kurir FloristGo saat pesanan bunga tiba di lokasi Anda.
                                </span>
                            )}
                        </div>
                    </div>

                </div>

                {/* Ringkasan pembayaran */}
                <div className="cart-summary-card">
                    <h3 className="cart-summary-title">Ringkasan Pembayaran</h3>

                    {/* Kode promo */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', color: '#2d1724' }}>
                            <img src="/images/icons/voucher.png" alt="Promo" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                            <span>Punya Kode Promo?</span>
                        </div>
                        <div className="cart-voucher-box">
                            <input
                                type="text"
                                className="cart-voucher-input"
                                placeholder="Kode Promo (cth: FLORIST10)"
                                value={voucherCode}
                                onChange={(e) => setVoucherCode(e.target.value)}
                            />
                            <button type="button" className="cart-voucher-btn" onClick={handleApplyVoucher}>
                                Gunakan
                            </button>
                        </div>

                        {voucherMessage && (
                            <div style={{
                                fontSize: '0.82rem',
                                fontWeight: '600',
                                color: voucherMessage.type === 'success' ? '#16a34a' : '#dc2626',
                                marginTop: '4px',
                            }}>
                                {voucherMessage.text}
                            </div>
                        )}
                    </div>

                    <div className="cart-summary-lines">
                        <div className="cart-summary-line">
                            <span>Subtotal ({selectedCount} Item)</span>
                            <strong>{formatRupiah(selectedSubtotal)}</strong>
                        </div>

                        {appliedDiscount > 0 && (
                            <div className="cart-summary-line cart-summary-line--discount">
                                <span>Diskon Kupon</span>
                                <span>-{formatRupiah(discountAmount)}</span>
                            </div>
                        )}

                        <div className="cart-summary-line">
                            <span>Biaya Pengiriman</span>
                            <span style={{ color: '#16a34a', fontWeight: '700' }}>GRATIS (Promo)</span>
                        </div>

                        <div className="cart-summary-line">
                            <span>Metode Pembayaran</span>
                            <strong style={{ color: '#e91e63' }}>
                                {paymentMethod === 'qris'
                                    ? 'QRIS'
                                    : paymentMethod === 'bank_transfer'
                                        ? `Transfer ${currentBankName}`
                                        : 'COD (Bayar Tunai)'}
                            </strong>
                        </div>
                    </div>

                    <div className="cart-summary-total-divider" />

                    <div className="cart-summary-total-row">
                        <span className="cart-summary-total-label">Total Pembayaran</span>
                        <span className="cart-summary-total-val">{formatRupiah(grandTotal)}</span>
                    </div>

                    {/* Pesan error */}
                    {checkoutError && (
                        <div style={{
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#991b1b',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                        }}>
                            ⚠️ {checkoutError}
                        </div>
                    )}

                    {/* Tombol bayar */}
                    <button
                        type="submit"
                        className="cart-checkout-btn"
                        disabled={submitting}
                    >
                        <span>
                            {submitting
                                ? 'Memproses Pesanan...'
                                : `Bayar Sekarang (${formatRupiah(grandTotal)})`}
                        </span>
                    </button>

                    <div className="cart-trust-badges">
                        <div className="cart-trust-badge">
                            <div className="cart-trust-badge__icon">
                                <img src="/images/icons/check.png" alt="✓" />
                            </div>
                            <span>100% Aman &amp; Terpercaya</span>
                        </div>
                        <div className="cart-trust-badge">
                            <div className="cart-trust-badge__icon">
                                <img src="/images/icons/whatsapp.png" alt="WA" />
                            </div>
                            <span>CS Siap Membantu 24/7 via WhatsApp</span>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
