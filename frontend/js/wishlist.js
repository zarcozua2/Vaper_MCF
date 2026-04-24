import { getUsuarioActual } from './auth.js';

export let wishlist = [];

function getWishlistKey() {
    const u = getUsuarioActual();
    return u ? `vapermcf_wishlist_${u.idUsuario}` : null;
}

export function cargarWishlist() {
    const key = getWishlistKey();
    if (key) {
        wishlist = JSON.parse(localStorage.getItem(key)) || [];
    } else {
        wishlist = [];
    }
    actualizarWishlistUI();
    document.dispatchEvent(new CustomEvent('wishlistUpdated', { detail: { idProducto: -1 } }));
}

// Call initially
cargarWishlist();

export function guardarWishlist() {
    const key = getWishlistKey();
    if (key) {
        localStorage.setItem(key, JSON.stringify(wishlist));
    }
}

export function limpiarWishlist() {
    wishlist.length = 0; // Empty memory array so hearts aren't red, but DON'T delete from localStorage backend
    actualizarWishlistUI();
    document.dispatchEvent(new CustomEvent('wishlistUpdated', { 
        detail: { idProducto: -1 } 
    }));
}

export function toggleWishlist(producto) {
    const index = wishlist.findIndex(item => item.idProducto === producto.idProducto);
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        if (producto) wishlist.push(producto);
    }
    guardarWishlist();
    actualizarWishlistUI();

    // Notificar a otras vistas que la wishlist cambió (para actualizar iconos ❤️/🤍)
    document.dispatchEvent(new CustomEvent('wishlistUpdated', { 
        detail: { idProducto: producto.idProducto } 
    }));
}

export function actualizarWishlistUI() {
    const container = document.getElementById('wishlist-items-list');
    const badge = document.getElementById('wishlist-badge');
    if (!container || !badge) return;

    container.innerHTML = '';
    wishlist.forEach(item => {
        const el = document.createElement('div');
        el.className = 'wishlist-item';
        el.innerHTML = `
            <img src="${item.imageUrl}" alt="${item.nombre}">
            <div class="item-info">
                <span class="item-name">${item.nombre}</span>
                <span class="item-price">${item.precio.toLocaleString('es-ES')}€</span>
            </div>
            <span class="btn-delete-js" data-id="${item.idProducto}">🗑️</span>
        `;
        el.querySelector('.btn-delete-js').addEventListener('click', () => {
            toggleWishlist(item);
        });
        container.appendChild(el);
    });

    badge.textContent = wishlist.length;
}

export function initWishlist() {
    actualizarWishlistUI();
}
