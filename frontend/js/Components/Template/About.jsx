import React from 'react';
import '../../../css/guest/About.css';

const ABOUT_IMAGE = '/images/icons/logo.png';

const STORE_ADDRESSES = [
    {
        title: 'Alamat 1 (Cimahi)',
        desc: 'Kihapit Timur No. 55, Kel. Leuwigajah, Kec. Cimahi Selatan, Kota Cimahi',
    },
    {
        title: 'Alamat 2 (Bandung)',
        desc: 'Pasirluyu Selatan No. 17, Kel. Pasirluyu, Kec. Regol, Kota Bandung',
    },
];

export default function About() {
    return (
        <section className="about-section" id="about-floristgo">
            <div className="container about-container">
                {/* Gambar */}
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

                {/* Konten */}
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
                        Selamat datang di <strong>FloristGo</strong> (Sari Florist). Kami adalah
                        butik bunga yang berdedikasi untuk menemani setiap perayaan dan momen
                        berharga Anda. Mulai dari buket bunga, bunga papan, standing flower, hingga
                        buket uang istimewa, setiap rangkaian bunga kami persiapkan dengan sentuhan
                        seni dan ketulusan hati.
                    </p>

                    {/* Alamat Toko */}
                    <div className="about-features-list" style={{ marginBottom: 0 }}>
                        {STORE_ADDRESSES.map((item, idx) => (
                            <div key={idx} className="about-feature-item">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                    <img
                                        src="/images/icons/lokasi.png"
                                        alt="Lokasi"
                                        style={{ width: '18px', height: '18px', objectFit: 'contain', flexShrink: 0 }}
                                    />
                                    <h4 className="about-feature-title" style={{ margin: 0 }}>{item.title}</h4>
                                </div>
                                <p className="about-feature-desc">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
