import { toggleWishlist } from '../wishlist.js';

let todosLosDeseos = [];
let deseosFiltrados = [];
let reloadCallbackRef = null;

export function renderListadoDeseos(u) {
    if (u.listaDeseados && u.listaDeseados.detalles) {
        todosLosDeseos = u.listaDeseados.detalles.map(d => ({
            ...d.producto,
            _fechaAgregadoTs: d.fechaAgregado ? new Date(d.fechaAgregado).getTime() : 0
        })).sort((a, b) => b._fechaAgregadoTs - a._fechaAgregadoTs);
        deseosFiltrados = [...todosLosDeseos];
    } else {
        todosLosDeseos = [];
        deseosFiltrados = [];
    }
    renderWishlistGrid();
}

function renderWishlistGrid() {
    const container = document.getElementById('wishlist-grid');
    if (!container) return;
    container.innerHTML = '';
    
    if (deseosFiltrados.length === 0) {
        container.innerHTML = '<p style="grid-column: 1 / -1; margin-top:20px;">No se encontraron productos en tu lista.</p>';
        return;
    }
    
    deseosFiltrados.forEach(item => {
        const el = document.createElement('div');
        el.className = 'product-card';
        el.style.cssText = 'border: 1px solid #ddd; border-radius: 8px; padding: 15px; text-align: center; position: relative; background: #fff; display: flex; flex-direction: column; justify-content: space-between; height: 100%; cursor: pointer;';
        el.onclick = () => { 
            const productToSave = {
                idProducto: item.idProducto,
                nombre: item.nombre,
                descripcion: item.descripcion,
                precio: item.precio,
                imageUrl: item.imageUrl,
                stock: item.stock,
                categoria: item.categoria?.nombreCategoria ?? 'Sin categoría',
                promedioPuntuacion: item.promedioPuntuacion ?? 0
            };
            localStorage.setItem('vapermcf_producto_actual', JSON.stringify(productToSave));
            window.location.href = `producto.html?id=${item.idProducto}`; 
        };
        el.innerHTML = `
            <span class="btn-delete-wishlist-js" data-id="${item.idProducto}" style="cursor: pointer; position: absolute; top: 10px; right: 10px; font-size: 1.5em; background: rgba(255,255,255,0.8); border-radius: 50%; padding: 5px; line-height: 1; z-index: 2;" title="Eliminar de la lista">🗑️</span>
            <img src="${item.imageUrl || 'https://via.placeholder.com/150'}" alt="${item.nombre}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
            <div style="flex-grow: 1; display: flex; flex-direction: column; justify-content: flex-end;">
                <h4 style="margin: 0 0 10px 0; font-size: 1.1em; color: #333;">${item.nombre}</h4>
                <p style="font-weight: bold; color: #c0392b; font-size: 1.2em; margin-bottom: 15px;">${item.precio?.toLocaleString('es-ES')}€</p>
                <div style="display: flex; gap: 5px; flex-direction: column;">
                    <button class="btn-primary btn-add-cart-js" data-id="${item.idProducto}" style="padding: 10px; font-size: 0.9em; width: 100%; position: relative; z-index: 2;">Añadir al carrito</button>
                </div>
            </div>
        `;
        
        el.querySelector('.btn-delete-wishlist-js').addEventListener('click', async (e) => {
             e.stopPropagation();
             await toggleWishlist(item);
             if (reloadCallbackRef) reloadCallbackRef();
        });
        
        const btnCart = el.querySelector('.btn-add-cart-js');
        if(btnCart) {
             btnCart.addEventListener('click', async (e) => {
                 e.stopPropagation();
                 try {
                     const { addToCart } = await import('../cart.js');
                     addToCart(item, 1);
                 } catch(err) {
                     console.error('Error adding to cart from wishlist:', err);
                 }
             });
        }
        
        container.appendChild(el);
    });
}

export function initWishlist(reloadCallback) {
    reloadCallbackRef = reloadCallback;
    const btnBuscarFechasWish = document.getElementById('btn-buscar-fechas-wish');
    const btnResetFechasWish = document.getElementById('btn-reset-fechas-wish');
    if (btnBuscarFechasWish && btnResetFechasWish) {
        btnBuscarFechasWish.addEventListener('click', () => {
            const fInicioStr = document.getElementById('fecha-inicio-wish').value;
            const fFinStr = document.getElementById('fecha-fin-wish').value;
            if (!fInicioStr && !fFinStr) return;
            const tInicio = fInicioStr ? new Date(fInicioStr).setHours(0, 0, 0, 0) : 0;
            const tFin = fFinStr ? new Date(fFinStr).setHours(23, 59, 59, 999) : Infinity;
            deseosFiltrados = todosLosDeseos.filter(p => p._fechaAgregadoTs >= tInicio && p._fechaAgregadoTs <= tFin);
            renderWishlistGrid();
        });
        btnResetFechasWish.addEventListener('click', () => {
            document.getElementById('fecha-inicio-wish').value = '';
            document.getElementById('fecha-fin-wish').value = '';
            deseosFiltrados = [...todosLosDeseos];
            renderWishlistGrid();
        });
    }
}
