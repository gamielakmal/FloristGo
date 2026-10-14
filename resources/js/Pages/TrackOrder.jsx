import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Navbar from '../Components/Template/Navbar';
import Footer from '../Components/Template/Footer';
import '../../css/app.css';
import '../../css/navbar.css';
import '../../css/footer.css';
import '../../css/track-order.css';

const STATUS_MAP = {
    pending: { label: 'Menunggu Pembayaran', step: 1, class: 'status-pill--pending' },
    paid: { label: 'Pembayaran Dikonfirmasi', step: 2, class: 'status-pill--paid' },
    processing: { label: 'Bunga Sedang Dirangkai', step: 3, class: 'status-pill--processing' },
    shipped: { label: 'Dalam Pengiriman Kurir', step: 4, class: 'status-pill--shipped' },
    completed: { label: 'Pesanan Selesai', step: 5, class: 'status-pill--completed' },
    cancelled: { label: 'Pesanan Dibatalkan', step: 0, class: 'status-pill--cancelled' },
};

const STEP_LABELS = [
    { num: 1, title: 'Pesanan Dibuat', desc: 'Menunggu proses' },
    { num: 2, title: 'Pembayaran Diterima', desc: 'Terverifikasi' },
    { num: 3, title: 'Sedang Dirangkai', desc: 'Oleh Florist Ahli' },
    { num: 4, title: 'Pengiriman Kurir', desc: 'Menuju Lokasi' },
    { num: 5, title: 'Pesanan Tiba', desc: 'Selesai & Diterima' },
];

