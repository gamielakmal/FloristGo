import React, { useState } from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function AdminCategoryDonut({ totalRevenue = 0, orders = [] }) {
    const [period, setPeriod] = useState('month');

    // Palet kategori
    const daftarKategoriDasar = [
        { name: 'Buket Bunga', color: '#e91e63' },
        { name: 'Bunga Wisuda', color: '#be185d' },
        { name: 'Bunga Meja', color: '#059669' },
        { name: 'Tanaman Hias', color: '#2d1724' },
        { name: 'Hampers', color: '#d97706' },
    ];

    // Penjualan per kategori
    const totalPerKategori = {};
    daftarKategoriDasar.forEach((k) => {
        totalPerKategori[k.name] = 0;
    });

    let totalItemRevenue = 0;

    if (Array.isArray(orders) && orders.length > 0) {
        orders.forEach((ord) => {
            if (ord.status === 'cancelled') return;
            if (Array.isArray(ord.items)) {
                ord.items.forEach((item) => {
                    const namaKategori = item.product?.category?.name || 'Buket Bunga';
                    const subtotal = Number(item.price || item.product?.harga || 0) * Number(item.quantity || 1);
                    if (totalPerKategori[namaKategori] !== undefined) {
                        totalPerKategori[namaKategori] += subtotal;
                    } else {
                        totalPerKategori[namaKategori] = subtotal;
                    }
                    totalItemRevenue += subtotal;
                });
            }
        });
    }

    // Persentase kategori
    const categories = daftarKategoriDasar.map((k) => {
        const amount = totalPerKategori[k.name] || 0;
        const pct = totalItemRevenue > 0 ? Math.round((amount / totalItemRevenue) * 100) : 0;
        return {
            ...k,
            amount,
            pct,
        };
    });

    // Dimensi SVG donat
    const size = 180;
    const strokeWidth = 20;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    let accumulatedPct = 0;

    return (
        <div className="admin-analytics-card">
            <div className="admin-analytics-card__header">
                <div>
                    <div className="admin-analytics-card__badge">AKTIVITAS TOKO</div>
                    <h3 className="admin-analytics-card__title">Kategori Bunga Terlaris</h3>
                </div>
                <div className="admin-chart-dropdown">
                    <select
                        aria-label="Pilih Periode Kategori Terlaris"
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="admin-select"
                    >
                        <option value="month">Bulan Ini</option>
                        <option value="last_month">Bulan Lalu</option>
                        <option value="year">Tahun 2026</option>
                    </select>
                </div>
            </div>

            <div className="admin-donut-wrapper">
                {/* Diagram Donat SVG */}
                <div className="admin-donut-chart">
                    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="admin-donut-svg">
                        <defs>
                            <filter id="donutShadow" x="-10%" y="-10%" width="120%" height="120%">
                                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#2d1724" floodOpacity="0.08" />
                            </filter>
                        </defs>

                        {/* Lingkaran dasar */}
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#f3eff3"
                            strokeWidth={strokeWidth}
                        />

                        {/* Potongan donat */}
                        {totalItemRevenue > 0 && categories.map((cat, idx) => {
                            if (cat.pct <= 0) return null;
                            const strokeDasharray = `${(cat.pct / 100) * circumference} ${circumference}`;
                            const strokeDashoffset = -((accumulatedPct / 100) * circumference);
                            accumulatedPct += cat.pct;

                            return (
                                <circle
                                    key={idx}
                                    cx={size / 2}
                                    cy={size / 2}
                                    r={radius}
                                    fill="none"
                                    stroke={cat.color}
                                    strokeWidth={strokeWidth}
                                    strokeDasharray={strokeDasharray}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                                    filter="url(#donutShadow)"
                                    className="admin-donut-slice"
                                />
                            );
                        })}
                    </svg>

                    {/* Nilai tengah */}
                    <div className="admin-donut-center">
                        <span className="admin-donut-center__amount">
                            {formatRupiah(totalRevenue)}
                        </span>
                        <span className="admin-donut-center__label">
                            {totalRevenue > 0 ? 'Terjual Bulan Ini' : 'Belum Ada Penjualan'}
                        </span>
                    </div>
                </div>

                {/* Legenda */}
                <div className="admin-donut-legend">
                    {categories.map((cat, idx) => (
                        <div key={idx} className="admin-donut-legend__item">
                            <div className="admin-donut-legend__left">
                                <span className="admin-donut-legend__dot" style={{ backgroundColor: cat.color }} />
                                <span className="admin-donut-legend__name">{cat.name}</span>
                            </div>
                            <span className="admin-donut-legend__pct">{cat.pct}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
