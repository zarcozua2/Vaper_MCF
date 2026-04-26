import { wishlist, toggleWishlist } from './wishlist.js';
import { agregarAlCarrito } from './cart.js';

function renderWishlistGrid() {
    const grid = document.getElementById('wishlist-grid');
    if (!grid) return;

    if (wishlist.length === 0) {
        grid.innerHTML = '<p>No tienes productos en tu lista de deseos.</p>';
        return;
    }

    grid.innerHTML = '';
    wishlist.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${p.imageUrl}" alt="${p.nombre}">
            <h3>${p.nombre}</h3>
            <p>${p.precio.toLocaleString('es-ES')}€</p>
            <button class="btn-primary btn-add-cart">Añadir al carrito</button>
            <button class="btn-secondary btn-remove-wishlist" style="margin-top: 5px; width: 100%; border:1px solid #ccc; background:#fff;">❌ Quitar de Favoritos</button>
        `;
        
        card.querySelector('.btn-add-cart').addEventListener('click', () => agregarAlCarrito(p));
        card.querySelector('.btn-remove-wishlist').addEventListener('click', () => toggleWishlist(p));
        
        grid.appendChild(card);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderWishlistGrid();
});

document.addEventListener('wishlistUpdated', renderWishlistGrid);
