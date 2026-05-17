import { addToCart } from './cart.js';
import { toggleWishlist, wishlist } from './wishlist.js';
import { getUsuarioActual, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';
import { mostrarMensaje } from './ui.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Genera el HTML de estrellas a partir de una puntuación (0-5, con medias) */
function renderEstrellas(promedio) {
    const llenas = Math.floor(promedio);
    const media = promedio - llenas >= 0.5 ? 1 : 0;
    const vacias = 5 - llenas - media;
    return '★'.repeat(llenas) + (media ? '½' : '') + '☆'.repeat(vacias);
}

/** Carga las reseñas de un producto desde el API, las renderiza y gestiona el estado del formulario */
async function cargarResenas(idProducto) {
    const commentsList = document.getElementById('comments-list');
    if (!commentsList) return;

    try {
        const res = await fetch(`${API_BASE}/resenas/producto/${idProducto}`);
        if (!res.ok) {
            commentsList.innerHTML = '<p style="color:#e74c3c;">Error al cargar las reseñas. Comprueba el estado del servidor.</p>';
            return;
        }
        const resenas = await res.json();

        // ── Refrescar estrellas con la media real de la BD ──
        const estrellasEl = document.getElementById('detail-estrellas');
        const reviewCountEl = document.getElementById('detail-review-count');
        if (resenas.length > 0) {
            const suma = resenas.reduce((acc, r) => acc + (r.calificacion || 0), 0);
            const media = Math.round((suma / resenas.length) * 10) / 10;
            if (estrellasEl) estrellasEl.textContent = renderEstrellas(media);
            if (reviewCountEl) reviewCountEl.textContent = `${media.toFixed(1)} / 5 (${resenas.length} ${resenas.length === 1 ? 'valoración' : 'valoraciones'})`;
        } else {
            if (estrellasEl) estrellasEl.textContent = '☆☆☆☆☆';
            if (reviewCountEl) reviewCountEl.textContent = 'Sin valoraciones';
        }

        // ── Renderizar lista de reseñas ──
        commentsList.innerHTML = '';
        if (resenas.length === 0) {
            commentsList.innerHTML = '<p style="color:#888;">Aún no hay reseñas para este producto. ¡Sé el primero!</p>';
        } else {
            resenas.forEach(r => {
                const estrellasTexto = '★'.repeat(r.calificacion) + '☆'.repeat(5 - r.calificacion);
                const fechaFormat = r.fecha ? new Date(r.fecha).toLocaleDateString('es-ES') : '';
                const card = document.createElement('div');
                card.className = 'comment-card';
                card.innerHTML = `
                    <div class="comment-header">
                        <strong>${r.nombreUsuario}</strong>
                        <span class="stars">${estrellasTexto}</span>
                    </div>
                    <p>${r.comentario}</p>
                    <span class="comment-date">${fechaFormat}</span>
                `;
                commentsList.appendChild(card);
            });
        }

        // ── Comprobar si el usuario ya reseñó este producto ──
        const usuarioActual = getUsuarioActual();
        const addCommentBox = document.querySelector('.add-comment-box');
        if (usuarioActual && addCommentBox) {
            const checkRes = await fetchWithAuth(
                `${API_BASE}/resenas/usuario/${usuarioActual.idUsuario}/producto/${idProducto}/existe`
            ).catch(() => null);

            if (checkRes && checkRes.ok) {
                const yaReseno = await checkRes.json();
                if (yaReseno === true) {
                    addCommentBox.innerHTML =
                        '<p style="color:#27ae60; font-weight:bold;">✔ Ya has publicado una reseña para este producto.</p>';
                }
            }
        }

    } catch (e) {
        console.warn('No se pudieron cargar las reseñas:', e);
    }
}

// ─── Inicialización de la página de detalle ──────────────────────────────────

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

    // ── Estrellas de valoración media ──
    const promedio = productoGuardado.promedioPuntuacion ?? 0;
    const estrellasEl = document.getElementById('detail-estrellas');
    const reviewCountEl = document.getElementById('detail-review-count');
    if (estrellasEl) estrellasEl.textContent = renderEstrellas(promedio);
    if (reviewCountEl) {
        reviewCountEl.textContent = promedio > 0
            ? `${promedio.toFixed(1)} / 5`
            : 'Sin valoraciones';
    }

    // ── Stock ──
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

    // ── Controles de cantidad ──
    let currentQty = 1;
    const qtyVal = document.getElementById('qty-val');
    const btnMinus = document.getElementById('btn-qty-minus');
    const btnPlus = document.getElementById('btn-qty-plus');

    if (btnMinus && btnPlus && qtyVal) {
        btnMinus.onclick = () => { if (currentQty > 1) { currentQty--; qtyVal.textContent = currentQty; } };
        btnPlus.onclick = () => { if (currentQty < productoGuardado.stock) { currentQty++; qtyVal.textContent = currentQty; } };
    }

    // ── Botón añadir al carrito ──
    const btnAdd = document.getElementById('btn-single-add');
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

    // ── Botón wishlist ──
    const btnWishlist = document.getElementById('btn-single-wishlist');
    if (btnWishlist) {
        if (!getUsuarioActual()) {
            btnWishlist.style.display = 'none';
        } else {
            btnWishlist.dataset.id = productoGuardado.idProducto;
            btnWishlist.textContent = wishlist.some(i => i.idProducto === productoGuardado.idProducto) ? '❤️' : '🤍';
            btnWishlist.onclick = () => toggleWishlist(productoGuardado);
        }
    }

    // ── Cargar reseñas reales desde el API ──
    cargarResenas(productoGuardado.idProducto);
}

// ─── Formulario de reseña ────────────────────────────────────────────────────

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

        const submitBtn = formResena.querySelector('button[type="submit"]');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Publicando...'; }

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
                        else if (errorObj.mensaje) errorMsg = errorObj.mensaje;
                    } catch (_) {
                        if (res.status === 400 || res.status === 403)
                            errorMsg = text || 'No puedes publicar esta reseña';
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

                // Ocultar formulario: ya no puede publicar otra reseña
                formResena.closest('.add-comment-box').innerHTML =
                    '<p style="color:#27ae60; font-weight:bold;">✔ Tu reseña ha sido publicada. ¡Gracias!</p>';
            })
            .catch(error => {
                mostrarMensaje(error.message, 'error');
            })
            .finally(() => {
                if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Publicar reseña'; }
            });
    });
}

// ─── Sincronización del botón wishlist ──────────────────────────────────────

document.addEventListener('wishlistUpdated', (e) => {
    const btnWishlist = document.getElementById('btn-single-wishlist');
    if (btnWishlist && (e.detail.idProducto === -1 || e.detail.idProducto === parseInt(btnWishlist.dataset.id))) {
        btnWishlist.textContent = wishlist.some(i => i.idProducto === parseInt(btnWishlist.dataset.id)) ? '❤️' : '🤍';
    }
});

// ─── Arranque ────────────────────────────────────────────────────────────────

if (document.getElementById('detail-nombre')) {
    initPaginaProducto();
}
