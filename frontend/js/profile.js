import { getUsuarioActual, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';
import { initNav } from './profile/nav.js';
import { initPerfil, renderPerfil } from './profile/perfil.js';
import { initSeguridad, renderSeguridad } from './profile/seguridad.js';
import { initPago, renderPago } from './profile/pago.js';
import { initDirecciones, renderDirecciones } from './profile/direcciones.js';
import { initCuenta } from './profile/cuenta.js';
import { initPedidos, renderPedidos } from './profile/pedidos.js';
import { initWishlist, renderListadoDeseos } from './profile/wishlist.js';

const usuario = getUsuarioActual();

async function cargarDatosUsuario() {
    if (!usuario) return;

    try {
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${usuario.idUsuario}`);
        if (!res.ok) return;
        const u = await res.json();

        // Actualizamos las diferentes secciones del perfil
        renderPerfil(u);
        renderSeguridad(u);
        renderPago(u);
        renderDirecciones(u);
        renderPedidos(u);
        renderListadoDeseos(u);

    } catch (e) { console.error('Error cargando datos de usuario:', e); }
}

// Inicializar controladores de eventos de todas las secciones
initNav();
initPerfil(cargarDatosUsuario);
initSeguridad(cargarDatosUsuario);
initPago(cargarDatosUsuario);
initDirecciones(cargarDatosUsuario);
initCuenta();
initPedidos();
initWishlist(cargarDatosUsuario);

// Cargar los datos la primera vez
cargarDatosUsuario();
