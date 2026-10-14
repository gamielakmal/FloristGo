import React from 'react';
import '../../../css/about.css';

const ABOUT_IMAGE = '/images/ui/logo.jpg';

const FEATURES = [
    {
        icon: '🌸',
        title: 'Bunga Segar Berkualitas',
        desc: 'Dipilih segar setiap pagi untuk memastikan kuntum tetap mekar indah dan harum lebih lama.',
    },
    {
        icon: '✨',
        title: 'Rangkaian Eksklusif & Artistik',
        desc: 'Setiap buket dirangkai oleh florist berpengalaman dengan cita rasa estetika yang tinggi.',
    },
    {
        icon: '🚚',
        title: 'Pengiriman Cepat & Aman',
        desc: 'Kurir khusus penanganan bunga agar pesanan tiba dalam kondisi sempurna dan tepat waktu.',
    },
];

const SOCIAL_LINKS = [
    {
        name: 'Instagram',
        handle: '@gamiel44',
        href: 'https://www.instagram.com/gamiel44',
        icon: '/images/icons/logoinstagram.jpg',
    },
    {
        name: 'TikTok',
        handle: '@gamielakmalnabilasyama',
        href: 'https://www.tiktok.com/@gamielakmalnabilasyama',
        icon: '/images/icons/logotiktok.jpg',
    },
];

export default function About() {
    return (
        <section className="about-section" id="about-floristgo">
            <div className="container about-container">
                {/* Visual / Image Side */}
                <div className="about-visual">
                    <div className="about-card-frame">
                        {ABOUT_IMAGE ? (
                            <img
                                src={ABOUT_IMAGE}
                                alt="FloristGo - Sari Florist"
                                className="about-image"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    if (e.currentTarget.nextElementSibling) {
                                        e.currentTarget.nextElementSibling.style.display = 'flex';
                                    }
                                }}
                            />
                        ) : null}

                        <div
                            className="about-image-placeholder"
                            style={{ display: ABOUT_IMAGE ? 'none' : 'flex' }}
                        >
                            <span style={{ fontSize: '3rem', marginBottom: '8px' }}>💐</span>
                            <span style={{ fontWeight: 600 }}>Foto Profil Florist</span>
                        </div>


                    </div>
                </div>

                {/* Content Side */}
                <div className="about-content">
                    {/* Badge */}
                    <div className="about-badge">
                        <span className="badge-dot" />
                        <span>TENTANG KAMI</span>
                    </div>

                    {/* Headline */}
                    <h2 className="about-title">
                        Merangkai Kasih di Balik <br />
                        <span className="highlight-text">Setiap Kelopak Bunga</span>
                    </h2>

                    {/* Description */}
                    <p className="about-desc">
                        Selamat datang di <strong>FloristGo</strong> (Sari Florist). Kami adalah butik bunga yang berdedikasi untuk menemani setiap perayaan dan momen berharga Anda. Mulai dari buket wisuda, pernikahan, anniversary, hingga hampers kado eksklusif, setiap rangkaian bunga kami persiapkan dengan sentuhan seni dan ketulusan hati.
                    </p>

                    {/* Feature Highlights (Simple & Clean) */}
                    <div className="about-features-list">
                        {FEATURES.map((item, idx) => (
                            <div key={idx} className="about-feature-item">
                                <div className="about-feature-icon">{item.icon}</div>
                                <div className="about-feature-text">
                                    <h4 className="about-feature-title">{item.title}</h4>
                                    <p className="about-feature-desc">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Social Strip */}
                    <div className="about-actions-strip">
                        <div className="about-social-group">
                            {SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="about-social-pill"
                                    title={social.name}
                                >
                                    {social.icon ? (
                                        <img src={social.icon} alt={social.name} className="about-social-icon" />
                                    ) : null}
                                    <span>{social.name}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
