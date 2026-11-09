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
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
            ),
        },
        {
            id: 'orders',
            title: 'Total Pesanan Masuk',
            value: `${allCount} Pesanan`,
            badge: allCount > 0 ? `${allCount} pesanan terdaftar` : 'Belum ada pesanan masuk',
            badgeType: allCount > 0 ? 'positive' : 'warning',
            type: 'wine',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
            ),
        },
        {
            id: 'processing',
            title: 'Sedang Dirangkai & Kirim',
            value: `${processingCount} Rangkaian`,
            badge: pendingCount > 0 ? `${pendingCount} Menunggu Bayar` : (processingCount > 0 ? 'Sedang Diproses' : 'Belum ada antrean'),
            badgeType: 'warning',
            type: 'amber',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2a4 4 0 0 1 4 4c0 2-2 4-4 4s-4-2-4-4a4 4 0 0 1 4-4z" />
                    <path d="M12 14c2 0 4 2 4 4a4 4 0 0 1-8 0c0-2 2-4 4-4z" />
                    <path d="M22 12a4 4 0 0 1-4 4c-2 0-4-2-4-4s2-4 4-4a4 4 0 0 1 4 4z" />
                    <path d="M2 12a4 4 0 0 1 4-4c2 0 4 2 4 4s-2 4-4 4a4 4 0 0 1-4-4z" />
                </svg>
            ),
        },
        {
            id: 'completed',
            title: 'Pesanan Selesai & Berhasil',
            value: `${completedCount} Selesai`,
            badge: completedCount > 0 ? `${completedCount} pesanan terkirim` : 'Belum ada pesanan selesai',
            badgeType: completedCount > 0 ? 'emerald' : 'warning',
            type: 'emerald',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
            ),
        },
    ];

    return (
        <section className="admin-classic-grid" aria-label="Statistik Utama Admin FloristGo">
            {stats.map((card) => (
                <div key={card.id} className={`admin-classic-card admin-classic-card--${card.type}`}>
                    <div className="admin-classic-card__header">
                        <span className="admin-classic-card__title">{card.title}</span>
                        <div className={`admin-classic-card__icon admin-classic-card__icon--${card.type}`}>
                            {card.icon}
                        </div>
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
