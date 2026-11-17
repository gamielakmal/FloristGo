import React from 'react';
import '../../../css/guest/categories.css';

const CATEGORIES = [
    {
        id: 'bunga-papan',
        name: 'Bunga Papan',
        icon: '/images/icons/karangan-bunga.jpg',
        href: '/shop?kategori=bunga-papan',
    },
    {
        id: 'buket-bunga',
        name: 'Buket Bunga',
        icon: '/images/icons/buket-bunga.jpg',
        href: '/shop?kategori=buket-bunga',
    },
    {
        id: 'standing-flower',
        name: 'Standing Flower',
        icon: '/images/icons/standing-flower.png',
        href: '/shop?kategori=standing-flower',
    },
    {
        id: 'buket-uang',
        name: 'Buket Uang',
        icon: '/images/icons/buket-uang.png',
        href: '/shop?kategori=buket-uang',
    },
];

export default function Categories() {
    return (
        <section className="categories-section">
            <div className="container">
                <div className="categories-section__header">
                    <h2 className="categories-section__title">Kategori Bunga</h2>
                    <p className="categories-section__subtitle">
                        Temukan rangkaian sempurna untuk setiap momen spesial
                    </p>
                </div>

                <div className="categories-section__grid">
                    {CATEGORIES.map((category) => (
                        <a
                            key={category.id}
                            href={category.href}
                            className="category-card"
                        >
                            <div className="category-card__icon-wrapper">
                                {category.icon ? (
                                    <img
                                        src={category.icon}
                                        alt={category.name}
                                        className="category-card__icon"
                                    />
                                ) : (
                                    <div className="category-card__placeholder-icon" />
                                )}
                            </div>
                            <span className="category-card__name">{category.name}</span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
