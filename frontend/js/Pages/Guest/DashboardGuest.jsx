import React from 'react';
import Navbar from '../../Components/Template/Navbar';
import Hero from '../../Components/Template/Hero';
import About from '../../Components/Template/About';
import FeaturedProducts from '../../Components/Template/FeaturedProducts';
import Categories from '../../Components/Template/Categories';
import Footer from '../../Components/Template/Footer';
import '../../../css/common/App.css';

/**
 * Dashboard untuk pengunjung yang belum login (Guest / Landing Page)
 */
export default function DashboardGuest({ isAuth = false, user = null, heroProduct = null }) {
    return (
        <>
            <Navbar isAuth={isAuth} user={user} />
            <main>
                <Hero heroProduct={heroProduct} />
                <About />
                <FeaturedProducts />
                <Categories />
            </main>
            <Footer />
        </>
    );
}
