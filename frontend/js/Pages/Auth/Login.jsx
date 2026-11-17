import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import '../../../css/common/login.css';

export default function Login({ status, canResetPassword, errors: serverErrors = {}, error }) {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [visibleStatus, setVisibleStatus] = useState(status || null);

    // Admin Redirect
    useEffect(() => {
        const isAdminSession = typeof window !== 'undefined' && sessionStorage.getItem('floristgo_admin_session') === 'active';
        const isAuthAdmin = auth?.user && (auth.user.role === 'admin' || auth.user.is_admin);

        if (isAdminSession || isAuthAdmin) {
            window.location.replace('/admin');
            return;
        }

        const handlePageShow = (e) => {
            const hasAdminSession = sessionStorage.getItem('floristgo_admin_session') === 'active';
            if (e.persisted || hasAdminSession) {
                window.location.replace('/admin');
            }
        };

        window.addEventListener('pageshow', handlePageShow);
        return () => window.removeEventListener('pageshow', handlePageShow);
    }, [auth]);

    // Guard Render
    const isAdminActive = typeof window !== 'undefined' && (
        sessionStorage.getItem('floristgo_admin_session') === 'active' ||
        (auth?.user && (auth.user.role === 'admin' || auth.user.is_admin))
    );

    if (isAdminActive) {
        if (typeof window !== 'undefined') {
            window.location.replace('/admin');
        }
        return null;
    }

    // Status Timer
    useEffect(() => {
        if (status) {
            setVisibleStatus(status);
            const timer = setTimeout(() => setVisibleStatus(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    const formErrors = { ...serverErrors, ...errors, ...(error ? { error } : {}) };

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            replace: true,
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="login-page">
            <Head title="Masuk - FloristGo" />

            {/* Latar belakang */}
            <div className="login-bg">
                <div className="login-bg__blob-1" />
                <div className="login-bg__blob-2" />
                <div className="login-bg__ring login-bg__ring--1" />
                <div className="login-bg__ring login-bg__ring--2" />
                <div className="login-bg__ring login-bg__ring--3" />
            </div>

            {/* Kartu login */}
            <div className="login-card">
                {/* Kembali ke beranda */}
                <a href="/" className="login-card__top-link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    <span>Kembali ke Beranda</span>
                </a>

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
                    </div>
                </div>

                {/* Header */}
                <div className="login-card__header">
                    <h1 className="login-card__title">Masuk dengan email</h1>
                    <p className="login-card__desc">
                        Masuk untuk melanjutkan belanja bunga favorit Anda dan nikmati promo terbaik.
                    </p>
                </div>

                {/* Status */}
                {visibleStatus && (
                    <div className="login-card__status-msg">
                        {visibleStatus}
                    </div>
                )}

                {/* Error */}
                {(formErrors?.email || formErrors?.error || formErrors?.password) && (
                    <div className="login-card__error-msg">
                        <img 
                            src="/images/icons/info.png" 
                            alt="Error" 
                            className="login-card__error-icon"
                        />
                        <span>{formErrors.email || formErrors.error || formErrors.password}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={submit} className="login-form">
                    {/* Input email */}
                    <div className="form-field">
                        <div className="input-container">
                            <span className="input-icon-prefix">
                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </span>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="login-input"
                                placeholder="Email"
                                autoComplete="username"
                                required
                            />
                        </div>
                        {errors.email && (
                            <span className="field-error">{errors.email}</span>
                        )}
                    </div>

                    {/* Input password */}
                    <div className="form-field">
                        <div className="input-container">
                            <span className="input-icon-prefix">
                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </span>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="login-input login-input--has-suffix"
                                placeholder="Password"
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                className="input-icon-suffix"
                                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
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
                        {errors.password && (
                            <span className="field-error">{errors.password}</span>
                        )}
                    </div>

                    {/* Opsi ingat saya & lupa password */}
                    <div className="login-form__actions">
                        <label className="remember-label">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="remember-checkbox"
                            />
                            <span>Ingat saya</span>
                        </label>

                        {canResetPassword && (
                            <Link href={route('password.request')} className="forgot-link">
                                Lupa password?
                            </Link>
                        )}
                    </div>

                    {/* Tombol masuk */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-login-submit"
                    >
                        {processing ? 'Memproses...' : 'Masuk Sekarang'}
                    </button>

                    {/* Divider */}
                    <div className="login-divider">
                        <div className="login-divider__line" />
                        <span className="login-divider__text">Atau masuk dengan</span>
                    </div>

                    {/* Masuk dengan Google */}
                    <div className="social-login-single">
                        <a href="/auth/google" className="social-login-btn-full" aria-label="Masuk dengan Google">
                            <svg width="20" height="20" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            <span>Masuk dengan Google</span>
                        </a>
                    </div>

                    {/* Link daftar */}
                    <div className="login-card__footer">
                        <span>Belum punya akun?</span>
                        <Link href={route('register')} className="login-card__footer-link">
                            Daftar sekarang
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
