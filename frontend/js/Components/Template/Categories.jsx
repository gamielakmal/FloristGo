import React from 'react';
import '../../../css/guest/categories.css';

const CATEGORIES = [
    {
        id: 'buket-bunga',
        name: 'Buket Bunga',
        icon: '/images/icons/buket-bunga.jpg',
        href: '/shop?kategori=buket-bunga',
    },
    {
        id: 'bunga-meja',
        name: 'Bunga Meja',
        icon: '/images/icons/bunga-meja.jpg',
        href: '/shop?kategori=bunga-meja',
    },
    {
        id: 'buket-wisuda',
        name: 'Buket Wisuda',
        icon: '/images/icons/bunga-wisuda.jpg',
        href: '/shop?kategori=buket-wisuda',
    },
    {
        id: 'karangan-bunga',
        name: 'Karangan Bunga',
        icon: '/images/icons/karangan-bunga.jpg',
        href: '/shop?kategori=karangan-bunga',
    },
    {
        id: 'hampers',
        name: 'Hampers',
        icon: '/images/icons/hampers.jpg',
        href: '/shop?kategori=hampers',
    },
    {
        id: 'custom-bouquet',
        name: 'Custom Bouquet',
        icon: '/images/icons/custom.jpg',
        href: '/shop?kategori=custom-bouquet',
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
