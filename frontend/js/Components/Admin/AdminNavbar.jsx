import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { router } from '@inertiajs/react';
import '../../../css/admin/AdminNavbar.css';

export default function AdminNavbar({ user }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/admin';

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Kunci Scroll
    useEffect(() => {
        if (showLogoutModal) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [showLogoutModal]);

    // Guard History
    useEffect(() => {
        // Session Active
        try {
            sessionStorage.setItem('floristgo_admin_session', 'active');
        } catch (e) {
            // ignore
        }

        // Replace History
        if (window.history && window.history.replaceState) {
            window.history.replaceState({ adminLock: true }, '', window.location.href);
        }
        window.history.pushState({ adminLock: true }, '', window.location.href);

        const handlePopState = (e) => {
            // Popstate Guard
            window.history.pushState({ adminLock: true }, '', window.location.href);
        };

        const handlePageShow = (e) => {
            if (e.persisted) {
                window.location.reload();
            }
        };

        // Inertia Guard
        const unregisterInertiaListener = router.on('before', (event) => {
            const visitUrl = event.detail?.visit?.url;
            const targetPath = typeof visitUrl === 'string' 
                ? visitUrl 
                : (visitUrl?.pathname || visitUrl?.href || '');

            if (targetPath.includes('/login')) {
                event.preventDefault();
                window.history.pushState({ adminLock: true }, '', window.location.href);
            }
        });

        window.addEventListener('popstate', handlePopState);
        window.addEventListener('pageshow', handlePageShow);

        return () => {
            if (typeof unregisterInertiaListener === 'function') {
                unregisterInertiaListener();
            }
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('pageshow', handlePageShow);
        };
    }, []);

    const avatarUrl = user?.avatar || user?.profile_photo_url || user?.photo;

    const navItems = [
        { label: 'Dashboard', href: '/admin' },
        { label: 'Shop', href: '/admin/shop' },
        { label: 'Report', href: '/admin/report' },
    ];

    const handleLogout = () => {
        try {
            sessionStorage.removeItem('floristgo_admin_session');
            sessionStorage.removeItem('floristgo_auth_role');
        } catch (e) {
            // ignore
        }
        router.post('/logout', { redirect: '/login' });
    };

    return (
        <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
            <div className="container navbar__inner">
                {/* Brand */}
                <a href="/admin" className="navbar__brand-wrap">
                    <div className="navbar__logo-circle">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2a4 4 0 0 0-4 4v1a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4z" />
                            <path d="M12 12a4 4 0 0 0-4 4v1a4 4 0 0 0 8 0v-1a4 4 0 0 0-4-4z" />
                            <path d="M7 8a4 4 0 0 0-4 4v1a4 4 0 0 0 8 0v-1a4 4 0 0 0-4-4z" />
                            <path d="M17 8a4 4 0 0 0-4 4v1a4 4 0 0 0 8 0v-1a4 4 0 0 0-4-4z" />
                            <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                        </svg>
                    </div>
                    <div className="navbar__brand-text">
                        <span className="navbar__brand-title">FLORISTGO</span>
                        <span className="navbar__brand-sub">ADMIN PORTAL</span>
                    </div>
                </a>

                {/* Navigasi */}
                <nav className={`navbar__nav-pill ${menuOpen ? 'navbar__nav-pill--open' : ''}`}>
                    <ul className="navbar__pill-links">
                        {navItems.map((item) => {
                            const isActive =
                                item.href === '/admin'
                                    ? currentPath === '/admin' || currentPath === '/admin/'
                                    : currentPath.startsWith(item.href) || (item.label === 'Report' && currentPath.startsWith('/admin/report'));

                            return (
                                <li key={item.label}>
                                    <a
                                        href={item.href}
                                        className={`navbar__pill-link ${isActive ? 'navbar__pill-link--active' : ''
                                            }`}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Profil */}
                <div className="navbar__actions">
                    <a
                        href="/admin"
                        className="navbar__profile-pill"
                        title={user?.name || 'Dashboard Admin'}
                    >
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={user?.name || 'Admin'}
                                className="navbar__user-avatar-img"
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
                            className="navbar__user-avatar-circle"
                            style={{ display: avatarUrl ? 'none' : 'flex' }}
                        >
                            {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                        </div>
                        <span className="navbar__user-name-text">
                            {user?.name?.split(' ')[0] || 'Admin'}
                        </span>
                        <span className="navbar__admin-badge">
                            ADMIN
                        </span>
                    </a>

                    {/* Logout */}
                    <button
                        type="button"
                        onClick={() => setShowLogoutModal(true)}
                        className="navbar__logout-btn"
                        title="Keluar dari Admin"
                        aria-label="Keluar dari Admin"
                    >
                        <img
                            src="/images/icons/login.png"
                            alt="Logout"
                            className="navbar__logout-icon"
                        />
                    </button>

                    {/* Mobile Toggle */}
                    <button
                        className="navbar__mobile-toggle"
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((prev) => !prev)}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </div>
            </div>

            {/* Modal Logout */}
            {showLogoutModal && typeof document !== 'undefined' && createPortal(
                <div
                    className="admin-logout-modal__overlay"
                    onClick={() => setShowLogoutModal(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="admin-logout-modal-title"
                >
                    <div
                        className="admin-logout-modal__card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="admin-logout-modal__icon-wrap">
                            <img
                                src="/images/icons/login.png"
                                alt="Logout"
                                className="admin-logout-modal__icon"
                            />
                        </div>
                        <h3 id="admin-logout-modal-title" className="admin-logout-modal__title">
                            Konfirmasi Keluar
                        </h3>
                        <p className="admin-logout-modal__desc">
                            Apakah Anda yakin ingin keluar dari Admin Portal FloristGo? Anda akan dialihkan ke halaman login.
                        </p>
                        <div className="admin-logout-modal__actions">
                            <button
                                type="button"
                                onClick={() => setShowLogoutModal(false)}
                                className="admin-logout-modal__btn-cancel"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="admin-logout-modal__btn-confirm"
                            >
                                Ya, Keluar
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </header>
    );
}
