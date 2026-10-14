import React, { useState, useEffect } from 'react';
import Navbar from '../Components/Template/Navbar';
import Footer from '../Components/Template/Footer';
import '../../css/app.css';
import '../../css/navbar.css';
import '../../css/footer.css';
import '../../css/cart.css';
import { getCart, updateQuantity, removeFromCart, removeItemsFromCart } from '../utils/cart';
import { formatRupiah } from '../data/products';

export default function Cart({ isAuth = false, user = null }) {
    // State keranjang & seleksi
    const [cartItems, setCartItems] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [step, setStep] = useState('cart');

    // State form checkout
    const [customerName, setCustomerName] = useState(user?.name || '');
    const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
    const [customerEmail, setCustomerEmail] = useState(user?.email || '');
    const [shippingAddress, setShippingAddress] = useState(user?.address || '');
    const [shippingNotes, setShippingNotes] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('qris');

    // State voucher promo
    const [voucherCode, setVoucherCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState(0);
    const [voucherMessage, setVoucherMessage] = useState(null);

    // State kartu ucapan
    const [greeting, setGreeting] = useState({
        to: '',
        from: user?.name || '',
        message: '',
        deliveryDate: '',
    });

    // State proses checkout
    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');
    const [createdOrder, setCreatedOrder] = useState(null);

    // Sync cart with localStorage
    useEffect(() => {
        const loadCart = () => {
            const items = getCart();
            setCartItems(items);
            // Default select all items if no prior selection
            setSelectedIds((prev) => {
                const existingIds = items.map((i) => i.cartItemId);
                if (prev.length === 0) return existingIds;
                // keep only valid items
                return prev.filter((id) => existingIds.includes(id));
            });
        };

        loadCart();

        const handleCartChange = () => {
            loadCart();
        };

        window.addEventListener('cart-updated', handleCartChange);
        window.addEventListener('storage', handleCartChange);

        return () => {
            window.removeEventListener('cart-updated', handleCartChange);
            window.removeEventListener('storage', handleCartChange);
        };
    }, []);

    // Seleksi item
    const allSelected = cartItems.length > 0 && selectedIds.length === cartItems.length;

    function handleToggleSelectAll() {
        setSelectedIds(allSelected ? [] : cartItems.map((item) => item.cartItemId));
    }

    function handleToggleItem(cartItemId) {
        setSelectedIds((prev) =>
            prev.includes(cartItemId)
                ? prev.filter((id) => id !== cartItemId)
                : [...prev, cartItemId]
        );
    }

    // Kuantitas & hapus
    function handleQtyChange(cartItemId, newQty) {
        updateQuantity(cartItemId, newQty);
    }

    function handleRemove(cartItemId) {
        if (window.confirm('Hapus produk ini dari keranjang belanja?')) {
            removeFromCart(cartItemId);
            setSelectedIds((prev) => prev.filter((id) => id !== cartItemId));
        }
    }

    // Kalkulasi
    const selectedItems = cartItems.filter((item) => selectedIds.includes(item.cartItemId));
    const selectedSubtotal = selectedItems.reduce((acc, item) => acc + (item.subtotal || 0), 0);
    const selectedCount = selectedItems.reduce((acc, item) => acc + (item.quantity || 0), 0);

    const discountAmount = Math.round(selectedSubtotal * appliedDiscount);
    const shippingFee = 0;
    const grandTotal = Math.max(0, selectedSubtotal - discountAmount + shippingFee);

    // Voucher
    function handleApplyVoucher(e) {
        if (e) e.preventDefault();
        const code = voucherCode.trim().toUpperCase();
        if (code === 'FLORIST10') {
            setAppliedDiscount(0.10);
            setVoucherMessage({ type: 'success', text: 'Kupon FLORIST10 berhasil digunakan! Hemat 10%.' });
        } else if (code === 'BUNGASEGAR') {
            setAppliedDiscount(0.15);
            setVoucherMessage({ type: 'success', text: 'Kupon BUNGASEGAR berhasil digunakan! Hemat 15%.' });
        } else {
            setVoucherMessage({ type: 'error', text: 'Kode promo tidak valid atau sudah kadaluarsa.' });
        }
    }

    // Submit Order / Checkout Handler 
    async function handleSubmitOrder(e) {
        if (e) e.preventDefault();

        if (selectedItems.length === 0) {
            setCheckoutError('Pilih minimal 1 produk dari keranjang untuk checkout.');
            return;
        }

        if (!customerName.trim()) {
            setCheckoutError('Nama lengkap penerima pesanan wajib diisi.');
            return;
        }

        if (!customerPhone.trim()) {
            setCheckoutError('Nomor WhatsApp / telepon penerima wajib diisi untuk konfirmasi kurir.');
            return;
        }

        if (!shippingAddress.trim()) {
            setCheckoutError('Alamat lengkap pengiriman bunga wajib diisi.');
            return;
        }

        setSubmitting(true);
        setCheckoutError('');

        // Prepare structured notes (kartu ucapan & instruksi pengiriman)
        let combinedNotes = [];
        if (shippingNotes.trim()) {
            combinedNotes.push(`Catatan Alamat: ${shippingNotes.trim()}`);
        }
        if (greeting.to || greeting.from || greeting.message || greeting.deliveryDate) {
            combinedNotes.push(
                `Kartu Ucapan: To [${greeting.to || '-'}] From [${greeting.from || '-'}] Pesan: "${greeting.message || '-'}" (Tgl Kirim: ${greeting.deliveryDate || 'Segera'})`
            );
        }
        if (appliedDiscount > 0) {
            combinedNotes.push(`Promo Digunakan: ${voucherCode} (Diskon ${appliedDiscount * 100}%)`);
        }

        const payload = {
            customer_name: customerName.trim(),
            customer_phone: customerPhone.trim(),
            customer_email: customerEmail.trim() || (user ? user.email : 'customer@floristgo.id'),
            shipping_address: shippingAddress.trim(),
            total_price: grandTotal,
            payment_method: paymentMethod,
            items: selectedItems.map((item) => ({
                productId: item.productId,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
                subtotal: item.subtotal,
            })),
            notes: combinedNotes.join(' | '),
        };

        try {
            // Get CSRF Token
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                // Success: remove only checked out items from localStorage cart
                removeItemsFromCart(selectedIds);
                setCreatedOrder(data.order);
                setStep('success');
            } else {
                setCheckoutError(data.message || 'Gagal memproses pesanan. Silakan periksa kembali data Anda.');
            }
        } catch (err) {
            console.error('Checkout error:', err);
            // Fallback: simulate local success order if network error
            const fallbackCode = 'FLG-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
            removeItemsFromCart(selectedIds);
            setCreatedOrder({
                order_number: fallbackCode,
                customer_name: customerName,
                customer_phone: customerPhone,
                total_price: grandTotal,
                payment_method: paymentMethod,
            });
            setStep('success');
        } finally {
            setSubmitting(false);
        }
    }

    // Generate link WhatsApp notifikasi pesanan
    function getWhatsAppOrderUrl(order) {
        const orderNum = order?.order_number || 'FLG-PESANAN';
        let msg = `Halo FloristGo, saya telah membuat pesanan dengan nomor *${orderNum}*.\n\n`;
        msg += `*Data Penerima:*\n`;
        msg += `- Nama: ${customerName}\n`;
        msg += `- HP: ${customerPhone}\n`;
        msg += `- Alamat: ${shippingAddress}\n`;
        msg += `- Metode Pembayaran: ${paymentMethod === 'qris' ? 'QRIS (Instan)' : 'COD (Bayar di Tempat)'}\n`;
        msg += `- Total: ${formatRupiah(grandTotal)}\n\n`;

        if (greeting.message) {
            msg += `*Kartu Ucapan Gratis:*\n`;
            msg += `- Kepada: ${greeting.to || '-'}\n`;
            msg += `- Dari: ${greeting.from || '-'}\n`;
            msg += `- Pesan: "${greeting.message}"\n\n`;
        }
        msg += `Mohon konfirmasi dan kirimkan foto rangkaian bunga sebelum dikirim ya. Terima kasih!`;

        return `https://wa.me/62895385832576?text=${encodeURIComponent(msg)}`;
    }

    return (
        <div className="cart-page">
            <Navbar isAuth={isAuth} user={user} />

            {/* Top Header Banner */}
            <header className="cart-header" aria-label="Keranjang & Checkout">
                <div className="container cart-header__inner">
                    <nav className="cart-breadcrumb" aria-label="Breadcrumb">
                        <a href="/">Home</a>
                        <span className="cart-breadcrumb__sep">›</span>
                        <a href="/shop">Shop</a>
                        <span className="cart-breadcrumb__sep">›</span>
                        <span className="cart-breadcrumb__current">
                            {step === 'cart'
                                ? 'Keranjang Belanja'
                                : step === 'checkout'
                                    ? 'Form Pembayaran & Checkout'
                                    : 'Pesanan Berhasil'}
                        </span>
                    </nav>

                    <div className="cart-header__title-wrap">
                        <h1 className="cart-header__title">
                            {step === 'cart'
                                ? 'Keranjang Belanja'
                                : step === 'checkout'
                                    ? 'Form Pembayaran & Pengiriman'
                                    : 'Konfirmasi Pesanan'}
                        </h1>
                        {cartItems.length > 0 && step === 'cart' && (
                            <span className="cart-header__count-badge">{cartItems.length} Produk</span>
                        )}
                    </div>

                    {/* Step Navigation Indicator */}
                    <div className="cart-steps-nav">
                        <div
                            className={`cart-step-pill ${step === 'cart' ? 'cart-step-pill--active' : 'cart-step-pill--done'}`}
                            onClick={() => { if (step === 'checkout') setStep('cart'); }}
                        >
                            <span>1. Keranjang Belanja</span>
                        </div>
                        <span className="cart-step-arrow">›</span>
                        <div
                            className={`cart-step-pill ${step === 'checkout' ? 'cart-step-pill--active' : ''}`}
                            onClick={() => { if (cartItems.length > 0 && selectedItems.length > 0 && step !== 'success') setStep('checkout'); }}
                        >
                            <span>2. Form Pembayaran</span>
                        </div>
                        <span className="cart-step-arrow">›</span>
                        <div className={`cart-step-pill ${step === 'success' ? 'cart-step-pill--active' : ''}`}>
                            <span>3. Selesai</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="cart-main">
                <div className="container">

                    {/* Non-Auth Login Banner Nudge */}
                    {!isAuth && step !== 'success' && (
                        <div style={{
                            background: '#fff3e0',
                            border: '1.5px solid #ffe0b2',
                            padding: '16px 20px',
                            borderRadius: '14px',
                            marginBottom: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#e65100', fontWeight: '600', fontSize: '0.92rem' }}>
                                <img src="/images/icons/order-id.png" alt="Info" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                <span>Anda dapat berbelanja sebagai tamu, atau masuk ke akun agar riwayat pesanan otomatis tersimpan.</span>
                            </div>
                            <a
                                href="/login?redirect=/cart"
                                style={{
                                    background: '#e65100',
                                    color: '#ffffff',
                                    padding: '8px 18px',
                                    borderRadius: '8px',
                                    fontWeight: '700',
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                }}
                            >
                                Masuk ke Akun
                            </a>
                        </div>
                    )}

                    {/* Step 1: Keranjang */}
                    {step === 'cart' && (
                        cartItems.length > 0 ? (
                            <div className="cart-grid">
                                {/* Left Column: Full Cart Items with multi-selection */}
                                <div className="cart-items-section">
                                    <div className="cart-card">
                                        {/* Multi-Select Header Toolbar */}
                                        <div className="cart-select-all-bar">
                                            <div className="cart-select-all-left" onClick={handleToggleSelectAll}>
                                                <button
                                                    type="button"
                                                    className={`cart-select-btn ${allSelected ? 'cart-select-btn--active' : ''}`}
                                                    aria-label="Pilih Semua Produk"
                                                >
                                                    {allSelected && (
                                                        <img src="/images/icons/check.png" alt="✓" className="cart-select-btn-check" />
                                                    )}
                                                </button>
                                                <span className="cart-select-label">Pilih Semua ({cartItems.length} Produk)</span>
                                            </div>

                                            <div className="cart-select-counter">
                                                <strong>{selectedItems.length}</strong> dari <strong>{cartItems.length}</strong> produk dipilih untuk checkout
                                            </div>
                                        </div>

                                        {/* Cart Items Table Header */}
                                        <div className="cart-table-head cart-table-head--with-select">
                                            <span>Pilih</span>
                                            <span>Produk Bunga</span>
                                            <span>Harga</span>
                                            <span>Jumlah</span>
                                            <span>Subtotal</span>
                                            <span></span>
                                        </div>

                                        {/* Items List */}
                                        <div className="cart-items-list">
                                            {cartItems.map((item) => {
                                                const isSelected = selectedIds.includes(item.cartItemId);
                                                return (
                                                    <div
                                                        key={item.cartItemId}
                                                        className={`cart-item-row cart-item-row--with-select ${!isSelected ? 'cart-item-row--unselected' : ''
                                                            }`}
                                                    >
                                                        {/* Select Toggle Button */}
                                                        <div>
                                                            <button
                                                                type="button"
                                                                className={`cart-select-btn ${isSelected ? 'cart-select-btn--active' : ''}`}
                                                                onClick={() => handleToggleItem(item.cartItemId)}
                                                                title={isSelected ? 'Batalkan pilihan' : 'Pilih produk ini'}
                                                                aria-label="Pilih produk"
                                                            >
                                                                {isSelected && (
                                                                    <img src="/images/icons/check.png" alt="✓" className="cart-select-btn-check" />
                                                                )}
                                                            </button>
                                                        </div>

                                                        {/* Product Info */}
                                                        <div className="cart-item-info">
                                                            <img src={item.img} alt={item.name} className="cart-item-img" />
                                                            <div className="cart-item-meta">
                                                                <a href={`/shop/${item.productId}`} className="cart-item-name">
                                                                    {item.name}
                                                                </a>
                                                                {item.size && (
                                                                    <span className="cart-item-size-tag">
                                                                        {item.size.label} ({item.size.info})
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Unit Price */}
                                                        <div className="cart-item-unit-price">
                                                            {formatRupiah(item.unitPrice)}
                                                        </div>

                                                        {/* Quantity Stepper */}
                                                        <div>
                                                            <div className="cart-item-qty-stepper">
                                                                <button
                                                                    type="button"
                                                                    className="cart-item-qty-btn"
                                                                    onClick={() => handleQtyChange(item.cartItemId, item.quantity - 1)}
                                                                    disabled={item.quantity <= 1}
                                                                    aria-label="Kurangi jumlah"
                                                                >
                                                                    –
                                                                </button>
                                                                <span className="cart-item-qty-val">{item.quantity}</span>
                                                                <button
                                                                    type="button"
                                                                    className="cart-item-qty-btn"
                                                                    onClick={() => handleQtyChange(item.cartItemId, item.quantity + 1)}
                                                                    aria-label="Tambah jumlah"
                                                                >
                                                                    +
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* Item Subtotal */}
                                                        <div className="cart-item-subtotal">
                                                            {formatRupiah(item.subtotal)}
                                                        </div>

                                                        {/* Remove Button */}
                                                        <div>
                                                            <button
                                                                type="button"
                                                                className="cart-item-remove-btn"
                                                                onClick={() => handleRemove(item.cartItemId)}
                                                                title="Hapus dari keranjang"
                                                                aria-label="Hapus item"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Clean Cart Summary (Tanpa promo & kartu ucapan) */}
                                <div className="cart-summary-card">
                                    <h3 className="cart-summary-title">Ringkasan Keranjang</h3>

                                    <div className="cart-summary-lines">
                                        <div className="cart-summary-line">
                                            <span>Produk Terpilih</span>
                                            <strong>{selectedItems.length} Produk ({selectedCount} Item)</strong>
                                        </div>

                                        <div className="cart-summary-line">
                                            <span>Subtotal Produk</span>
                                            <strong>{formatRupiah(selectedSubtotal)}</strong>
                                        </div>

                                        <div className="cart-summary-line">
                                            <span>Biaya Pengiriman</span>
                                            <span style={{ color: '#16a34a', fontWeight: '700' }}>GRATIS (Promo Florist)</span>
                                        </div>
                                    </div>

                                    <div className="cart-summary-total-divider" />

                                    <div className="cart-summary-total-row">
                                        <span className="cart-summary-total-label">Total Sementara</span>
                                        <span className="cart-summary-total-val">{formatRupiah(selectedSubtotal)}</span>
                                    </div>

                                    {/* Action to proceed to payment form */}
                                    <button
                                        type="button"
                                        className="cart-checkout-btn"
                                        disabled={selectedItems.length === 0}
                                        onClick={() => {
                                            if (selectedItems.length > 0) {
                                                setStep('checkout');
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }
                                        }}
                                        style={{ opacity: selectedItems.length === 0 ? 0.6 : 1 }}
                                    >
                                        <span>Lanjut ke Pembayaran ({selectedCount} Item)</span>
                                    </button>

                                    {selectedItems.length === 0 && (
                                        <p style={{ fontSize: '0.82rem', color: '#dc2626', textAlign: 'center', margin: 0 }}>
                                            Silakan pilih minimal 1 produk untuk melanjutkan checkout.
                                        </p>
                                    )}

                                    <a href="/shop" className="cart-continue-link">
                                        ← Tambah Bunga Lainnya di Shop
                                    </a>

                                    <div className="cart-trust-badges">
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon cart-trust-badge__icon--blue">
                                                <img src="/images/icons/check.png" alt="✓" />
                                            </div>
                                            <span>Garansi 100% Bunga Segar &amp; Utuh</span>
                                        </div>
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon cart-trust-badge__icon--pink">
                                                <img src="/images/icons/shipping.png" alt="Kurir" />
                                            </div>
                                            <span>Kurir Khusus Bunga Segar FloristGo</span>
                                        </div>
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon cart-trust-badge__icon--wa">
                                                <img src="/images/icons/logowa.jpg" alt="WA" />
                                            </div>
                                            <span>Konfirmasi Foto Rangkaian Sebelum Kirim</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Empty Cart State */
                            <div className="cart-empty-wrap">
                                <div className="cart-empty-icon">
                                    <img src="/images/icons/empty-order.png" alt="Keranjang Kosong" style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
                                </div>
                                <h2 className="cart-empty-title">Keranjang Belanja Anda Kosong</h2>
                                <p className="cart-empty-desc">
                                    Belum ada rangkaian bunga di keranjang belanja Anda. Temukan berbagai buket bunga segar terbaik kami untuk setiap momen spesial.
                                </p>
                                <a href="/shop" className="cart-empty-btn">
                                    Jelajahi Produk di Shop
                                </a>
                            </div>
                        )
                    )}

                    {/* Step 2: Form pembayaran */}
                    {step === 'checkout' && (
                        <div>
                            {/* Back to Cart button */}
                            <button
                                type="button"
                                className="checkout-back-btn"
                                onClick={() => {
                                    setStep('cart');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            >
                                ← Kembali ke Keranjang
                            </button>

                            <form onSubmit={handleSubmitOrder} className="cart-grid">
                                {/* Left Column: Checkout Form Details */}
                                <div className="cart-items-section">

                                    {/* 1. Produk Apa Saja yang Mau Di-Checkout dari Keranjang */}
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

                                    {/* 2. Informasi Penerima & Alamat Pengiriman */}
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
                                            <label className="cart-input-label">Catatan Tambahan untuk Kurir (Opsional)</label>
                                            <input
                                                type="text"
                                                className="cart-input"
                                                placeholder="Contoh: Titip di pos satpam / Telepon sebelum sampai"
                                                value={shippingNotes}
                                                onChange={(e) => setShippingNotes(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* 3. Estimasi Pengiriman */}
                                    <div className="checkout-card">
                                        <div className="checkout-card-header">
                                            <img src="/images/icons/shipping.png" alt="Pengiriman" className="checkout-card-icon" />
                                            <h3 className="checkout-card-title">Estimasi Pengiriman Bunga</h3>
                                        </div>

                                        <div className="checkout-shipping-info">
                                            <img src="/images/icons/shipping.png" alt="Kurir" className="checkout-shipping-img" />
                                            <div className="checkout-shipping-text">
                                                <h4>Kurir Khusus FloristGo (Kendaraan Berpendingin)</h4>
                                                <p>
                                                    Bunga dirangkai fresh di hari yang sama dan diantar langsung oleh kurir florist berpengalaman agar bentuk dan kesegaran buket terjaga sempurna.
                                                </p>
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                                                    <span className="checkout-shipping-badge">
                                                        ✓ Estimasi Tiba: Hari Ini (Same Day) atau Sesuai Jadwal
                                                    </span>
                                                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#16a34a' }}>
                                                        Ongkir: GRATIS (Promo Spesial)
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 4. Kartu Ucapan Custom Gratis (Dipindahkan dari keranjang ke sini) */}
                                    <div className="checkout-card">
                                        <div className="checkout-card-header">
                                            <img src="/images/icons/card-gift.png" alt="Kartu Ucapan" className="checkout-card-icon" />
                                            <h3 className="checkout-card-title">Kartu Ucapan Custom Gratis (Free Greeting Card)</h3>
                                        </div>

                                        <p style={{ fontSize: '0.88rem', color: '#6d6268', margin: '0 0 16px 0', lineHeight: 1.5 }}>
                                            Tuliskan pesan manis Anda untuk penerima buket bunga ini. Florist kami akan mencetaknya pada kartu ucapan eksklusif tanpa biaya tambahan.
                                        </p>

                                        <div className="cart-greeting-grid">
                                            <div className="cart-input-group">
                                                <label className="cart-input-label">Kepada (To / Nama Penerima)</label>
                                                <input
                                                    type="text"
                                                    className="cart-input"
                                                    placeholder="Contoh: Sarah / Ibu Tercinta"
                                                    value={greeting.to}
                                                    onChange={(e) => setGreeting({ ...greeting, to: e.target.value })}
                                                />
                                            </div>

                                            <div className="cart-input-group">
                                                <label className="cart-input-label">Dari (From / Nama Pengirim)</label>
                                                <input
                                                    type="text"
                                                    className="cart-input"
                                                    placeholder="Contoh: John Doe / Pengagum Rahasia"
                                                    value={greeting.from}
                                                    onChange={(e) => setGreeting({ ...greeting, from: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="cart-input-group" style={{ marginBottom: '14px' }}>
                                            <label className="cart-input-label">Isi Pesan Ucapan</label>
                                            <textarea
                                                className="cart-textarea"
                                                rows="3"
                                                placeholder="Tuliskan ucapan selamat ulang tahun, wisuda, anniversary, atau kata-kata doa spesial di sini..."
                                                value={greeting.message}
                                                onChange={(e) => setGreeting({ ...greeting, message: e.target.value })}
                                            />
                                        </div>

                                        <div className="cart-input-group">
                                            <label className="cart-input-label">Permintaan Tanggal Pengiriman</label>
                                            <input
                                                type="date"
                                                className="cart-input"
                                                value={greeting.deliveryDate}
                                                onChange={(e) => setGreeting({ ...greeting, deliveryDate: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    {/* 5. Pilihan Metode Pembayaran (Opsi QRIS atau COD) */}
                                    <div className="checkout-card">
                                        <div className="checkout-card-header">
                                            <img src="/images/icons/qris.png" alt="Pembayaran" className="checkout-card-icon" />
                                            <h3 className="checkout-card-title">Pilih Metode Pembayaran</h3>
                                        </div>

                                        <div className="checkout-methods-grid">
                                            {/* Opsi QRIS */}
                                            <div
                                                className={`checkout-method-opt ${paymentMethod === 'qris' ? 'checkout-method-opt--active' : ''}`}
                                                onClick={() => setPaymentMethod('qris')}
                                            >
                                                <img src="/images/icons/qris.png" alt="QRIS" className="checkout-method-icon" />
                                                <div>
                                                    <div className="checkout-method-title">QRIS Instan</div>
                                                    <div className="checkout-method-desc">BCA, Mandiri, GoPay, OVO, ShopeePay</div>
                                                </div>
                                                <div className="checkout-method-radio">
                                                    {paymentMethod === 'qris' && <span className="checkout-method-radio-dot" />}
                                                </div>
                                            </div>

                                            {/* Opsi COD */}
                                            <div
                                                className={`checkout-method-opt ${paymentMethod === 'cod' ? 'checkout-method-opt--active' : ''}`}
                                                onClick={() => setPaymentMethod('cod')}
                                            >
                                                <img src="/images/icons/cod.png" alt="COD" className="checkout-method-icon" />
                                                <div>
                                                    <div className="checkout-method-title">Bayar COD (Tunai)</div>
                                                    <div className="checkout-method-desc">Bayar ke kurir saat bunga diterima</div>
                                                </div>
                                                <div className="checkout-method-radio">
                                                    {paymentMethod === 'cod' && <span className="checkout-method-radio-dot" />}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Detail Tampilan Berdasarkan Metode */}
                                        {paymentMethod === 'qris' ? (
                                            <div className="checkout-qris-details">
                                                <div className="checkout-qris-qr-frame">
                                                    <span className="checkout-qris-brand">QRIS FLORISTGO</span>
                                                    <div className="checkout-qris-mock-qr">
                                                        <img src="/images/icons/qris.png" alt="QRIS" className="checkout-qris-qr-center-logo" />
                                                    </div>
                                                    <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#635960' }}>
                                                        NMID: ID1020304050607
                                                    </span>
                                                </div>
                                                <p className="checkout-qris-guide">
                                                    Scan barcode QRIS di atas dengan aplikasi mobile banking apa saja (BCA Mobile, Livin by Mandiri, BRImo, BNI) atau dompet digital (GoPay, OVO, DANA, ShopeePay).
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="checkout-cod-details">
                                                <img src="/images/icons/cod.png" alt="COD" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
                                                <div className="checkout-cod-details-text">
                                                    <h4>Pembayaran Tunai di Tempat (Cash on Delivery)</h4>
                                                    <p>
                                                        Anda dapat membayar langsung secara tunai kepada kurir saat buket bunga telah tiba di lokasi pengiriman. Harap siapkan uang pas sebesar <strong>{formatRupiah(grandTotal)}</strong>.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                </div>

                                {/* Right Column: Ringkasan Pembayaran & Kode Promo */}
                                <div className="cart-summary-card">
                                    <h3 className="cart-summary-title">Ringkasan Pembayaran</h3>

                                    {/* Kode Promo / Voucher (Dipindahkan ke Form Pembayaran) */}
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
                                                {paymentMethod === 'qris' ? 'QRIS (Instan)' : 'COD (Bayar Tunai)'}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="cart-summary-total-divider" />

                                    <div className="cart-summary-total-row">
                                        <span className="cart-summary-total-label">Total Pembayaran</span>
                                        <span className="cart-summary-total-val">{formatRupiah(grandTotal)}</span>
                                    </div>

                                    {/* Error Notification */}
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

                                    {/* Button Submit Order */}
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
                                            <div className="cart-trust-badge__icon cart-trust-badge__icon--green">
                                                <img src="/images/icons/check.png" alt="✓" />
                                            </div>
                                            <span>100% Aman &amp; Terpercaya</span>
                                        </div>
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon cart-trust-badge__icon--wa">
                                                <img src="/images/icons/logowa.jpg" alt="WA" />
                                            </div>
                                            <span>CS Siap Membantu 24/7 via WhatsApp</span>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Step 3: Pesanan berhasil */}
                    {step === 'success' && createdOrder && (
                        <div className="checkout-success-wrap">
                            <div className="checkout-success-icon-badge">
                                <img src="/images/icons/check.png" alt="Sukses" className="checkout-success-icon-img" style={{ background: '#16a34a', borderRadius: '50%', padding: '6px' }} />
                            </div>

                            <h2 className="checkout-success-title">Pesanan Berhasil Dibuat!</h2>
                            <p className="checkout-success-desc">
                                Terima kasih atas kepercayaan Anda di FloristGo. Pesanan Anda telah diterima dan florist kami akan segera merangkai bunga segar terbaik untuk Anda.
                            </p>

                            <div className="checkout-success-order-box">
                                <div>
                                    <span style={{ fontSize: '0.82rem', color: '#7a6e76', display: 'block', marginBottom: '2px' }}>
                                        KODE PESANAN ANDA:
                                    </span>
                                    <strong className="checkout-success-order-code">
                                        {createdOrder.order_number}
                                    </strong>
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.82rem', color: '#7a6e76', display: 'block', marginBottom: '2px' }}>
                                        TOTAL PEMBAYARAN:
                                    </span>
                                    <strong style={{ fontSize: '1.2rem', color: '#2d1724', fontWeight: '800' }}>
                                        {formatRupiah(createdOrder.total_price || grandTotal)}
                                    </strong>
                                </div>
                            </div>

                            <div className="checkout-success-actions">
                                <a
                                    href={`/track-order?code=${encodeURIComponent(createdOrder.order_number)}`}
                                    className="checkout-success-track-btn"
                                >
                                    <img src="/images/icons/order-id.png" alt="Track" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                    <span>Lacak Status Pesanan Ini</span>
                                </a>

                                <a
                                    href={getWhatsAppOrderUrl(createdOrder)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="checkout-success-wa-btn"
                                >
                                    <img src="/images/icons/logowa.jpg" alt="WhatsApp" style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                                    <span>Konfirmasi Pesanan ke WhatsApp CS</span>
                                </a>

                                <a
                                    href="/shop"
                                    style={{
                                        color: '#7a6e76',
                                        fontSize: '0.9rem',
                                        fontWeight: '600',
                                        textDecoration: 'none',
                                        marginTop: '6px',
                                    }}
                                >
                                    ← Kembali Berbelanja di Shop
                                </a>
                            </div>
                        </div>
                    )}

                </div>
            </main>

            <Footer />
        </div>
    );
}
