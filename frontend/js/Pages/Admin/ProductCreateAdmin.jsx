import React, { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/admin/shop.css';

// Preset foto bunga siap pakai
const PRESET_IMAGES = [
    { label: 'Classic Mawar', path: '/images/products/classic-mawar.jpg' },
    { label: 'Bunga Wisuda', path: '/images/products/bouquet-wisuda.jpg' },
    { label: 'Sunflower', path: '/images/products/sunflowers.jpg' },
    { label: 'Pastel Peony', path: '/images/products/pastel-peony.jpg' },
    { label: 'Rose Vase', path: '/images/products/rose-vase.jpg' },
    { label: 'Tanaman Hias', path: '/images/products/decorative-plants.jpg' },
    { label: 'Special Gift', path: '/images/products/special-gift.jpg' },
    { label: 'Flower Basket', path: '/images/products/custom-bouquet.jpg' },
    { label: 'Pink Tulip', path: '/images/products/pink-tulip.jpg' },
    { label: 'White Lily', path: '/images/products/white-lily.jpg' },
    { label: 'Anniversary Box', path: '/images/products/anniversary-rose-box.jpg' },
    { label: 'Garden Mix', path: '/images/products/garden-mix.jpg' },
];

export default function ProductCreateAdmin({ categories = [] }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    // File upload state dari komputer (File Explorer)
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('/images/products/classic-mawar.jpg');
    const [showPresetPicker, setShowPresetPicker] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        category_id: categories[0]?.id || 1,
        harga: '',
        stock: 10,
        badge: '',
        img: '/images/products/classic-mawar.jpg',
        description: '',
        care_instructions: [
            'Potong batang bunga 1-2 cm secara diagonal (45 derajat) sebelum diletakkan di vas air.',
            'Gunakan air bersih bersuhu sejuk dan campurkan serbuk pengawet bunga (flower food).',
            'Ganti air pada vas secara berkala setiap 1-2 hari.',
            'Jauhkan dari sinar matahari langsung, hawa panas dapur, dan hembusan angin AC.'
        ],
        spesifikasi: {
            bungaUtama: 'Mawar Semi-Holland Segar',
            pendamping: "Baby's Breath & Daun Eucalyptus Segar",
            ketahanan: '3 - 7 Hari (suhu ruangan sejuk)',
            wrapping: 'Kertas Waterproof Premium Korea & Pita Satin',
            bonus: 'Free Custom Greeting Card & Flower Food Pack',
            pengiriman: 'Instant Courier (Grab / Gojek) & Kurir Florist'
        }
    });

    // Handle upload file lokal dari komputer
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
            setShowPresetPicker(false);
        }
    };

    const handleClearUploadedFile = () => {
        setImageFile(null);
        setPreviewUrl(formData.img || '/images/products/classic-mawar.jpg');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleCareChange = (index, value) => {
        const nextCare = [...formData.care_instructions];
        nextCare[index] = value;
        setFormData((prev) => ({ ...prev, care_instructions: nextCare }));
    };

    const handleAddCare = () => {
        setFormData((prev) => ({
            ...prev,
            care_instructions: [...prev.care_instructions, '']
        }));
    };

    const handleRemoveCare = (index) => {
        setFormData((prev) => ({
            ...prev,
            care_instructions: prev.care_instructions.filter((_, i) => i !== index)
        }));
    };

    const handleSpecChange = (key, value) => {
        setFormData((prev) => ({
            ...prev,
            spesifikasi: { ...prev.spesifikasi, [key]: value }
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);

        const payload = new FormData();
        payload.append('name', formData.name);
        payload.append('category_id', formData.category_id);
        payload.append('harga', formData.harga);
        payload.append('stock', formData.stock);
        payload.append('badge', formData.badge || '');
        payload.append('description', formData.description || '');

        if (imageFile) {
            payload.append('image_file', imageFile);
        } else {
            payload.append('img', formData.img || '');
        }

        payload.append('spesifikasi', JSON.stringify(formData.spesifikasi));
        payload.append('care_instructions', JSON.stringify(formData.care_instructions));

        router.post('/admin/products', payload, {
            forceFormData: true,
            onFinish: () => setIsSubmitting(false),
        });
    };

    return (
        <div style={{ background: '#faf8fa', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Head title="Tambah Produk Baru - Admin FloristGo" />
            <AdminNavbar />

            {/* Header Banner */}
            <header style={{ background: 'linear-gradient(135deg, #2d1724 0%, #1f0f18 100%)', padding: '36px 0 44px', color: '#ffffff', borderBottom: '1px solid #4a293d' }}>
                <div className="container">
                    <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: '#d1c5cc', marginBottom: '12px' }}>
                        <Link href="/admin" style={{ color: '#ffffffd6', textDecoration: 'none' }}>Admin</Link>
                        <span style={{ color: '#8c7885' }}>›</span>
                        <Link href="/admin/shop" style={{ color: '#ffffffd6', textDecoration: 'none' }}>Katalog Toko</Link>
                        <span style={{ color: '#8c7885' }}>›</span>
                        <span style={{ color: '#ffffff', fontWeight: 600 }}>Tambah Produk</span>
                    </nav>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                            <span style={{ display: 'inline-block', background: 'rgba(233,30,99,0.2)', border: '1px solid rgba(233,30,99,0.4)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: '#ff6599', letterSpacing: '0.04em', marginBottom: '8px' }}>
                                FORMULIR TAMBAH PRODUK
                            </span>
                            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>
                                Tambah Koleksi Bunga Baru
                            </h1>
                        </div>

                        <Link
                            href="/admin/shop"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '10px 18px',
                                background: 'rgba(255,255,255,0.1)',
                                color: '#ffffff',
                                borderRadius: '50px',
                                textDecoration: 'none',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                border: '1px solid rgba(255,255,255,0.2)'
                            }}
                        >
                            ← Kembali ke Katalog
                        </Link>
                    </div>
                </div>
            </header>

            {/* Formulir Sederhana & Mudah */}
            <main className="container" style={{ flex: 1, padding: '40px 20px', maxWidth: '880px', width: '100%', boxSizing: 'border-box' }}>
                <form onSubmit={handleSubmit} style={{ background: '#ffffff', borderRadius: '24px', padding: '36px', boxShadow: '0 10px 30px rgba(0,0,0,0.06)', border: '1px solid #ebdbe5' }}>
                    {/* Bagian 1: Informasi Dasar */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2d1724', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e91e63', color: '#fff', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</span>
                            Informasi Rangkaian Bunga
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#777', margin: 0 }}>
                            Isi nama bunga, kategori etalase, harga jual, dan stok awal.
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {/* Nama Produk */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                                Nama Rangkaian Bunga <span style={{ color: '#e91e63' }}>*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                placeholder="Contoh: Buket Mawar Pink Romantis Elegance"
                                required
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '1.05rem', fontWeight: 600, boxSizing: 'border-box' }}
                            />
                        </div>

                        {/* Kategori, Harga & Stok */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                                    Kategori Toko <span style={{ color: '#e91e63' }}>*</span>
                                </label>
                                <select
                                    value={formData.category_id}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '0.95rem', background: '#fff', boxSizing: 'border-box' }}
                                    required
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                                    Harga Jual (Rp) <span style={{ color: '#e91e63' }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    value={formData.harga}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, harga: e.target.value }))}
                                    placeholder="250000"
                                    required
                                    min="0"
                                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '1rem', fontWeight: 700, color: '#e91e63', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                                    Jumlah Stok Awal <span style={{ color: '#e91e63' }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                                    placeholder="10"
                                    required
                                    min="0"
                                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '1rem', fontWeight: 700, boxSizing: 'border-box' }}
                                />
                            </div>
                        </div>

                        {/* Label / Badge Promosi */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                                Label / Badge Promosi (Opsional)
                            </label>
                            <select
                                value={formData.badge}
                                onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '0.95rem', background: '#fff', boxSizing: 'border-box' }}
                            >
                                <option value="">(Tanpa Label)</option>
                                <option value="Promo">Promo</option>
                                <option value="Baru">Baru</option>
                                <option value="Best Seller">Best Seller</option>
                                <option value="Eksklusif">Eksklusif</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ height: '1px', background: '#f0e4ec', margin: '32px 0' }} />

                    {/* Bagian 2: Akses Upload File Foto dari Komputer */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2d1724', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e91e63', color: '#fff', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>
                            Foto Rangkaian Bunga
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#777', margin: 0 }}>
                            Unggah foto langsung dari komputer Anda (File Explorer) atau gunakan foto bunga yang sudah tersedia.
                        </p>
                    </div>

                    {/* Hidden Native File Input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', gap: '24px', alignItems: 'start', marginBottom: '20px' }}>
                        {/* Preview Foto */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ width: '170px', height: '170px', borderRadius: '16px', overflow: 'hidden', border: '2px solid #e91e63', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', background: '#f7eff4' }}>
                                <img
                                    src={previewUrl}
                                    alt="Preview Foto"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                                />
                            </div>
                            <span style={{ fontSize: '0.78rem', color: '#666', marginTop: '6px', display: 'block', fontWeight: 600 }}>
                                {imageFile ? 'Foto dari Komputer' : 'Preview Foto'}
                            </span>
                        </div>

                        {/* Kotak Pilihan & Tombol Unggah File */}
                        <div>
                            {imageFile ? (
                                <div style={{ background: '#e8f5e9', border: '1.5px solid #a5d6a7', borderRadius: '14px', padding: '16px', marginBottom: '14px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2e7d32', fontWeight: 800, fontSize: '0.9rem', marginBottom: '4px' }}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="20 6 9 17 4 12"></polyline>
                                        </svg>
                                        <span>File Komputer Berhasil Dipilih!</span>
                                    </div>
                                    <p style={{ margin: '4px 0 12px', fontSize: '0.85rem', color: '#1b5e20', wordBreak: 'break-all' }}>
                                        <strong>{imageFile.name}</strong> ({(imageFile.size / 1024).toFixed(1)} KB)
                                    </p>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            style={{ background: '#ffffff', border: '1px solid #81c784', color: '#2e7d32', padding: '8px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                                        >
                                            Ganti File Lain
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClearUploadedFile}
                                            style={{ background: '#ffebee', border: '1px solid #ffcdd2', color: '#c62828', padding: '8px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                                        >
                                            Batalkan File
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ background: '#fdf6fa', border: '2px dashed #e91e63', borderRadius: '16px', padding: '20px', textAlign: 'center', marginBottom: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fce4ec', color: '#e91e63', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                            <polyline points="17 8 12 3 7 8"></polyline>
                                            <line x1="12" y1="3" x2="12" y2="15"></line>
                                        </svg>
                                    </div>
                                    <h4 style={{ margin: '0 0 4px', fontSize: '0.98rem', fontWeight: 800, color: '#2d1724' }}>
                                        Pilih Foto dari Komputer (File Explorer)
                                    </h4>
                                    <p style={{ margin: '0 0 14px', fontSize: '0.82rem', color: '#777' }}>
                                        Mendukung format JPG, PNG, WEBP hingga 5MB
                                    </p>
                                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                background: '#e91e63',
                                                color: '#ffffff',
                                                padding: '10px 22px',
                                                borderRadius: '10px',
                                                border: 'none',
                                                fontWeight: 700,
                                                fontSize: '0.9rem',
                                                cursor: 'pointer',
                                                boxShadow: '0 3px 10px rgba(233,30,99,0.3)'
                                            }}
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                                            </svg>
                                            <span>Buka File Explorer</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setShowPresetPicker(!showPresetPicker)}
                                            style={{
                                                background: '#ffffff',
                                                color: '#4a293d',
                                                border: '1.5px solid #d4c0ce',
                                                padding: '10px 18px',
                                                borderRadius: '10px',
                                                fontWeight: 700,
                                                fontSize: '0.88rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {showPresetPicker ? 'Tutup Koleksi Preset' : 'Pilih dari Preset Bunga'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Preset Picker Dropdown */}
                            {showPresetPicker && !imageFile && (
                                <div style={{ background: '#ffffff', border: '1px solid #ebdbe5', borderRadius: '12px', padding: '14px', marginTop: '10px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4a293d', display: 'block', marginBottom: '8px' }}>
                                        PILIH GAMBAR PRESET BUNGA:
                                    </span>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(75px, 1fr))', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                                        {PRESET_IMAGES.map((preset) => (
                                            <button
                                                key={preset.path}
                                                type="button"
                                                onClick={() => {
                                                    setFormData((prev) => ({ ...prev, img: preset.path }));
                                                    setPreviewUrl(preset.path);
                                                    setShowPresetPicker(false);
                                                }}
                                                style={{
                                                    border: previewUrl === preset.path ? '2px solid #e91e63' : '1px solid #e0e0e0',
                                                    borderRadius: '8px',
                                                    overflow: 'hidden',
                                                    padding: '2px',
                                                    background: previewUrl === preset.path ? '#fdf3f8' : '#fafafa',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <img src={preset.path} alt={preset.label} style={{ width: '100%', height: '46px', objectFit: 'cover', borderRadius: '5px' }} />
                                                <span style={{ fontSize: '0.62rem', fontWeight: 600, display: 'block', marginTop: '2px', color: '#555', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {preset.label}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ height: '1px', background: '#f0e4ec', margin: '32px 0' }} />

                    {/* Bagian 3: Deskripsi & Rincian Produk */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2d1724', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e91e63', color: '#fff', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
                            Deskripsi &amp; Informasi Tambahan
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#777', margin: 0 }}>
                            Tuliskan penjelasan produk, spesifikasi bunga, dan cara perawatan untuk pembeli.
                        </p>
                    </div>

                    {/* Deskripsi */}
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#333', marginBottom: '6px' }}>
                            Deskripsi Rinci Produk
                        </label>
                        <textarea
                            rows="4"
                            value={formData.description}
                            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="Tuliskan cerita buket bunga, kesegaran bunga yang digunakan, cocok untuk momen apa saja, dsb..."
                            style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #d4c0ce', fontSize: '0.95rem', lineHeight: 1.6, boxSizing: 'border-box' }}
                        />
                    </div>

                    {/* Spesifikasi Singkat */}
                    <div style={{ marginBottom: '24px', background: '#faf5f8', padding: '20px', borderRadius: '16px', border: '1px solid #ebdbe5' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#4a293d', display: 'block', marginBottom: '12px' }}>
                            Spesifikasi Buket Bunga:
                        </span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#666', marginBottom: '4px' }}>Bunga Utama</label>
                                <input
                                    type="text"
                                    value={formData.spesifikasi.bungaUtama}
                                    onChange={(e) => handleSpecChange('bungaUtama', e.target.value)}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.9rem', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#666', marginBottom: '4px' }}>Bunga Pendamping</label>
                                <input
                                    type="text"
                                    value={formData.spesifikasi.pendamping}
                                    onChange={(e) => handleSpecChange('pendamping', e.target.value)}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.9rem', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#666', marginBottom: '4px' }}>Ketahanan Segar</label>
                                <input
                                    type="text"
                                    value={formData.spesifikasi.ketahanan}
                                    onChange={(e) => handleSpecChange('ketahanan', e.target.value)}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.9rem', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#666', marginBottom: '4px' }}>Wrapping &amp; Pita</label>
                                <input
                                    type="text"
                                    value={formData.spesifikasi.wrapping}
                                    onChange={(e) => handleSpecChange('wrapping', e.target.value)}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.9rem', boxSizing: 'border-box' }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Petunjuk Perawatan */}
                    <div style={{ marginBottom: '32px', background: '#faf5f8', padding: '20px', borderRadius: '16px', border: '1px solid #ebdbe5' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#4a293d' }}>
                                Petunjuk Perawatan Bunga (Care Instructions):
                            </span>
                            <button
                                type="button"
                                onClick={handleAddCare}
                                style={{ background: '#ffffff', border: '1px solid #e91e63', color: '#e91e63', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                                + Tambah Poin
                            </button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {formData.care_instructions.map((tip, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#e91e63', color: '#fff', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                                        {idx + 1}
                                    </span>
                                    <input
                                        type="text"
                                        value={tip}
                                        onChange={(e) => handleCareChange(idx, e.target.value)}
                                        style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCare(idx)}
                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', fontSize: '1rem' }}
                                        title="Hapus baris ini"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tombol Simpan Produk */}
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                flex: 1,
                                padding: '14px 28px',
                                background: '#e91e63',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '1.05rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                boxShadow: '0 4px 16px rgba(233,30,99,0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px'
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                                <polyline points="7 3 7 8 15 8"></polyline>
                            </svg>
                            <span>{isSubmitting ? 'Menyimpan Produk...' : 'Simpan & Terbitkan Produk ke Toko'}</span>
                        </button>

                        <Link
                            href="/admin/shop"
                            style={{
                                padding: '14px 24px',
                                background: '#f3f4f6',
                                color: '#4b5563',
                                textDecoration: 'none',
                                borderRadius: '12px',
                                fontSize: '0.95rem',
                                fontWeight: 700
                            }}
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </main>

            <AdminFooter />
        </div>
    );
}
