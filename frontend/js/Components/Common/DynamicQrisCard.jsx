import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

/**
 * Menghitung checksum CRC16-CCITT standar EMVCo QRIS
 */
function crc16(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
        crc ^= str.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
            if ((crc & 0x8000) !== 0) {
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

function pad(val, len = 2) {
    return String(val).padStart(len, '0');
}

function tlv(tag, value) {
    const s = String(value ?? '');
    return pad(tag, 2) + pad(s.length, 2) + s;
}

/**
 * Generate payload QRIS Dinamis standar Bank Indonesia (EMVCo)
 * yang otomatis menyertakan nomor DANA dan nominal pas transaksi.
 */
function buildDynamicQrisString({ orderNumber, amount, danaNumber, merchantName }) {
    const cleanDana = String(danaNumber || '083870694298').replace(/[^0-9]/g, '');
    const cleanAmount = String(Math.round(Number(amount) || 0));
    const cleanOrder = String(orderNumber || 'FLG-ORDER').toUpperCase();
    const cleanMerchant = String(merchantName || 'FLORISTGO INDONESIA').substring(0, 25).toUpperCase();

    // Tag 26: Merchant Account Information - DANA
    const tag26Val =
        tlv(0, 'ID.DANA.WWW') +
        tlv(1, '93600' + cleanDana) +
        tlv(2, cleanDana);
    const tag26 = tlv(26, tag26Val);

    // Tag 51: National Merchant Info
    const tag51Val =
        tlv(0, 'ID.OR.GPN.WWW') +
        tlv(2, '083870694298');
    const tag51 = tlv(51, tag51Val);

    // Tag 62: Additional Data Field (Nomor Ref / Order Number)
    const tag62Val = tlv(1, cleanOrder);
    const tag62 = tlv(62, tag62Val);

    const basePayload =
        tlv(0, '01') + // Format indicator
        tlv(1, '12') + // Point of initiation: 12 = Dynamic QR
        tag26 +
        tag51 +
        tlv(52, '5999') + // Merchant Category: Florist / Specialty Store
        tlv(53, '360') +  // Currency: IDR (360)
        tlv(54, cleanAmount) + // Nominal Pembayaran Pas
        tlv(58, 'ID') +   // Country: ID
        tlv(59, cleanMerchant) + // Merchant Name
        tlv(60, 'BANDUNG') +     // City
        tag62 +
        '6304'; // Checksum Tag

    const checksum = crc16(basePayload);
    return basePayload + checksum;
}

export default function DynamicQrisCard({
    orderNumber,
    amount,
    danaNumber = '083870694298',
    merchantName = 'FLORISTGO SARI FLORIST',
    variant = 'track', // 'track' atau 'checkout'
}) {
    const [qrDataUrl, setQrDataUrl] = useState('');
    const [generating, setGenerating] = useState(true);
    const [copiedDana, setCopiedDana] = useState(false);
    const [copiedAmount, setCopiedAmount] = useState(false);

    const formattedAmount = 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
    const formattedDana = danaNumber.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');

    useEffect(() => {
        let isMounted = true;
        setGenerating(true);

        const payload = buildDynamicQrisString({
            orderNumber,
            amount,
            danaNumber,
            merchantName,
        });

        QRCode.toDataURL(payload, {
            width: 320,
            margin: 2,
            color: {
                dark: '#1e1b20',
                light: '#ffffff',
            },
            errorCorrectionLevel: 'M',
        })
            .then((url) => {
                if (isMounted) {
                    setQrDataUrl(url);
                    setGenerating(false);
                }
            })
            .catch((err) => {
                console.error('Gagal generate QRIS:', err);
                if (isMounted) setGenerating(false);
            });

        return () => {
            isMounted = false;
        };
    }, [orderNumber, amount, danaNumber, merchantName]);

    const handleCopyDana = () => {
        navigator.clipboard.writeText(danaNumber);
        setCopiedDana(true);
        setTimeout(() => setCopiedDana(false), 2000);
    };

    const handleCopyAmount = () => {
        navigator.clipboard.writeText(String(amount || 0));
        setCopiedAmount(true);
        setTimeout(() => setCopiedAmount(false), 2000);
    };

    const cardClass = variant === 'checkout' ? 'checkout-qris-card' : 'track-qris-card';
    const topClass = variant === 'checkout' ? 'checkout-qris-card-top' : 'track-qris-card-top';
    const logoClass = variant === 'checkout' ? 'checkout-qris-logo-text' : 'track-qris-logo-text';
    const stdClass = variant === 'checkout' ? 'checkout-qris-standard' : 'track-qris-standard';
    const imgWrapClass = variant === 'checkout' ? 'checkout-qris-img-wrap' : 'track-qris-img-wrap';
    const imgClass = variant === 'checkout' ? 'checkout-qris-image' : 'track-qris-image';
    const metaClass = variant === 'checkout' ? 'checkout-qris-card-meta' : 'track-qris-card-meta';
    const merchantClass = variant === 'checkout' ? 'checkout-qris-merchant-name' : 'track-qris-merchant-name';
    const nmidClass = variant === 'checkout' ? 'checkout-qris-nmid' : 'track-qris-nmid';

    return (
        <div className={cardClass} style={{ maxWidth: '360px', margin: '0 auto' }}>
            {/* Header QRIS & DANA */}
            <div className={topClass} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className={logoClass} style={{ letterSpacing: '0.08em', fontWeight: 900 }}>QRIS</span>
                    <span style={{ fontSize: '0.68rem', background: '#118eea', color: '#ffffff', padding: '2px 7px', borderRadius: '4px', fontWeight: 800 }}>
                        DANA
                    </span>
                </div>
                <span className={stdClass} style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a' }} />
                    Dinamis Otomatis
                </span>
            </div>

            {/* Area Gambar Barcode QRIS Dinamis */}
            <div className={imgWrapClass} style={{ minHeight: '230px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff', padding: '8px', borderRadius: '12px', width: '100%' }}>
                {generating ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6b7280', fontSize: '0.85rem' }}>
                        <div style={{ width: '28px', height: '28px', border: '3px solid #f3f4f6', borderTopColor: '#e91e63', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 10px' }} />
                        Membuat QRIS Dinamis...
                    </div>
                ) : qrDataUrl ? (
                    <img
                        src={qrDataUrl}
                        alt={`QRIS Dinamis Pesanan ${orderNumber}`}
                        className={imgClass}
                        style={{ width: '100%', maxWidth: '240px', height: 'auto', display: 'block', margin: '0 auto' }}
                    />
                ) : (
                    <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>Gagal memuat barcode QRIS</div>
                )}
            </div>

            {/* Identitas Merchant & Kode Pesanan */}
            <div className={metaClass} style={{ width: '100%', textAlign: 'center', padding: '6px 0', borderTop: '1px dashed #e5e7eb', borderBottom: '1px dashed #e5e7eb' }}>
                <span className={merchantClass} style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, color: '#1f2937' }}>
                    {merchantName}
                </span>
                <span className={nmidClass} style={{ display: 'block', fontSize: '0.72rem', color: '#6b7280' }}>
                    Order: <strong>#{orderNumber}</strong> • NMID: ID1020304050607
                </span>
            </div>

            {/* Kotak Nomor DANA Tujuan Transfer */}
            <div style={{ width: '100%', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px 12px', marginTop: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Tujuan Saldo DANA:
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#0284c7', fontWeight: 600 }}>
                        a.n. Sari Florist
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0c4a6e', letterSpacing: '0.04em' }}>
                        {formattedDana}
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyDana}
                        style={{
                            background: copiedDana ? '#10b981' : '#0284c7',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '4px 10px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'background 0.2s',
                        }}
                    >
                        {copiedDana ? 'Tersalin ✓' : 'Salin Nomor'}
                    </button>
                </div>
            </div>

            {/* Kotak Nominal Pembayaran Pas */}
            <div style={{ width: '100%', background: '#fdf2f8', border: '1px solid #fbcfe8', borderRadius: '10px', padding: '10px 12px', marginTop: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9d174d', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Jumlah Bayar Pas:
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#831843' }}>
                        {formattedAmount}
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyAmount}
                        style={{
                            background: copiedAmount ? '#10b981' : '#be185d',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '4px 10px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'background 0.2s',
                        }}
                    >
                        {copiedAmount ? 'Tersalin ✓' : 'Salin Nominal'}
                    </button>
                </div>
            </div>

            <p style={{ margin: '6px 0 0', fontSize: '0.7rem', color: '#6b7280', textAlign: 'center', lineHeight: 1.4 }}>
                💡 QRIS ini dibuat khusus untuk transaksi <strong>#{orderNumber}</strong>. Scan melalui aplikasi m-Banking atau e-Wallet apa saja.
            </p>
        </div>
    );
}
