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
import ProductDetail from './Pages/ProductDetail';

const container = document.getElementById('product-detail-root');
if (container) {
    const isAuth = container.dataset.auth === 'true';
    let user = null;
    try {
        user = container.dataset.user ? JSON.parse(container.dataset.user) : null;
    } catch (e) {
        user = null;
    }
    const productId = container.dataset.productId ? parseInt(container.dataset.productId, 10) : 1;
    const root = createRoot(container);
    root.render(<ProductDetail productId={productId} isAuth={isAuth} user={user} />);
}
