import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import QrisCountdownTimer from '../../Components/Common/QrisCountdownTimer';
import DynamicQrisCard from '../../Components/Common/DynamicQrisCard';
import '../../../css/common/App.css';
import '../../../css/common/Navbar.css';
import '../../../css/common/Footer.css';
import '../../../css/user/TrackOrderUser.css';

// Data rekening resmi FloristGo
const BANK_DETAILS = {
    bca: { name: 'Bank BCA', accountNumber: '1393656526', holder: "SARI'AH" },
    mandiri: { name: 'Bank Mandiri', accountNumber: '1370029384712', holder: 'PT FloristGo Indonesia' },
    bri: { name: 'Bank BRI', accountNumber: '034101002349501', holder: 'PT FloristGo Indonesia' },
    seabank: { name: 'SeaBank', accountNumber: '901239847102', holder: 'PT FloristGo Indonesia' },
    cimbniaga: { name: 'Bank CIMB Niaga', accountNumber: '708912345600', holder: 'PT FloristGo Indonesia' },
};

function getBankDetails(bankKey) {
    const key = (bankKey || 'bca').toLowerCase().trim();
    return BANK_DETAILS[key] || BANK_DETAILS.bca;
}

// Deteksi metode bayar
function getOrderPaymentMethod(ord) {
    if (!ord) return 'qris';
    const raw = (ord.payment_method || '').toLowerCase();
    if (raw === 'cod' || raw.includes('cod')) return 'cod';
    if (raw.startsWith('bank_') || raw === 'bank_transfer') return 'bank_transfer';
    if (raw === 'qris') return 'qris';

    // Fallback catatan internal
    const notes = (ord.notes || '').toUpperCase();
    if (notes.includes('[METODE PEMBAYARAN: COD]') || notes.includes('PEMBAYARAN: COD')) return 'cod';
    if (notes.includes('[METODE PEMBAYARAN: BANK_') || notes.includes('BANK_TRANSFER')) return 'bank_transfer';
    return 'qris';
}

function getOrderSelectedBank(ord) {
    if (!ord) return 'bca';
    if (ord.selected_bank) return ord.selected_bank.toLowerCase();
    const rawMethod = (ord.payment_method || '').toLowerCase();
    if (rawMethod.startsWith('bank_')) {
        return rawMethod.replace('bank_', '');
    }
    const notes = ord.notes || '';
    const match = notes.match(/\[Metode Pembayaran:\s*BANK_([A-Za-z0-9]+)\]/i);
    return match ? match[1].toLowerCase() : 'bca';
}

function parseCustomerNotes(rawNotes) {
    if (!rawNotes) return null;
    let cleaned = rawNotes
        .replace(/\[Metode Pembayaran:[^\]]*\]/gi, '')
        .replace(/\[Bank:[^\]]*\]/gi, '')
        .replace(/\[Estimasi Pengiriman:[^\]]*\]/gi, '')
        .replace(/\[Pengiriman:[^\]]*\]/gi, '')
        .replace(/\[MidtransQR:[^\]]*\]/gi, '')
        .replace(/\[MidtransQRUrl:[^\]]*\]/gi, '')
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

// Cek expiry 24 jam
function isOrderExpired(ord) {
    if (!ord) return false;
    if (ord.status === 'cancelled') return ord.isExpired || false;
    if (ord.status !== 'pending') return false;

    // Abaikan expiry untuk COD
    if (getOrderPaymentMethod(ord) === 'cod') return false;

    if (ord.created_at) {
        const expiry = new Date(ord.created_at).getTime() + 24 * 60 * 60 * 1000;
        return Date.now() >= expiry;
    }
    const storageKey = `floristgo_qris_expiry_${ord.order_number || 'temp'}`;
    const stored = localStorage.getItem(storageKey);
    if (stored && !isNaN(parseInt(stored, 10))) {
        return Date.now() >= parseInt(stored, 10);
    }
    return false;
}

const STATUS_MAP = {
    pending: { label: 'Pesanan Dibuat', step: 1, class: 'status-pill--pending' },
    paid: { label: 'Pesanan Dibuat', step: 1, class: 'status-pill--paid' },
    processing: { label: 'Dirangkai', step: 2, class: 'status-pill--processing' },
    shipped: { label: 'Dikirim', step: 3, class: 'status-pill--shipped' },
    completed: { label: 'Diterima', step: 4, class: 'status-pill--completed' },
    cancelled: { label: 'Pesanan Dibatalkan', step: 0, class: 'status-pill--cancelled' },
};

const COD_STATUS_MAP = {
    pending: { label: 'Pesanan Dibuat (COD)', step: 1, class: 'status-pill--cod' },
    paid: { label: 'Pesanan Dibuat (COD)', step: 1, class: 'status-pill--cod' },
    processing: { label: 'Dirangkai', step: 2, class: 'status-pill--processing' },
    shipped: { label: 'Dikirim', step: 3, class: 'status-pill--shipped' },
    completed: { label: 'Diterima & Lunas', step: 4, class: 'status-pill--completed' },
    cancelled: { label: 'Pesanan Dibatalkan', step: 0, class: 'status-pill--cancelled' },
};

// 4 Tahap Utama Pesanan FloristGo
const ORDER_STEPS = [
    { num: 1, title: 'Pesanan Dibuat', desc: 'Menunggu konfirmasi' },
    { num: 2, title: 'Dirangkai', desc: 'Oleh Tim Sari Florist' },
    { num: 3, title: 'Dikirim', desc: 'Dalam perjalanan' },
    { num: 4, title: 'Selesai', desc: 'Pesanan diterima' },
];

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

