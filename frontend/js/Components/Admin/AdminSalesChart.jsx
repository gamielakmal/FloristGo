import React, { useState } from 'react';

function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export default function AdminSalesChart({ currentRevenue = 0, orders = [] }) {
    const [timeRange, setTimeRange] = useState('6months');
    
    // Nama-nama bulan dalam bahasa Indonesia
    const namaBulanSingkat = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const namaBulanLengkap = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    // 6 bulan terakhir
    const tanggalSekarang = new Date();
    const bulanSekarang = tanggalSekarang.getMonth(); // 0-11
    const tahunSekarang = tanggalSekarang.getFullYear();

    // Buat template 6 bulan terakhir
    const bulanTerakhir = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(tahunSekarang, bulanSekarang - i, 1);
        bulanTerakhir.push({
            year: d.getFullYear(),
            monthIndex: d.getMonth(),
            month: namaBulanSingkat[d.getMonth()],
            label: `${namaBulanLengkap[d.getMonth()]} ${d.getFullYear()}`,
            value: 0,
        });
    }

    // Total penjualan bulanan
    if (Array.isArray(orders) && orders.length > 0) {
        orders.forEach((ord) => {
            if (ord.status === 'cancelled') return;
            const tglPesanan = new Date(ord.created_at || Date.now());
            const thn = tglPesanan.getFullYear();
            const bln = tglPesanan.getMonth();

            const targetBulan = bulanTerakhir.find((b) => b.year === thn && b.monthIndex === bln);
            if (targetBulan) {
                targetBulan.value += Number(ord.total_price || 0);
            }
        });
    } else if (currentRevenue > 0) {
        // Jika ada currentRevenue langsung, set ke bulan berjalan
        bulanTerakhir[bulanTerakhir.length - 1].value = Number(currentRevenue);
    }

    const dataPoints = bulanTerakhir;
    const [activePointIndex, setActivePointIndex] = useState(dataPoints.length - 1);
    const activeData = dataPoints[activePointIndex] || dataPoints[dataPoints.length - 1];

    // Dimensi SVG Grafik
    const width = 640;
    const height = 240;
    const paddingLeft = 65;
    const paddingRight = 35;
    const paddingTop = 30;
    const paddingBottom = 40;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Nilai maks grafik
    const highestVal = Math.max(...dataPoints.map((d) => d.value), currentRevenue);
    const maxValue = highestVal > 0 ? Math.max(1000000, Math.ceil((highestVal * 1.25) / 500000) * 500000) : 1000000;
    const minValue = 0;

    // Titik koordinat kurva SVG
    const points = dataPoints.map((d, index) => {
        const x = paddingLeft + (index / (dataPoints.length - 1)) * chartWidth;
        const normalizedY = (d.value - minValue) / (maxValue - minValue);
        const y = height - paddingBottom - normalizedY * chartHeight;
        return { ...d, x, y };
    });

    // Kurva halus
    const createCurvedPath = (pts) => {
        if (pts.length < 2) return '';
        let path = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const current = pts[i];
            const next = pts[i + 1];
            const controlX1 = current.x + (next.x - current.x) * 0.45;
            const controlY1 = current.y;
            const controlX2 = current.x + (next.x - current.x) * 0.55;
            const controlY2 = next.y;
            path += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${next.x} ${next.y}`;
        }
        return path;
    };

    const linePath = createCurvedPath(points);
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    const areaPath = `${linePath} L ${lastPoint.x} ${height - paddingBottom} L ${firstPoint.x} ${height - paddingBottom} Z`;

    const activeCoord = points[activePointIndex];

    // Label sumbu Y yang dinamis
    const yAxisLabels = [
        { label: formatRupiah(maxValue), value: maxValue },
        { label: formatRupiah(Math.round(maxValue * 0.75)), value: Math.round(maxValue * 0.75) },
        { label: formatRupiah(Math.round(maxValue * 0.5)), value: Math.round(maxValue * 0.5) },
        { label: formatRupiah(Math.round(maxValue * 0.25)), value: Math.round(maxValue * 0.25) },
    ];

    return (
        <div className="admin-analytics-card">
            <div className="admin-analytics-card__header">
                <div>
                    <div className="admin-analytics-card__badge">TREN PENDAPATAN TOKO</div>
                    <h3 className="admin-analytics-card__title">Total Penjualan Bulanan</h3>
                </div>
                <div className="admin-chart-dropdown">
                    <select
                        aria-label="Pilih Periode Tren Penjualan"
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="admin-select"
                    >
                        <option value="6months">6 Bulan Terakhir</option>
                        <option value="3months">3 Bulan Terakhir</option>
                        <option value="thisYear">Tahun Ini (2026)</option>
                    </select>
                </div>
            </div>

            {/* Info penjualan terpilih */}
            <div className="admin-chart-highlight">
                <span className="admin-chart-highlight__label">{activeData.label}:</span>
                <span className="admin-chart-highlight__val">{formatRupiah(activeData.value)}</span>
                <span className="admin-chart-highlight__pill">
                    {activeData.value > 0 ? '▲ Penjualan Tercatat' : 'Belum Ada Transaksi'}
                </span>
            </div>

            {/* Grafik SVG */}
            <div className="admin-chart-svg-container">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="admin-chart-svg"
                    preserveAspectRatio="xMidYMid meet"
                >
                    <defs>
                        {/* Gradien area */}
                        <linearGradient id="salesAreaGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#e91e63" stopOpacity="0.14" />
                            <stop offset="60%" stopColor="#fce4ec" stopOpacity="0.04" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
                        </linearGradient>

                        {/* Filter bayangan */}
                        <filter id="softGlow" x="-10%" y="-10%" width="120%" height="120%">
                            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#e91e63" floodOpacity="0.2" />
                        </filter>
                    </defs>

                    {/* Kisi horizontal */}
                    {yAxisLabels.map((item, idx) => {
                        const normalizedY = (item.value - minValue) / (maxValue - minValue);
                        const y = height - paddingBottom - normalizedY * chartHeight;
                        return (
                            <g key={idx}>
                                <line
                                    x1={paddingLeft}
                                    y1={y}
                                    x2={width - paddingRight}
                                    y2={y}
                                    stroke="#f3ecf2"
                                    strokeDasharray="4 4"
                                    strokeWidth="1"
                                />
                                <text
                                    x={paddingLeft - 12}
                                    y={y + 4}
                                    fill="#8a848c"
                                    fontSize="11"
                                    fontWeight="500"
                                    textAnchor="end"
                                >
                                    {item.label}
                                </text>
                            </g>
                        );
                    })}

                    {/* Gradient Area Fill */}
                    <path d={areaPath} fill="url(#salesAreaGradient)" />

                    {/* Garis kurva */}
                    <path
                        d={linePath}
                        fill="none"
                        stroke="#e91e63"
                        strokeWidth="3"
                        strokeLinecap="round"
                        filter="url(#softGlow)"
                    />

                    {/* Garis vertikal node */}
                    {activeCoord && (
                        <line
                            x1={activeCoord.x}
                            y1={activeCoord.y}
                            x2={activeCoord.x}
                            y2={height - paddingBottom}
                            stroke="#e91e63"
                            strokeWidth="1.5"
                            strokeDasharray="3 3"
                            opacity="0.6"
                        />
                    )}

                    {/* Titik data */}
                    {points.map((pt, idx) => {
                        const isActive = idx === activePointIndex;
                        return (
                            <g
                                key={idx}
                                onClick={() => setActivePointIndex(idx)}
                                style={{ cursor: 'pointer' }}
                            >
                                {/* Area sentuh */}
                                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />

                                {isActive ? (
                                    <>
                                        <circle cx={pt.x} cy={pt.y} r="8" fill="#ffffff" stroke="#e91e63" strokeWidth="3" />
                                        <circle cx={pt.x} cy={pt.y} r="4" fill="#e91e63" />
                                    </>
                                ) : (
                                    <circle
                                        cx={pt.x}
                                        cy={pt.y}
                                        r="4"
                                        fill="#ffffff"
                                        stroke="#e91e63"
                                        strokeWidth="2"
                                        className="admin-chart-point"
                                    />
                                )}
                            </g>
                        );
                    })}

                    {/* X-Axis Labels */}
                    {points.map((pt, idx) => (
                        <text
                            key={idx}
                            x={pt.x}
                            y={height - paddingBottom + 22}
                            fill={idx === activePointIndex ? '#e91e63' : '#6b7280'}
                            fontWeight={idx === activePointIndex ? '700' : '500'}
                            fontSize="12"
                            textAnchor="middle"
                            onClick={() => setActivePointIndex(idx)}
                            style={{ cursor: 'pointer' }}
                        >
                            {pt.month}
                        </text>
                    ))}
                </svg>
            </div>
        </div>
    );
}
