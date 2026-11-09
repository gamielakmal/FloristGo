import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import '../../../css/common/login.css';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const [visibleStatus, setVisibleStatus] = useState(status || null);

    useEffect(() => {
        if (status) {
            setVisibleStatus(status);
            const timer = setTimeout(() => setVisibleStatus(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <div className="login-page">
            <Head title="Lupa Password - FloristGo" />

            {/* Latar belakang */}
            <div className="login-bg">
                <div className="login-bg__blob-1" />
                <div className="login-bg__blob-2" />
                <div className="login-bg__ring login-bg__ring--1" />
                <div className="login-bg__ring login-bg__ring--2" />
                <div className="login-bg__ring login-bg__ring--3" />
            </div>

            {/* Kartu lupa password */}
            <div className="login-card">
                {/* Kembali ke login */}
                <Link href={route('login')} className="login-card__top-link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    <span>Kembali ke Halaman Masuk</span>
                </Link>

                {/* Logo */}
                <div className="login-card__badge-wrapper">
                    <div className="login-card__badge">
                        <img 
                            src="/images/icons/logo.png" 
                            alt="FloristGo Logo" 
                            className="login-card__logo-img"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                if (e.currentTarget.nextElementSibling) {
                                    e.currentTarget.nextElementSibling.style.display = 'block';
                                }
                            }}
                        />
                        <svg 
                            style={{ display: 'none' }}
                            width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                        >
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                </div>

                {/* Header */}
                <div className="login-card__header">
                    <h1 className="login-card__title">Lupa Password?</h1>
                    <p className="login-card__desc">
                        Masukkan alamat email akun FloristGo Anda untuk melanjutkan ke formulir pembuatan kata sandi baru.
                    </p>
                </div>

                {/* Notifikasi status berhasil */}
                {visibleStatus && (
                    <div className="login-card__status-msg">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                            <span>{visibleStatus}</span>
                        </div>
                    </div>
                )}

                {/* Pesan error */}
                {errors.email && (
                    <div className="login-card__error-msg">
                        <img 
                            src="/images/icons/info.png" 
                            alt="Error" 
                            style={{ width: 18, height: 18, flexShrink: 0, marginTop: 1 }} 
                        />
                        <span>{errors.email}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={submit} className="login-form">
                    <div className="form-field">
                        <div className="input-container">
                            <span className="input-icon-prefix">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                                    <polyline points="22,6 12,13 2,6"></polyline>
                                </svg>
                            </span>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                placeholder="Alamat Email Akun Anda"
                                className="login-input"
                                autoFocus
                                required
                                onChange={(e) => setData('email', e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-login-submit"
                    >
                        {processing ? 'Memverifikasi Akun...' : 'Lanjutkan Atur Ulang Password'}
                    </button>

                    <div className="login-card__footer">
                        <span>Ingat password Anda?</span>
                        <Link href={route('login')} className="login-card__footer-link">
                            Masuk di sini
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
