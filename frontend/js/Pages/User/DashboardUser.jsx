import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import Navbar from '../../Components/Template/Navbar';
import Footer from '../../Components/Template/Footer';
import '../../../css/common/App.css';
import '../../../css/user/DashboardUser.css';

export default function Dashboard({ orders = [], activeOrdersCount = 0, totalOrdersCount = 0, heroProduct = null, status }) {
    const { auth, errors: serverErrors = {} } = usePage().props;
    const user = auth?.user || { name: 'Pelanggan', email: '', phone: '', address: '', avatar: '', google_id: null };

    // Tab
    const [activeTab, setActiveTab] = useState('overview');

    // Modal
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Avatar
    const [avatarPreview, setAvatarPreview] = useState(user.avatar || null);
    const [avatarFile, setAvatarFile] = useState(null);

    // Profil
    const [profileData, setProfileData] = useState({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
    });
    const [isProfileSaving, setIsProfileSaving] = useState(false);
    const [profileFeedback, setProfileFeedback] = useState(null);

    // Password
    const {
        data: passwordData,
        setData: setPasswordData,
        put: updatePassword,
        processing: isPasswordSaving,
        errors: passwordErrors,
        reset: resetPasswordForm,
        recentlySuccessful: passwordSuccess
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Notifikasi
    const [visibleStatus, setVisibleStatus] = useState(status || null);
    const [visiblePasswordSuccess, setVisiblePasswordSuccess] = useState(false);

    // Toggle lihat password
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        if (status) {
            setVisibleStatus(status);
            const timer = setTimeout(() => setVisibleStatus(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    useEffect(() => {
        if (profileFeedback) {
            const timer = setTimeout(() => setProfileFeedback(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [profileFeedback]);

    useEffect(() => {
        if (passwordSuccess) {
            setVisiblePasswordSuccess(true);
            const timer = setTimeout(() => setVisiblePasswordSuccess(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [passwordSuccess]);

    // Handle input profil
    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData((prev) => ({ ...prev, [name]: value }));
    };

    // Handle ganti avatar
    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    // Simpan profil
    const handleProfileSubmit = (e) => {
        e.preventDefault();
        setIsProfileSaving(true);
        setProfileFeedback(null);

        const formData = new FormData();
        formData.append('name', profileData.name);
        formData.append('email', profileData.email);
        formData.append('phone', profileData.phone || '');
        formData.append('address', profileData.address || '');
        if (avatarFile) {
            formData.append('avatar_file', avatarFile);
        }

        router.post(route('profile.update'), formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setIsProfileSaving(false);
                setProfileFeedback({ type: 'success', message: 'Profil dan informasi akun berhasil diperbarui!' });
            },
            onError: (errs) => {
                setIsProfileSaving(false);
                const errMsg = Object.values(errs)[0] || 'Gagal menyimpan perubahan. Silakan periksa kembali data Anda.';
                setProfileFeedback({ type: 'error', message: errMsg });
            },
        });
    };

    // Simpan password
    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        updatePassword(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => resetPasswordForm(),
        });
    };

    const isGoogleAccount = Boolean(user.google_id);

    return (
        <div className="db-container">
            <Head title="Dashboard Akun - FloristGo" />

            {/* Navbar */}
            <Navbar isAuth={true} user={user} />

            <main className="db-wrapper">
                {/* Toast status */}
                {visibleStatus === 'profile-updated' && (
                    <div className="db-alert db-alert--success">
                        <img src="/images/icons/check.png" alt="Sukses" className="db-alert-icon" />
                        <span>Profil dan alamat akun Anda berhasil disimpan.</span>
                    </div>
                )}
                {profileFeedback && (
                    <div className={`db-alert db-alert--${profileFeedback.type}`}>
                        <img
                            src={profileFeedback.type === 'success' ? '/images/icons/check.png' : '/images/icons/info.png'}
                            alt={profileFeedback.type}
                            className="db-alert-icon"
                        />
                        <span>{profileFeedback.message}</span>
                    </div>
                )}
                {visiblePasswordSuccess && (
                    <div className="db-alert db-alert--success">
                        <img src="/images/icons/check.png" alt="Sukses" className="db-alert-icon" />
                        <span>Password akun Anda berhasil diperbarui!</span>
                    </div>
                )}

                {/* Header profil */}
                <section className="db-profile-hero">
                    <div className="db-profile-hero__left">
                        <div className="db-avatar-wrapper">
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt={user.name}
                                    className="db-avatar-img"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        if (e.currentTarget.nextElementSibling) {
                                            e.currentTarget.nextElementSibling.style.display = 'flex';
                                        }
                                    }}
                                />
                            ) : null}
                            <div
                                className="db-avatar-placeholder"
                                style={{ display: avatarPreview ? 'none' : 'flex' }}
                            >
                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        </div>

                        <div className="db-profile-info">
                            <div className="db-profile-name-row">
                                <h1 className="db-profile-name">{user.name}</h1>
                                {isGoogleAccount ? (
                                    <span className="db-badge-auth db-badge-auth--google">
                                        Google Terhubung
                                    </span>
                                ) : (
                                    <span className="db-badge-auth db-badge-auth--email">
                                        Akun Terdaftar
                                    </span>
                                )}
                            </div>
                            <div className="db-profile-meta">
                                <span className="db-profile-meta-item">
                                    <img src="/images/icons/email.png" alt="Email" className="db-meta-icon" />
                                    <span>{user.email}</span>
                                </span>
                                {user.phone && (
                                    <span className="db-profile-meta-item">
                                        <img src="/images/icons/phone.png" alt="Telepon" className="db-meta-icon" />
                                        <span>{user.phone}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="db-profile-hero__right">
                        <button
                            type="button"
                            onClick={() => setShowLogoutModal(true)}
                            className="db-btn-logout"
                        >
                            Keluar
                        </button>
                    </div>
                </section>

                {/* Tab navigasi */}
                <nav className="db-tabs-nav" aria-label="Menu Dashboard">
                    <button
                        type="button"
                        onClick={() => setActiveTab('overview')}
                        className={`db-tab-btn ${activeTab === 'overview' ? 'db-tab-btn--active' : ''}`}
                    >
                        Ringkasan Akun
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className={`db-tab-btn ${activeTab === 'profile' ? 'db-tab-btn--active' : ''}`}
                    >
                        Ubah Profil & Alamat
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className={`db-tab-btn ${activeTab === 'security' ? 'db-tab-btn--active' : ''}`}
                    >
                        Keamanan & Password
                    </button>
                </nav>

                {/* Tab ringkasan */}
                {activeTab === 'overview' && (
                    <div>
                        {/* Statistik */}
                        <div className="db-stats-grid">
                            <div className="db-stat-box">
                                <div className="db-stat-icon-wrap">
                                    <img src="/images/icons/kirim.png" alt="Pesanan Berlangsung" className="db-stat-icon-img" />
                                </div>
                                <div className="db-stat-content">
                                    <h4>{activeOrdersCount}</h4>
                                    <p>Pesanan Berlangsung</p>
                                </div>
                            </div>

                            <div className="db-stat-box">
                                <div className="db-stat-icon-wrap">
                                    <img src="/images/icons/order-history.png" alt="Total Semua Pesanan" className="db-stat-icon-img" />
                                </div>
                                <div className="db-stat-content">
                                    <h4>{totalOrdersCount}</h4>
                                    <p>Total Semua Pesanan</p>
                                </div>
                            </div>
                        </div>

                        {/* Info profil */}
                        <div className="db-card">
                            <div className="db-card__header">
                                <div>
                                    <h2 className="db-card__title">Informasi Pengiriman Anda</h2>
                                    <p className="db-card__subtitle">Alamat dan kontak yang digunakan untuk pengiriman buket bunga</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('profile')}
                                    className="db-card__link"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                >
                                    Ubah Data →
                                </button>
                            </div>

                            <div className="db-info-grid">
                                <div className="db-info-item">
                                    <div className="db-info-item__label">Nama Penerima / Username</div>
                                    <div className="db-info-item__value">{user.name}</div>
                                </div>

                                <div className="db-info-item">
                                    <div className="db-info-item__label">Nomor WhatsApp / Telepon</div>
                                    <div className={`db-info-item__value ${!user.phone ? 'db-info-item__value--muted' : ''}`}>
                                        {user.phone || 'Belum ditambahkan'}
                                    </div>
                                </div>

                                <div className="db-info-item db-info-item--full">
                                    <div className="db-info-item__label">Alamat Lengkap Pengiriman</div>
                                    <div className={`db-info-item__value ${!user.address ? 'db-info-item__value--muted' : ''}`}>
                                        {user.address || 'Belum ada alamat tersimpan. Silakan lengkapi alamat pengiriman Anda.'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pesanan */}
                        <div className="db-card">
                            <div className="db-card__header">
                                <div>
                                    <h2 className="db-card__title">Pesanan Terbaru</h2>
                                    <p className="db-card__subtitle">Pantau status pesanan dan buket bunga yang sedang dikirim</p>
                                </div>
                                <a href="/track-order" className="db-card__link">
                                    Lihat Semua di Track Order →
                                </a>
                            </div>

                            {orders && orders.length > 0 ? (
                                <div className="db-order-list">
                                    {orders.map((ord) => (
                                        <div key={ord.id} className="db-order-row">
                                            <div>
                                                <div className="db-order-code">#{ord.order_number}</div>
                                                <div className="db-order-date">
                                                    {new Date(ord.created_at).toLocaleDateString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                    })}
                                                </div>
                                            </div>

                                            <div>
                                                <span className={`db-order-badge db-order-badge--${ord.status}`}>
                                                    {ord.status === 'pending'
                                                        ? 'Pesanan Dibuat'
                                                        : ord.status === 'processing'
                                                            ? 'Dirangkai'
                                                            : ord.status === 'shipped'
                                                                ? 'Dikirim'
                                                                : ord.status === 'completed'
                                                                    ? 'Diterima'
                                                                    : ord.status}
                                                </span>
                                            </div>

                                            <div>
                                                <span className="db-order-price">
                                                    Rp {Number(ord.total_price || 0).toLocaleString('id-ID')}
                                                </span>
                                            </div>

                                            <div>
                                                <a
                                                    href={`/track-order?code=${ord.order_number}`}
                                                    className="db-btn-track db-btn-track--sm"
                                                >
                                                    Detail Pesanan
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="db-order-empty">
                                    <div className="db-order-empty__icon-box">
                                        <img src="/images/icons/empty-order.png" alt="Belum Ada Riwayat Pesanan" className="db-order-empty-img" />
                                    </div>
                                    <p className="db-empty-title">
                                        Belum Ada Riwayat Pesanan
                                    </p>
                                    <p className="db-empty-desc">
                                        Pilih bunga segar favorit Anda di katalog kami dan kirimkan ke orang tersayang!
                                    </p>
                                    <a href="/shop" className="db-btn-shop">
                                        Mulai Belanja Sekarang
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Tab profil */}
                {activeTab === 'profile' && (
                    <div className="db-card">
                        <div className="db-card__header">
                            <div>
                                <h2 className="db-card__title">Pengaturan Profil & Informasi Kontak</h2>
                                <p className="db-card__subtitle">
                                    Perbarui nama, foto profil, nomor telepon kurir, serta alamat pengiriman Anda
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleProfileSubmit} className="db-form">
                            {/* Foto profil */}
                            <div className="db-avatar-edit-box">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt="Preview Avatar"
                                        className="db-avatar-preview"
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                            if (e.currentTarget.nextElementSibling) {
                                                e.currentTarget.nextElementSibling.style.display = 'flex';
                                            }
                                        }}
                                    />
                                ) : null}
                                <div
                                    className="db-avatar-placeholder"
                                    style={{
                                        display: avatarPreview ? 'none' : 'flex',
                                        width: '80px',
                                        height: '80px',
                                        fontSize: '1.8rem',
                                    }}
                                >
                                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </div>

                                <div className="db-avatar-upload-cta">
                                    <label htmlFor="avatar-input" className="db-btn-upload-file">
                                        Ubah Foto
                                    </label>
                                    <input
                                        id="avatar-input"
                                        type="file"
                                        accept="image/png, image/jpeg, image/jpg, image/webp"
                                        onChange={handleAvatarChange}
                                        style={{ display: 'none' }}
                                    />
                                    <p className="db-upload-hint">
                                        Format didukung: JPG, PNG, WEBP (Ukuran maks. 3MB)
                                    </p>
                                </div>
                            </div>

                            {/* Nama & Email */}
                            <div className="db-form-row">
                                <div className="db-form-group">
                                    <label htmlFor="name" className="db-label">
                                        Nama Lengkap / Username <span>*</span>
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={profileData.name}
                                        onChange={handleProfileChange}
                                        className="db-input"
                                        placeholder="Contoh: Gamiel Akmal"
                                        required
                                    />
                                    {serverErrors?.name && (
                                        <span className="db-field-error">{serverErrors.name}</span>
                                    )}
                                </div>

                                <div className="db-form-group">
                                    <label htmlFor="email" className="db-label">
                                        Alamat Email <span>*</span>
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={profileData.email}
                                        onChange={handleProfileChange}
                                        className="db-input"
                                        placeholder="nama@email.com"
                                        disabled={isGoogleAccount}
                                        required
                                    />
                                    {isGoogleAccount && (
                                        <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '4px 0 0 0' }}>
                                            Email dikunci karena terhubung dengan akun Google Anda.
                                        </p>
                                    )}
                                    {serverErrors?.email && (
                                        <span className="db-field-error">{serverErrors.email}</span>
                                    )}
                                </div>
                            </div>

                            {/* Nomor WhatsApp / Telepon */}
                            <div className="db-form-group">
                                <label htmlFor="phone" className="db-label">
                                    Nomor Telepon / WhatsApp
                                </label>
                                <input
                                    id="phone"
                                    type="text"
                                    name="phone"
                                    value={profileData.phone}
                                    onChange={handleProfileChange}
                                    className="db-input"
                                    placeholder="Contoh: 081234567890 (Digunakan kurir saat konfirmasi pengantaran)"
                                />
                                {serverErrors?.phone && (
                                    <span className="db-field-error">{serverErrors.phone}</span>
                                )}
                            </div>

                            {/* Alamat Pengiriman */}
                            <div className="db-form-group">
                                <label htmlFor="address" className="db-label">
                                    Alamat Lengkap Pengiriman
                                </label>
                                <textarea
                                    id="address"
                                    name="address"
                                    value={profileData.address}
                                    onChange={handleProfileChange}
                                    className="db-textarea"
                                    rows="4"
                                    placeholder="Tuliskan nama jalan, nomor rumah, RT/RW, kecamatan, kota, kode pos, dan patokan rumah untuk kurir pengiriman bunga..."
                                />
                                {serverErrors?.address && (
                                    <span className="db-field-error">{serverErrors.address}</span>
                                )}
                            </div>

                            <div className="db-form-actions">
                                <button
                                    type="submit"
                                    disabled={isProfileSaving}
                                    className="db-btn-submit"
                                >
                                    {isProfileSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Tab keamanan */}
                {activeTab === 'security' && (
                    <div className="db-card">
                        <div className="db-card__header">
                            <div>
                                <h2 className="db-card__title">Keamanan & Password Akun</h2>
                                <p className="db-card__subtitle">
                                    Kelola metode masuk dan sandi untuk menjaga keamanan akun Anda
                                </p>
                            </div>
                        </div>

                        {isGoogleAccount ? (
                            /* Login via Google */
                            <div className="db-google-connected-box">
                                <div className="db-google-icon-badge">
                                    <img src="/images/icons/lock.png" alt="Google Secure" className="db-google-lock-img" />
                                </div>
                                <div className="db-google-connected-info">
                                    <h3>Akun Anda Terhubung dengan Google</h3>
                                    <p>
                                        Anda saat ini masuk menggunakan autentikasi <strong>Google ({user.email})</strong>.
                                        Sistem kami tidak menyimpan kata sandi terpisah untuk akun Anda karena autentikasi dikelola langsung oleh standar keamanan tingkat tinggi Google.
                                    </p>
                                    <span className="db-google-status-pill">
                                        <img src="/images/icons/check.png" alt="Terverifikasi" className="db-pill-icon" />
                                        <span>Otentikasi Google Aktif & Terlindungi</span>
                                    </span>
                                </div>
                            </div>
                        ) : (
                            /* Login via Email & Password */
                            <form onSubmit={handlePasswordSubmit} className="db-form">
                                <div className="db-form-group">
                                    <label htmlFor="current_password" className="db-label">
                                        Password Saat Ini <span>*</span>
                                    </label>
                                    <div className="db-password-wrap">
                                        <input
                                            id="current_password"
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            value={passwordData.current_password}
                                            onChange={(e) => setPasswordData('current_password', e.target.value)}
                                            className="db-input db-input--has-toggle"
                                            placeholder="Masukkan password saat ini"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="db-password-toggle-btn"
                                            aria-label={showCurrentPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            tabIndex="-1"
                                        >
                                            {showCurrentPassword ? (
                                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            ) : (
                                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                    {passwordErrors.current_password && (
                                        <span className="db-field-error">{passwordErrors.current_password}</span>
                                    )}
                                </div>

                                <div className="db-form-row">
                                    <div className="db-form-group">
                                        <label htmlFor="password" className="db-label">
                                            Password Baru <span>*</span>
                                        </label>
                                        <div className="db-password-wrap">
                                            <input
                                                id="password"
                                                type={showNewPassword ? 'text' : 'password'}
                                                value={passwordData.password}
                                                onChange={(e) => setPasswordData('password', e.target.value)}
                                                className="db-input db-input--has-toggle"
                                                placeholder="Minimal 8 karakter"
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="db-password-toggle-btn"
                                                aria-label={showNewPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                tabIndex="-1"
                                            >
                                                {showNewPassword ? (
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                ) : (
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        {passwordErrors.password && (
                                            <span className="db-field-error">{passwordErrors.password}</span>
                                        )}
                                    </div>

                                    <div className="db-form-group">
                                        <label htmlFor="password_confirmation" className="db-label">
                                            Konfirmasi Password Baru <span>*</span>
                                        </label>
                                        <div className="db-password-wrap">
                                            <input
                                                id="password_confirmation"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={passwordData.password_confirmation}
                                                onChange={(e) => setPasswordData('password_confirmation', e.target.value)}
                                                className="db-input db-input--has-toggle"
                                                placeholder="Ulangi password baru"
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="db-password-toggle-btn"
                                                aria-label={showConfirmPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                tabIndex="-1"
                                            >
                                                {showConfirmPassword ? (
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                ) : (
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        {passwordErrors.password_confirmation && (
                                            <span className="db-field-error">{passwordErrors.password_confirmation}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="db-form-actions">
                                    <button
                                        type="submit"
                                        disabled={isPasswordSaving}
                                        className="db-btn-submit"
                                    >
                                        {isPasswordSaving ? 'Menyimpan...' : 'Perbarui Password'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </main>

            {/* Modal konfirmasi keluar */}
            {showLogoutModal && (
                <div
                    className="db-modal-overlay"
                    onClick={() => setShowLogoutModal(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="logout-modal-title"
                >
                    <div className="db-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="db-modal-icon-wrap">
                            <img
                                src="/images/icons/login.png"
                                alt="Ikon Peringatan Keluar"
                                className="db-modal-icon-img"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                        </div>
                        <h3 id="logout-modal-title" className="db-modal-title">Konfirmasi Keluar</h3>
                        <p className="db-modal-desc">
                            Apakah Anda yakin ingin keluar dari akun <strong>{user.name}</strong>? Anda harus masuk kembali untuk melihat riwayat pesanan dan melanjutkan belanja buket bunga.
                        </p>
                        <div className="db-modal-actions">
                            <button
                                type="button"
                                onClick={() => setShowLogoutModal(false)}
                                className="db-modal-btn-cancel"
                            >
                                Batal
                            </button>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="db-modal-btn-confirm"
                                onClick={() => {
                                    try {
                                        sessionStorage.clear();
                                    } catch (e) { }
                                }}
                            >
                                Ya, Keluar
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer */}
            <Footer />
        </div>
    );
}
