import { addToCart } from './cart.js';
import { toggleWishlist, wishlist } from './wishlist.js';
import { getUsuarioActual } from './auth.js';

function initPaginaProducto() {
    const productoGuardado = JSON.parse(localStorage.getItem('vapermcf_producto_actual'));
    if (!productoGuardado) return;

    const setTexto = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setSrc = (id, val) => { const el = document.getElementById(id); if (el) el.src = val; };

    setSrc('detail-img', productoGuardado.imageUrl);
    document.getElementById('detail-img').alt = productoGuardado.nombre;
    setTexto('detail-nombre', productoGuardado.nombre);
    setTexto('detail-categoria', productoGuardado.categoria);
    setTexto('detail-precio', `${productoGuardado.precio.toLocaleString('es-ES')}€`);
    setTexto('detail-descripcion', productoGuardado.descripcion);

    const stockEl = document.getElementById('detail-stock');
    if (stockEl) {
        if (productoGuardado.stock > 0) {
            stockEl.textContent = `✔ ${productoGuardado.stock} unidades disponibles`;
            stockEl.classList.remove('agotado');
        } else {
            stockEl.textContent = '✖ Agotado';
            stockEl.classList.add('agotado');
        }
    }

    const btnAdd = document.getElementById('btn-single-add');
    const btnWishlist = document.getElementById('btn-single-wishlist');
    
    if (btnAdd) {
        btnAdd.dataset.id = productoGuardado.idProducto;
        btnAdd.onclick = () => {
            addToCart(productoGuardado);
            btnAdd.classList.remove('jump');
            void btnAdd.offsetWidth;
            btnAdd.classList.add('jump');
            setTimeout(() => btnAdd.classList.remove('jump'), 300);
        };
    }
    
    if (btnWishlist) {
        btnWishlist.dataset.id = productoGuardado.idProducto;
        btnWishlist.textContent = wishlist.some(i => i.idProducto === productoGuardado.idProducto) ? '❤️' : '🤍';
        btnWishlist.onclick = () => {
            toggleWishlist(productoGuardado);
        };
    }
}

// Reseñas
const formResena = document.getElementById('form-resena');
if (formResena) {
    formResena.addEventListener('submit', (e) => {
        e.preventDefault();

        const calificacion = document.getElementById('resena-calificacion')?.value;
        const comentario = document.getElementById('resena-comentario')?.value.trim();

        if (!comentario) return;

        const commentsList = document.getElementById('comments-list');
        if (commentsList) {
            const usuarioActual = getUsuarioActual();
            const nombreUsuario = usuarioActual ? usuarioActual.nombre : 'Anónimo';
            const estrellasTexto = '★'.repeat(parseInt(calificacion)) + '☆'.repeat(5 - parseInt(calificacion));
            const hoy = new Date().toLocaleDateString('es-ES');

            const nuevoCard = document.createElement('div');
            nuevoCard.className = 'comment-card';
            nuevoCard.innerHTML = `
                <div class="comment-header">
                    <strong>${nombreUsuario}</strong>
                    <span class="stars">${estrellasTexto}</span>
                </div>
                <p>${comentario}</p>
                <span class="comment-date">${hoy}</span>
            `;
            commentsList.insertBefore(nuevoCard, commentsList.firstChild);
        }

        formResena.reset();
    });
}

document.addEventListener('wishlistUpdated', (e) => {
    const btnWishlist = document.getElementById('btn-single-wishlist');
    if (btnWishlist && e.detail.idProducto === parseInt(btnWishlist.dataset.id)) {
        btnWishlist.textContent = wishlist.some(i => i.idProducto === e.detail.idProducto) ? '❤️' : '🤍';
    }
});

// Iniciar página de producto
if (document.getElementById('detail-nombre')) {
    initPaginaProducto();
}
