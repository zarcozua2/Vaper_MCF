/**
 * Script.js — VaperMCF
 * ===========================================================
 * Organización del script:
 *   SECCIÓN 1: Configuración y constantes
 *   SECCIÓN 2: Gestión del usuario (login / sesión)
 *   SECCIÓN 3: Catálogo y categorías
 *   SECCIÓN 4: Carrito (DetalleCarrito)
 *   SECCIÓN 5: Lista de deseos (DetalleListaDeseados)
 *   SECCIÓN 6: Menús y overlays
 *   SECCIÓN 7: Perfil de usuario
 *   SECCIÓN 8: Reseñas (Resena)
 *   INICIACIÓN
 * ===========================================================
 */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // SECCIÓN 1: CONFIGURACIÓN Y CONSTANTES
    // =========================================================

    // URL base de la API Spring Boot.
    // Cuando el frontend esté dentro de Spring Boot (src/main/resources/static/)
    // la ruta '/api' apunta automáticamente al backend del mismo servidor.
    const API_BASE = '/api';

    // =========================================================
    // SECCIÓN 2: GESTIÓN DEL USUARIO (LOGIN / SESIÓN)
    // =========================================================

    // El usuario activo se guarda en sessionStorage como objeto JSON:
    // { nombre, email, fechaCreacion }
    // TODO: Cuando haya un endpoint POST /api/usuarios/login,
    //       enviar las credenciales y guardar la respuesta aquí.

    function getUsuarioActual() {
        return JSON.parse(sessionStorage.getItem('vapermcf_usuario'));
    }

    function guardarUsuario(usuario) {
        sessionStorage.setItem('vapermcf_usuario', JSON.stringify(usuario));
    }

    function cerrarSesion() {
        sessionStorage.removeItem('vapermcf_usuario');
        actualizarHeaderSesion();
    }

    // Muestra/oculta botones del header según si hay sesión activa
    function actualizarHeaderSesion() {
        const usuario = getUsuarioActual();
        const divPerfil = document.getElementById('header-perfil');
        const divLogin = document.getElementById('header-login');
        if (!divPerfil || !divLogin) return;

        if (usuario) {
            divPerfil.style.display = 'block';
            divLogin.style.display = 'none';
        } else {
            divPerfil.style.display = 'none';
            divLogin.style.display = 'block';
        }
    }

    // --- Modal Login / Registro ---

    const modalLogin = document.getElementById('modal-login');

    // Abrir modal
    const btnAbrirLogin = document.getElementById('btn-abrir-login');
    if (btnAbrirLogin) {
        btnAbrirLogin.addEventListener('click', () => {
            if (modalLogin) modalLogin.classList.add('active');
        });
    }

    // Cerrar modal
    const btnCerrarLogin = document.getElementById('btn-cerrar-login');
    if (btnCerrarLogin) {
        btnCerrarLogin.addEventListener('click', () => {
            if (modalLogin) modalLogin.classList.remove('active');
        });
    }

    // Cerrar modal al hacer clic en el overlay oscuro
    if (modalLogin) {
        modalLogin.addEventListener('click', (e) => {
            if (e.target === modalLogin) modalLogin.classList.remove('active');
        });
    }

    // Pestañas Login / Registro
    document.querySelectorAll('.modal-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Desactivar todas las pestañas y formularios
            document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.modal-form').forEach(f => f.classList.remove('active'));
            // Activar la pestaña y formulario seleccionados
            tab.classList.add('active');
            const target = document.getElementById(tab.dataset.tab);
            if (target) target.classList.add('active');
        });
    });

    // Botón Login → POST /api/usuarios/login
    const btnLoginSubmit = document.getElementById('btn-login-submit');
    if (btnLoginSubmit) {
        btnLoginSubmit.addEventListener('click', async () => {
            const email      = document.getElementById('login-email')?.value.trim();
            const contrasenia = document.getElementById('login-pass')?.value.trim();

            if (!email || !contrasenia) {
                alert('Por favor, introduce tu correo y contraseña.');
                return;
            }

            try {
                const res = await fetch(`${API_BASE}/usuarios/login`, {
                    method : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body   : JSON.stringify({ email, contrasenia })
                });

                if (res.ok) {
                    // El backend devuelve un UsuarioDto: { idUsuario, nombre, email, fechaCreacion }
                    const usuario = await res.json();
                    guardarUsuario(usuario);
                    if (modalLogin) modalLogin.classList.remove('active');
                    actualizarHeaderSesion();
                } else {
                    // 401 → credenciales incorrectas
                    const err = await res.json();
                    alert(err.error || 'Credenciales incorrectas');
                }
            } catch (e) {
                alert('No se puede conectar con el servidor.');
                console.error('[VaperMCF] Error en login:', e);
            }
        });
    }

    // Botón Registro → POST /api/usuarios/registro
    const btnRegistroSubmit = document.getElementById('btn-registro-submit');
    if (btnRegistroSubmit) {
        btnRegistroSubmit.addEventListener('click', async () => {
            const nombre      = document.getElementById('reg-nombre')?.value.trim();
            const email       = document.getElementById('reg-email')?.value.trim();
            const contrasenia  = document.getElementById('reg-pass')?.value.trim();

            if (!nombre || !email || !contrasenia) {
                alert('Por favor, rellena todos los campos.');
                return;
            }

            try {
                const res = await fetch(`${API_BASE}/usuarios/registro`, {
                    method : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body   : JSON.stringify({ nombre, email, contrasenia })
                });

                if (res.status === 201) {
                    // Registro correcto → iniciamos sesión directamente
                    const usuario = await res.json();
                    guardarUsuario(usuario);
                    if (modalLogin) modalLogin.classList.remove('active');
                    actualizarHeaderSesion();
                } else {
                    // 409 → email ya registrado, 400 → datos inválidos
                    const err = await res.json();
                    alert(err.error || 'No se pudo crear la cuenta');
                }
            } catch (e) {
                alert('No se puede conectar con el servidor.');
                console.error('[VaperMCF] Error en registro:', e);
            }
        });
    }

    // =========================================================
    // SECCIÓN 3: CATÁLOGO Y CATEGORÍAS
    // =========================================================
    // Los productos se cargan desde GET /api/productos.
    // El backend devuelve objetos con los campos del modelo Producto:
    //   idProducto, nombre, descripcion, precio, imageUrl, stock
    //   y categoria.nombreCategoria (objeto anidado)
    //
    // El fetch mapea esos campos al formato interno que usa el resto del script.

    let productos = [];

    const catalogContainer = document.getElementById('main-catalog');
    const categoryFilter   = document.getElementById('category-filter');
    const searchInput      = document.getElementById('search-input');

    // Carga los productos desde la API y arranca el catálogo
    async function cargarProductos() {
        if (!catalogContainer) return;

        catalogContainer.innerHTML = '<p style="text-align:center;color:#888;">Cargando productos...</p>';

        try {
            const res = await fetch(`${API_BASE}/productos`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            // Mapea la respuesta del backend al formato interno
            productos = data.map(p => ({
                idProducto : p.idProducto,
                nombre     : p.nombre,
                descripcion: p.descripcion,
                precio     : parseFloat(p.precio),
                imageUrl   : p.imageUrl || 'img/vaper.jpg',
                stock      : p.stock,
                // categoria es un objeto { idCategoria, nombreCategoria }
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

    // Rellena el <select> de categorías a partir de los productos ya cargados
    function cargarCategorias() {
        if (!categoryFilter) return;

        // Eliminar opciones anteriores salvo la primera ("Todas las categorías")
        while (categoryFilter.options.length > 1) categoryFilter.remove(1);

        const categorias = [...new Set(productos.map(p => p.categoria))];
        categorias.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            categoryFilter.appendChild(opt);
        });
    }

    // Renderiza las tarjetas del catálogo aplicando los filtros activos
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
                   onclick="guardarProductoActual(${producto.idProducto})">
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

    // Guarda el producto seleccionado en localStorage para que producto.html lo lea
    window.guardarProductoActual = function(idProducto) {
        const producto = productos.find(p => p.idProducto === idProducto);
        if (producto) localStorage.setItem('vapermcf_producto_actual', JSON.stringify(producto));
    };

    if (catalogContainer && categoryFilter) categoryFilter.addEventListener('change', renderCatalogo);
    if (catalogContainer && searchInput)    searchInput.addEventListener('input', renderCatalogo);

    // =========================================================
    // SECCIÓN 4: CARRITO (DetalleCarrito)
    // =========================================================
    // El carrito se persiste en localStorage hasta que el backend
    // tenga el endpoint POST /api/carrito/detalle.
    // Estructura de cada ítem: { idProducto, nombre, precio, imageUrl, cantidad }

    let cart = JSON.parse(localStorage.getItem('vapermcf_cart')) || [];

    function guardarCarrito() {
        localStorage.setItem('vapermcf_cart', JSON.stringify(cart));
    }

    function addToCart(idProducto) {
        const producto = productos.find(p => p.idProducto === idProducto);
        if (!producto || producto.stock === 0) return;

        const existente = cart.find(i => i.idProducto === idProducto);
        if (existente) {
            existente.cantidad++;
        } else {
            cart.push({ ...producto, cantidad: 1 });
        }

        guardarCarrito();
        actualizarCarritoUI();
        animarIconoCarrito();
    }

    function actualizarCarritoUI() {
        const container = document.getElementById('cart-items-list');
        const badge = document.getElementById('cart-badge');
        const totalEl = document.getElementById('cart-total-price');
        if (!container || !badge || !totalEl) return;

        container.innerHTML = '';
        let total = 0;
        let count = 0;

        cart.forEach(item => {
            total += item.precio * item.cantidad;
            count += item.cantidad;

            const el = document.createElement('div');
            el.className = 'wishlist-item';
            el.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.nombre}">
                <div class="item-info">
                    <span class="item-name">${item.nombre}</span>
                    <div class="item-quantity">
                        <button class="change-qty" data-id="${item.idProducto}" data-amt="-1">−</button>
                        <span>${item.cantidad}</span>
                        <button class="change-qty" data-id="${item.idProducto}" data-amt="1">+</button>
                    </div>
                </div>
                <span>${(item.precio * item.cantidad).toLocaleString('es-ES')}€</span>
            `;
            container.appendChild(el);
        });

        badge.textContent = count;
        totalEl.textContent = total.toLocaleString('es-ES', { minimumFractionDigits: 2 });

        // Eventos de cambio de cantidad
        document.querySelectorAll('.change-qty').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const amt = parseInt(btn.dataset.amt);
                const item = cart.find(i => i.idProducto === id);
                if (!item) return;
                item.cantidad += amt;
                if (item.cantidad <= 0) cart = cart.filter(i => i.idProducto !== id);
                guardarCarrito();
                actualizarCarritoUI();
            });
        });
    }

    function animarIconoCarrito() {
        const cartIcon = document.getElementById('cart-trigger');
        if (!cartIcon) return;
        cartIcon.classList.remove('jump');
        void cartIcon.offsetWidth; // Reinicia la animación
        cartIcon.classList.add('jump');
        setTimeout(() => cartIcon.classList.remove('jump'), 300);
    }

    // =========================================================
    // SECCIÓN 5: LISTA DE DESEOS (DetalleListaDeseados)
    // =========================================================
    // Se persiste en localStorage hasta que el backend tenga
    // el endpoint POST /api/lista-deseados/detalle.
    // Estructura: { idProducto, nombre, precio, imageUrl }

    let wishlist = JSON.parse(localStorage.getItem('vapermcf_wishlist')) || [];

    function guardarWishlist() {
        localStorage.setItem('vapermcf_wishlist', JSON.stringify(wishlist));
    }

    function toggleWishlist(idProducto) {
        const index = wishlist.findIndex(item => item.idProducto === idProducto);
        if (index > -1) {
            wishlist.splice(index, 1);
        } else {
            const producto = productos.find(p => p.idProducto === idProducto);
            if (producto) wishlist.push(producto);
        }
        guardarWishlist();
        actualizarWishlistUI();
        if (catalogContainer) renderCatalogo();

        // Actualiza el corazón en la página de producto individual
        const btnSingleWishlist = document.getElementById('btn-single-wishlist');
        if (btnSingleWishlist && parseInt(btnSingleWishlist.dataset.id) === idProducto) {
            btnSingleWishlist.textContent = wishlist.some(i => i.idProducto === idProducto) ? '❤️' : '🤍';
        }
    }

    function actualizarWishlistUI() {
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
                toggleWishlist(item.idProducto);
            });
            container.appendChild(el);
        });

        badge.textContent = wishlist.length;
    }

    // =========================================================
    // SECCIÓN 6: MENÚS Y OVERLAYS
    // =========================================================

    const overlay = document.getElementById('overlay-js');
    const menuWishlist = document.getElementById('wishlist-menu');
    const menuCart = document.getElementById('cart-menu');

    function configurarPopup(triggerId, menu, otroMenu, closeId) {
        const trigger = document.getElementById(triggerId);
        const closeBtn = document.getElementById(closeId);
        if (!trigger || !menu) return;

        const toggle = () => {
            // Cierra el otro menú si está abierto
            if (otroMenu && otroMenu.classList.contains('active')) {
                otroMenu.classList.remove('active');
            }
            menu.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active', menu.classList.contains('active'));
        };

        trigger.addEventListener('click', toggle);
        if (closeBtn) closeBtn.addEventListener('click', toggle);
    }

    configurarPopup('wishlist-trigger', menuWishlist, menuCart, 'close-wishlist');
    configurarPopup('cart-trigger', menuCart, menuWishlist, 'close-cart');

    // Cierra todos los menús al hacer clic en el overlay
    if (overlay) {
        overlay.addEventListener('click', () => {
            if (menuWishlist) menuWishlist.classList.remove('active');
            if (menuCart) menuCart.classList.remove('active');
            overlay.classList.remove('active');
        });
    }

    // =========================================================
    // SECCIÓN 7: PERFIL DE USUARIO
    // =========================================================

    const btnEditProfile = document.getElementById('btn-edit-profile');
    if (btnEditProfile) {
        let modoEdicion = false;

        // Inputs editables (excluye fecha de creación que es siempre readonly)
        const inputs = document.querySelectorAll('#user-profile-form input:not([type="file"]):not(.readonly-field)');
        const photoContainer = document.getElementById('photo-edit-container');
        const fileUpload = document.getElementById('file-upload');
        const avatarPreview = document.getElementById('avatar-preview');

        // Carga los datos del usuario de la sesión en el formulario
        const usuario = getUsuarioActual();
        if (usuario) {
            const inputNombre = document.getElementById('user-nombre');
            const inputEmail = document.getElementById('user-email');
            const inputFecha = document.getElementById('user-fecha-creacion');
            if (inputNombre) inputNombre.value = usuario.nombre;
            if (inputEmail) inputEmail.value = usuario.email;
            if (inputFecha && usuario.fechaCreacion) {
                // Formatea la fechaCreacion para mostrarla legiblemente
                inputFecha.value = new Date(usuario.fechaCreacion).toLocaleDateString('es-ES', {
                    year: 'numeric', month: 'long', day: 'numeric'
                });
            }
        }

        btnEditProfile.addEventListener('click', () => {
            modoEdicion = !modoEdicion;

            inputs.forEach(input => {
                if (modoEdicion) {
                    input.removeAttribute('readonly');
                    input.style.backgroundColor = '#fff';
                    input.style.border = '1px solid #3498db';
                } else {
                    input.setAttribute('readonly', true);
                    input.style.backgroundColor = '#f9f9f9';
                    input.style.border = '1px solid #ccc';
                }
            });

            if (photoContainer) photoContainer.style.display = modoEdicion ? 'block' : 'none';
            btnEditProfile.textContent = modoEdicion ? 'Guardar Cambios' : 'Editar Perfil';
            btnEditProfile.style.backgroundColor = modoEdicion ? '#27ae60' : '#3498db';

            // TODO: En modo guardar, enviar los datos al endpoint PATCH /api/usuarios/{id}
        });

        // Vista previa de la foto de perfil subida
        if (fileUpload && avatarPreview) {
            fileUpload.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        avatarPreview.style.backgroundImage = `url('${ev.target.result}')`;
                        avatarPreview.textContent = '';
                    };
                    reader.readAsDataURL(e.target.files[0]);
                }
            });
        }
    }

    // Botón Cerrar Sesión (en perfil.html)
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            cerrarSesion();
            // Limpia los campos del formulario de perfil
            const campos = ['user-nombre', 'user-email', 'user-contrasenia', 'user-fecha-creacion'];
            campos.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
        });
    }

    // =========================================================
    // SECCIÓN 8: RESEÑAS (Resena)
    // =========================================================
    // Alineado con el modelo Resena del backend:
    //   calificacion (int 1-5), comentario (TEXT)
    // El usuario y el producto se asocian en el backend.
    //
    // TODO: En el submit, enviar a POST /api/resenas con:
    //   { productoId, usuarioId, calificacion, comentario }

    const formResena = document.getElementById('form-resena');
    if (formResena) {
        formResena.addEventListener('submit', (e) => {
            e.preventDefault();

            const calificacion = document.getElementById('resena-calificacion')?.value;
            const comentario = document.getElementById('resena-comentario')?.value.trim();

            if (!comentario) return;

            // Añade la reseña a la lista de forma local (temporal)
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

    // =========================================================
    // SECCIÓN 9: PÁGINA DE PRODUCTO INDIVIDUAL
    // =========================================================
    // Carga los datos del producto guardado en localStorage
    // cuando el usuario navega al detalle desde el catálogo.

    function initPaginaProducto() {
        const productoGuardado = JSON.parse(localStorage.getItem('vapermcf_producto_actual'));
        if (!productoGuardado) return;

        // Inyecta los datos en los elementos del DOM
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

        // Asigna el idProducto correcto al botón de carrito y wishlist
        const btnAdd = document.getElementById('btn-single-add');
        const btnWishlist = document.getElementById('btn-single-wishlist');
        if (btnAdd) btnAdd.dataset.id = productoGuardado.idProducto;
        if (btnWishlist) {
            btnWishlist.dataset.id = productoGuardado.idProducto;
            btnWishlist.textContent = wishlist.some(i => i.idProducto === productoGuardado.idProducto) ? '❤️' : '🤍';
        }
    }

    // =========================================================
    // ASIGNACIÓN DE EVENTOS A BOTONES DEL CATÁLOGO
    // =========================================================

    function asignarEventosBotones() {
        document.querySelectorAll('.btn-buy-js').forEach(btn => {
            btn.onclick = () => {
                addToCart(parseInt(btn.dataset.id));
                btn.classList.remove('jump');
                void btn.offsetWidth;
                btn.classList.add('jump');
                setTimeout(() => btn.classList.remove('jump'), 300);
            };
        });

        document.querySelectorAll('.btn-wishlist-js:not(#btn-single-wishlist)').forEach(btn => {
            btn.onclick = () => {
                toggleWishlist(parseInt(btn.dataset.id));
                btn.classList.remove('jump');
                void btn.offsetWidth;
                btn.classList.add('jump');
                setTimeout(() => btn.classList.remove('jump'), 300);
            };
        });
    }

    // Evento del botón "Añadir al Carrito" en producto.html
    const btnSingleAdd = document.getElementById('btn-single-add');
    if (btnSingleAdd) {
        btnSingleAdd.addEventListener('click', () => {
            addToCart(parseInt(btnSingleAdd.dataset.id));
            btnSingleAdd.classList.remove('jump');
            void btnSingleAdd.offsetWidth;
            btnSingleAdd.classList.add('jump');
            setTimeout(() => btnSingleAdd.classList.remove('jump'), 300);
        });
    }

    // Evento del botón wishlist en producto.html
    const btnSingleWishlist = document.getElementById('btn-single-wishlist');
    if (btnSingleWishlist) {
        btnSingleWishlist.addEventListener('click', () => {
            toggleWishlist(parseInt(btnSingleWishlist.dataset.id));
        });
    }

    // =========================================================
    // INICIACIÓN: llamadas al cargar la página
    // =========================================================

    actualizarHeaderSesion();     // Muestra Login o Perfil según la sesión
    actualizarWishlistUI();       // Rellena el dropdown de wishlist
    actualizarCarritoUI();        // Rellena el dropdown de carrito

    if (catalogContainer) {
        cargarProductos();        // Fetch a /api/productos → categorías → renderizado
    }

    initPaginaProducto();         // Carga el producto en producto.html (si aplica)

});