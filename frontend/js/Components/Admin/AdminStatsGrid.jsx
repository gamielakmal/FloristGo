import React from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function AdminStatsGrid({
    allCount = 0,
    pendingCount = 0,
    processingCount = 0,
    completedCount = 0,
    totalRevenue = 0,
}) {
    // Hitung tampilan data riil berdasarkan pesanan yang masuk
    const stats = [
        {
            id: 'revenue',
            title: 'Total Penjualan Bulanan',
            value: formatRupiah(totalRevenue),
            badge: totalRevenue > 0 ? 'Data Penjualan Aktif' : 'Mulai transaksi baru',
            badgeType: totalRevenue > 0 ? 'positive' : 'warning',
            type: 'rose',
        },
        {
            id: 'orders',
            title: 'Total Pesanan Masuk',
            value: `${allCount} Pesanan`,
            badge: allCount > 0 ? `${allCount} pesanan terdaftar` : 'Belum ada pesanan masuk',
            badgeType: allCount > 0 ? 'positive' : 'warning',
            type: 'wine',
        },
        {
            id: 'processing',
            title: 'Sedang Dirangkai & Kirim',
            value: `${processingCount} Rangkaian`,
            badge: pendingCount > 0 ? `${pendingCount} Menunggu Bayar` : (processingCount > 0 ? 'Sedang Diproses' : 'Belum ada antrean'),
            badgeType: 'warning',
            type: 'amber',
        },
        {
            id: 'completed',
            title: 'Pesanan Selesai & Berhasil',
            value: `${completedCount} Selesai`,
            badge: completedCount > 0 ? `${completedCount} pesanan terkirim` : 'Belum ada pesanan selesai',
            badgeType: completedCount > 0 ? 'emerald' : 'warning',
            type: 'emerald',
        },
    ];

    return (
        <section className="admin-classic-grid" aria-label="Statistik Utama Admin FloristGo">
            {stats.map((card) => (
                <div key={card.id} className={`admin-classic-card admin-classic-card--${card.type}`}>
                    <div className="admin-classic-card__header">
                        <span className="admin-classic-card__title">{card.title}</span>
                    </div>

                    <div className="admin-classic-card__amount">
                        {card.value}
                    </div>

                    <div className="admin-classic-card__footer">
                        <span className={`admin-classic-card__pill admin-classic-card__pill--${card.badgeType}`}>
                            {card.badgeType === 'positive' && <span className="admin-classic-card__arrow">↗</span>}
                            {card.badge}
                        </span>
                    </div>
                </div>
            ))}
        </section>
    );
}
