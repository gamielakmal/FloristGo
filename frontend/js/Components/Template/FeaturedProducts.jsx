import React from 'react';
import '../../../css/guest/featured-products.css';

const PRODUCTS = [
    {
        id: 2,
        name: 'Bunga Papan Pernikahan',
        price: 'Rp 650.000',
        image: '/images/products/bunga-papan-pernikahan.jpg',
    },
    {
        id: 10,
        name: 'Buket Mawar Merah',
        price: 'Rp 280.000',
        image: '/images/products/buket-mawar-merah.jpg',
    },
    {
        id: 9,
        name: 'Bunga Standing Mawar Lily',
        price: 'Rp 550.000',
        image: '/images/products/standing-flower-mawar-lily.jpg',
    },
    {
        id: 13,
        name: 'Buket Uang Kipas',
        price: 'Rp 450.000',
        image: '/images/products/buket-uang-kipas.jpg',
    },
];

export default function FeaturedProducts() {
    return (
        <section className="featured-products">
            <div className="container">
                <div className="featured-products__box">
                    <div className="featured-products__header">
                        <div>
                            <h2 className="featured-products__title">Produk Unggulan</h2>
                            <p className="featured-products__subtitle">
                                Rangkaian bunga terfavorit pilihan dari pelanggan kami.
                            </p>
                        </div>
                        <a href="/shop" className="featured-products__see-all">
                            Lihat Semua
                        </a>
                    </div>

                    <div className="featured-products__grid">
                        {PRODUCTS.map((product) => (
                            <div key={product.id} className="product-card">
                                <div className="product-card__image-container">
                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="product-card__image"
                                        />
                                    ) : (
                                        <div className="product-card__placeholder" />
                                    )}
                                </div>
                                <div className="product-card__info">
                                    <h3 className="product-card__name">{product.name}</h3>
                                    <p className="product-card__price">{product.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