function formatRupiah(amount) {
    return 'Rp ' + Number(amount).toLocaleString('id-ID');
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

export default function TrackOrder({ userOrders = [], initialSearchedOrder = null, initialCode = '' }) {
    const { auth } = usePage().props;
    const isAuth = !!auth?.user;
    const currentUser = auth?.user;

    const [orderCode, setOrderCode] = useState(initialCode);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [searchedOrder, setSearchedOrder] = useState(initialSearchedOrder);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        const codeToSearch = orderCode.trim();
        if (!codeToSearch) return;

        setLoading(true);
        setErrorMessage('');

        try {
            const res = await fetch(`/api/track-order?code=${encodeURIComponent(codeToSearch)}`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
            });

            const data = await res.json();
            if (data.success && data.order) {
                setSearchedOrder(data.order);
                setErrorMessage('');
            } else {
                setSearchedOrder(null);
                setErrorMessage(data.message || 'Pesanan tidak ditemukan.');
            }
        } catch (err) {
            setSearchedOrder(null);
            setErrorMessage('Terjadi kesalahan saat mencari pesanan. Silakan coba beberapa saat lagi.');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickCode = (code) => {
        setOrderCode(code);
        setTimeout(() => handleSearch(null), 0);
    };

    // Tab counts
    const allCount = userOrders.length;
    const processingCount = userOrders.filter((ord) => ['pending', 'paid', 'processing', 'shipped'].includes(ord.status)).length;
    const completedCount = userOrders.filter((ord) => ord.status === 'completed').length;

    const filteredOrders = userOrders.filter((ord) => {
        if (activeTab === 'processing') return ['pending', 'paid', 'processing', 'shipped'].includes(ord.status);
        if (activeTab === 'completed') return ord.status === 'completed';
        return true;
    });

    return (
        <div className="track-page">
            <Head title="Track Order & Pesanan - FloristGo" />
            <Navbar isAuth={isAuth} user={currentUser} />

 {/* Dark Header Banner */}
            <section className="track-hero">
                <div className="container">
                    <h1 className="track-title">
                        {isAuth ? `Track Order` : 'Track Order'}
                    </h1>
                    <p className="track-subtitle">
                        {isAuth
                            ? `Pantau semua pesanan Anda, ${currentUser?.name || 'Pelanggan'}`
                            : 'Masukkan ID pesanan dan nomor telepon Anda'}
                    </p>
                </div>
            </section>

 {/* Main Content */}
            <main className="track-main">
                <div className="container">

 {/* Search Card */}
                    <div className="track-form-card">
                        <form onSubmit={handleSearch}>
                            <div className="track-form-field">
                                <label className="track-form-label">ID PESANAN</label>
                                <div className="track-form-input-wrap">
                                    <img src="/images/icons/order-id.png" alt="ID Pesanan" className="track-form-icon" />
                                    <input
                                        type="text"
                                        className="track-form-input"
                                        placeholder="FLG-2026-..."
                                        value={orderCode}
                                        onChange={(e) => setOrderCode(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="track-form-field">
                                <label className="track-form-label">NOMOR TELEPON</label>
                                <div className="track-form-input-wrap">
                                    <img src="/images/icons/phone.png" alt="Nomor Telepon" className="track-form-icon" />
                                    <input
                                        type="tel"
                                        className="track-form-input"
                                        placeholder="08123456789"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button type="submit" className="track-find-btn" disabled={loading}>
                                <img src="/images/icons/search.png" alt="Cari" className="track-find-btn-icon" />
                                {loading ? 'Mencari...' : 'Cari Pesanan'}
                            </button>
                        </form>
                    </div>

 {/* Error */}
                    {errorMessage && (
                        <div className="track-alert-error">
                            <span className="track-alert-icon">⚠️</span>
                            <div>
                                <p className="track-alert-title">{errorMessage}</p>
                                <p className="track-alert-sub">
                                    Pastikan kode pesanan sudah sesuai, atau hubungi admin via WhatsApp Sari Florist.
                                </p>
                            </div>
                        </div>
                    )}

 {/* Searched Order Result */}
                    {searchedOrder && (
                        <div className="track-search-result-box">
                            <div className="track-search-result-header">
                                <div className="track-search-result-tag">
                                    <img src="/images/icons/order-id.png" alt="ID Pesanan" className="track-tag-icon" />
                                    <span>Hasil Pelacakan: <strong>{searchedOrder.order_number}</strong></span>
                                </div>
                                <button
                                    type="button"
                                    className="track-close-result-btn"
                                    onClick={() => setSearchedOrder(null)}
                                >
                                    ✕ Tutup
                                </button>
                            </div>
                            <OrderCard order={searchedOrder} />
                        </div>
                    )}

 {/* Logged-in User Order History */}
                    {isAuth ? (
                        <div className="track-history-section">
                            <div className="track-history-header">
                                <div className="track-history-title-wrap">
                                    <div className="track-history-icon-badge">
                                        <img src="/images/icons/order-history.png" alt="Riwayat Pesanan" className="track-history-badge-img" />
                                    </div>
                                    <div>
                                        <h2 className="track-history-title">Riwayat Pesanan Anda</h2>
                                        <p className="track-history-sub">
                                            Pesanan yang terhubung ke akun <strong>{currentUser?.name || currentUser?.email}</strong>
                                        </p>
                                    </div>
                                </div>

                                <div className="track-tabs">
                                    <button type="button" className={`track-tab-btn ${activeTab === 'all' ? 'track-tab-btn--active' : ''}`} onClick={() => setActiveTab('all')}>
                                        Semua <span className="track-tab-count">{allCount}</span>
                                    </button>
                                    <button type="button" className={`track-tab-btn ${activeTab === 'processing' ? 'track-tab-btn--active' : ''}`} onClick={() => setActiveTab('processing')}>
                                        Diproses <span className="track-tab-count">{processingCount}</span>
                                    </button>
                                    <button type="button" className={`track-tab-btn ${activeTab === 'completed' ? 'track-tab-btn--active' : ''}`} onClick={() => setActiveTab('completed')}>
                                        Selesai <span className="track-tab-count">{completedCount}</span>
                                    </button>
                                </div>
                            </div>

                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((ord) => <OrderCard key={ord.id} order={ord} />)
                            ) : (
                                <div className="track-empty-state">
                                    <div className="track-empty-icon-wrap">
                                        <img src="/images/icons/empty-order.png" alt="Pesanan Kosong" className="track-empty-img" />
                                    </div>
                                    <h3 className="track-empty-title">
                                        {activeTab === 'all' ? 'Belum Ada Riwayat Pesanan'
                                            : activeTab === 'processing' ? 'Tidak Ada Pesanan yang Sedang Diproses'
                                                : 'Belum Ada Pesanan yang Selesai'}
                                    </h3>
                                    <p className="track-empty-desc">
                                        {activeTab === 'all'
                                            ? 'Anda belum memiliki riwayat pesanan di akun ini.'
                                            : 'Tidak ada pesanan pada status ini saat ini.'}
                                    </p>
                                    <div className="track-empty-actions">
                                        <a href="/shop" className="track-btn-primary">Jelajahi Shop Bunga</a>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Guest: empty state below the form */
                        !searchedOrder && (
                            <div className="track-empty-state">
                                <div className="track-empty-icon-wrap">
                                    <img src="/images/icons/empty-order.png" alt="Lacak Pesanan" className="track-empty-img" />
                                </div>
                                <h3 className="track-empty-title">Lacak Pesanan Anda</h3>
                                <p className="track-empty-desc">
                                    Masukkan kode pesanan dan nomor telepon di atas untuk melihat status pengiriman bunga Anda.
                                </p>
                                <div className="track-empty-actions">
                                    <a href="/shop" className="track-btn-primary">Lihat Shop Bunga</a>
                                </div>

                                {/* Login nudge */}
                                <div className="track-login-banner">
                                    <div>
                                        <h3>Sudah punya akun FloristGo?</h3>
                                        <p>Masuk untuk langsung melihat semua riwayat pesanan Anda tanpa perlu kode.</p>
                                    </div>
                                    <a href="/login" className="track-login-btn">
                                        <img src="/images/icons/login.png" alt="Masuk" className="track-login-btn-icon" />
                                        <span>Masuk ke Akun</span>
                                    </a>
                                </div>
                            </div>
                        )
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

/**
 * Reusable Order Card with visual stepper and details
 */
function OrderCard({ order }) {
    const statusInfo = STATUS_MAP[order.status] || {
        label: order.status,
        step: 1,
        class: 'status-pill--pending',
    };

    const currentStep = statusInfo.step;

    return (
        <div className="track-order-card">
            {/* Header */}
            <div className="track-order-header">
                <div className="track-order-title-group">
                    <h2>
                        <span>Kode Pesanan:</span>
                        <strong style={{ color: '#e91e63' }}>{order.order_number}</strong>
                    </h2>
                    <p className="track-order-date">
                        Waktu Pemesanan: {formatDate(order.created_at)}
                    </p>
                </div>

                <div className={`status-pill ${statusInfo.class}`}>
                    <span className="status-dot" />
                    <span>{statusInfo.label}</span>
                </div>
            </div>

            {/* Stepper Progress Bar */}
            {order.status !== 'cancelled' && (
                <div className="track-stepper-wrap">
                    <div className="track-stepper">
                        <div className="track-stepper-line">
                            <div
                                className="track-stepper-line-fill"
                                style={{
                                    width: `${Math.max(0, Math.min(100, ((currentStep - 1) / (STEP_LABELS.length - 1)) * 100))}%`
                                }}
                            />
                        </div>

                        {STEP_LABELS.map((step) => {
                            const isDone = currentStep > step.num;
                            const isActive = currentStep === step.num;
                            const itemClass = isDone
                                ? 'track-step-item track-step-item--done'
                                : isActive
                                    ? 'track-step-item track-step-item--active'
                                    : 'track-step-item';

                            return (
                                <div key={step.num} className={itemClass}>
                                    <div className="track-step-icon">
                                        {isDone ? (
                                            <img src="/images/icons/check.png" alt="Selesai" className="track-step-check-img" />
                                        ) : (
                                            step.num
                                        )}
                                    </div>
                                    <span className="track-step-label">{step.title}</span>
                                    <span className="track-step-desc">{step.desc}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Details Content */}
            <div className="track-order-details">
                {/* Items List */}
                <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#374151', marginBottom: '14px' }}>
                        Daftar Produk Bunga ({order.items?.length || 0} Item)
                    </h3>
                    <div className="track-items-list">
                        {order.items && order.items.length > 0 ? (
                            order.items.map((item) => (
                                <div key={item.id} className="track-item-row">
                                    <img
                                        src={item.product?.img || '/images/products/classic-mawar.jpg'}
                                        alt={item.product?.name || 'Produk Florist'}
                                        className="track-item-img"
                                        onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                                    />
                                    <div className="track-item-info">
                                        <div className="track-item-name">{item.product?.name || 'Rangkaian Bunga Segar'}</div>
                                        <div className="track-item-meta">{item.quantity} x {formatRupiah(item.price)}</div>
                                    </div>
                                    <div className="track-item-price">{formatRupiah(item.subtotal)}</div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#9ca3af', fontSize: '0.88rem' }}>Detail produk tidak tersedia.</p>
                        )}
                    </div>
                </div>

                {/* Delivery & Customer Info */}
                <div className="track-info-side">
                    <div className="track-info-block">
                        <h4>Informasi Penerima</h4>
                        <p><strong>{order.customer_name}</strong></p>
                        <p>{order.customer_phone}</p>
                        <p style={{ color: '#6b7280', fontSize: '0.82rem' }}>{order.customer_email}</p>
                    </div>

                    <div className="track-info-block">
                        <h4>Alamat Pengiriman</h4>
                        <p>{order.shipping_address}</p>
                    </div>

                    {order.notes && (
                        <div className="track-info-block">
                            <h4>Catatan Pesanan / Kartu Ucapan</h4>
                            <p style={{ fontStyle: 'italic', color: '#be185d' }}>"{order.notes}"</p>
                        </div>
                    )}

                    <div className="track-total-box">
                        <span className="track-total-label">Total Pembayaran:</span>
                        <span className="track-total-val">{formatRupiah(order.total_price)}</span>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="track-order-footer">
                <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                    Butuh perubahan jadwal atau ucapan? Hubungi tim kami langsung.
                </span>
                <a
                    href={`https://wa.me/6281234567890?text=Halo%20FloristGo,%20saya%20ingin%20menanyakan%20status%20pesanan%20dengan%20kode%20${order.order_number}`}
                    target="_blank"
                    rel="noreferrer"
                    className="track-contact-btn"
                >
                    <img src="/images/icons/logowa.jpg" alt="WhatsApp" className="track-contact-wa-icon" />
                    <span>Hubungi CS WhatsApp</span>
                </a>
            </div>
        </div>
    );
}
