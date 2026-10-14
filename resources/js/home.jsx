import React from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import Navbar from './Components/Template/Navbar';
import Hero from './Components/Template/Hero';
import About from './Components/Template/About';
import FeaturedProducts from './Components/Template/FeaturedProducts';
import Categories from './Components/Template/Categories';
import Footer from './Components/Template/Footer';

export default function Home({ isAuth, user }) {
    return (
        <>
            <Navbar isAuth={isAuth} user={user} />
            <main>
                <Hero />
                <About />
                <FeaturedProducts />
                <Categories />
            </main>
            <Footer />
        </>
    );
}

const container = document.getElementById('home-root');
if (container) {
    const isAuth = container.dataset.auth === 'true';
    const user = container.dataset.user ? JSON.parse(container.dataset.user) : null;
    const root = createRoot(container);
    root.render(<Home isAuth={isAuth} user={user} />);
}
