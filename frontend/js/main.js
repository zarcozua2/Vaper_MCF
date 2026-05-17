import { initAuth } from './auth.js';
import { configurarMenus, configurarCarousel, configurarStickyCart } from './ui.js';
import { initCart } from './cart.js';
import { initWishlist } from './wishlist.js';

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    configurarMenus();
    initCart();
    initWishlist();
    configurarCarousel();
    configurarStickyCart();
});