export default function TrackOrder({ userOrders = [], initialSearchedOrder = null, initialCode = '' }) {
    const { auth } = usePage().props;
    const isAuth = !!auth?.user;
    const currentUser = auth?.user;

    const [orderCode, setOrderCode] = useState(initialCode);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [searchedOrder, setSearchedOrder] = useState(initialSearchedOrder);
    const [ordersList, setOrdersList] = useState(userOrders);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [payingOrderNumber, setPayingOrderNumber] = useState(null);
    const [cancellingOrderNumber, setCancellingOrderNumber] = useState(null);
    const [receivingOrderNumber, setReceivingOrderNumber] = useState(null);
    const [deletingOrderNumber, setDeletingOrderNumber] = useState(null);
    const [paySuccessMsg, setPaySuccessMsg] = useState(null);

    // Auto-dismiss notifikasi 3 detik
    useEffect(() => {
        if (paySuccessMsg) {
            const timer = setTimeout(() => setPaySuccessMsg(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [paySuccessMsg]);

    useEffect(() => {
        if (errorMessage) {
            const timer = setTimeout(() => setErrorMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [errorMessage]);

    // Auto-polling status pending setiap 8 detik
    useEffect(() => {
        const hasPending = (searchedOrder && searchedOrder.status === 'pending') ||
                           ordersList.some((o) => o.status === 'pending');
        if (!hasPending) return;

        const interval = setInterval(async () => {
            // Polling pesanan yang sedang dicari
            if (searchedOrder && searchedOrder.status === 'pending') {
                try {
                    const res = await fetch(`/api/track-order?code=${encodeURIComponent(searchedOrder.order_number)}`, {
                        headers: { 'Accept': 'application/json' },
                    });
                    const data = await res.json();
                    if (data.success && data.order && data.order.status !== searchedOrder.status) {
                        setSearchedOrder(data.order);
                        setOrdersList((prev) =>
                            prev.map((o) => (o.order_number === data.order.order_number ? data.order : o))
                        );
                    }
                } catch (e) {
                    // Ignore silent network failure
                }
            }

            // Polling pesanan pada riwayat user terdaftar
            const pendingList = ordersList.filter((o) => o.status === 'pending');
            for (const po of pendingList) {
                try {
                    const res = await fetch(`/api/track-order?code=${encodeURIComponent(po.order_number)}`, {
                        headers: { 'Accept': 'application/json' },
                    });
                    const data = await res.json();
                    if (data.success && data.order && data.order.status !== po.status) {
                        setOrdersList((prev) =>
                            prev.map((o) => (o.order_number === data.order.order_number ? data.order : o))
                        );
                        if (searchedOrder && searchedOrder.order_number === data.order.order_number) {
                            setSearchedOrder(data.order);
                        }
                    }
                } catch (e) {
                    // Ignore
                }
            }
        }, 8000);

        return () => clearInterval(interval);
    }, [searchedOrder, ordersList]);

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

    const handlePayOrder = async (targetOrderNumber) => {
        if (!targetOrderNumber || payingOrderNumber) return;
        setPayingOrderNumber(targetOrderNumber);
        setPaySuccessMsg(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/orders/pay', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ order_number: targetOrderNumber }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.order) {
                const updated = data.order;
                // Perbarui daftar pesanan lokal
                setOrdersList((prev) =>
                    prev.map((ord) => (ord.order_number === updated.order_number ? updated : ord))
                );
                // Perbarui data pesanan yang dicari
                if (searchedOrder && searchedOrder.order_number === updated.order_number) {
                    setSearchedOrder(updated);
                }
                setPaySuccessMsg(`Pembayaran untuk pesanan ${updated.order_number} berhasil diverifikasi! Pesanan langsung masuk ke tahap perangkaian.`);
            } else {
                alert(data.message || 'Gagal memproses verifikasi pembayaran. Silakan coba lagi.');
            }
        } catch (err) {
            alert('Terjadi kesalahan koneksi saat memproses pembayaran.');
        } finally {
            setPayingOrderNumber(null);
        }
    };

    const handleCancelOrder = async (targetOrderNumber) => {
        if (!targetOrderNumber || cancellingOrderNumber) return;

        const confirmCancel = window.confirm(
            `Apakah Anda yakin ingin membatalkan pesanan ${targetOrderNumber}?\n\nPesanan yang dibatalkan tidak akan diproses lebih lanjut.`
        );
        if (!confirmCancel) return;

        setCancellingOrderNumber(targetOrderNumber);
        setPaySuccessMsg(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/orders/cancel', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ order_number: targetOrderNumber }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.order) {
                const updated = data.order;
                setOrdersList((prev) =>
                    prev.map((ord) => (ord.order_number === updated.order_number ? updated : ord))
                );
                if (searchedOrder && searchedOrder.order_number === updated.order_number) {
                    setSearchedOrder(updated);
                }
                setPaySuccessMsg(`Pesanan ${updated.order_number} telah berhasil dibatalkan.`);
            } else {
                alert(data.message || 'Gagal membatalkan pesanan.');
            }
        } catch (err) {
            alert('Terjadi kesalahan saat membatalkan pesanan.');
        } finally {
            setCancellingOrderNumber(null);
        }
    };

    const handleReceiveOrder = async (targetOrderNumber) => {
        if (!targetOrderNumber || receivingOrderNumber) return;

        const confirmReceive = window.confirm(
            `Konfirmasi bahwa Anda telah menerima pesanan ${targetOrderNumber}?\n\nStatus pesanan akan diselesaikan.`
        );
        if (!confirmReceive) return;

        setReceivingOrderNumber(targetOrderNumber);
        setPaySuccessMsg(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/orders/receive', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ order_number: targetOrderNumber }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.order) {
                const updated = data.order;
                setOrdersList((prev) =>
                    prev.map((ord) => (ord.order_number === updated.order_number ? updated : ord))
                );
                if (searchedOrder && searchedOrder.order_number === updated.order_number) {
                    setSearchedOrder(updated);
                }
                setPaySuccessMsg(`Terima kasih! Pesanan ${updated.order_number} telah Anda konfirmasi diterima.`);
            } else {
                alert(data.message || 'Gagal mengonfirmasi pesanan diterima.');
            }
        } catch (err) {
            alert('Terjadi kesalahan koneksi saat mengonfirmasi pesanan.');
        } finally {
            setReceivingOrderNumber(null);
        }
    };

    const handleDeleteOrder = async (targetOrderNumber) => {
        if (!targetOrderNumber || deletingOrderNumber) return;

        const confirmDelete = window.confirm(
            `Apakah Anda yakin ingin menghapus data riwayat pesanan ${targetOrderNumber} yang dibatalkan ini?`
        );
        if (!confirmDelete) return;

        setDeletingOrderNumber(targetOrderNumber);
        setPaySuccessMsg(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/orders/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ order_number: targetOrderNumber }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setOrdersList((prev) => prev.filter((ord) => ord.order_number !== targetOrderNumber));
                if (searchedOrder && searchedOrder.order_number === targetOrderNumber) {
                    setSearchedOrder(null);
                }
                setPaySuccessMsg(`Data riwayat pesanan ${targetOrderNumber} berhasil dihapus.`);
            } else {
                alert(data.message || 'Gagal menghapus data pesanan.');
            }
        } catch (err) {
            alert('Terjadi kesalahan koneksi saat menghapus pesanan.');
        } finally {
            setDeletingOrderNumber(null);
        }
    };

    const handleReviewSuccess = (orderNumber, newReviews) => {
        setPaySuccessMsg('Terima kasih! Ulasan & rating produk berhasil disimpan.');
        setSearchedOrder((prev) => {
            if (prev && prev.order_number === orderNumber) {
                return { ...prev, reviews: newReviews };
            }
            return prev;
        });
        setOrdersList((prev) =>
            prev.map((ord) => (ord.order_number === orderNumber ? { ...ord, reviews: newReviews } : ord))
        );
    };

    // Auto-cancel setelah 24 jam
    const autoCancelledRef = useRef(new Set());
    const handleAutoCancelExpired = async (targetOrderNumber) => {
        if (!targetOrderNumber || autoCancelledRef.current.has(targetOrderNumber)) return;
        autoCancelledRef.current.add(targetOrderNumber);

        // Update state lokal
        setOrdersList((prev) =>
            prev.map((ord) => (ord.order_number === targetOrderNumber ? { ...ord, status: 'cancelled', isExpired: true } : ord))
        );
        if (searchedOrder && searchedOrder.order_number === targetOrderNumber) {
            setSearchedOrder((prev) => ({ ...prev, status: 'cancelled', isExpired: true }));
        }

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/orders/cancel', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ order_number: targetOrderNumber }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.order) {
                const updated = { ...data.order, isExpired: true };
                setOrdersList((prev) =>
                    prev.map((ord) => (ord.order_number === updated.order_number ? updated : ord))
                );
                if (searchedOrder && searchedOrder.order_number === updated.order_number) {
                    setSearchedOrder(updated);
                }
            }
        } catch (err) {
            console.error('Gagal membatalkan pesanan kedaluwarsa secara otomatis:', err);
        }
    };

    // Auto-cancel pesanan expired
    useEffect(() => {
        ordersList.forEach((ord) => {
            if (isOrderExpired(ord)) {
                handleAutoCancelExpired(ord.order_number);
            }
        });
        if (searchedOrder && isOrderExpired(searchedOrder)) {
            handleAutoCancelExpired(searchedOrder.order_number);
        }
    }, [ordersList, searchedOrder]);

    // Hitung item per tab
    const allCount = ordersList.length;
    const unpaidCount = ordersList.filter((ord) => ord.status === 'pending' && !isOrderExpired(ord)).length;
    const processingCount = ordersList.filter((ord) => ['paid', 'processing', 'shipped'].includes(ord.status)).length;
    const completedCount = ordersList.filter((ord) => ord.status === 'completed').length;
    const cancelledCount = ordersList.filter((ord) => ord.status === 'cancelled' || isOrderExpired(ord)).length;

    const filteredOrders = ordersList.filter((ord) => {
        const expired = isOrderExpired(ord);
        const effectiveStatus = expired ? 'cancelled' : ord.status;
        if (activeTab === 'unpaid') return effectiveStatus === 'pending';
        if (activeTab === 'processing') return ['paid', 'processing', 'shipped'].includes(effectiveStatus);
        if (activeTab === 'completed') return effectiveStatus === 'completed';
        if (activeTab === 'cancelled') return effectiveStatus === 'cancelled';
        return true;
    });

    return (
        <div className="track-page">
            <Head title="Track Order & Pesanan - FloristGo" />
            <Navbar isAuth={isAuth} user={currentUser} />

            {/* Header halaman */}
            <section className="track-hero">
                <div className="container">
                    <h1 className="track-title">
                        {isAuth ? `Track Order` : 'Track Order'}
                    </h1>
                    <p className="track-subtitle">
                        {isAuth
                            ? `Pantau pesanan, lanjutkan pembayaran, atau batalkan pesanan Anda, ${currentUser?.name || 'Pelanggan'}`
                            : 'Masukkan ID pesanan dan nomor telepon Anda'}
                    </p>
                </div>
            </section>

            {/* Konten utama */}
            <main className="track-main">
                <div className="container">

                    {/* Form pelacakan */}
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

                    {/* Notifikasi error */}
                    {errorMessage && (
                        <div className="track-alert-error">
                            <span className="track-alert-icon">⚠️</span>
                            <div>
                                <p className="track-alert-title">{errorMessage}</p>
                                <p className="track-alert-sub">
                                    Pastikan kode pesanan sudah sesuai, atau hubungi admin via WhatsApp FloristGo.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Notifikasi status */}
                    {paySuccessMsg && (
                        <div className="track-alert-success">
                            <div className="track-alert-success-icon">🔔</div>
                            <div className="track-alert-success-text">
                                <strong>Pemberitahuan Status Pesanan</strong>
                                <p>{paySuccessMsg}</p>
                            </div>
                            <button
                                type="button"
                                className="track-alert-close-btn"
                                onClick={() => setPaySuccessMsg(null)}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Hasil pencarian */}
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
                            <OrderCard
                                order={searchedOrder}
                                onPayOrder={handlePayOrder}
                                isPaying={payingOrderNumber === searchedOrder.order_number}
                                onCancelOrder={handleCancelOrder}
                                isCancelling={cancellingOrderNumber === searchedOrder.order_number}
                                onAutoCancelExpired={handleAutoCancelExpired}
                                onReceiveOrder={handleReceiveOrder}
                                isReceiving={receivingOrderNumber === searchedOrder.order_number}
                                onDeleteOrder={handleDeleteOrder}
                                isDeleting={deletingOrderNumber === searchedOrder.order_number}
                                onReviewSuccess={handleReviewSuccess}
                            />
                        </div>
                    )}

                    {/* Riwayat pesanan */}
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
                                    <button
                                        type="button"
                                        className={`track-tab-btn ${activeTab === 'all' ? 'track-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('all')}
                                    >
                                        Semua <span className="track-tab-count">{allCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`track-tab-btn ${activeTab === 'unpaid' ? 'track-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('unpaid')}
                                    >
                                        Pesanan Dibuat <span className="track-tab-count track-tab-count--unpaid">{unpaidCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`track-tab-btn ${activeTab === 'processing' ? 'track-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('processing')}
                                    >
                                        Dirangkai &amp; Dikirim <span className="track-tab-count">{processingCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`track-tab-btn ${activeTab === 'completed' ? 'track-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('completed')}
                                    >
                                        Diterima <span className="track-tab-count">{completedCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`track-tab-btn ${activeTab === 'cancelled' ? 'track-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('cancelled')}
                                    >
                                        Dibatalkan <span className="track-tab-count track-tab-count--cancelled">{cancelledCount}</span>
                                    </button>
                                </div>
                            </div>

                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((ord) => (
                                    <OrderCard
                                        key={ord.id}
                                        order={ord}
                                        onPayOrder={handlePayOrder}
                                        isPaying={payingOrderNumber === ord.order_number}
                                        onCancelOrder={handleCancelOrder}
                                        isCancelling={cancellingOrderNumber === ord.order_number}
                                        onAutoCancelExpired={handleAutoCancelExpired}
                                        onReceiveOrder={handleReceiveOrder}
                                        isReceiving={receivingOrderNumber === ord.order_number}
                                        onDeleteOrder={handleDeleteOrder}
                                        isDeleting={deletingOrderNumber === ord.order_number}
                                        onReviewSuccess={handleReviewSuccess}
                                    />
                                ))
                            ) : (
                                <div className="track-empty-state">
                                    <div className="track-empty-icon-wrap">
                                        <img src="/images/icons/empty-order.png" alt="Pesanan Kosong" className="track-empty-img" />
                                    </div>
                                    <h3 className="track-empty-title">
                                        {activeTab === 'all'
                                            ? 'Belum Ada Riwayat Pesanan'
                                            : activeTab === 'unpaid'
                                                ? 'Tidak Ada Tagihan Belum Dibayar'
                                                : activeTab === 'processing'
                                                    ? 'Tidak Ada Pesanan yang Sedang Diproses'
                                                    : activeTab === 'completed'
                                                        ? 'Belum Ada Pesanan yang Selesai'
                                                        : 'Tidak Ada Pesanan yang Dibatalkan'}
                                    </h3>
                                    <p className="track-empty-desc">
                                        {activeTab === 'all'
                                            ? 'Anda belum memiliki riwayat pesanan di akun ini.'
                                            : activeTab === 'unpaid'
                                                ? 'Semua pesanan Anda telah dibayar atau diproses oleh tim Sari Florist.'
                                                : activeTab === 'cancelled'
                                                    ? 'Tidak ada pesanan yang dibatalkan pada akun Anda.'
                                                    : 'Tidak ada pesanan pada status ini saat ini.'}
                                    </p>
                                    <div className="track-empty-actions">
                                        <a href="/shop" className="track-btn-primary">Jelajahi Shop Bunga</a>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Tampilan jika belum ada pesanan dicari */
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

                                {/* Ajakan login */}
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

const STAR_LABELS = {
    1: 'Sangat Kurang',
    2: 'Kurang Puas',
    3: 'Cukup Baik',
    4: 'Bagus & Puas',
    5: 'Sempurna & Sangat Puas!',
};

function OrderReviewItem({ item, order, initialReview, onSaveReview }) {
    const [isEditing, setIsEditing] = useState(!initialReview);
    const [rating, setRating] = useState(initialReview?.rating || 5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState(initialReview?.comment || '');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const activeRating = hoverRating || rating;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrorMsg('');

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({
                    order_number: order.order_number,
                    product_id: item.product_id,
                    rating,
                    comment,
                }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                onSaveReview(data.review, data.order_reviews);
                setIsEditing(false);
            } else {
                setErrorMsg(data.message || 'Gagal menyimpan ulasan.');
            }
        } catch (err) {
            setErrorMsg('Terjadi kesalahan jaringan.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="track-review-card">
            <div className="track-review-prod-header">
                <img
                    src={item.product?.img || '/images/products/classic-mawar.jpg'}
                    alt={item.product?.name || 'Produk Florist'}
                    className="track-review-prod-img"
                    onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                />
                <div className="track-review-prod-info">
                    <div className="track-review-prod-name">{item.product?.name || 'Rangkaian Bunga'}</div>
                    <div className="track-review-prod-cat">{item.quantity} tangkai/paket • {formatRupiah(item.price)}</div>
                </div>
            </div>

            {initialReview && !isEditing ? (
                <div className="track-review-saved-box">
                    <div className="track-review-saved-top">
                        <div className="track-review-saved-stars">
                            {'★'.repeat(initialReview.rating)}
                            {'☆'.repeat(5 - initialReview.rating)}
                            <span className="track-review-rating-num">
                                ({initialReview.rating}/5)
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="track-review-btn-edit"
                        >
                            Ubah Penilaian
                        </button>
                    </div>
                    {initialReview.comment ? (
                        <p className="track-review-saved-comment">"{initialReview.comment}"</p>
                    ) : (
                        <p className="track-review-no-comment">Tidak ada komentar tertulis.</p>
                    )}
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="track-review-rating-row">
                        <span className="track-review-rating-label">Beri Bintang:</span>
                        <div className="track-stars-wrap">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={`track-star-btn ${star <= activeRating ? 'track-star-btn--filled' : ''}`}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setRating(star)}
                                    title={`${star} Bintang`}
                                >
                                    ★
                                </button>
                            ))}
                            <span className="track-star-label">{STAR_LABELS[activeRating] || ''}</span>
                        </div>
                    </div>

                    <div className="track-review-textarea-wrap">
                        <textarea
                            className="track-review-input"
                            placeholder="Bagikan ulasan Anda tentang kualitas kesegaran bunga, kerapian buket, dan pengantaran (opsional)..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            maxLength={1000}
                        />
                    </div>

                    {errorMsg && (
                        <div className="track-review-error">{errorMsg}</div>
                    )}

                    <div className="track-review-actions">
                        {initialReview && (
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="track-review-btn-cancel"
                            >
                                Batal
                            </button>
                        )}
                        <button
                            type="submit"
                            className="track-review-submit-btn"
                            disabled={submitting}
                        >
                            {submitting ? 'Menyimpan...' : 'Kirim Penilaian Produk'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

function OrderReviewSection({ order, onReviewSuccess }) {
    if (!order.items || order.items.length === 0) return null;

    const reviews = order.reviews || [];

    const handleSaveReview = (savedReview, allReviews) => {
        onReviewSuccess?.(order.order_number, allReviews || [savedReview]);
    };

    return (
        <div className="track-review-section">
            <div className="track-review-header">
                <h4 className="track-review-title">
                    <span>Penilaian &amp; Ulasan Kepuasan Produk</span>
                </h4>
                <span className="track-review-badge">
                    Pesanan Telah Selesai
                </span>
            </div>
            <p className="track-review-desc">
                Bantu florist kami untuk terus menjaga kualitas bunga segar dengan memberikan ulasan dan rating pada produk yang telah Anda terima di bawah ini:
            </p>

            <div className="track-review-list">
                {order.items.map((item) => {
                    const existing = reviews.find((r) => r.product_id === item.product_id);
                    return (
                        <OrderReviewItem
                            key={item.id}
                            item={item}
                            order={order}
                            initialReview={existing}
                            onSaveReview={handleSaveReview}
                        />
                    );
                })}
            </div>
        </div>
    );
}

// Komponen Kartu Pesanan
function OrderCard({ order, onPayOrder, isPaying, onCancelOrder, isCancelling, onAutoCancelExpired, onReceiveOrder, isReceiving, onDeleteOrder, isDeleting, onReviewSuccess }) {
    const { auth } = usePage().props;
    const isAdmin = !!(auth?.user && (auth.user.role === 'admin' || auth.user.is_admin));
    const [copied, setCopied] = useState(false);

    const expired = isOrderExpired(order);
    const effectiveStatus = expired ? 'cancelled' : order.status;

    const paymentMethod = getOrderPaymentMethod(order);
    const selectedBank = getOrderSelectedBank(order);

    const statusMapToUse = paymentMethod === 'cod' ? COD_STATUS_MAP : STATUS_MAP;

    const statusInfo = statusMapToUse[effectiveStatus] || {
        label: effectiveStatus,
        step: 1,
        class: 'status-pill--pending',
    };

    const currentStep = statusInfo.step;

    useEffect(() => {
        if (order.status === 'pending' && expired) {
            onAutoCancelExpired?.(order.order_number);
        }
    }, [order.status, expired, order.order_number]);

    const handleCopyAmount = () => {
        const rawAmount = String(order.total_price || 0);
        navigator.clipboard.writeText(rawAmount);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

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

                <div className={`status-pill ${effectiveStatus === 'cancelled' ? 'status-pill--cancelled' : statusInfo.class}`}>
                    <span className="status-dot" />
                    <span>{effectiveStatus === 'cancelled' ? 'Pesanan Dibatalkan' : statusInfo.label}</span>
                </div>
            </div>

            {/* Status pesanan 4 Tahap */}
            {effectiveStatus !== 'cancelled' && (
                <div className="track-stepper-wrap">
                    <div className="track-stepper">
                        <div
                            className="track-stepper-line"
                            style={{
                                left: `${100 / (ORDER_STEPS.length * 2)}%`,
                                right: `${100 / (ORDER_STEPS.length * 2)}%`,
                            }}
                        >
                            <div
                                className="track-stepper-line-fill"
                                style={{
                                    width: `${Math.max(0, Math.min(100, ((currentStep - 1) / (ORDER_STEPS.length - 1)) * 100))}%`
                                }}
                            />
                        </div>

                        {ORDER_STEPS.map((step) => {
                            const isCompletedOrder = effectiveStatus === 'completed';
                            const isDone = isCompletedOrder ? true : currentStep > step.num;
                            const isActive = !isCompletedOrder && currentStep === step.num;
                            const itemClass = isDone
                                ? 'track-step-item track-step-item--done'
                                : isActive
                                    ? 'track-step-item track-step-item--active'
                                    : 'track-step-item';

                            return (
                                <div key={step.num} className={itemClass}>
                                    <div className="track-step-icon">
                                        {isDone ? (
                                            <img src="/images/icons/check-removebg.png" alt="Selesai" className="track-step-check-img" />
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

            {/* Info pembatalan */}
            {effectiveStatus === 'cancelled' && (
                <div className="track-cancelled-callout track-cancelled-callout--expired">
                    <div className="track-cancelled-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>✕</div>
                    <div className="track-cancelled-content">
                        <h4 style={{ color: '#991b1b', margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 800 }}>
                            {expired ? 'Pesanan Dibatalkan Otomatis (Batas Waktu Pembayaran Habis)' : 'Pesanan Dibatalkan'}
                        </h4>
                        <p style={{ margin: 0, color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.5 }}>
                            {expired
                                ? `Batas waktu pembayaran 24 jam untuk pesanan ${order.order_number} telah berakhir. Pesanan otomatis dibatalkan oleh sistem dan kode pembayaran sudah kedaluwarsa.`
                                : `Pesanan ${order.order_number} telah dibatalkan. Jika Anda memiliki pertanyaan atau ingin memesan kembali, silakan hubungi tim CS kami.`
                            }
                        </p>
                        <div style={{ marginTop: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <a
                                href="/shop"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: '#e91e63',
                                    color: '#ffffff',
                                    padding: '9px 18px',
                                    borderRadius: '10px',
                                    textDecoration: 'none',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    boxShadow: '0 4px 12px rgba(233, 30, 99, 0.25)'
                                }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <circle cx="9" cy="21" r="1"></circle>
                                    <circle cx="20" cy="21" r="1"></circle>
                                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                </svg>
                                <span>Pesan Kembali / Belanja Koleksi Baru</span>
                            </a>
                            {onDeleteOrder && (
                                <button
                                    type="button"
                                    onClick={() => onDeleteOrder(order.order_number)}
                                    disabled={isDeleting}
                                    style={{
                                        background: '#ffffff',
                                        color: '#dc2626',
                                        border: '1px solid #fca5a5',
                                        padding: '9px 18px',
                                        borderRadius: '10px',
                                        fontWeight: 600,
                                        fontSize: '0.85rem',
                                        cursor: isDeleting ? 'not-allowed' : 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        boxShadow: '0 2px 6px rgba(220, 38, 38, 0.08)',
                                    }}
                                >
                                    <img src="/images/icons/trash.png" alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                                    <span>{isDeleting ? 'Menghapus...' : 'Hapus Riwayat Pesanan'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Tahap 2: Sedang dirangkai */}
            {order.status === 'processing' && (
                <div className="track-paid-success-callout">
                    <div className="track-paid-success-icon" style={{ background: '#10b981' }}>
                        <img
                            src="/images/icons/loading.png"
                            alt="Sedang Dirangkai"
                            style={{
                                width: '18px',
                                height: '18px',
                                objectFit: 'contain',
                                display: 'block'
                            }}
                        />
                    </div>
                    <div className="track-paid-success-content">
                        <h4>Tahap 2: Bunga Sedang Dirangkai</h4>
                        <p>
                            Rangkaian bunga pesanan <strong>{order.order_number}</strong> telah dikonfirmasi dan sedang dirangkai segar oleh Tim Sari Florist.
                        </p>
                    </div>
                </div>
            )}

            {/* Tahap 3: Dikirim */}
            {order.status === 'shipped' && (
                <div className="track-shipped-callout">
                    <div className="track-shipped-icon" style={{ background: '#10b981' }}>
                        <img src="/images/icons/delivery2.png" alt="Kurir" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                    </div>
                    <div className="track-shipped-content">
                        <h4>Tahap 3: Buket Bunga Sedang Dikirim</h4>
                        <p>
                            Tim Kami sedang dalam perjalanan menuju alamat pengiriman Anda. Jika buket bunga telah tiba dan Anda terima dalam kondisi segar, silakan tekan tombol konfirmasi di bawah ini:
                        </p>
                        <div style={{ marginTop: '14px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button
                                type="button"
                                className="track-btn-received"
                                disabled={isReceiving}
                                onClick={() => onReceiveOrder && onReceiveOrder(order.order_number)}
                            >
                                {isReceiving ? (
                                    <>
                                        <span className="track-pay-spinner" />
                                        <span>Mengonfirmasi...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>✓</span>
                                        <span>Pesanan Diterima</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tahap 4: Pesanan Selesai / Diterima */}
            {order.status === 'completed' && (
                <>
                    <div className="track-paid-success-callout" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', borderLeftColor: '#10b981' }}>
                        <div className="track-paid-success-icon" style={{ background: '#10b981' }}>✓</div>
                        <div className="track-paid-success-content">
                            <h4 style={{ color: '#15803d' }}>Tahap 4: Pesanan Selesai &amp; Diterima</h4>
                            <p style={{ color: '#166534' }}>
                                Buket bunga pesanan <strong>{order.order_number}</strong> telah berhasil diserahkan dan diterima. Terima kasih telah mempercayakan momen spesial Anda kepada FloristGo!
                            </p>
                        </div>
                    </div>

                    {/* Form review */}
                    <OrderReviewSection
                        order={order}
                        onReviewSuccess={onReviewSuccess}
                    />
                </>
            )}

            {/* KONTEN PEMBAYARAN KETIKA PENDING */}
            {/* Opsi COD */}
            {effectiveStatus === 'pending' && paymentMethod === 'cod' && (
                <div className="track-order-pay-section">
                    <div className="track-cod-simple">
                        <div className="track-cod-simple__top">
                            <div className="track-cod-simple__badge">
                                <span>Cash On Delivery (COD)</span>
                            </div>

                            <div className="track-cod-simple__amount">
                                <span className="track-cod-simple__amount-label">Siapkan Uang Pas:</span>
                                <strong className="track-cod-simple__amount-val">{formatRupiah(order.total_price)}</strong>
                                <button
                                    type="button"
                                    className={`track-copy-btn ${copied ? 'track-copy-btn--copied' : ''}`}
                                    onClick={handleCopyAmount}
                                    style={{ marginLeft: '4px' }}
                                >
                                    {copied ? 'Tersalin ✓' : 'Salin'}
                                </button>
                            </div>
                        </div>

                        <div className="track-cod-simple__body">
                            <p className="track-cod-simple__text">
                                Pesanan bunga segar Anda segera diproses florist. Silakan siapkan uang tunai pas kepada kurir saat buket bunga tiba di alamat tujuan.
                            </p>
                            <p className="track-cod-simple__subtext">
                                📞 Tim FloristGo akan menghubungi WhatsApp <strong>{order.customer_phone}</strong> sebelum pengantaran ke lokasi.
                            </p>
                        </div>

                        <div className="track-cod-simple__actions">
                            <a
                                href={`https://wa.me/6283897887135?text=Halo%20FloristGo,%20saya%20ingin%20konfirmasi%20pesanan%20COD%20dengan%20kode%20${order.order_number}%20total%20${formatRupiah(order.total_price)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="track-cod-simple__wa-btn"
                            >
                                <img src="/images/icons/logowa.jpg" alt="WhatsApp" className="track-pay-wa-icon" />
                                <span>Konfirmasi ke WhatsApp CS</span>
                            </a>

                            <button
                                type="button"
                                className="track-cancel-btn--text"
                                disabled={isCancelling}
                                onClick={() => onCancelOrder && onCancelOrder(order.order_number)}
                            >
                                {isCancelling ? 'Membatalkan...' : '✕ Batalkan pesanan ini'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. Opsi Transfer Bank */}
            {effectiveStatus === 'pending' && paymentMethod === 'bank_transfer' && (
                <div className="track-order-pay-section track-order-pay-section--bank">
                    <div className="track-pay-box">
                        <div className="track-pay-header">
                            <div className="track-bank-badge">
                                <span>TRANSFER BANK MANUAL</span>
                            </div>
                            <h3 className="track-pay-title">Transfer Pembayaran ke Rekening FloristGo</h3>
                            <p className="track-pay-desc">
                                Silakan lakukan transfer sesuai nominal pas ke rekening bank resmi FloristGo berikut ini.
                            </p>
                        </div>

                        <div className="track-pay-grid">
                            {/* Kartu Rekening */}
                            <div className="track-qris-card track-bank-account-card">
                                <div className="track-qris-card-top">
                                    <span className="track-qris-logo-text">{getBankDetails(selectedBank).name}</span>
                                    <span className="track-qris-standard">Transfer Bank</span>
                                </div>

                                <div className="track-bank-num-box">
                                    <span className="track-bank-num-label">Nomor Rekening Resmi:</span>
                                    <div className="track-bank-num-val">{getBankDetails(selectedBank).accountNumber}</div>
                                    <span className="track-bank-holder">a.n. {getBankDetails(selectedBank).holder}</span>
                                    <button
                                        type="button"
                                        className={`track-copy-btn ${copied ? 'track-copy-btn--copied' : ''}`}
                                        style={{ marginTop: '8px' }}
                                        onClick={() => {
                                            navigator.clipboard.writeText(getBankDetails(selectedBank).accountNumber);
                                            setCopied(true);
                                            setTimeout(() => setCopied(false), 2000);
                                        }}
                                    >
                                        {copied ? 'Tersalin ✓' : 'Salin Nomor Rekening'}
                                    </button>
                                </div>

                                <div className="track-qris-amount-box">
                                    <span className="track-qris-amount-label">Jumlah Transfer Pas:</span>
                                    <div className="track-qris-amount-row">
                                        <span className="track-qris-amount-val">{formatRupiah(order.total_price)}</span>
                                        <button
                                            type="button"
                                            className={`track-copy-btn ${copied ? 'track-copy-btn--copied' : ''}`}
                                            onClick={handleCopyAmount}
                                        >
                                            {copied ? 'Tersalin ✓' : 'Salin'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Langkah & Tombol */}
                            <div className="track-pay-info-wrap">
                                <div className="track-pay-steps-title">Langkah Pembayaran Transfer:</div>
                                <div className="track-pay-steps">
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">1</span>
                                        <span>Buka aplikasi m-Banking atau kunjungi ATM terdekat.</span>
                                    </div>
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">2</span>
                                        <span>Transfer ke nomor rekening <strong>{getBankDetails(selectedBank).accountNumber}</strong> a.n. <strong>{getBankDetails(selectedBank).holder}</strong>.</span>
                                    </div>
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">3</span>
                                        <span>Pastikan nominal transfer pas sebesar <strong>{formatRupiah(order.total_price)}</strong>.</span>
                                    </div>
                                </div>

                                <div className="track-pay-actions">
                                    {isAdmin && (
                                        <button
                                            type="button"
                                            className="track-pay-submit-btn"
                                            disabled={isPaying}
                                            onClick={() => onPayOrder && onPayOrder(order.order_number)}
                                        >
                                            {isPaying ? (
                                                <>
                                                    <span className="track-pay-spinner" />
                                                    <span>Memverifikasi Pembayaran...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>⚡</span>
                                                    <span>Saya Sudah Transfer / Konfirmasi Pembayaran (Admin)</span>
                                                </>
                                            )}
                                        </button>
                                    )}

                                    <a
                                        href={`https://wa.me/6283897887135?text=Halo%20FloristGo,%20saya%20sudah%20transfer%20bank%20${getBankDetails(selectedBank).name}%20untuk%20pesanan%20${order.order_number}%20sebesar%20${formatRupiah(order.total_price)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="track-pay-wa-btn"
                                    >
                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" className="track-pay-wa-icon" />
                                        <span>Kirim Bukti Transfer via WhatsApp CS</span>
                                    </a>

                                    <div style={{ textAlign: 'center', marginTop: '4px' }}>
                                        <button
                                            type="button"
                                            className="track-cancel-btn--text"
                                            disabled={isCancelling}
                                            onClick={() => onCancelOrder && onCancelOrder(order.order_number)}
                                        >
                                            {isCancelling ? 'Membatalkan pesanan...' : '✕ Batalkan pesanan ini'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Opsi QRIS */}
            {effectiveStatus === 'pending' && paymentMethod === 'qris' && (
                <div className="track-order-pay-section">
                    <div className="track-pay-box">
                        <div className="track-pay-header">
                            <QrisCountdownTimer
                                createdAt={order.created_at}
                                orderNumber={order.order_number}
                                variant="track"
                                onExpire={() => onAutoCancelExpired?.(order.order_number)}
                            />
                            <h3 className="track-pay-title">Selesaikan Pembayaran Pesanan</h3>
                            <p className="track-pay-desc">
                                Scan kode QRIS resmi di bawah ini menggunakan aplikasi m-Banking atau e-Wallet apa saja untuk menyelesaikan transaksi Anda.
                            </p>
                        </div>

                        <div className="track-pay-grid">
                            {/* Kartu barcode QRIS Dinamis */}
                            <DynamicQrisCard
                                orderNumber={order.order_number}
                                amount={order.total_price}
                                orderNotes={order.notes}
                                merchantName="FloristGo"
                                variant="track"
                            />

                            {/* Langkah bayar */}
                            <div className="track-pay-info-wrap">
                                <div className="track-pay-steps-title">Langkah Pembayaran Cepat:</div>
                                <div className="track-pay-steps">
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">1</span>
                                        <span>Buka aplikasi m-Banking (BCA mobile, Livin' Mandiri, BRImo, dll) atau e-Wallet (GoPay, OVO, DANA, ShopeePay).</span>
                                    </div>
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">2</span>
                                        <span>Pilih menu <strong>Scan / Bayar QRIS</strong>, lalu arahkan kamera ke barcode di samping.</span>
                                    </div>
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">3</span>
                                        <span>Pastikan nama merchant penerima <strong>FloristGo</strong> dan nominal <strong>{formatRupiah(order.total_price)}</strong> sudah sesuai pas.</span>
                                    </div>
                                    <div className="track-pay-step-item">
                                        <span className="track-pay-step-num">4</span>
                                        {isAdmin ? (
                                            <span>Setelah bayar, klik tombol <strong>Konfirmasi Pembayaran</strong> di bawah.</span>
                                        ) : (
                                            <span>Setelah berhasil dibayar, status pesanan akan otomatis terverifikasi ke <strong>Dirangkai</strong>.</span>
                                        )}
                                    </div>
                                </div>

                                <div className="track-pay-actions">
                                    {isAdmin && (
                                        <button
                                            type="button"
                                            className="track-pay-submit-btn"
                                            disabled={isPaying}
                                            onClick={() => onPayOrder && onPayOrder(order.order_number)}
                                        >
                                            {isPaying ? (
                                                <>
                                                    <span className="track-pay-spinner" />
                                                    <span>Memverifikasi Pembayaran...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>⚡</span>
                                                    <span>Saya Sudah Bayar / Konfirmasi Pembayaran (Admin)</span>
                                                </>
                                            )}
                                        </button>
                                    )}

                                    <a
                                        href={`https://wa.me/6283897887135?text=Halo%20FloristGo,%20saya%20sudah%20membayar%20pesanan%20dengan%20kode%20${order.order_number}%20sebesar%20${formatRupiah(order.total_price)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="track-pay-wa-btn"
                                    >
                                        <img src="/images/icons/logowa.jpg" alt="WhatsApp" className="track-pay-wa-icon" />
                                        <span>Kirim Bukti Bayar via WhatsApp CS</span>
                                    </a>

                                    <div style={{ textAlign: 'center', marginTop: '4px' }}>
                                        <button
                                            type="button"
                                            className="track-cancel-btn--text"
                                            disabled={isCancelling}
                                            onClick={() => onCancelOrder && onCancelOrder(order.order_number)}
                                        >
                                            {isCancelling ? 'Membatalkan pesanan...' : '✕ Batalkan pesanan ini sebelum dibayar'}
                                        </button>
                                    </div>
                                </div>

                                {isAdmin ? (
                                    <div className="track-pay-auto-note">
                                        💡 <strong>(Mode Admin):</strong> Setelah menekan tombol <strong>Konfirmasi Pembayaran</strong>, status pesanan akan langsung otomatis diperbarui ke <strong>Diproses &amp; Dirangkai</strong>.
                                    </div>
                                ) : (
                                    <div className="track-pay-auto-note">
                                        💡 Pesanan akan segera dikonfirmasi dan dirangkai florist setelah bukti pembayaran diverifikasi oleh Admin.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rincian pesanan */}
            <div className="track-order-details">
                {/* Kolom produk */}
                <div className="track-items-col">
                    <h3 className="track-items-title">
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

                {/* Info penerima & pengiriman */}
                <div className="track-info-side">
                    {/* Metode Pembayaran */}
                    <div className="track-info-block">
                        <h4>Metode Pembayaran</h4>
                        <p>
                            <strong>
                                {paymentMethod === 'cod'
                                    ? 'Cash On Delivery (COD)'
                                    : paymentMethod === 'bank_transfer'
                                        ? `Transfer Bank (${getBankDetails(selectedBank).name})`
                                        : 'QRIS (Semua E-Wallet & Bank)'}
                            </strong>
                        </p>
                    </div>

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

                    {(() => {
                        const parsedNotes = parseCustomerNotes(order.notes);
                        if (!parsedNotes) return null;
                        return (
                            <div className="track-info-block">
                                <h4>Catatan Pesanan / Kartu Ucapan</h4>
                                {parsedNotes.greetingCard && (
                                    <div style={{
                                        background: '#fff1f2',
                                        border: '1px solid #fecdd3',
                                        borderRadius: '8px',
                                        padding: '10px 12px',
                                        marginBottom: (parsedNotes.addressNote || parsedNotes.generalNote) ? '8px' : '0'
                                    }}>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e11d48', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <span>💌</span>
                                            <span>Kartu Ucapan Bunga</span>
                                        </div>
                                        <p style={{ fontStyle: 'italic', color: '#1f2937', fontSize: '0.85rem', margin: '4px 0 6px 0', lineHeight: 1.4 }}>
                                            "{parsedNotes.greetingCard.message}"
                                        </p>
                                        <div style={{ fontSize: '0.78rem', color: '#6b7280', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {parsedNotes.greetingCard.to && <span><strong>Untuk:</strong> {parsedNotes.greetingCard.to}</span>}
                                            {parsedNotes.greetingCard.from && <span><strong>Dari:</strong> {parsedNotes.greetingCard.from}</span>}
                                            {parsedNotes.greetingCard.date && <span><strong>Tgl Kirim:</strong> {parsedNotes.greetingCard.date}</span>}
                                        </div>
                                    </div>
                                )}
                                {parsedNotes.addressNote && (
                                    <p style={{ fontSize: '0.83rem', color: '#374151', margin: '4px 0' }}>
                                        <strong>Catatan Alamat:</strong> {parsedNotes.addressNote}
                                    </p>
                                )}
                                {parsedNotes.generalNote && (
                                    <p style={{ fontSize: '0.83rem', color: '#374151', margin: '4px 0' }}>
                                        {parsedNotes.generalNote}
                                    </p>
                                )}
                            </div>
                        );
                    })()}

                    <div className="track-total-box">
                        <span className="track-total-label">Total Pembayaran:</span>
                        <span className="track-total-val">{formatRupiah(order.total_price)}</span>
                    </div>
                </div>
            </div>

            {/* Tombol aksi */}
            <div className="track-order-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                        Butuh perubahan jadwal atau ucapan? Hubungi tim kami langsung.
                    </span>
                    {(order.status === 'pending' || order.status === 'processing' || order.status === 'paid') && (
                        <button
                            type="button"
                            className="track-cancel-btn"
                            disabled={isCancelling}
                            onClick={() => onCancelOrder && onCancelOrder(order.order_number)}
                            title="Batalkan pesanan ini"
                        >
                            {isCancelling ? 'Membatalkan...' : '✕ Batalkan Pesanan'}
                        </button>
                    )}
                </div>

                <a
                    href={`https://wa.me/6283897887135?text=Halo%20FloristGo,%20saya%20ingin%20menanyakan%20status%20pesanan%20dengan%20kode%20${order.order_number}`}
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
