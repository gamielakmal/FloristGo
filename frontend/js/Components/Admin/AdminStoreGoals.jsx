import React from 'react';

export default function AdminStoreGoals({
    totalRevenue = 0,
    allCount = 0,
    completedCount = 0,
}) {
    // Target toko
    const targetOmzet = 10000000; // Target 10 Juta
    const omzetPct = Math.min(Math.round(((totalRevenue || 0) / targetOmzet) * 100), 100);

    const targetPesanan = allCount > 0 ? allCount : 10;
    const selesaiPct = allCount > 0 ? Math.min(Math.round((completedCount / allCount) * 100), 100) : 0;

    const goals = [
        {
            id: 1,
            icon: '🌸',
            title: 'Target Omzet Bulanan',
            current: 'Rp ' + Number(totalRevenue || 0).toLocaleString('id-ID'),
            target: 'Rp 10.000.000',
            percentage: omzetPct,
            color: '#e91e63',
        },
        {
            id: 2,
            icon: '🚚',
            title: 'Pesanan Berhasil Diselesaikan',
            current: `${completedCount} Pesanan`,
            target: `${targetPesanan} Pesanan`,
            percentage: selesaiPct,
            color: '#2d1724',
        },
        {
            id: 3,
            icon: '⭐',
            title: 'Tingkat Pelayanan Pelanggan',
            current: allCount > 0 ? '100%' : 'Siap Melayani',
            target: '100% Puas',
            percentage: allCount > 0 ? 100 : 0,
            color: '#10b981',
        },
    ];

    return (
        <div className="admin-analytics-card">
            <div className="admin-analytics-card__header">
                <div>
                    <div className="admin-analytics-card__badge">TARGET & SASARAN</div>
                    <h3 className="admin-analytics-card__title">Sasaran Performa Toko</h3>
                </div>
                <span className="admin-goals-pill">Target Oktober</span>
            </div>

            <div className="admin-goals-list">
                {goals.map((goal) => {
                    const totalSegments = 10;
                    const filledSegments = Math.round((goal.percentage / 100) * totalSegments);

                    return (
                        <div key={goal.id} className="admin-goal-item">
                            <div className="admin-goal-item__header">
                                <div className="admin-goal-item__left">
                                    <div className="admin-goal-icon" style={{ backgroundColor: `${goal.color}15`, color: goal.color }}>
                                        {goal.icon}
                                    </div>
                                    <div>
                                        <h4 className="admin-goal-title">{goal.title}</h4>
                                        <span className="admin-goal-subtitle">
                                            {goal.current} <span className="admin-goal-target">/ {goal.target}</span>
                                        </span>
                                    </div>
                                </div>
                                <div className="admin-goal-percentage" style={{ color: goal.color }}>
                                    {goal.percentage}%
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="admin-goal-segments">
                                {Array.from({ length: totalSegments }).map((_, idx) => (
                                    <span
                                        key={idx}
                                        className="admin-goal-segment"
                                        style={{
                                            backgroundColor: idx < filledSegments ? goal.color : '#e5e7eb',
                                            opacity: idx < filledSegments ? 1 : 0.6,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
