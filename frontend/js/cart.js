import { mostrarMensaje } from './ui.js';

export let cart = JSON.parse(localStorage.getItem('vapermcf_cart')) || [];

export function guardarCarrito() {
    localStorage.setItem('vapermcf_cart', JSON.stringify(cart));
}

export function addToCart(producto, cantidad = 1) {
    if (!producto || producto.stock === 0) {
        mostrarMensaje('El producto no está disponible o no tiene stock.', 'error');
        return;
    }

    const existente = cart.find(i => i.idProducto === producto.idProducto);
    if (existente) {
        if (existente.cantidad + cantidad > producto.stock) {
            mostrarMensaje(`No puedes añadir más de ${producto.stock} unidades de este producto.`, 'error');
            return;
        }
        existente.cantidad += cantidad;
    } else {
        if (cantidad > producto.stock) {
            mostrarMensaje(`No puedes añadir más de ${producto.stock} unidades de este producto.`, 'error');
            return;
        }
        cart.push({ ...producto, cantidad });
    }

    guardarCarrito();
    actualizarCarritoUI();
    animarIconoCarrito();
    mostrarMensaje('Producto añadido al carrito.', 'success');
}

export function actualizarCarritoUI() {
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
            <span class="btn-delete-cart-js" data-id="${item.idProducto}" style="cursor:pointer; color:#e74c3c; margin-left:10px;">🗑️</span>
        `;
        container.appendChild(el);
    });

    badge.textContent = count;
    const stickyBadge = document.getElementById('sticky-cart-count');
    if (stickyBadge) stickyBadge.textContent = count;
    
    totalEl.textContent = total.toLocaleString('es-ES', { minimumFractionDigits: 2 });

    // Eventos de cambio de cantidad
    container.querySelectorAll('.change-qty').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const amt = parseInt(btn.dataset.amt);
            const item = cart.find(i => i.idProducto === id);
            if (!item) return;

            if (amt > 0 && item.cantidad + amt > item.stock) {
                mostrarMensaje(`No puedes añadir más de ${item.stock} unidades de este producto.`, 'error');
                return;
            }

            item.cantidad += amt;
            if (item.cantidad <= 0) cart = cart.filter(i => i.idProducto !== id);
            guardarCarrito();
            actualizarCarritoUI();
        });
    });

    // Eventos para eliminar producto
    container.querySelectorAll('.btn-delete-cart-js').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            cart = cart.filter(i => i.idProducto !== id);
            guardarCarrito();
            actualizarCarritoUI();
        });
    });
}

export function animarIconoCarrito() {
    const cartIcon = document.getElementById('cart-trigger');
    if (!cartIcon) return;
    cartIcon.classList.remove('jump');
    void cartIcon.offsetWidth; // Reinicia la animación
    cartIcon.classList.add('jump');
    setTimeout(() => cartIcon.classList.remove('jump'), 300);
}

export function initCart() {
    actualizarCarritoUI();

    const btnCheckout = document.getElementById('btn-checkout');
    if (btnCheckout) {
        btnCheckout.textContent = "Ver Carrito";
        btnCheckout.addEventListener('click', () => {
             window.location.href = 'carrito.html';
        });
    }
}
