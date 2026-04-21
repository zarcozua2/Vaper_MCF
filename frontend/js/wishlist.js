export let wishlist = JSON.parse(localStorage.getItem('vapermcf_wishlist')) || [];

export function guardarWishlist() {
    localStorage.setItem('vapermcf_wishlist', JSON.stringify(wishlist));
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
