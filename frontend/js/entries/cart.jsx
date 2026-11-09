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
import Cart from '../Pages/User/CartUser';

const container = document.getElementById('cart-root');
if (container) {
    const isAuth = container.dataset.auth === 'true';
    let user = null;
    try {
        user = container.dataset.user ? JSON.parse(container.dataset.user) : null;
    } catch (e) {
        user = null;
    }
    const root = createRoot(container);
    root.render(<Cart isAuth={isAuth} user={user} />);
}

