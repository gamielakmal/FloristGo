import React, { useState, useEffect, useRef } from 'react';

/**
 * Komponen Hitung Mundur 24 Jam untuk Pembayaran QRIS FloristGo
 * Menghitung waktu mundur 24 jam secara real-time dari saat pesanan dibuat.
 */
export default function QrisCountdownTimer({ createdAt, orderNumber, variant = 'checkout', onExpire }) {
    const hasExpiredRef = useRef(false);
    const [timeLeft, setTimeLeft] = useState({
        hours: 23,
        minutes: 59,
        seconds: 59,
        totalSeconds: 86399,
        isExpired: false,
    });

    useEffect(() => {
        let expiryTimestamp;

        // Cek apakah ada createdAt yang valid
        if (createdAt && !isNaN(new Date(createdAt).getTime())) {
            expiryTimestamp = new Date(createdAt).getTime() + 24 * 60 * 60 * 1000;
        } else {
            // Gunakan localStorage berdasarkan kode pesanan agar waktu tetap konsisten saat refresh
            const storageKey = `floristgo_qris_expiry_${orderNumber || 'temp'}`;
            const stored = localStorage.getItem(storageKey);
            if (stored && !isNaN(parseInt(stored, 10))) {
                expiryTimestamp = parseInt(stored, 10);
            } else {
                expiryTimestamp = Date.now() + 24 * 60 * 60 * 1000;
                try {
                    localStorage.setItem(storageKey, expiryTimestamp.toString());
                } catch (e) {
                    // Ignore storage error
                }
            }
        }

        const updateTimer = () => {
            const now = Date.now();
            const diff = Math.max(0, expiryTimestamp - now);
            const totalSeconds = Math.floor(diff / 1000);

            if (totalSeconds <= 0) {
                setTimeLeft({
                    hours: 0,
                    minutes: 0,
                    seconds: 0,
                    totalSeconds: 0,
                    isExpired: true,
                });
                if (!hasExpiredRef.current) {
                    hasExpiredRef.current = true;
                    if (typeof onExpire === 'function') {
                        onExpire();
                    }
                }
                return;
            }

            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            setTimeLeft({
                hours,
                minutes,
                seconds,
                totalSeconds,
                isExpired: false,
            });
        };

        updateTimer();
        const intervalId = setInterval(updateTimer, 1000);

        return () => clearInterval(intervalId);
    }, [createdAt, orderNumber, onExpire]);

    const pad = (n) => String(n).padStart(2, '0');

    if (timeLeft.isExpired) {
        return (
            <div className="checkout-qris-expired-box">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#dc2626', fontWeight: 800 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>Batas Waktu Pembayaran QRIS Telah Berakhir</span>
                </div>
                <p style={{ fontSize: '0.82rem', color: '#7f1d1d', margin: '6px 0 0' }}>
                    Masa berlaku QRIS 24 jam telah kedaluwarsa. Silakan lakukan pemesanan ulang untuk mendapatkan kode pembayaran baru.
                </p>
            </div>
        );
    }

    return (
        <div className="checkout-qris-countdown-wrap">
            {/* Badge Status Berkedip + Teks Sisa Waktu */}
            <div className={variant === 'track' ? 'track-pay-badge' : 'checkout-qris-header-badge'}>
                <span className={variant === 'track' ? 'track-pay-dot-pulse' : 'checkout-qris-dot-pulse'} />
                <span>
                    Menunggu Pembayaran QRIS • Sisa Waktu:{' '}
                    <strong style={{ fontFamily: 'monospace', letterSpacing: '0.04em' }}>
                        {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
                    </strong>
                </span>
            </div>

            {/* Kotak Hitung Mundur Interaktif */}
            <div className="checkout-qris-timer-box">
                <div className="checkout-qris-timer-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>Selesaikan Pembayaran Dalam:</span>
                </div>
                <div className="checkout-qris-timer-digits">
                    <div className="checkout-qris-digit-block">
                        <span className="checkout-qris-digit-val">{pad(timeLeft.hours)}</span>
                        <span className="checkout-qris-digit-sub">Jam</span>
                    </div>
                    <span className="checkout-qris-digit-colon">:</span>
                    <div className="checkout-qris-digit-block">
                        <span className="checkout-qris-digit-val">{pad(timeLeft.minutes)}</span>
                        <span className="checkout-qris-digit-sub">Menit</span>
                    </div>
                    <span className="checkout-qris-digit-colon">:</span>
                    <div className="checkout-qris-digit-block">
                        <span className="checkout-qris-digit-val">{pad(timeLeft.seconds)}</span>
                        <span className="checkout-qris-digit-sub">Detik</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

