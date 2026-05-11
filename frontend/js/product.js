import { addToCart } from './cart.js';
import { toggleWishlist, wishlist } from './wishlist.js';
import { getUsuarioActual, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';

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

    let currentQty = 1;
    const qtyVal = document.getElementById('qty-val');
    const btnMinus = document.getElementById('btn-qty-minus');
    const btnPlus = document.getElementById('btn-qty-plus');

    if (btnMinus && btnPlus && qtyVal) {
        btnMinus.onclick = () => {
            if (currentQty > 1) {
                currentQty--;
                qtyVal.textContent = currentQty;
            }
        };
        btnPlus.onclick = () => {
            if (currentQty < productoGuardado.stock) {
                currentQty++;
                qtyVal.textContent = currentQty;
            }
        };
    }

    if (btnAdd) {
        btnAdd.dataset.id = productoGuardado.idProducto;
        btnAdd.onclick = () => {
            addToCart(productoGuardado, currentQty);
            btnAdd.classList.remove('jump');
            void btnAdd.offsetWidth;
            btnAdd.classList.add('jump');
            setTimeout(() => btnAdd.classList.remove('jump'), 300);
        };
    }

    if (btnWishlist) {
        if (!getUsuarioActual()) {
            btnWishlist.style.display = 'none';
        } else {
            btnWishlist.dataset.id = productoGuardado.idProducto;
            btnWishlist.textContent = wishlist.some(i => i.idProducto === productoGuardado.idProducto) ? '❤️' : '🤍';
            btnWishlist.onclick = () => {
                toggleWishlist(productoGuardado);
            };
        }
    }
}

const formResena = document.getElementById('form-resena');
if (formResena) {
    formResena.addEventListener('submit', (e) => {
        e.preventDefault();

        const calificacion = document.getElementById('resena-calificacion')?.value;
        const comentario = document.getElementById('resena-comentario')?.value.trim();
        const anonimo = document.getElementById('resena-anonimo')?.checked || false;

        if (!comentario) return;

        const usuarioActual = getUsuarioActual();
        if (!usuarioActual) {
            const modalLogin = document.getElementById('modal-login');
            if (modalLogin) modalLogin.classList.add('active');
            return;
        }

        const productoGuardado = JSON.parse(localStorage.getItem('vapermcf_producto_actual'));
        if (!productoGuardado) return;

        const resenaReq = {
            idProducto: productoGuardado.idProducto,
            idUsuario: usuarioActual.idUsuario,
            calificacion: parseInt(calificacion),
            comentario: comentario,
            anonimo: anonimo
        };

        fetchWithAuth(`${API_BASE}/resenas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resenaReq)
        })
            .then(async res => {
                if (!res.ok) {
                    const text = await res.text();
                    let errorMsg = 'Error al publicar reseña';
                    try {
                        const errorObj = JSON.parse(text);
                        if (errorObj.message) errorMsg = errorObj.message;
                    } catch (e) {
                        // Si no es JSON, mostrar algo genérico
                        if (res.status === 400 || res.status === 403) errorMsg = 'El usuario debe comprar el producto para dejar una reseña';
                    }
                    throw new Error(errorMsg);
                }
                return res.json();
            })
            .then(nuevaResena => {
                const commentsList = document.getElementById('comments-list');
                if (commentsList) {
                    const estrellasTexto = '★'.repeat(nuevaResena.calificacion) + '☆'.repeat(5 - nuevaResena.calificacion);
                    const fechaFormat = new Date(nuevaResena.fecha).toLocaleDateString('es-ES');

                    const nuevoCard = document.createElement('div');
                    nuevoCard.className = 'comment-card';
                    nuevoCard.innerHTML = `
                    <div class="comment-header">
                        <strong>${nuevaResena.nombreUsuario}</strong>
                        <span class="stars">${estrellasTexto}</span>
                    </div>
                    <p>${nuevaResena.comentario}</p>
                    <span class="comment-date">${fechaFormat}</span>
                `;
                    commentsList.insertBefore(nuevoCard, commentsList.firstChild);
                }
                formResena.reset();
            })
            .catch(error => {
                alert(error.message);
            });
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
