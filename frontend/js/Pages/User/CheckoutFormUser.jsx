import React, { useEffect } from 'react';
import '../../../css/user/CheckoutFormUser.css';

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
    // Pengiriman
    const currentHour = new Date().getHours();
    const isSameDayDelivery = currentHour >= 5 && currentHour < 15;

    const currentBankName = BANK_OPTIONS.find((b) => b.id === selectedBank)?.name || 'Bank BCA';

    // Batasan COD maks Rp 500.000
    const isCodDisabled = grandTotal > 500000;

    useEffect(() => {
        if (isCodDisabled && paymentMethod === 'cod') {
            setPaymentMethod('qris');
        }
    }, [isCodDisabled, paymentMethod, setPaymentMethod]);

    return (
        <div>
            {/* Navigasi */}
            <button
                type="button"
                className="checkout-back-btn"
                onClick={onBack}
            >
                ← Kembali ke Keranjang
            </button>

            <form onSubmit={handleSubmitOrder} className="cart-grid">
                <div className="cart-items-section">

                    {/* Ringkasan Produk */}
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

                    {/* Data Penerima */}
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

                        <div className="cart-input-group checkout-address-group">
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

                    {/* Kurir */}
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
                                <div className="checkout-shipping-badges">
                                    <span className="checkout-shipping-badge checkout-shipping-badge--sameday">
                                        ✓ Langsung Diantar
                                    </span>
                                    <span className="checkout-shipping-free">
                                        Ongkir: GRATIS
                                    </span>
                                </div>
                                <p className="checkout-shipping-time-note">
                                    Pesanan akan langsung diproses dan dikirim ke lokasi Anda setelah pembayaran berhasil.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Pembayaran */}
                    <div className="checkout-card">
                        <div className="checkout-card-header">
                            <img src="/images/icons/payment.png" alt="Pembayaran" className="checkout-card-icon" />
                            <h3 className="checkout-card-title">Pilih Metode Pembayaran</h3>
                        </div>

                        <div className="checkout-methods-grid">
                            {/* QRIS */}
                            <div
                                className={`checkout-method-opt ${paymentMethod === 'qris' ? 'checkout-method-opt--active' : ''}`}
                                onClick={() => setPaymentMethod('qris')}
                            >
                                <div className="checkout-method-top">
                                    <div className="checkout-method-icon-wrap">
                                        <img src="/images/icons/logoqris.jpg" alt="QRIS" className="checkout-method-icon checkout-method-icon--qris" />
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

                            {/* Transfer Bank */}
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

                            {/* COD */}
                            <div
                                className={`checkout-method-opt ${paymentMethod === 'cod' ? 'checkout-method-opt--active' : ''} ${isCodDisabled ? 'checkout-method-opt--disabled' : ''}`}
                                onClick={() => {
                                    if (!isCodDisabled) setPaymentMethod('cod');
                                }}
                                style={isCodDisabled ? { opacity: 0.65, cursor: 'not-allowed', background: '#fafafa' } : {}}
                            >
                                <div className="checkout-method-top">
                                    <div className="checkout-method-icon-wrap" style={isCodDisabled ? { filter: 'grayscale(0.7)' } : {}}>
                                        <img src="/images/icons/cod.png" alt="COD" className="checkout-method-icon" />
                                    </div>
                                    <div className="checkout-method-radio">
                                        {paymentMethod === 'cod' && !isCodDisabled && <span className="checkout-method-radio-dot" />}
                                        {isCodDisabled && (
                                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#b91c1c', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>
                                                Maks. 500rb
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="checkout-method-info">
                                    <div className="checkout-method-title">Bayar COD (Tunai)</div>
                                    <div className="checkout-method-desc">
                                        {isCodDisabled
                                            ? 'Maks. Rp 500.000 (Gunakan QRIS/Transfer)'
                                            : 'Bayar ke kurir saat bunga diterima'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bank */}
                        {paymentMethod === 'bank_transfer' && (
                            <div className="checkout-bank-selector">
                                <h4 className="checkout-bank-selector-title">
                                    <img src="/images/icons/bank.png" alt="Bank" className="checkout-bank-title-icon" />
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
                                                <span className="checkout-bank-selected-label">
                                                    Dipilih ✓
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Info */}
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

                {/* Ringkasan */}
                <div className="cart-summary-card">
                    <h3 className="cart-summary-title">Ringkasan Pembayaran</h3>

                    {/* Promo */}
                    <div className="checkout-voucher-section">
                        <div className="checkout-voucher-header">
                            <img src="/images/icons/voucher.png" alt="Promo" className="checkout-voucher-icon" />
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
                            <div className={`checkout-voucher-msg ${voucherMessage.type === 'success' ? 'checkout-voucher-msg--success' : 'checkout-voucher-msg--error'}`}>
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
                            <span className="checkout-free-badge">GRATIS (Promo)</span>
                        </div>

                        <div className="cart-summary-line">
                            <span>Metode Pembayaran</span>
                            <strong className="checkout-method-selected-val">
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

                    {/* Error */}
                    {checkoutError && (
                        <div className="checkout-error-box">
                            ⚠️ {checkoutError}
                        </div>
                    )}

                    {/* Submit */}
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
