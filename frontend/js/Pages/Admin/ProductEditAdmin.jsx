import React, { useState, useRef, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminNavbar from '../../Components/Admin/AdminNavbar';
import AdminFooter from '../../Components/Admin/AdminFooter';
import '../../../css/common/App.css';
import '../../../css/user/ShopUser.css';
import '../../../css/user/ProductDetailUser.css';

// Preset foto bunga
const PRESET_IMAGES = [
    { label: 'Buket Mawar Merah', path: '/images/products/buket-mawar-merah.jpg' },
    { label: 'Buket Lily Pink', path: '/images/products/buket-mawar-lily-pink.jpg' },
    { label: 'Buket Mawar Hati', path: '/images/products/buket-mawar-hati.jpg' },
    { label: 'Buket Uang Kipas', path: '/images/products/buket-uang-kipas.jpg' },
    { label: 'Papan Duka Cita', path: '/images/products/bunga-papan-duka-cita.jpg' },
    { label: 'Papan Pernikahan', path: '/images/products/bunga-papan-pernikahan.jpg' },
    { label: 'Papan Ulang Tahun', path: '/images/products/bunga-papan-ulang-tahun.jpg' },
    { label: 'Papan Dirgahayu', path: '/images/products/bunga-papan-dirgahayu.jpg' },
    { label: 'Papan Selamat Sukses', path: '/images/products/bunga-papan-selamat-sukses.jpg' },
    { label: 'Papan Pelantikan', path: '/images/products/bunga-papan-pelantikan.jpg' },
    { label: 'Papan Selamat Mewah', path: '/images/products/bunga-papan-selamat-mewah.jpg' },
    { label: 'Standing Duka Cita', path: '/images/products/standing-flower-duka-cita.jpg' },
    { label: 'Standing Mawar Lily', path: '/images/products/standing-flower-mawar-lily.jpg' },
];

export default function ProductEditAdmin({ product, categories = [], status }) {
    const [activeTab, setActiveTab] = useState('deskripsi');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPresetPicker, setShowPresetPicker] = useState(false);

    // State upload file
    const fileInputRef = useRef(null);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(product?.img || '/images/products/buket-mawar-merah.jpg');

    const [formData, setFormData] = useState({
        name: product?.name || '',
        category_id: product?.category_id || categories[0]?.id || 1,
        harga: product?.harga || 0,
        stock: product?.stock ?? 10,
        badge: product?.badge || '',
        is_hero: Boolean(product?.is_hero),
        img: product?.img || '/images/products/buket-mawar-merah.jpg',
        description: product?.description || '',
    });

    // Parse spesifikasi awal
    const initialSpecs = useMemo(() => {
        let specs = product?.spesifikasi;
        if (typeof specs === 'string') {
            try {
                specs = JSON.parse(specs);
            } catch (e) {
                specs = {};
            }
        }
        return specs && typeof specs === 'object' ? specs : {};
    }, [product?.spesifikasi]);

    const isCustomType = useMemo(() => {
        const name = (product?.name || '').toLowerCase();
        const badge = (product?.badge || '').toLowerCase();
        return name.includes('custom') || badge.includes('custom') || Boolean(initialSpecs?.custom_sizes);
    }, [product?.name, product?.badge, initialSpecs]);

    const [hasSizes, setHasSizes] = useState(() => {
        if (Array.isArray(initialSpecs?.custom_sizes) && initialSpecs.custom_sizes.length > 0) return true;
        return isCustomType;
    });

    const [sizesList, setSizesList] = useState(() => {
        if (Array.isArray(initialSpecs?.custom_sizes) && initialSpecs.custom_sizes.length > 0) {
            return initialSpecs.custom_sizes;
        }
        if (isCustomType) {
            return [
                { id: '2x1', label: 'Ukuran 2x1', price: Number(product?.harga) || 400000 },
                { id: '2x11_4', label: 'Ukuran 2x11¹/⁴', price: 700000 },
                { id: '2x1_4', label: 'Ukuran 2x1¹/4', price: 750000 },
                { id: '2x1_50', label: 'Ukuran 2x1¹/⁵⁰', price: 1000000 },
            ];
        }
        return [];
    });

    const handleSizeChange = (index, field, value) => {
        setSizesList((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            if (index === 0 && field === 'price') {
                setFormData((f) => ({ ...f, harga: Number(value) }));
            }
            return updated;
        });
    };

    const handleAddSize = () => {
        const nextNum = sizesList.length + 1;
        setSizesList((prev) => [
            ...prev,
            {
                id: `custom_${Date.now()}`,
                label: `Ukuran Baru #${nextNum}`,
                price: Number(formData.harga) || 500000,
            },
        ]);
    };

    const handleRemoveSize = (index) => {
        setSizesList((prev) => prev.filter((_, i) => i !== index));
    };

    // Handler upload file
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
        payload.append('is_hero', formData.is_hero ? '1' : '0');
        payload.append('description', formData.description || '');

        // Sertakan spesifikasi beserta custom_sizes
        const updatedSpecs = {
            ...initialSpecs,
            custom_sizes: hasSizes && sizesList.length > 0 ? sizesList : null,
        };
        payload.append('spesifikasi', JSON.stringify(updatedSpecs));

        if (product?.care_instructions) {
            payload.append('care_instructions', typeof product.care_instructions === 'string' ? product.care_instructions : JSON.stringify(product.care_instructions));
        }

        if (imageFile) {
            payload.append('image_file', imageFile);
        } else {
            payload.append('img', formData.img || '');
        }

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
                                ✎ EDIT HALAMAN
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

            {/* Form edit produk */}
            <form onSubmit={handleSubmit}>
                <main className="prod-detail-main">
                    <div className="container">
                        <div className="prod-detail-grid">
                            {/* Galeri & upload foto */}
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

                                {/* Area upload foto */}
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

                            {/* Form input & tabs */}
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

                                {/* Opsi Hero Banner */}
                                <div
                                    style={{
                                        background: formData.is_hero ? 'linear-gradient(135deg, #fff0f5 0%, #ffe4ec 100%)' : '#faf5f8',
                                        border: formData.is_hero ? '2px solid #e91e63' : '1.5px dashed #d4c0ce',
                                        borderRadius: '14px',
                                        padding: '14px 18px',
                                        marginBottom: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '14px',
                                        transition: 'all 0.2s ease',
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => setFormData((prev) => ({ ...prev, is_hero: !prev.is_hero }))}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '50%',
                                                backgroundColor: formData.is_hero ? '#e91e63' : '#ffffff',
                                                border: '1.5px solid ' + (formData.is_hero ? '#e91e63' : '#d4c0ce'),
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '1.25rem',
                                                flexShrink: 0,
                                            }}
                                        >
                                            🌟
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: formData.is_hero ? '#c2185b' : '#2d1724' }}>
                                                Tampilkan di Banner Utama (Hero)
                                            </div>
                                            <div style={{ fontSize: '0.78rem', color: '#666', marginTop: '2px' }}>
                                                Jadikan produk ini sorotan utama di halaman depan (Guest) & Dashboard Pelanggan
                                            </div>
                                        </div>
                                    </div>
                                    <label
                                        style={{ position: 'relative', display: 'inline-block', width: '46px', height: '24px', margin: 0, cursor: 'pointer' }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={formData.is_hero}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, is_hero: e.target.checked }))}
                                            style={{ opacity: 0, width: 0, height: 0 }}
                                        />
                                        <span
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                bottom: 0,
                                                backgroundColor: formData.is_hero ? '#e91e63' : '#ccc',
                                                borderRadius: '24px',
                                                transition: '0.2s',
                                            }}
                                        >
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    height: '18px',
                                                    width: '18px',
                                                    left: formData.is_hero ? '24px' : '3px',
                                                    bottom: '3px',
                                                    backgroundColor: 'white',
                                                    borderRadius: '50%',
                                                    transition: '0.2s',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                }}
                                            />
                                        </span>
                                    </label>
                                </div>

                                {/* Input Nama Produk */}
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ fontFamily: "'Poppins', sans-serif", fontSize: '0.78rem', fontWeight: 700, color: '#4a293d', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                        Nama Rangkaian Bunga
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                        required
                                        style={{
                                            fontFamily: "'Poppins', sans-serif",
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            border: '2px solid #e91e63',
                                            fontSize: '1.25rem',
                                            fontWeight: 700,
                                            color: '#1a1a1a',
                                            background: '#ffffff'
                                        }}
                                    />
                                </div>

                                {/* Input Harga & Stok */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', marginBottom: '20px' }}>
                                    <div>
                                        <label style={{ fontFamily: "'Poppins', sans-serif", fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Harga Produk (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.harga}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, harga: Number(e.target.value) }))}
                                            required
                                            min="0"
                                            style={{
                                                fontFamily: "'Poppins', sans-serif",
                                                width: '100%',
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '1.25rem',
                                                fontWeight: 700,
                                                color: '#e91e63',
                                                background: '#ffffff',
                                                letterSpacing: '0.02em'
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ fontFamily: "'Poppins', sans-serif", fontSize: '0.78rem', fontWeight: 700, color: '#8c2d58', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                                            Stok Tersedia
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.stock}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, stock: Number(e.target.value) }))}
                                            required
                                            min="0"
                                            style={{
                                                fontFamily: "'Poppins', sans-serif",
                                                width: '100%',
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #d4c0ce',
                                                fontSize: '1.25rem',
                                                fontWeight: 700,
                                                color: '#2d1724',
                                                background: '#ffffff',
                                                letterSpacing: '0.02em'
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Kelola Pilihan Ukuran & Harga Bertingkat */}
                                <div style={{
                                    background: '#ffffff',
                                    border: '1.5px solid #fbcfe8',
                                    borderRadius: '16px',
                                    padding: '18px 20px',
                                    marginBottom: '22px',
                                    boxShadow: '0 2px 10px rgba(233, 30, 99, 0.04)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '1.1rem' }}>📏</span>
                                                <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#831843' }}>
                                                    PILIHAN UKURAN & HARGA VARIASI
                                                </span>
                                                {isCustomType && (
                                                    <span style={{ fontSize: '0.72rem', background: '#fce7f3', color: '#be185d', fontWeight: 700, padding: '2px 8px', borderRadius: '12px' }}>
                                                        PRODUK CUSTOM
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '4px 0 0' }}>
                                                Atur nama ukuran dan nominal harganya masing-masing. Harga ini akan tampil sebagai pilihan tombol di halaman produk pelanggan.
                                            </p>
                                        </div>

                                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700, color: '#be185d' }}>
                                            <input
                                                type="checkbox"
                                                checked={hasSizes}
                                                onChange={(e) => {
                                                    const checked = e.target.checked;
                                                    setHasSizes(checked);
                                                    if (checked && sizesList.length === 0) {
                                                        setSizesList([
                                                            { id: '2x1', label: 'Ukuran 2x1', price: Number(formData.harga) || 400000 },
                                                            { id: '2x11_4', label: 'Ukuran 2x11¹/⁴', price: 700000 },
                                                            { id: '2x1_4', label: 'Ukuran 2x1¹/4', price: 750000 },
                                                            { id: '2x1_50', label: 'Ukuran 2x1¹/⁵⁰', price: 1000000 },
                                                        ]);
                                                    }
                                                }}
                                                style={{ width: '16px', height: '16px', accentColor: '#e91e63' }}
                                            />
                                            <span>Aktifkan Variasi Ukuran</span>
                                        </label>
                                    </div>

                                    {hasSizes && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {sizesList.map((sizeItem, idx) => (
                                                <div
                                                    key={sizeItem.id || idx}
                                                    style={{
                                                        display: 'grid',
                                                        gridTemplateColumns: 'minmax(140px, 1.5fr) minmax(140px, 1.2fr) 40px',
                                                        gap: '10px',
                                                        alignItems: 'center',
                                                        background: '#fdf2f8',
                                                        padding: '10px 14px',
                                                        borderRadius: '12px',
                                                        border: '1px solid #fbcfe8'
                                                    }}
                                                >
                                                    <div>
                                                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9d174d', display: 'block', marginBottom: '3px' }}>
                                                            Label Ukuran {idx === 0 ? '(Dasar/Default)' : ''}
                                                        </span>
                                                        <input
                                                            type="text"
                                                            value={sizeItem.label}
                                                            onChange={(e) => handleSizeChange(idx, 'label', e.target.value)}
                                                            placeholder="Contoh: Ukuran 2x1"
                                                            style={{
                                                                width: '100%',
                                                                padding: '8px 12px',
                                                                borderRadius: '8px',
                                                                border: '1px solid #d4c0ce',
                                                                fontSize: '0.88rem',
                                                                fontWeight: 700,
                                                                color: '#1f2937',
                                                                background: '#ffffff',
                                                                boxSizing: 'border-box'
                                                            }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9d174d', display: 'block', marginBottom: '3px' }}>
                                                            Harga Ukuran Ini (Rp)
                                                        </span>
                                                        <input
                                                            type="number"
                                                            value={sizeItem.price}
                                                            onChange={(e) => handleSizeChange(idx, 'price', Number(e.target.value))}
                                                            min="0"
                                                            step="1000"
                                                            placeholder="400000"
                                                            style={{
                                                                width: '100%',
                                                                padding: '8px 12px',
                                                                borderRadius: '8px',
                                                                border: '1.5px solid #e91e63',
                                                                fontSize: '0.92rem',
                                                                fontWeight: 800,
                                                                color: '#be185d',
                                                                background: '#ffffff',
                                                                boxSizing: 'border-box'
                                                            }}
                                                        />
                                                    </div>

                                                    <div style={{ paddingTop: '16px', display: 'flex', justifyContent: 'center' }}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSize(idx)}
                                                            disabled={sizesList.length <= 1}
                                                            title="Hapus ukuran ini"
                                                            style={{
                                                                background: 'transparent',
                                                                border: 'none',
                                                                color: sizesList.length <= 1 ? '#d1d5db' : '#ef4444',
                                                                cursor: sizesList.length <= 1 ? 'not-allowed' : 'pointer',
                                                                fontSize: '1.2rem',
                                                                padding: '4px',
                                                                lineHeight: 1
                                                            }}
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                                                <button
                                                    type="button"
                                                    onClick={handleAddSize}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: '#ffffff',
                                                        border: '1.5px dashed #e91e63',
                                                        color: '#be185d',
                                                        padding: '8px 16px',
                                                        borderRadius: '10px',
                                                        fontSize: '0.82rem',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    + Tambah Ukuran / Variasi Baru
                                                </button>
                                                <span style={{ fontSize: '0.76rem', color: '#9ca3af' }}>
                                                    Total: {sizesList.length} variasi ukuran
                                                </span>
                                            </div>
                                        </div>
                                    )}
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

                                {/* Deskripsi Produk */}
                                <div className="prod-tabs-container">
                                    <div className="prod-tab-content">
                                        <div className="prod-tab-pane">
                                            <label style={{ fontSize: '0.9rem', fontWeight: 700, color: '#2d1724', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                                <img src="/images/icons/desc.png" alt="" style={{ width: '18px', height: '18px' }} />
                                                <span>Deskripsi Lengkap Produk:</span>
                                            </label>
                                            <textarea
                                                rows="6"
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
