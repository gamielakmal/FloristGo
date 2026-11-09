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
import Shop from '../Pages/User/ShopUser';

const container = document.getElementById('shop-root');
if (container) {
    const isAuth = container.dataset.auth === 'true';
    let user = null;
    try {
        user = container.dataset.user ? JSON.parse(container.dataset.user) : null;
    } catch (e) {
        user = null;
    }

    let initialProducts = null;
    try {
        initialProducts = container.dataset.products ? JSON.parse(container.dataset.products) : null;
    } catch (e) {
        initialProducts = null;
    }

    let initialCategories = null;
    try {
        initialCategories = container.dataset.categories ? JSON.parse(container.dataset.categories) : null;
    } catch (e) {
        initialCategories = null;
    }

    const root = createRoot(container);
    root.render(
        <Shop
            isAuth={isAuth}
            user={user}
            initialProducts={initialProducts}
            initialCategories={initialCategories}
        />
    );
}

