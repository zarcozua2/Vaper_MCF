import { initAuth } from './auth.js';
import { configurarMenus, configurarCarousel, configurarStickyCart } from './ui.js';
import { initCart } from './cart.js';
import { initWishlist } from './wishlist.js';

// Init global scripts present on EVERY html page
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    configurarMenus();
    initCart();
    initWishlist();
    configurarCarousel();
    configurarStickyCart();
});
