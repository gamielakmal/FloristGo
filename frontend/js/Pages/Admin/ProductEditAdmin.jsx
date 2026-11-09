import React, { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/app.css';
import '../../../css/user/shop.css';
import '../../../css/user/product-detail.css';

// Preset foto bunga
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

export default function ProductEditAdmin({ product, categories = [], status }) {
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPresetPicker, setShowPresetPicker] = useState(false);

    // File upload state dari komputer (File Explorer)
    const fileInputRef = useRef(null);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(product?.img || '/images/products/classic-mawar.jpg');

    // Initial values
    const initialCare = Array.isArray(product?.care_instructions) && product.care_instructions.length > 0
        ? product.care_instructions
        : [
            'Potong batang bunga 1-2 cm secara diagonal (45 derajat) sebelum diletakkan di vas air.',
            'Gunakan air bersih bersuhu sejuk dan campurkan serbuk pengawet bunga (flower food).',
            'Ganti air pada vas secara berkala setiap 1-2 hari.',
            'Jauhkan dari sinar matahari langsung, hawa panas dapur, dan hembusan angin langsung AC.'
        ];

    const initialSpecs = (product?.spesifikasi && typeof product.spesifikasi === 'object')
        ? product.spesifikasi
        : {
            bungaUtama: 'Mawar Semi-Holland Segar',
            pendamping: "Baby's Breath & Daun Eucalyptus Segar",
            ketahanan: '3 - 7 Hari (dalam suhu ruangan)',
            wrapping: 'Kertas Waterproof Premium Korea & Pita Satin',
            bonus: 'Free Custom Greeting Card & Flower Food Pack',
            pengiriman: 'Bisa Instant Courier (Grab / Gojek) & Kurir Florist'
        };

    const [formData, setFormData] = useState({
        name: product?.name || '',
        category_id: product?.category_id || categories[0]?.id || 1,
        harga: product?.harga || 0,
        stock: product?.stock ?? 10,
        badge: product?.badge || '',
        img: product?.img || '/images/products/classic-mawar.jpg',
        description: product?.description || '',
        care_instructions: [...initialCare],
        spesifikasi: { ...initialSpecs },
    });

    // Handler upload file dari komputer (File Explorer)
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
        setPreviewUrl(formData.img || product?.img || '/images/products/classic-mawar.jpg');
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
        payload.append('_method', 'put');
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

        router.post(`/admin/products/${product.id}`, payload, {
            forceFormData: true,
            onFinish: () => setIsSubmitting(false),
        });
    };

    return (
        <div className="prod-detail-page">
            <Head title={`Edit: ${product.name} - Admin FloristGo`} />
            <AdminNavbar />

            {/* Banner Header */}
            <header className="prod-detail-header" aria-label="Edit Produk Admin">
                <div className="container prod-detail-header__inner">
                    <nav className="prod-breadcrumb" aria-label="Breadcrumb">
                        <Link href="/admin">Admin</Link>
                        <span className="prod-breadcrumb__sep">›</span>
                        <Link href="/admin/shop">Katalog Toko</Link>
                        <span className="prod-breadcrumb__sep">›</span>
                        <Link href={`/admin/products/${product.id}`}>{product.name}</Link>
                        <span className="prod-breadcrumb__sep">›</span>
                        <span className="prod-breadcrumb__current">Edit</span>
                    </nav>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 193, 7, 0.2)', border: '1px solid rgba(255, 193, 7, 0.5)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: '#ffd54f', letterSpacing: '0.04em', marginBottom: '8px' }}>
                                ✎ MODE LANGSUNG EDIT HALAMAN
                            </div>
                            <h1 className="prod-detail-header__title" style={{ margin: 0 }}>
                                Edit Produk: {formData.name || product.name}
                            </h1>
                        </div>

                        {/* Tombol aksi atas */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '12px 24px',
                                    background: '#e91e63',
                                    color: '#ffffff',
                                    borderRadius: '50px',
                                    border: 'none',
                                    fontWeight: 700,
                                    fontSize: '0.9rem',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(233,30,99,0.4)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                                    <polyline points="7 3 7 8 15 8"></polyline>
                                </svg>
                                <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                            </button>

                            <Link
                                href={`/admin/products/${product.id}`}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '12px 20px',
                                    background: 'rgba(255,255,255,0.12)',
                                    color: '#ffffff',
                                    borderRadius: '50px',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    border: '1px solid rgba(255,255,255,0.25)'
                                }}
                            >
                                Batal
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Notifikasi Status */}
            {status && (
                <div className="container" style={{ marginTop: '20px' }}>
                    <div style={{
                        background: '#e8f5e9',
                        color: '#2e7d32',
                        border: '1px solid #c8e6c9',
                        padding: '12px 18px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>{status}</span>
                    </div>
                </div>
            )}

            {/* Form Konten Utama yang Tampilannya Persis Halaman Detail */}
            <form onSubmit={handleSubmit}>
                <main className="prod-detail-main">
                    <div className="container">
                        <div className="prod-detail-grid">
                            {/* Kolom Kiri: Galeri Foto & Fitur Upload File Komputer */}
                            <div className="prod-detail-media">
                                <div className="prod-detail-main-img-wrap" style={{ position: 'relative' }}>
                                    <img
                                        src={previewUrl}
                                        alt={formData.name}
                                        className="prod-detail-main-img"
                                        onError={(e) => { e.currentTarget.src = '/images/products/classic-mawar.jpg'; }}
                                    />
                                    {formData.badge && (
                                        <span className={`prod-detail-badge ${formData.badge === 'Promo' ? 'prod-detail-badge--promo' :
                                            formData.badge === 'Baru' ? 'prod-detail-badge--baru' : ''
                                            }`}>
                                            {formData.badge}
                                        </span>
                                    )}
                                </div>

                                {/* Area Kontrol Akses File & Upload Foto dari Komputer */}
                                <div style={{ background: '#fdf6fa', border: '1.5px dashed #e91e63', borderRadius: '16px', padding: '16px', textAlign: 'center' }}>
                                    {/* Hidden File Input */}
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        accept="image/png, image/jpeg, image/jpg, image/webp"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />

                                    {imageFile ? (
                                        <div>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e8f5e9', color: '#2e7d32', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>
                                                ✓ Foto dari Komputer Terpilih
                                            </div>
                                            <p style={{ fontSize: '0.82rem', color: '#333', fontWeight: 600, margin: '4px 0 10px', wordBreak: 'break-all' }}>
                                                {imageFile.name} ({(imageFile.size / 1024).toFixed(1)} KB)
                                            </p>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    style={{ background: '#ffffff', border: '1.5px solid #d4c0ce', color: '#333', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                                                >
                                                    Ganti Foto Lain
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleClearUploadedFile}
                                                    style={{ background: '#fff0f3', border: '1.5px solid #ffcdd2', color: '#d32f2f', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                                                >
                                                    Batalkan File
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#2d1724', marginBottom: '6px' }}>
                                                Unggah Foto Rangkaian Bunga
                                            </div>
                                            <p style={{ fontSize: '0.78rem', color: '#666', margin: '0 0 12px' }}>
                                                Pilih langsung file gambar dari penyimpanan komputer / File Explorer Anda.
                                            </p>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: '#e91e63',
                                                        color: '#ffffff',
                                                        border: 'none',
                                                        padding: '10px 18px',
                                                        borderRadius: '10px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        boxShadow: '0 2px 8px rgba(233,30,99,0.3)'
                                                    }}
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                                        <polyline points="17 8 12 3 7 8"></polyline>
                                                        <line x1="12" y1="3" x2="12" y2="15"></line>
                                                    </svg>
                                                    <span>Pilih File dari Komputer</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setShowPresetPicker(!showPresetPicker)}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: '#ffffff',
                                                        color: '#4a293d',
                                                        border: '1.5px solid #d4c0ce',
                                                        padding: '10px 16px',
                                                        borderRadius: '10px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 700,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <span>{showPresetPicker ? 'Tutup Koleksi' : 'Koleksi Preset'}</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Kotak Pilihan Foto Bunga Preset */}
                                {showPresetPicker && !imageFile && (
                                    <div style={{ background: '#ffffff', border: '1.5px solid #ebdbe5', borderRadius: '16px', padding: '16px', marginTop: '12px' }}>
                                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#4a293d', marginBottom: '10px' }}>
                                            PILIH FOTO DARI KOLEKSI BUNGA:
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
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
                                                        borderRadius: '10px',
                                                        overflow: 'hidden',
                                                        padding: '4px',
                                                        background: '#fafafa',
                                                        cursor: 'pointer',
                                                        textAlign: 'center'
                                                    }}
                                                >
                                                    <img src={preset.path} alt={preset.label} style={{ width: '100%', height: '54px', objectFit: 'cover', borderRadius: '6px' }} />
                                                    <span style={{ fontSize: '0.68rem', fontWeight: 600, display: 'block', marginTop: '2px', color: '#555', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {preset.label}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Kolom Kanan: Input Form Langsung Edit + Tabs Yang Menyatu */}
                            <div className="prod-detail-info">
                                {/* Baris Kategori & Badge */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Kategori Bunga
                                        </label>
                                        <select
                                            value={formData.category_id}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                                            style={{
                                                width: '100%',
                                                padding: '10px 14px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '0.9rem',
                                                fontWeight: 600,
                                                background: '#ffffff'
                                            }}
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
                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Label / Badge
                                        </label>
                                        <select
                                            value={formData.badge}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                                            style={{
                                                width: '100%',
                                                padding: '10px 14px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '0.9rem',
                                                fontWeight: 600,
                                                background: '#ffffff'
                                            }}
                                        >
                                            <option value="">(Tanpa Badge)</option>
                                            <option value="Promo">Promo</option>
                                            <option value="Baru">Baru</option>
                                            <option value="Best Seller">Best Seller</option>
                                            <option value="Eksklusif">Eksklusif</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Input Nama Produk */}
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4a293d', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                        Nama Rangkaian Bunga
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            border: '2px solid #e91e63',
                                            fontSize: '1.35rem',
                                            fontWeight: 800,
                                            color: '#1a1a1a',
                                            background: '#ffffff'
                                        }}
                                    />
                                </div>

                                {/* Input Harga & Stok */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', marginBottom: '20px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Harga Produk (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.harga}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, harga: Number(e.target.value) }))}
                                            required
                                            min="0"
                                            style={{
                                                width: '100%',
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '1.2rem',
                                                fontWeight: 800,
                                                color: '#e91e63',
                                                background: '#ffffff'
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Stok Tersedia
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.stock}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, stock: Number(e.target.value) }))}
                                            required
                                            min="0"
                                            style={{
                                                width: '100%',
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '1.2rem',
                                                fontWeight: 800,
                                                color: '#2d1724',
                                                background: '#ffffff'
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Kotak Tombol Simpan Bawah */}
                                <div style={{ background: '#fdf3f8', border: '1px solid #f9d6e8', borderRadius: '16px', padding: '16px 20px', display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        style={{
                                            flex: '1',
                                            minWidth: '180px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            background: '#e91e63',
                                            color: '#ffffff',
                                            padding: '12px 24px',
                                            borderRadius: '10px',
                                            fontWeight: 800,
                                            fontSize: '0.95rem',
                                            border: 'none',
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 14px rgba(233,30,99,0.35)'
                                        }}
                                    >
                                        <span>{isSubmitting ? 'Menyimpan...' : 'Simpan'}</span>
                                    </button>

                                    <Link
                                        href={`/admin/products/${product.id}`}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '12px 20px',
                                            background: '#ffffff',
                                            color: '#555',
                                            border: '1.5px solid #d4c0ce',
                                            borderRadius: '10px',
                                            fontWeight: 700,
                                            fontSize: '0.9rem',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Lihat Detail
                                    </Link>
                                </div>

                                {/* Tabs Section (Menyatu di Dalam Card Sesuai Detail User & Admin) */}
                                <div className="prod-tabs-container">
                                    <div className="prod-tab-nav" role="tablist">
                                        <button
                                            type="button"
                                            className={`prod-tab-btn ${activeTab === 'deskripsi' ? 'prod-tab-btn--active' : ''}`}
                                            onClick={() => setActiveTab('deskripsi')}
                                            role="tab"
                                        >
                                            <img src="/images/icons/desc.png" alt="" style={{ width: '18px', height: '18px' }} />
                                            <span>Edit Deskripsi</span>
                                        </button>

                                        <button
                                            type="button"
                                            className={`prod-tab-btn ${activeTab === 'spesifikasi' ? 'prod-tab-btn--active' : ''}`}
                                            onClick={() => setActiveTab('spesifikasi')}
                                            role="tab"
                                        >
                                            <img src="/images/icons/info.png" alt="" style={{ width: '18px', height: '18px' }} />
                                            <span>Edit Spesifikasi</span>
                                        </button>

                                        <button
                                            type="button"
                                            className={`prod-tab-btn ${activeTab === 'perawatan' ? 'prod-tab-btn--active' : ''}`}
                                            onClick={() => setActiveTab('perawatan')}
                                            role="tab"
                                        >
                                            <img src="/images/icons/guarantee.png" alt="" style={{ width: '18px', height: '18px' }} />
                                            <span>Petunjuk Perawatan</span>
                                        </button>
                                    </div>

                                    <div className="prod-tab-content">
                                        {/* Tab 1: Edit Deskripsi */}
                                        {activeTab === 'deskripsi' && (
                                            <div className="prod-tab-pane">
                                                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2d1724', display: 'block', marginBottom: '8px' }}>
                                                    Deskripsi Lengkap Produk:
                                                </label>
                                                <textarea
                                                    rows="5"
                                                    value={formData.description}
                                                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                                                    placeholder="Tuliskan cerita, makna bunga, dan detail buket ini..."
                                                    style={{
                                                        width: '100%',
                                                        padding: '12px 14px',
                                                        borderRadius: '10px',
                                                        border: '1.5px solid #d4c0ce',
                                                        fontSize: '0.92rem',
                                                        lineHeight: 1.6,
                                                        fontFamily: 'inherit',
                                                        boxSizing: 'border-box'
                                                    }}
                                                />
                                            </div>
                                        )}

                                        {/* Tab 2: Edit Spesifikasi */}
                                        {activeTab === 'spesifikasi' && (
                                            <div className="prod-tab-pane">
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Bunga Utama
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.bungaUtama || ''}
                                                            onChange={(e) => handleSpecChange('bungaUtama', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Bunga Pendamping
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.pendamping || ''}
                                                            onChange={(e) => handleSpecChange('pendamping', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Ketahanan Segar
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.ketahanan || ''}
                                                            onChange={(e) => handleSpecChange('ketahanan', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Wrapping &amp; Pita
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.wrapping || ''}
                                                            onChange={(e) => handleSpecChange('wrapping', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Bonus Tambahan
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.bonus || ''}
                                                            onChange={(e) => handleSpecChange('bonus', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666', display: 'block', marginBottom: '4px' }}>
                                                            Metode Pengiriman
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={formData.spesifikasi.pengiriman || ''}
                                                            onChange={(e) => handleSpecChange('pengiriman', e.target.value)}
                                                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Tab 3: Edit Petunjuk Perawatan */}
                                        {activeTab === 'perawatan' && (
                                            <div className="prod-tab-pane">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2d1724' }}>
                                                        Daftar Petunjuk Perawatan Bunga:
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={handleAddCare}
                                                        style={{ background: '#fdf3f8', border: '1px solid #e91e63', color: '#e91e63', padding: '5px 12px', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                                                    >
                                                        + Tambah Poin
                                                    </button>
                                                </div>

                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {formData.care_instructions.map((tip, idx) => (
                                                        <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                            <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#ebdbe5', color: '#2d1724', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0 }}>
                                                                {idx + 1}
                                                            </span>
                                                            <input
                                                                type="text"
                                                                value={tip}
                                                                onChange={(e) => handleCareChange(idx, e.target.value)}
                                                                style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '0.88rem', boxSizing: 'border-box' }}
                                                                placeholder="Tuliskan petunjuk perawatan bunga..."
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveCare(idx)}
                                                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', fontSize: '1rem' }}
                                                                title="Hapus poin ini"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </form>

            <AdminFooter />
        </div>
    );
}
