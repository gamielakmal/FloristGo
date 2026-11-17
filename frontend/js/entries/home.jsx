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
import DashboardGuest from '../Pages/Guest/DashboardGuest';

export default function Home({ isAuth, user, heroProduct }) {
    return <DashboardGuest isAuth={isAuth} user={user} heroProduct={heroProduct} />;
}

const container = document.getElementById('home-root');
if (container) {
    const isAuth = container.dataset.auth === 'true';
    let user = null;
    let heroProduct = null;
    try {
        user = container.dataset.user ? JSON.parse(container.dataset.user) : null;
    } catch (e) {
        user = null;
    }
    try {
        heroProduct = container.dataset.heroProduct ? JSON.parse(container.dataset.heroProduct) : null;
    } catch (e) {
        heroProduct = null;
    }
    const root = createRoot(container);
    root.render(<Home isAuth={isAuth} user={user} heroProduct={heroProduct} />);
}

