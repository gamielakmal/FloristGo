// Utility keranjang belanja

const CART_STORAGE_KEY = 'floristgo_shopping_cart';

export function getCart() {
    if (typeof window === 'undefined') return [];
    try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error reading cart from localStorage', e);
        return [];
    }
}

export function saveCart(items) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { items } }));
    } catch (e) {
        console.error('Error saving cart to localStorage', e);
    }
}

export function getSizePrice(basePrice, size) {
    const base = Number(basePrice || 0);
    if (!size) return base;
    if (size.price !== undefined) return Number(size.price);
    const mult = Number(size.multiplier || 1.0);
    if (mult === 1) return base;
    return Math.max(50000, Math.round((base * mult) / 50000) * 50000);
}

export function addToCart(product, size, quantity = 1) {
    if (product?.stock !== undefined && product?.stock !== null && Number(product.stock) <= 0) {
        return getCart();
    }
    const cart = getCart();
    const unitPrice = getSizePrice(product.harga, size);
    const cartItemId = `${product.id}-${size?.id || 'standard'}`;

    const existingIndex = cart.findIndex((item) => item.cartItemId === cartItemId);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
        cart[existingIndex].subtotal = cart[existingIndex].quantity * cart[existingIndex].unitPrice;
    } else {
        cart.push({
            cartItemId,
            productId: product.id,
            name: product.name,
            kategori: product.kategori,
            img: product.img,
            size: size ? { id: size.id, label: size.label, info: size.desc || size.info || '' } : null,
            unitPrice,
            quantity,
            subtotal: unitPrice * quantity,
            addedAt: new Date().toISOString()
        });
    }

    saveCart(cart);
    return cart;
}

export function updateQuantity(cartItemId, newQty) {
    const cart = getCart();
    const qty = parseInt(newQty, 10);
    
    if (qty <= 0) {
        return removeFromCart(cartItemId);
    }

    const item = cart.find((i) => i.cartItemId === cartItemId);
    if (item) {
        item.quantity = qty;
        item.subtotal = item.quantity * item.unitPrice;
        saveCart(cart);
    }
    return cart;
}

export function removeFromCart(cartItemId) {
    const cart = getCart().filter((i) => i.cartItemId !== cartItemId);
    saveCart(cart);
    return cart;
}

export function removeItemsFromCart(cartItemIds = []) {
    const idsSet = new Set(cartItemIds);
    const cart = getCart().filter((i) => !idsSet.has(i.cartItemId));
    saveCart(cart);
    return cart;
}

export function clearCart() {
    saveCart([]);
    return [];
}

export function getCartCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.quantity || 0), 0);
}

export function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.subtotal || 0), 0);
}
