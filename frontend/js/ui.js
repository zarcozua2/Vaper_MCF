import { getUsuarioActual } from './auth.js';

// Muestra/oculta botones del header según si hay sesión activa
export function actualizarHeaderSesion() {
    const usuario = getUsuarioActual();
    const divPerfil = document.getElementById('header-perfil');
    const divLogin = document.getElementById('header-login');
    const divWishlist = document.getElementById('header-wishlist');

    if (!divPerfil || !divLogin) return;

    if (usuario) {
        divPerfil.style.display = 'block';
        divLogin.style.display = 'none';
        if (divWishlist) divWishlist.style.display = 'block';
    } else {
        divPerfil.style.display = 'none';
        divLogin.style.display = 'block';
        if (divWishlist) divWishlist.style.display = 'none';
    }
}

// Configura los dropdowns de header (carrito, wishlist, perfil) y el comportamiento del overlay
export function configurarMenus() {
    const overlay = document.getElementById('overlay-js');
    
    // Almacena todos los dropdowns posibles
    const allMenus = [
        document.getElementById('wishlist-menu'),
        document.getElementById('cart-menu'),
        document.getElementById('profile-menu')
    ].filter(Boolean);

    function configurarPopup(triggerId, menu, closeId) {
        const trigger = document.getElementById(triggerId);
        const closeBtn = document.getElementById(closeId);
        if (!trigger || !menu) return;

        const toggle = () => {
            // Cierra cualquier otro menú abierto
            allMenus.forEach(m => {
                if (m !== menu && m.classList.contains('active')) {
                    m.classList.remove('active');
                }
            });
            menu.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active', menu.classList.contains('active'));
        };

        trigger.addEventListener('click', toggle);
        if (closeBtn) closeBtn.addEventListener('click', toggle);
    }

    configurarPopup('wishlist-trigger', document.getElementById('wishlist-menu'), 'close-wishlist');
    configurarPopup('cart-trigger', document.getElementById('cart-menu'), 'close-cart');
    configurarPopup('profile-trigger', document.getElementById('profile-menu'), 'close-profile');

    const hamburgerTrigger = document.getElementById('hamburger-trigger');
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const closeHamburger = document.getElementById('close-hamburger');

    const toggleHamburger = () => {
        if (!hamburgerMenu) return;
        hamburgerMenu.classList.toggle('active');
        if (overlay) overlay.classList.toggle('active', hamburgerMenu.classList.contains('active'));
    };

    if (hamburgerTrigger) hamburgerTrigger.addEventListener('click', toggleHamburger);
    if (closeHamburger) closeHamburger.addEventListener('click', toggleHamburger);

    // Cierra todos los menús al hacer clic en el overlay
    if (overlay) {
        overlay.addEventListener('click', () => {
            allMenus.forEach(m => m.classList.remove('active'));
            if (hamburgerMenu) hamburgerMenu.classList.remove('active');
            overlay.classList.remove('active');
        });
    }
    
    const btnHeaderLogout = document.getElementById('btn-header-logout');
    if (btnHeaderLogout) {
        btnHeaderLogout.addEventListener('click', (e) => {
            e.preventDefault();
            import('./auth.js').then(auth => auth.cerrarSesion());
        });
    }
}

export function configurarCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    let currentSlide = 0;
    const nextBtn = document.getElementById('carousel-next');
    const prevBtn = document.getElementById('carousel-prev');

    const goToSlide = (n) => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (n + slides.length) % slides.length;
        slides[currentSlide].classList.add('active');
    };

    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));

    // Auto-slide every 5s
    setInterval(() => goToSlide(currentSlide + 1), 5000);
}

export function configurarStickyCart() {
    const stickySummary = document.getElementById('sticky-cart-summary');
    if (!stickySummary) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 150) {
            stickySummary.style.display = 'block';
        } else {
            stickySummary.style.display = 'none';
        }
    });

    stickySummary.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Muestra un mensaje (toast) en la pantalla
export function mostrarMensaje(mensaje, tipo = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast-message toast-${tipo}`;
    
    // Icono dependiendo del tipo
    let icono = '';
    if (tipo === 'success') icono = '✓';
    else if (tipo === 'error') icono = '⚠';
    else icono = 'ℹ';
    
    toast.innerHTML = `<span>${icono}</span> <span>${mensaje}</span>`;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300); // Wait for transition
    }, 3000);
}

export function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validarCaducidad(caducidad) {
    if (!caducidad || caducidad.length !== 5) return false;
    const [mesStr, anioStr] = caducidad.split('/');
    const mes = parseInt(mesStr, 10);
    const anio = parseInt(anioStr, 10);
    
    if (isNaN(mes) || isNaN(anio) || mes < 1 || mes > 12) return false;
    
    const now = new Date();
    const currentYear = parseInt(now.getFullYear().toString().slice(-2), 10);
    const currentMonth = now.getMonth() + 1;
    
    if (anio < currentYear) return false;
    if (anio === currentYear && mes < currentMonth) return false;
    
    return true;
}
