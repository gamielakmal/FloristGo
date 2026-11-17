import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

/**
 * Checksum CRC16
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

/**
 * Payload QRIS
 */
function buildDynamicQrisString({ orderNumber, amount }) {
    // Header & Merchant
    const part1 = '00020101021240560011ID.DANA.WWW01189360091539802102910215NAZHRIL ILHAM S520448295303360';

    // Nominal
    const cleanAmount = String(Math.round(Number(amount) || 0));
    const tag54 = cleanAmount && cleanAmount !== '0'
        ? '54' + String(cleanAmount.length).padStart(2, '0') + cleanAmount
        : '';

    // Merchant Detail
    const part2 = '5802ID5921NAZHRIL ILHAM SAPUTRA6011Kota Cimahi610512790';

    // Referensi Pesanan
    const cleanOrder = String(orderNumber || 'FLG-ORDER').replace(/[^A-Za-z0-9]/g, '').substring(0, 20);
    const sub01 = cleanOrder ? '01' + String(cleanOrder.length).padStart(2, '0') + cleanOrder : '';
    const sub08 = '0804DMCT';
    const tag62Content = sub08 + sub01;
    const tag62 = '62' + String(tag62Content.length).padStart(2, '0') + tag62Content;

    const basePayload = part1 + tag54 + part2 + tag62 + '6304';
    const checksum = crc16(basePayload);
    return basePayload + checksum;
}

export default function DynamicQrisCard({
    orderNumber,
    amount,
    merchantName = 'NAZHRIL ILHAM SAPUTRA',
    variant = 'track',
}) {
    const [qrDataUrl, setQrDataUrl] = useState('');
    const [generating, setGenerating] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setGenerating(true);

        const payload = buildDynamicQrisString({
            orderNumber,
            amount,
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
                console.error('QRIS error:', err);
                if (isMounted) setGenerating(false);
            });

        return () => {
            isMounted = false;
        };
    }, [orderNumber, amount]);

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
        <div className={`${cardClass} dynamic-qris-card`}>
            {/* Header */}
            <div className={topClass}>
                <span className={logoClass}>QRIS</span>
                <span className={stdClass}>Pembayaran Nasional</span>
            </div>

            {/* Barcode */}
            <div className={`${imgWrapClass} dynamic-qris-img-wrap`}>
                {generating ? (
                    <div className="dynamic-qris-loading">
                        <div className="dynamic-qris-spinner" />
                        Membuat QRIS Dinamis...
                    </div>
                ) : qrDataUrl ? (
                    <img
                        src={qrDataUrl}
                        alt={`QRIS Dinamis Pesanan ${orderNumber}`}
                        className={`${imgClass} dynamic-qris-img`}
                    />
                ) : (
                    <div className="dynamic-qris-error">Gagal memuat barcode QRIS</div>
                )}
            </div>

            {/* Identitas */}
            <div className={`${metaClass} dynamic-qris-meta`}>
                <span className={`${merchantClass} dynamic-qris-merchant`}>
                    {merchantName}
                </span>
                <span className={`${nmidClass} dynamic-qris-nmid`}>
                    NMID: ID1020304050607
                </span>
            </div>
        </div>
    );
}
