import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import '../../../css/common/navbar.css';
import { getCartCount } from '../../utils/cart';

export default function Navbar({ isAuth, user }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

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

    useEffect(() => {
        setCartCount(getCartCount());

        const handleCartUpdated = () => {
            setCartCount(getCartCount());
        };

        window.addEventListener('cart-updated', handleCartUpdated);
        window.addEventListener('storage', handleCartUpdated);

        return () => {
            window.removeEventListener('cart-updated', handleCartUpdated);
            window.removeEventListener('storage', handleCartUpdated);
        };
    }, []);

    const avatarUrl = user?.avatar || user?.profile_photo_url || user?.photo;
    const isAdmin = user?.role === 'admin';

    // Menu navigasi
    const navItems = isAdmin
        ? [
            { label: 'Dashboard', href: '/admin' },
            { label: 'Shop', href: '/admin/shop' },
            { label: 'Track Order', href: '/track-order' },
          ]
        : [
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            { label: 'Track Order', href: '/track-order' },
          ];

    return (
        <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
            <div className="container navbar__inner">
                {/* Logo FloristGo */}
                <a href={isAdmin ? '/admin' : '/'} className="navbar__brand-wrap">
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
                        <span className="navbar__brand-sub">{isAdmin ? 'ADMIN PORTAL' : 'EXCLUSIVE FLORIST'}</span>
                    </div>
                </a>

                {/* Navigasi menu */}
                <nav className={`navbar__nav-pill ${menuOpen ? 'navbar__nav-pill--open' : ''}`}>
                    <ul className="navbar__pill-links">
                        {navItems.map((item) => {
                            const isActive =
                                item.href === '/' || item.href === '/admin'
                                    ? currentPath === item.href
                                    : currentPath.startsWith(item.href);

                            return (
                                <li key={item.label}>
                                    <a
                                        href={item.href}
                                        className={`navbar__pill-link ${
                                            isActive ? 'navbar__pill-link--active' : ''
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

                {/* Profil & keranjang */}
                <div className="navbar__actions">
                    {isAuth || user ? (
                        <a
                            href={isAdmin ? '/admin' : '/dashboard'}
                            className="navbar__profile-pill"
                            title={user?.name || (isAdmin ? 'Dashboard Admin' : 'Dashboard Saya')}
                        >
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={user?.name || 'User'}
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
                                {user?.name ? user.name.charAt(0).toUpperCase() : (isAdmin ? 'A' : 'U')}
                            </div>
                            <span className="navbar__user-name-text">
                                {user?.name?.split(' ')[0] || (isAdmin ? 'Admin' : 'Akun')}
                            </span>
                            {isAdmin && (
                                <span style={{
                                    background: '#e91e63',
                                    color: '#ffffff',
                                    fontSize: '0.62rem',
                                    fontWeight: '800',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    letterSpacing: '0.04em',
                                    marginLeft: '2px',
                                }}>
                                    ADMIN
                                </span>
                            )}
                        </a>
                    ) : (
                        <a href="/login" className="navbar__signin-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                <polyline points="10 17 15 12 10 7" />
                                <line x1="15" y1="12" x2="3" y2="12" />
                            </svg>
                            <span>Sign In</span>
                        </a>
                    )}

                    {/* Logout / Keranjang */}
                    {isAdmin ? (
                        <button
                            type="button"
                            onClick={() => router.post('/logout', { redirect: '/login' })}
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
                    ) : (
                        <a href="/cart" className="navbar__cart-btn" aria-label="Keranjang Belanja">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="9" cy="21" r="1" />
                                <circle cx="20" cy="21" r="1" />
                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                            </svg>
                            {cartCount > 0 && (
                                <span className="navbar__cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
                            )}
                        </a>
                    )}

                    {/* Menu HP */}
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
        </header>
    );
}
