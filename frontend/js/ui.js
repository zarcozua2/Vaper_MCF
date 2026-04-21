import { getUsuarioActual } from './auth.js';

// Muestra/oculta botones del header según si hay sesión activa
export function actualizarHeaderSesion() {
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

// Configura los dropdowns de header (carrito, wishlist) y el comportamiento del overlay
export function configurarMenus() {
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
}
