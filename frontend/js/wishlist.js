import { API_BASE } from './config.js';
import { getUsuarioActual, refrescarUsuario, fetchWithAuth } from './auth.js';

export let wishlist = [];

export async function cargarWishlist() {
    // Refrescar el usuario desde el backend antes de leer la lista de deseos
    // para evitar leer datos desactualizados del sessionStorage.
    try {
        await refrescarUsuario();
    } catch (e) {
        console.warn('No se pudo refrescar el usuario al cargar la wishlist:', e);
    }
    const u = getUsuarioActual();
    if (u && u.listaDeseados && u.listaDeseados.detalles) {
        wishlist = u.listaDeseados.detalles.map(d => ({
            ...d.producto,
            _fechaAgregadoTs: d.fechaAgregado ? new Date(d.fechaAgregado).getTime() : 0 
        })) || [];
    } else {
        wishlist = [];
    }
    actualizarWishlistUI();
    document.dispatchEvent(new CustomEvent('wishlistUpdated', { detail: { idProducto: -1 } }));
}

// Call initially (async, no-wait at module level)
cargarWishlist().catch(e => console.warn('wishlist init error', e));


export function guardarWishlist() {
    // Ya no se usa localStorage, el backend guarda el estado
}

export function limpiarWishlist() {
    wishlist.length = 0; 
    actualizarWishlistUI();
    document.dispatchEvent(new CustomEvent('wishlistUpdated', { 
        detail: { idProducto: -1 } 
    }));
}

export async function toggleWishlist(producto) {
    const u = getUsuarioActual();
    if(!u) return;

    const index = wishlist.findIndex(item => item.idProducto === producto.idProducto);
    if (index > -1) {
        wishlist.splice(index, 1);
        if (u.listaDeseados) {
            try {
                const res = await fetchWithAuth(`${API_BASE}/listas-deseados/${u.listaDeseados.idListaDeseados}/productos/${producto.idProducto}`, { method: 'DELETE' });
                if (res.ok) {
                    await refrescarUsuario();
                }
            } catch(e) { console.error(e); }
        }
    } else {
        if (producto) {
            wishlist.push(producto);
            if (u.listaDeseados) {
                try {
                     const res = await fetchWithAuth(`${API_BASE}/listas-deseados/${u.listaDeseados.idListaDeseados}/productos/${producto.idProducto}`, { method: 'POST' });
                     if (res.ok) {
                        await refrescarUsuario();
                     }
                } catch(e) { console.error(e); }
            }
        }
    }
    actualizarWishlistUI();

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
