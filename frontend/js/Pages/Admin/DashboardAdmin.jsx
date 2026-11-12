import React, { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminHero from '../../Components/Admin/AdminHero';
import AdminStatsGrid from '../../Components/Admin/AdminStatsGrid';
import AdminSalesChart from '../../Components/Admin/AdminSalesChart';
import AdminCategoryDonut from '../../Components/Admin/AdminCategoryDonut';
import AdminStoreGoals from '../../Components/Admin/AdminStoreGoals';
import AdminOrderCard from '../../Components/Admin/AdminOrderCard';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/admin/dashboard.css';

export default function Dashboard({ orders = [] }) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const [ordersList, setOrdersList] = useState(orders);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [updatingOrderNumber, setUpdatingOrderNumber] = useState(null);
    const [alertNotice, setAlertNotice] = useState(null);

    // Auto-dismiss alert 3 detik
    useEffect(() => {
        if (alertNotice) {
            const timer = setTimeout(() => setAlertNotice(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [alertNotice]);

    // Hitung pesanan 4 Tahap
    const allCount = ordersList.length;
    const pendingCount = ordersList.filter((o) => o.status === 'pending').length;
    const dirangkaiCount = ordersList.filter((o) => ['paid', 'processing'].includes(o.status)).length;
    const shippedCount = ordersList.filter((o) => o.status === 'shipped').length;
    const processingCount = dirangkaiCount + shippedCount;
    const completedCount = ordersList.filter((o) => o.status === 'completed').length;
    const cancelledCount = ordersList.filter((o) => o.status === 'cancelled').length;

    // Total pendapatan
    const totalRevenue = ordersList
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total_price || 0), 0);

    // Filter pesanan & pencarian
    const filteredOrders = ordersList.filter((o) => {
        let matchesTab = true;
        if (activeTab === 'pending') matchesTab = o.status === 'pending';
        else if (activeTab === 'dirangkai') matchesTab = ['paid', 'processing'].includes(o.status);
        else if (activeTab === 'shipped') matchesTab = o.status === 'shipped';
        else if (activeTab === 'completed') matchesTab = o.status === 'completed';
        else if (activeTab === 'cancelled') matchesTab = o.status === 'cancelled';

        if (!matchesTab) return false;

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const orderNum = (o.order_number || '').toLowerCase();
        const custName = (o.customer_name || '').toLowerCase();
        const custPhone = (o.customer_phone || '').toLowerCase();

        return orderNum.includes(q) || custName.includes(q) || custPhone.includes(q);
    });

    const handleUpdateStatus = async (orderNumber, newStatus) => {
        if (!orderNumber || updatingOrderNumber) return;

        if (newStatus === 'cancelled') {
            const isConfirmed = window.confirm(
                `Apakah Anda yakin ingin membatalkan pesanan ${orderNumber}?`
            );
            if (!isConfirmed) return;
        }

        setUpdatingOrderNumber(orderNumber);
        setAlertNotice(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({ status: newStatus }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.order) {
                const updated = data.order;
                setOrdersList((prev) =>
                    prev.map((ord) => (ord.order_number === updated.order_number ? updated : ord))
                );
                setAlertNotice({
                    type: 'success',
                    msg: data.message || `Status pesanan ${updated.order_number} berhasil diperbarui.`
                });
            } else {
                alert(data.message || 'Gagal memperbarui status pesanan.');
            }
        } catch (err) {
            alert('Terjadi kesalahan saat memperbarui status pesanan.');
        } finally {
            setUpdatingOrderNumber(null);
        }
    };

    const handleDeleteOrder = async (orderNumber) => {
        if (!orderNumber || updatingOrderNumber) return;

        const isConfirmed = window.confirm(
            `Hapus data pesanan ${orderNumber} secara permanen?\n\nData pesanan yang telah dibatalkan ini akan dihapus dari sistem.`
        );
        if (!isConfirmed) return;

        setUpdatingOrderNumber(orderNumber);
        setAlertNotice(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch(`/admin/orders/${encodeURIComponent(orderNumber)}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setOrdersList((prev) => prev.filter((ord) => ord.order_number !== orderNumber));
                setAlertNotice({
                    type: 'success',
                    msg: data.message || `Data pesanan ${orderNumber} berhasil dihapus permanen.`
                });
            } else {
                alert(data.message || 'Gagal menghapus data pesanan.');
            }
        } catch (err) {
            alert('Terjadi kesalahan koneksi saat menghapus pesanan.');
        } finally {
            setUpdatingOrderNumber(null);
        }
    };

    return (
        <div className="admin-page">
            <Head title="Admin Dashboard - FloristGo Sari Florist" />

            {/* Navbar admin */}
            <AdminNavbar user={currentUser} />

            {/* Hero admin */}
            <AdminHero user={currentUser} />

            {/* Konten utama */}
            <main className="admin-main">
                <div className="container">

                    {/* Statistik penjualan */}
                    <AdminStatsGrid
                        allCount={allCount}
                        pendingCount={pendingCount}
                        processingCount={processingCount}
                        completedCount={completedCount}
                        totalRevenue={totalRevenue}
                    />

                    {/* Grafik penjualan & kategori */}
                    <div className="admin-analytics-grid">
                        <div className="admin-analytics-grid__main">
                            <AdminSalesChart currentRevenue={totalRevenue} orders={ordersList} />
                        </div>
                        <div className="admin-analytics-grid__side">
                            <AdminCategoryDonut totalRevenue={totalRevenue} orders={ordersList} />
                        </div>
                    </div>

                    {/* Notifikasi toast */}
                    {alertNotice && (
                        <div className="admin-alert-toast">
                            <span>✓ {alertNotice.msg}</span>
                            <button
                                type="button"
                                onClick={() => setAlertNotice(null)}
                                className="admin-alert-close"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Transaksi & Sasaran */}
                    <div className="admin-bottom-grid" id="admin-orders-section">
                        {/* Pesanan */}
                        <div className="admin-card">
                            <div className="admin-card__header">
                                <div>
                                    <div className="admin-analytics-card__badge">RIWAYAT TRANSAKSI</div>
                                    <h2 className="admin-card__title">Daftar Pesanan Bunga Pelanggan</h2>
                                    <p className="admin-card__subtitle">
                                        Kelola pesanan masuk dan perbarui tahapan perangkaian buket florist
                                    </p>
                                </div>

                                {/* Pencarian */}
                                <div className="admin-search-wrap">
                                    <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="11" cy="11" r="8" />
                                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                    <input
                                        type="text"
                                        placeholder="Cari no. pesanan / nama..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="admin-search-input"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery('')}
                                            className="admin-search-clear"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Filter Status 4 Tahap */}
                            <div className="admin-card__tabs-bar">
                                <div className="admin-tabs">
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'all' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('all')}
                                    >
                                        Semua <span className="admin-tab-count">{allCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'pending' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('pending')}
                                    >
                                        Pesanan Dibuat <span className="admin-tab-count">{pendingCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'dirangkai' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('dirangkai')}
                                    >
                                        Dirangkai <span className="admin-tab-count">{dirangkaiCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'shipped' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('shipped')}
                                    >
                                        Dikirim <span className="admin-tab-count">{shippedCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'completed' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('completed')}
                                    >
                                        Diterima <span className="admin-tab-count">{completedCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-tab-btn ${activeTab === 'cancelled' ? 'admin-tab-btn--active' : ''}`}
                                        onClick={() => setActiveTab('cancelled')}
                                    >
                                        Dibatalkan <span className="admin-tab-count">{cancelledCount}</span>
                                    </button>
                                </div>
                            </div>

                            {/* Daftar Pesanan */}
                            <div className="admin-orders-list">
                                {filteredOrders.length > 0 ? (
                                    filteredOrders.map((ord) => (
                                        <AdminOrderCard
                                            key={ord.id}
                                            order={ord}
                                            isUpdating={updatingOrderNumber === ord.order_number}
                                            onUpdateStatus={handleUpdateStatus}
                                            onDeleteOrder={handleDeleteOrder}
                                        />
                                    ))
                                ) : (
                                    <div className="admin-empty-state">
                                        <div className="admin-empty-icon">💐</div>
                                        <h3 className="admin-empty-title">Tidak Ada Pesanan Ditemukan</h3>
                                        <p className="admin-empty-desc">
                                            {searchQuery
                                                ? `Tidak ada hasil untuk pencarian "${searchQuery}". Coba kata kunci lain.`
                                                : 'Saat ini belum ada pesanan pada status filter ini.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sasaran Toko */}
                        <div className="admin-side-col">
                            <AdminStoreGoals
                                totalRevenue={totalRevenue}
                                allCount={allCount}
                                completedCount={completedCount}
                            />

                            {/* Tips Operasional */}
                            <div className="admin-tip-card">
                                <div className="admin-tip-card__icon">🌿</div>
                                <div>
                                    <h4 className="admin-tip-card__title">Tips Operasional Florist</h4>
                                    <p className="admin-tip-card__desc">
                                        Periksa stok bunga segar setiap pagi dan pastikan pesanan dengan status <strong>Diproses</strong> segera diperbarui saat kurir berangkat.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <AdminFooter />
        </div>
    );
}
