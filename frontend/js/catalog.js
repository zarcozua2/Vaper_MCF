import { API_BASE } from './config.js';
import { addToCart } from './cart.js';
import { toggleWishlist, wishlist } from './wishlist.js';
import { getUsuarioActual } from './auth.js';

let productos = [];
let catSeleccionada = 'todas';

const catalogContainer = document.getElementById('main-catalog');
const searchInput = document.getElementById('search-input');
const btnToggleCategories = document.getElementById('btn-toggle-categories');
const categorySidebar = document.getElementById('category-sidebar');

if (btnToggleCategories && categorySidebar) {
    btnToggleCategories.addEventListener('click', () => {
        categorySidebar.classList.toggle('collapsed');
        const icon = btnToggleCategories.querySelector('.toggle-icon');
        if (categorySidebar.classList.contains('collapsed')) {
            icon.textContent = 'Categorias ▶';
        } else {
            icon.textContent = '▼';
        }
    });
}

async function cargarProductos() {
    if (!catalogContainer) return;

    catalogContainer.innerHTML = '<p style="text-align:center;color:#888;">Cargando productos...</p>';

    try {
        const res = await fetch(`${API_BASE}/productos`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        productos = data.map(p => ({
            idProducto: p.idProducto,
            nombre: p.nombre,
            descripcion: p.descripcion,
            precio: parseFloat(p.precio),
            imageUrl: p.imageUrl || 'img/vaper.jpg',
            stock: p.stock,
            categoria: p.categoria?.nombreCategoria ?? 'Sin categoría',
            promedioPuntuacion: p.promedioPuntuacion ?? 0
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
    // Hidden method to load dynamic categories from backend if we reinstate select later
    console.log("Categorias de productos inicializadas");
}

// ── Paginación ─────────────────────────────────────────────────────────────
const ITEMS_POR_PAGINA = 21;
let filtradosActuales = [];
let productosMostrados = 0;

function crearTarjeta(producto) {
    const esFavorito = wishlist.some(item => item.idProducto === producto.idProducto);
    const heartIcon = esFavorito ? '❤️' : '🤍';
    const stockTexto = producto.stock > 0 ? `${producto.stock} en stock` : 'Agotado';
    const stockClase = producto.stock > 0 ? '' : 'agotado';

    const tieneSesion = getUsuarioActual() !== null;
    const botonFavoritoHtml = tieneSesion ? `<button class="btn-wishlist-js" data-id="${producto.idProducto}">${heartIcon}</button>` : '';

    const promedio = producto.promedioPuntuacion ?? 0;
    const llenas = Math.floor(promedio);
    const media = promedio - llenas >= 0.5 ? 1 : 0;
    const vacias = 5 - llenas - media;
    const estrellasHtml = '★'.repeat(llenas) + (media ? '½' : '') + '☆'.repeat(vacias);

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
                <div class="stars" style="color: #f1c40f; margin: 5px 0;">${estrellasHtml} ${promedio > 0 ? `(${promedio.toFixed(1)})` : ''}</div>
                <p class="price">${producto.precio.toLocaleString('es-ES')}€</p>
                <p class="stock-badge ${stockClase}">${stockTexto}</p>
            </div>
        </a>
        <div class="product-actions-wrapper">
            ${botonFavoritoHtml}
            <button class="btn-buy-js" data-id="${producto.idProducto}"
                ${producto.stock === 0 ? 'disabled' : ''}>
                ${producto.stock > 0 ? 'Al Carrito' : 'Agotado'}
            </button>
        </div>
    `;
    return card;
}

function renderBtnCargarMas() {
    const btnExistente = document.getElementById('btn-cargar-mas');
    if (btnExistente) btnExistente.remove();

    if (productosMostrados >= filtradosActuales.length) return;

    const btn = document.createElement('div');
    btn.id = 'btn-cargar-mas';
    btn.style.cssText = 'text-align:center; margin: 24px 0; grid-column: 1 / -1;';
    btn.innerHTML = `<button style="padding: 12px 36px; font-size: 1rem; border-radius: 8px; background: #3498db; color: #fff; border: none; cursor: pointer; font-weight: 600; transition: background 0.2s;">Cargar más</button>`;
    btn.querySelector('button').addEventListener('click', cargarMas);
    catalogContainer.appendChild(btn);
}

function renderCatalogo() {
    if (!catalogContainer) return;

    catalogContainer.innerHTML = '';

    const query = searchInput ? searchInput.value.toLowerCase() : '';

    filtradosActuales = productos.filter(p => {
        const matchCat = catSeleccionada === 'todas' || p.categoria === catSeleccionada;
        const matchQuery = p.nombre.toLowerCase().includes(query);
        return matchCat && matchQuery;
    });

    productosMostrados = 0;

    if (filtradosActuales.length === 0) {
        catalogContainer.innerHTML = '<p style="text-align:center; color:#888;">No se encontraron productos.</p>';
        return;
    }

    const lote = filtradosActuales.slice(0, ITEMS_POR_PAGINA);
    lote.forEach(p => catalogContainer.appendChild(crearTarjeta(p)));
    productosMostrados = lote.length;

    renderBtnCargarMas();
    asignarEventosBotones();
}

function cargarMas() {
    const lote = filtradosActuales.slice(productosMostrados, productosMostrados + ITEMS_POR_PAGINA);
    lote.forEach(p => catalogContainer.appendChild(crearTarjeta(p)));
    productosMostrados += lote.length;

    renderBtnCargarMas();
    asignarEventosBotones();
}
// ───────────────────────────────────────────────────────────────────────────

window.guardarProductoActual = function (idProducto) {
    const producto = productos.find(p => p.idProducto === idProducto);
    if (producto) localStorage.setItem('vapermcf_producto_actual', JSON.stringify(producto));
};

if (catalogContainer && searchInput) searchInput.addEventListener('input', renderCatalogo);

document.querySelectorAll('.nav-categories a, .hamburger-list a').forEach(el => {
    el.addEventListener('click', (e) => {
        e.preventDefault();
        const cat = e.target.dataset.cat;

        catSeleccionada = cat;

        // Active class styling for hamburger list
        document.querySelectorAll('.hamburger-list li').forEach(li => li.classList.remove('active-category'));
        const li = e.target.closest('li');
        if (li) li.classList.add('active-category');

        // Close hamburger if open
        const hamburgerMenu = document.getElementById('hamburger-menu');
        if (hamburgerMenu && hamburgerMenu.classList.contains('active')) {
            hamburgerMenu.classList.remove('active');
            const overlay = document.getElementById('overlay-js');
            if (overlay) overlay.classList.remove('active');
        }

        // Reset search and trigger render
        if (searchInput) searchInput.value = '';
        renderCatalogo();
    });
});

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
            if (!getUsuarioActual()) {
                const modalLogin = document.getElementById('modal-login');
                if (modalLogin) modalLogin.classList.add('active');
                return;
            }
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
