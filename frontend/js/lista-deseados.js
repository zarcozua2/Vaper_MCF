import { wishlist, toggleWishlist } from './wishlist.js';
import { addToCart } from './cart.js';

// ── Paginación ──────────────────────────────────────────────────────────────
const ITEMS_POR_PAGINA = 18;
let itemsMostrados = 0;

function crearCardWish(p) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${p.imageUrl}" alt="${p.nombre}">
        <h3>${p.nombre}</h3>
        <p>${p.precio.toLocaleString('es-ES')}€</p>
        <button class="btn-primary btn-add-cart">Añadir al carrito</button>
        <button class="btn-secondary btn-remove-wishlist" style="margin-top: 5px; width: 100%; border:1px solid #f33838ff; background:#f33838ff; color: #fff;">Quitar</button>
    `;
    card.querySelector('.btn-add-cart').addEventListener('click', () => addToCart(p));
    card.querySelector('.btn-remove-wishlist').addEventListener('click', () => toggleWishlist(p));
    return card;
}

let filtradosWishlist = [];

function renderBtnCargarMasWish(grid) {
    const btnExistente = document.getElementById('btn-cargar-mas-wish');
    if (btnExistente) btnExistente.remove();

    if (itemsMostrados >= filtradosWishlist.length) return;

    const btn = document.createElement('div');
    btn.id = 'btn-cargar-mas-wish';
    btn.style.cssText = 'text-align:center; margin: 24px 0; grid-column: 1 / -1;';
    btn.innerHTML = `<button style="padding: 12px 36px; font-size: 1rem; border-radius: 8px; background: #3498db; color: #fff; border: none; cursor: pointer; font-weight: 600;">Cargar más</button>`;
    btn.querySelector('button').addEventListener('click', () => cargarMasWish(grid));
    grid.appendChild(btn);
}

function cargarMasWish(grid) {
    const lote = filtradosWishlist.slice(itemsMostrados, itemsMostrados + ITEMS_POR_PAGINA);
    lote.forEach(p => grid.appendChild(crearCardWish(p)));
    itemsMostrados += lote.length;
    renderBtnCargarMasWish(grid);
}

function renderWishlistGrid() {
    const grid = document.getElementById('wishlist-grid');
    if (!grid) return;

    grid.innerHTML = '';
    itemsMostrados = 0;

    if (filtradosWishlist.length === 0) {
        grid.innerHTML = '<p>No tienes productos en tu lista de deseos, o ninguno coincide con los filtros provistos.</p>';
        return;
    }

    const lote = filtradosWishlist.slice(0, ITEMS_POR_PAGINA);
    lote.forEach(p => grid.appendChild(crearCardWish(p)));
    itemsMostrados = lote.length;

    renderBtnCargarMasWish(grid);
}
// ───────────────────────────────────────────────────────────────────────────

function setupFilters() {
    const btnBuscar = document.getElementById('btn-buscar-fechas-wish');
    const btnReset = document.getElementById('btn-reset-fechas-wish');

    if (btnBuscar && btnReset) {
        btnBuscar.addEventListener('click', () => {
            const fInicioStr = document.getElementById('fecha-inicio').value;
            const fFinStr = document.getElementById('fecha-fin').value;

            if (!fInicioStr && !fFinStr) return;

            const tInicio = fInicioStr ? new Date(fInicioStr).setHours(0, 0, 0, 0) : 0;
            const tFin = fFinStr ? new Date(fFinStr).setHours(23, 59, 59, 999) : Infinity;

            filtradosWishlist = wishlist.filter(p => {
                const ts = p._fechaAgregadoTs || Date.now(); // fallback to now if not set
                return ts >= tInicio && ts <= tFin;
            });
            renderWishlistGrid();
        });

        btnReset.addEventListener('click', () => {
            document.getElementById('fecha-inicio').value = '';
            document.getElementById('fecha-fin').value = '';
            filtradosWishlist = [...wishlist];
            renderWishlistGrid();
        });
    }
}

// ───────────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    filtradosWishlist = [...wishlist];
    setupFilters();
    renderWishlistGrid();
});

document.addEventListener('wishlistUpdated', () => {
    filtradosWishlist = [...wishlist];
    renderWishlistGrid();
});


