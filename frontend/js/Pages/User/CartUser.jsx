import React, { useState, useEffect } from 'react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import CheckoutForm from './CheckoutFormUser';
import QrisCountdownTimer from '../../Components/Common/QrisCountdownTimer';
import '../../../css/common/app.css';
import '../../../css/common/navbar.css';
import '../../../css/common/footer.css';
import '../../../css/user/cart.css';
import { getCart, updateQuantity, removeFromCart, removeItemsFromCart } from '../../utils/cart';
import { formatRupiah } from '../../data/products';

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
    const [selectedBank, setSelectedBank] = useState('bca');
    const [copiedField, setCopiedField] = useState(null);
    const [createdOrder, setCreatedOrder] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');
    const [isCartOrderExpired, setIsCartOrderExpired] = useState(false);

    const handleCartOrderExpire = async () => {
        setIsCartOrderExpired(true);
        if (createdOrder?.order_number) {
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
                await fetch('/api/orders/cancel', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                    body: JSON.stringify({ order_number: createdOrder.order_number }),
                });
            } catch (err) {
                console.error('Gagal membatalkan pesanan kedaluwarsa secara otomatis:', err);
            }
        }
    };

    useEffect(() => {
        if (createdOrder && createdOrder.created_at) {
            const expiry = new Date(createdOrder.created_at).getTime() + 24 * 60 * 60 * 1000;
            if (Date.now() >= expiry) {
                handleCartOrderExpire();
            }
        }
    }, [createdOrder]);

    // Data rekening resmi
    const BANK_DETAILS = {
        bca: {
            name: 'Bank BCA',
            logo: '/images/icons/bca.webp',
            badge: 'BCA',
            badgeColor: '#0060af',
            accountNumber: '883019283491',
            displayNumber: '8830 1928 3491',
            accountHolder: 'PT FLORISTGO INDONESIA',
        },
        mandiri: {
            name: 'Bank Mandiri',
            logo: '/images/icons/mandiri.webp',
            badge: 'MANDIRI',
            badgeColor: '#003d79',
            accountNumber: '1370019283912',
            displayNumber: '137 00 1928391 2',
            accountHolder: 'PT FLORISTGO INDONESIA',
        },
        bri: {
            name: 'Bank BRI',
            logo: '/images/icons/bri.webp',
            badge: 'BRI',
            badgeColor: '#00529c',
            accountNumber: '020601002938501',
            displayNumber: '0206 01 002938 501',
            accountHolder: 'PT FLORISTGO INDONESIA',
        },
        seabank: {
            name: 'SeaBank',
            logo: '/images/icons/seabank.webp',
            badge: 'SEABANK',
            badgeColor: '#f97316',
            accountNumber: '901928471920',
            displayNumber: '9019 2847 1920',
            accountHolder: 'PT FLORISTGO INDONESIA',
        },
        cimbniaga: {
            name: 'Bank CIMB Niaga',
            logo: '/images/icons/cimbniaga.webp',
            badge: 'CIMB NIAGA',
            badgeColor: '#b91c1c',
            accountNumber: '706291847100',
            displayNumber: '7062 9184 7100',
            accountHolder: 'PT FLORISTGO INDONESIA',
        },
    };

    const handleCopy = (text, fieldKey) => {
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(text);
            setCopiedField(fieldKey);
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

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

    // Sinkronisasi keranjang
    useEffect(() => {
        const loadCart = () => {
            const items = getCart();
            setCartItems(items);
            // Pilih semua item jika belum ada pilihan
            setSelectedIds((prev) => {
                const existingIds = items.map((i) => i.cartItemId);
                if (prev.length === 0) return existingIds;
                // Saring item yang valid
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

    // Proses pesanan / checkout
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

        // Gabungkan catatan
        let combinedNotes = [];
        if (shippingNotes.trim()) {
            combinedNotes.push(`Catatan Alamat: ${shippingNotes.trim()}`);
        }
        const hasGreetingMessage = Boolean(greeting.message && greeting.message.trim() && greeting.message.trim() !== '-');
        if (hasGreetingMessage) {
            combinedNotes.push(
                `Kartu Ucapan: To [${greeting.to?.trim() || '-'}] From [${greeting.from?.trim() || '-'}] Pesan: "${greeting.message.trim()}" (Tgl Kirim: ${greeting.deliveryDate?.trim() || 'Segera'})`
            );
        }
        if (appliedDiscount > 0) {
            combinedNotes.push(`Promo Digunakan: ${voucherCode} (Diskon ${appliedDiscount * 100}%)`);
        }

        const finalMethod = paymentMethod === 'bank_transfer' ? `bank_${selectedBank}` : paymentMethod;

        const payload = {
            customer_name: customerName.trim(),
            customer_phone: customerPhone.trim(),
            customer_email: customerEmail.trim() || (user ? user.email : 'customer@floristgo.id'),
            shipping_address: shippingAddress.trim(),
            total_price: grandTotal,
            payment_method: finalMethod,
            items: selectedItems.map((item) => ({
                productId: item.productId,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
                subtotal: item.subtotal,
            })),
            notes: combinedNotes.join(' | '),
        };

        try {
            // Ambil token CSRF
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
                // Bersihkan keranjang
                removeItemsFromCart(selectedIds);
                setCreatedOrder({
                    ...data.order,
                    selectedBank: selectedBank,
                    payment_method: finalMethod,
                });
                setStep('success');
            } else {
                setCheckoutError(data.message || 'Gagal memproses pesanan. Silakan periksa kembali data Anda.');
            }
        } catch (err) {
            console.error('Checkout error:', err);
            // Fallback pesanan
            const fallbackCode = 'FLG-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
            removeItemsFromCart(selectedIds);
            setCreatedOrder({
                order_number: fallbackCode,
                customer_name: customerName,
                customer_phone: customerPhone,
                total_price: grandTotal,
                payment_method: finalMethod,
                selectedBank: selectedBank,
                created_at: new Date().toISOString(),
            });
            setStep('success');
        } finally {
            setSubmitting(false);
        }
    }

    // Buat link WhatsApp pesanan
    function getWhatsAppOrderUrl(order) {
        const orderNum = order?.order_number || 'FLG-PESANAN';
        let msg = `Halo FloristGo, saya telah membuat pesanan dengan nomor *${orderNum}*.\n\n`;
        msg += `*Data Penerima:*\n`;
        msg += `- Nama: ${customerName}\n`;
        msg += `- HP: ${customerPhone}\n`;

        const activeMethod = order?.payment_method || paymentMethod;
        let paymentMethodLabel = 'QRIS';
        if (activeMethod === 'cod') {
            paymentMethodLabel = 'COD (Bayar di Tempat)';
        } else if (activeMethod === 'bank_transfer' || (typeof activeMethod === 'string' && activeMethod.startsWith('bank_'))) {
            const bKey = order?.selectedBank || selectedBank || 'bca';
            const bName = BANK_DETAILS[bKey]?.name || 'Bank BCA';
            paymentMethodLabel = `Transfer Bank (${bName})`;
        }

        msg += `- Metode Pembayaran: ${paymentMethodLabel}\n`;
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

            {/* Header halaman */}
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

                    {/* Indikator langkah */}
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

            {/* Konten utama */}
            <main className="cart-main">
                <div className="container">

                    {/* Info login */}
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

                    {/* Keranjang */}
                    {step === 'cart' && (
                        cartItems.length > 0 ? (
                            <div className="cart-grid">
                                {/* Daftar produk */}
                                <div className="cart-items-section">
                                    <div className="cart-card">
                                        {/* Pilih semua */}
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

                                        {/* Header tabel */}
                                        <div className="cart-table-head cart-table-head--with-select">
                                            <span>Pilih</span>
                                            <span>Produk Bunga</span>
                                            <span>Harga</span>
                                            <span>Jumlah</span>
                                            <span>Subtotal</span>
                                            <span></span>
                                        </div>

                                        {/* Daftar produk */}
                                        <div className="cart-items-list">
                                            {cartItems.map((item) => {
                                                const isSelected = selectedIds.includes(item.cartItemId);
                                                return (
                                                    <div
                                                        key={item.cartItemId}
                                                        className={`cart-item-row cart-item-row--with-select ${!isSelected ? 'cart-item-row--unselected' : ''
                                                            }`}
                                                    >
                                                        {/* Tombol centang */}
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

                                                        {/* Info produk */}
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

                                                        {/* Harga */}
                                                        <div className="cart-item-unit-price">
                                                            {formatRupiah(item.unitPrice)}
                                                        </div>

                                                        {/* Pengatur jumlah */}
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

                                                        {/* Subtotal */}
                                                        <div className="cart-item-subtotal">
                                                            {formatRupiah(item.subtotal)}
                                                        </div>

                                                        {/* Tombol hapus */}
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

                                {/* Ringkasan belanja */}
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

                                    {/* Tombol ke checkout */}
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
                                            <div className="cart-trust-badge__icon">
                                                <img src="/images/icons/check.png" alt="✓" />
                                            </div>
                                            <span>Garansi 100% Bunga Segar &amp; Utuh</span>
                                        </div>
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon">
                                                <img src="/images/icons/kirim.png" alt="Pengiriman" />
                                            </div>
                                            <span>Pengiriman Cepat &amp; Tepat Waktu</span>
                                        </div>
                                        <div className="cart-trust-badge">
                                            <div className="cart-trust-badge__icon">
                                                <img src="/images/icons/whatsapp.png" alt="WhatsApp" />
                                            </div>
                                            <span>Konfirmasi Foto Rangkaian Sebelum Kirim</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Keranjang kosong */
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

                    {/* Pembayaran */}
                    {step === 'checkout' && (
                        <CheckoutForm
                            selectedItems={selectedItems}
                            customerName={customerName}
                            setCustomerName={setCustomerName}
                            customerPhone={customerPhone}
                            setCustomerPhone={setCustomerPhone}
                            shippingAddress={shippingAddress}
                            setShippingAddress={setShippingAddress}
                            shippingNotes={shippingNotes}
                            setShippingNotes={setShippingNotes}
                            greeting={greeting}
                            setGreeting={setGreeting}
                            paymentMethod={paymentMethod}
                            setPaymentMethod={setPaymentMethod}
                            selectedBank={selectedBank}
                            setSelectedBank={setSelectedBank}
                            voucherCode={voucherCode}
                            setVoucherCode={setVoucherCode}
                            handleApplyVoucher={handleApplyVoucher}
                            voucherMessage={voucherMessage}
                            selectedCount={selectedCount}
                            selectedSubtotal={selectedSubtotal}
                            appliedDiscount={appliedDiscount}
                            discountAmount={discountAmount}
                            grandTotal={grandTotal}
                            checkoutError={checkoutError}
                            submitting={submitting}
                            handleSubmitOrder={handleSubmitOrder}
                            onBack={() => {
                                setStep('cart');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            formatRupiah={formatRupiah}
                        />
                    )}

                    {/* Pesanan berhasil */}
                    {step === 'success' && createdOrder && (
                        <div className="checkout-success-wrap">
                            <div className="checkout-success-icon-badge">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            </div>

                            <h2 className="checkout-success-title">Pesanan Berhasil Dibuat!</h2>
                            <p className="checkout-success-desc">
                                Terima kasih atas kepercayaan Anda di FloristGo. Pesanan Anda telah tercatat di sistem kami.
                            </p>

                            <div className="checkout-success-order-box">
                                <div>
                                    <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block', marginBottom: '2px', fontWeight: '600' }}>
                                        KODE PESANAN ANDA:
                                    </span>
                                    <strong className="checkout-success-order-code">
                                        {createdOrder.order_number}
                                    </strong>
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block', marginBottom: '2px', fontWeight: '600' }}>
                                        TOTAL PEMBAYARAN:
                                    </span>
                                    <strong style={{ fontSize: '1.2rem', color: '#111827', fontWeight: '800' }}>
                                        {formatRupiah(createdOrder.total_price || grandTotal)}
                                    </strong>
                                </div>
                            </div>

                            {/* Instruksi QRIS */}
                            {createdOrder.payment_method === 'qris' && (
                                <div className="checkout-payment-detail-card" style={{ marginBottom: '24px' }}>
                                    {isCartOrderExpired ? (
                                        <div className="checkout-qris-expired-box" style={{ margin: '0 auto', maxWidth: '440px', padding: '24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#dc2626', fontWeight: 800, fontSize: '1rem' }}>
                                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <circle cx="12" cy="12" r="10"></circle>
                                                    <line x1="12" y1="8" x2="12" y2="12"></line>
                                                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                                                </svg>
                                                <span>Pesanan Dibatalkan Otomatis</span>
                                            </div>
                                            <p style={{ fontSize: '0.88rem', color: '#7f1d1d', margin: '10px 0 16px', lineHeight: 1.5 }}>
                                                Batas waktu pembayaran 24 jam telah berakhir. Pesanan otomatis dibatalkan oleh sistem dan barcode QRIS sudah kedaluwarsa.
                                            </p>
                                            <a
                                                href="/shop"
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    background: '#e91e63',
                                                    color: '#ffffff',
                                                    padding: '10px 22px',
                                                    borderRadius: '10px',
                                                    textDecoration: 'none',
                                                    fontWeight: 700,
                                                    fontSize: '0.9rem',
                                                    boxShadow: '0 4px 12px rgba(233, 30, 99, 0.3)'
                                                }}
                                            >
                                                Belanja Ulang di Shop
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="checkout-qris-details">
                                            <QrisCountdownTimer
                                                createdAt={createdOrder.created_at}
                                                orderNumber={createdOrder.order_number}
                                                variant="checkout"
                                                onExpire={handleCartOrderExpire}
                                            />

                                            <div className="checkout-qris-card">
                                                <div className="checkout-qris-card-top">
                                                    <span className="checkout-qris-logo-text">QRIS</span>
                                                    <span className="checkout-qris-standard">Pembayaran Nasional</span>
                                                </div>

                                                <div className="checkout-qris-img-wrap">
                                                    <img
                                                        src="/images/icons/qris.jpg"
                                                        alt="Scan QRIS FloristGo"
                                                        className="checkout-qris-image"
                                                    />
                                                </div>

                                                <div className="checkout-qris-card-meta">
                                                    <span className="checkout-qris-merchant-name">FLORISTGO INDONESIA</span>
                                                    <span className="checkout-qris-nmid">NMID: ID1020304050607</span>
                                                </div>
                                            </div>

                                            <div className="checkout-qris-amount-box">
                                                <span className="checkout-qris-amount-label">Jumlah Pembayaran Pas:</span>
                                                <span className="checkout-qris-amount-val">{formatRupiah(createdOrder.total_price || grandTotal)}</span>
                                            </div>

                                            <div className="checkout-qris-steps">
                                                <div className="checkout-qris-step-item">
                                                    <span className="checkout-qris-step-num">1</span>
                                                    <span>Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, DANA, ShopeePay).</span>
                                                </div>
                                                <div className="checkout-qris-step-item">
                                                    <span className="checkout-qris-step-num">2</span>
                                                    <span>Pilih menu <strong>Scan / Bayar QRIS</strong>, lalu scan barcode di atas.</span>
                                                </div>
                                                <div className="checkout-qris-step-item">
                                                    <span className="checkout-qris-step-num">3</span>
                                                    <span>Pastikan nama merchant <strong>FLORISTGO INDONESIA</strong> dan nominal bayar sudah sesuai.</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Instruksi Transfer Bank */}
                            {(createdOrder.payment_method === 'bank_transfer' || (typeof createdOrder.payment_method === 'string' && createdOrder.payment_method.startsWith('bank_'))) && (
                                <div className="checkout-payment-detail-card" style={{ marginBottom: '24px', textAlign: 'left' }}>
                                    {(() => {
                                        const bankKey = createdOrder.selectedBank || (createdOrder.payment_method ? createdOrder.payment_method.replace('bank_', '') : 'bca');
                                        const bank = BANK_DETAILS[bankKey] || BANK_DETAILS.bca;
                                        return (
                                            <div className="checkout-bank-details">
                                                <div className="checkout-bank-header-wrap">
                                                    <div>
                                                        <h4 className="checkout-bank-header-title">Instruksi Transfer {bank.name}</h4>
                                                        <p className="checkout-bank-header-sub">
                                                            Silakan transfer pembayaran ke nomor rekening resmi FloristGo berikut:
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="checkout-bank-card">
                                                    <div className="checkout-bank-meta">
                                                        {bank.logo ? (
                                                            <div className="checkout-bank-logo-wrap" style={{ width: '84px', height: '42px', padding: '4px 8px' }}>
                                                                <img src={bank.logo} alt={bank.name} className="checkout-bank-logo-img" />
                                                            </div>
                                                        ) : (
                                                            <span className="checkout-bank-badge" style={{ background: bank.badgeColor }}>
                                                                {bank.badge}
                                                            </span>
                                                        )}
                                                        <div className="checkout-bank-info">
                                                            <span className="checkout-bank-number">{bank.displayNumber}</span>
                                                            <span className="checkout-bank-holder">a.n {bank.accountHolder}</span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`checkout-copy-btn ${copiedField === 'account' ? 'checkout-copy-btn--copied' : ''}`}
                                                        onClick={() => handleCopy(bank.accountNumber, 'account')}
                                                    >
                                                        {copiedField === 'account' ? 'Tersalin ✓' : 'Salin Rekening'}
                                                    </button>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: '#fdf2f8', border: '1px solid #fce7f3', borderRadius: '12px' }}>
                                                    <div>
                                                        <span style={{ fontSize: '0.78rem', color: '#9d174d', display: 'block', fontWeight: '700' }}>JUMLAH TRANSFER PAS:</span>
                                                        <strong style={{ fontSize: '1.2rem', color: '#831843' }}>{formatRupiah(createdOrder.total_price || grandTotal)}</strong>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`checkout-copy-btn ${copiedField === 'amount' ? 'checkout-copy-btn--copied' : ''}`}
                                                        onClick={() => handleCopy(String(createdOrder.total_price || grandTotal), 'amount')}
                                                    >
                                                        {copiedField === 'amount' ? 'Tersalin ✓' : 'Salin Jumlah'}
                                                    </button>
                                                </div>

                                                <div className="checkout-bank-notes">
                                                    💡 <strong>Penting:</strong> Setelah transfer, silakan klik tombol hijau <strong>Konfirmasi Pesanan ke WhatsApp CS</strong> di bawah untuk mengirimkan bukti transfer agar rangkaian bunga Anda segera diproses florist.
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}

                            {/* Instruksi COD */}
                            {createdOrder.payment_method === 'cod' && (
                                <div className="checkout-payment-detail-card" style={{ marginBottom: '24px' }}>
                                    <div className="checkout-cod-details">
                                        <div className="checkout-cod-icon-wrap">
                                            <img src="/images/icons/cod.png" alt="COD" style={{ width: '30px', height: '30px', objectFit: 'contain' }} />
                                        </div>
                                        <div className="checkout-cod-details-text">
                                            <h4>Pembayaran Tunai di Tempat (COD)</h4>
                                            <p>
                                                Pesanan Anda akan dirangkai fresh dan diantar oleh kurir florist kami. Harap siapkan uang tunai pas sebesar <strong>{formatRupiah(createdOrder.total_price || grandTotal)}</strong> saat pesanan tiba.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="checkout-success-actions">
                                <a
                                    href={`/track-order?code=${encodeURIComponent(createdOrder.order_number)}`}
                                    className="checkout-success-track-btn"
                                >
                                    <img src="/images/icons/order-id.png" alt="Track" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                    <span>Lacak Status Pesanan Ini</span>
                                </a>

                                {!isCartOrderExpired && (
                                    <a
                                        href={getWhatsAppOrderUrl(createdOrder)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="checkout-success-wa-btn"
                                    >
                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }} />
                                        <span>Konfirmasi Pesanan ke WhatsApp CS</span>
                                    </a>
                                )}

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
