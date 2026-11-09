import React from 'react';
import '../../../css/common/footer.css';

const SOCIAL_LINKS = [
    {
        name: 'WhatsApp',
        href: 'https://wa.me/0895385832576',
        icon: '/images/icons/logowa.jpg',
    },
    {
        name: 'Email / Kontak',
        href: 'mailto:gamielakmal2024@gmail.com',
        icon: '/images/icons/gmail.jpg',
    },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container footer__inner">
                <div className="footer__brand">
                    <h3 className="footer__brand-title">FloristGo</h3>
                    <p className="footer__copyright">
                        &copy;2026 FloristGo - Refined Naturalism for Modern Floristry
                    </p>
                </div>

                <div className="footer__connect">
                    <h4 className="footer__connect-title">Terhubung Dengan Kami</h4>
                    <p className="footer__connect-subtitle">
                        Hubungi Kami dan ikuti perjalanan kami.
                    </p>
                    <div className="footer__social-links">
                        {SOCIAL_LINKS.map((social) => (
                            <a
                                key={social.name}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer__social-btn"
                                aria-label={social.name}
                            >
                                {social.icon ? (
                                    <img
                                        src={social.icon}
                                        alt={social.name}
                                        className="footer__social-icon"
                                    />
                                ) : (
                                    <div className="footer__social-placeholder" />
                                )}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
