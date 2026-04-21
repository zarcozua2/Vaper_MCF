import { API_BASE } from './config.js';
import { addToCart } from './cart.js';
import { toggleWishlist, wishlist } from './wishlist.js';

let productos = [];

const catalogContainer = document.getElementById('main-catalog');
const categoryFilter   = document.getElementById('category-filter');
const searchInput      = document.getElementById('search-input');

async function cargarProductos() {
    if (!catalogContainer) return;

    catalogContainer.innerHTML = '<p style="text-align:center;color:#888;">Cargando productos...</p>';

    try {
        const res = await fetch(`${API_BASE}/productos`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        productos = data.map(p => ({
            idProducto : p.idProducto,
            nombre     : p.nombre,
            descripcion: p.descripcion,
            precio     : parseFloat(p.precio),
            imageUrl   : p.imageUrl || 'img/vaper.jpg',
            stock      : p.stock,
            categoria  : p.categoria?.nombreCategoria ?? 'Sin categoría'
        }));

    } catch (err) {
        console.error('[VaperMCF] No se pudo conectar con /api/productos:', err);
        catalogContainer.innerHTML =
            '<p style="text-align:center;color:#e74c3c;">⚠️ No se pudo cargar el catálogo. Comprueba que el servidor está en marcha.</p>';
        return;
    }

    cargarCategorias();
    renderCatalogo();
}

function cargarCategorias() {
    if (!categoryFilter) return;

    while (categoryFilter.options.length > 1) categoryFilter.remove(1);

    const categorias = [...new Set(productos.map(p => p.categoria))];
    categorias.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        categoryFilter.appendChild(opt);
    });
}

function renderCatalogo() {
    if (!catalogContainer) return;

    catalogContainer.innerHTML = '';

    const catSeleccionada = categoryFilter ? categoryFilter.value : 'todas';
    const query = searchInput ? searchInput.value.toLowerCase() : '';

    const filtrados = productos.filter(p => {
        const matchCat   = catSeleccionada === 'todas' || p.categoria === catSeleccionada;
        const matchQuery = p.nombre.toLowerCase().includes(query);
        return matchCat && matchQuery;
    });

    if (filtrados.length === 0) {
        catalogContainer.innerHTML = '<p style="text-align:center; color:#888;">No se encontraron productos.</p>';
        return;
    }

    filtrados.forEach(producto => {
        const esFavorito  = wishlist.some(item => item.idProducto === producto.idProducto);
        const heartIcon   = esFavorito ? '❤️' : '🤍';
        const stockTexto  = producto.stock > 0 ? `${producto.stock} en stock` : 'Agotado';
        const stockClase  = producto.stock > 0 ? '' : 'agotado';

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <a href="producto.html" class="product-link-wrapper"
               onclick="event.preventDefault(); window.guardarProductoActual(${producto.idProducto}); window.location.href='producto.html';">
                <div class="img-wrapper">
                    <img src="${producto.imageUrl}" alt="${producto.nombre}">
                </div>
                <div class="product-info-wrapper">
                    <span class="product-category-tag">${producto.categoria}</span>
                    <h3 class="product-title">${producto.nombre}</h3>
                    <p class="price">${producto.precio.toLocaleString('es-ES')}€</p>
                    <p class="stock-badge ${stockClase}">${stockTexto}</p>
                </div>
            </a>
            <div class="product-actions-wrapper">
                <button class="btn-wishlist-js" data-id="${producto.idProducto}">${heartIcon}</button>
                <button class="btn-buy-js" data-id="${producto.idProducto}"
                    ${producto.stock === 0 ? 'disabled' : ''}>
                    ${producto.stock > 0 ? 'Al Carrito' : 'Agotado'}
                </button>
            </div>
        `;
        catalogContainer.appendChild(card);
    });

    asignarEventosBotones();
}

window.guardarProductoActual = function(idProducto) {
    const producto = productos.find(p => p.idProducto === idProducto);
    if (producto) localStorage.setItem('vapermcf_producto_actual', JSON.stringify(producto));
};

if (catalogContainer && categoryFilter) categoryFilter.addEventListener('change', renderCatalogo);
if (catalogContainer && searchInput)    searchInput.addEventListener('input', renderCatalogo);

function asignarEventosBotones() {
    document.querySelectorAll('.btn-buy-js').forEach(btn => {
        btn.onclick = () => {
            const idProducto = parseInt(btn.dataset.id);
            const producto = productos.find(p => p.idProducto === idProducto);
            if (producto) addToCart(producto);

            btn.classList.remove('jump');
            void btn.offsetWidth;
            btn.classList.add('jump');
            setTimeout(() => btn.classList.remove('jump'), 300);
        };
    });

    document.querySelectorAll('.btn-wishlist-js:not(#btn-single-wishlist)').forEach(btn => {
        btn.onclick = () => {
            const idProducto = parseInt(btn.dataset.id);
            const producto = productos.find(p => p.idProducto === idProducto);
            if (producto) toggleWishlist(producto);

            btn.classList.remove('jump');
            void btn.offsetWidth;
            btn.classList.add('jump');
            setTimeout(() => btn.classList.remove('jump'), 300);
        };
    });
}

document.addEventListener('wishlistUpdated', () => {
    if (catalogContainer) renderCatalogo();
});

if (catalogContainer) {
    cargarProductos();
}
