import { cart, guardarCarrito, actualizarCarritoUI } from './cart.js';
import { getUsuarioActual, initAuth, fetchWithAuth } from './auth.js';
import { mostrarMensaje } from './ui.js';
import { API_BASE } from './config.js';

document.addEventListener('DOMContentLoaded', () => {

        const renderCarritoView = () => {
        const container = document.getElementById('carrito-lista');
        const subtotalEl = document.getElementById('carrito-subtotal');
        const ivaEl = document.getElementById('carrito-iva');
        const totalEl = document.getElementById('carrito-total');

        if (!container) return;

        const IVA_RATE = 0.21;

        const formatEur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '€';

        if (cart.length === 0) {
            container.innerHTML = '<p>Tu carrito está vacío.</p><a href="index.html" class="btn-primary" style="display:inline-block; padding:10px; margin-top:10px; text-decoration:none;">Ir a comprar</a>';
            subtotalEl.textContent = '0,00€';
            if (ivaEl) ivaEl.textContent = '0,00€';
            totalEl.textContent = '0,00€';
            return;
        }

        container.innerHTML = '';
        let totalConIva = 0;

        cart.forEach(item => {
            totalConIva += item.precio * item.cantidad;

            const div = document.createElement('div');
            div.className = 'carrito-item';
            div.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.nombre}">
                <div class="carrito-item-info">
                    <h4>${item.nombre}</h4>
                    <p>Precio Unitario: ${item.precio.toLocaleString('es-ES')}€</p>
                </div>
                <div class="item-quantity">
                    <button class="change-qty btn-primary" data-id="${item.idProducto}" data-amt="-1">−</button>
                    <span style="font-size:1.2rem; font-weight:bold; margin:0 10px;">${item.cantidad}</span>
                    <button class="change-qty btn-primary" data-id="${item.idProducto}" data-amt="1">+</button>
                </div>
                <div style="font-size:1.2rem; font-weight:bold; width:100px; text-align:right;">
                    ${(item.precio * item.cantidad).toLocaleString('es-ES')}€
                </div>
                <button class="btn-delete-item" data-id="${item.idProducto}" style="background:transparent; border:none; color:#e74c3c; font-size:1.5rem; cursor:pointer; margin-left:15px;">🗑️</button>
            `;
            container.appendChild(div);
        });

        // Cálculo IVA: los precios almacenados se consideran precio final (IVA incluido)
        const cuotaIva = totalConIva * IVA_RATE / (1 + IVA_RATE);
        const baseImponible = totalConIva - cuotaIva;

        subtotalEl.textContent = formatEur(baseImponible);
        if (ivaEl) ivaEl.textContent = formatEur(cuotaIva);
        totalEl.textContent = formatEur(totalConIva);

        // Escuchar cambios
        container.querySelectorAll('.change-qty').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const amt = parseInt(btn.dataset.amt);
                const item = cart.find(i => i.idProducto === id);
                if (item) {
                    item.cantidad += amt;
                    if (item.cantidad <= 0) {
                        cart.splice(cart.indexOf(item), 1);
                    }
                    guardarCarrito();
                    actualizarCarritoUI();
                    renderCarritoView();
                }
            });
        });

        // Eliminar items
        container.querySelectorAll('.btn-delete-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const idx = cart.findIndex(i => i.idProducto === id);
                if (idx !== -1) {
                    cart.splice(idx, 1);
                    guardarCarrito();
                    actualizarCarritoUI();
                    renderCarritoView();
                }
            });
        });
    };

    renderCarritoView();

    const btnTramitar = document.getElementById('btn-tramitar-carrito');
    if (btnTramitar) {
        btnTramitar.addEventListener('click', async () => {
            if (cart.length === 0) {
                mostrarMensaje('Añade algún producto para tramitar el pedido.', 'info');
                return;
            }

            const currentUser = getUsuarioActual();
            if (!currentUser) {
                window.location.href = 'index.html?action=login';
                return;
            }

            // Llamar a backend para ver si el usuario tiene datos completos
            try {
                // Recuperar la info más fresca del backend
                const res = await fetchWithAuth(`${API_BASE}/usuarios/${currentUser.idUsuario}`, {
                    headers: { 'Content-Type': 'application/json' }
                });

                if (res.ok) {
                    const datosUsuario = await res.json();

                    // Comprobar si tiene alguna direccion
                    const tieneDireccion = datosUsuario.direcciones && datosUsuario.direcciones.length > 0;

                    if (tieneDireccion) {
                        // Guardar datos temporalmente en sessionStorage para el resumen rápido
                        sessionStorage.setItem('vapermcf_resumen_user', JSON.stringify(datosUsuario));
                        window.location.href = 'resumen-compra.html';
                    } else {
                        // Le faltan datos obligatorios para 1-click buy
                        window.location.href = 'checkout.html';
                    }
                } else {
                    // Si falla, lo mandamos a checkout manual
                    window.location.href = 'checkout.html';
                }
            } catch (e) {
                console.error("No se pudo obtener el perfil de usuario:", e);
                window.location.href = 'checkout.html';
            }
        });
    }
});
