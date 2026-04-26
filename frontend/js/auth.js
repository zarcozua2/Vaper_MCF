import { API_BASE } from './config.js';
import { actualizarHeaderSesion } from './ui.js';
import { limpiarWishlist, cargarWishlist } from './wishlist.js';

export function getUsuarioActual() {
    return JSON.parse(sessionStorage.getItem('vapermcf_usuario'));
}

export function guardarUsuario(usuario) {
    sessionStorage.setItem('vapermcf_usuario', JSON.stringify(usuario));
}

export function cerrarSesion() {
    sessionStorage.removeItem('vapermcf_usuario');
    limpiarWishlist();
    actualizarHeaderSesion();
    
    // Redirigir a inicio si estamos en una zona que requiere usuario
    const protectedPages = ['perfil.html', 'pedidos.html', 'checkout.html'];
    if (protectedPages.some(page => window.location.pathname.endsWith(page))) {
        window.location.href = 'index.html';
    }
}

/**
 * Función wrapper para fetch que añade automáticamente el token JWT
 * y maneja el error 401 (Unauthorized) cerrando sesión.
 */
export async function fetchWithAuth(url, options = {}) {
    const u = getUsuarioActual();
    const token = u?.token;

    const headers = options.headers ? new Headers(options.headers) : new Headers();
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(url, config);
        
        // Si el token es inválido o expiró
        if (response.status === 401) {
            console.warn('[VaperMCF] Sesión caducada o no autorizada (401). Cerrando sesión...');
            cerrarSesion();
            // Redirigir al usuario si no está ya en el index
            if (!window.location.pathname.endsWith('index.html')) {
                window.location.href = 'index.html?action=login';
            }
        }
        
        return response;
    } catch (error) {
        console.error('[VaperMCF] Error en fetchWithAuth:', error);
        throw error;
    }
}

/**
 * Refresca los datos del usuario desde el servidor y los guarda en sessionStorage.
 * @returns {Promise<Object|null>} El objeto usuario actualizado o null si falla.
 */
export async function refrescarUsuario() {
    const u = getUsuarioActual();
    if (!u) return null;

    try {
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${u.idUsuario}`);
        if (res.ok) {
            const nuevoUsuario = await res.json();
            // Evitar sobreescribir el token con datos que puedan no traerlo
            if (!nuevoUsuario.token && u.token) {
                nuevoUsuario.token = u.token;
            }
            guardarUsuario(nuevoUsuario);
            return nuevoUsuario;
        }
    } catch (e) {
        console.error('[VaperMCF] Error al refrescar usuario:', e);
    }
    return null;
}

/**
 * Muestra un mensaje de error debajo del formulario correspondiente.
 * @param {string} elementId - ID del <p> de error ('login-error' o 'registro-error')
 * @param {string} mensaje - Texto del error a mostrar
 */
function mostrarError(elementId, mensaje) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = mensaje;
        el.style.display = 'block';
    }
}

/**
 * Oculta el mensaje de error del formulario correspondiente.
 * @param {string} elementId - ID del <p> de error
 */
function ocultarError(elementId) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = '';
        el.style.display = 'none';
    }
}

export function initAuth() {
    // Check initial session state to toggle header buttons
    actualizarHeaderSesion();

    const modalLogin = document.getElementById('modal-login');

    // Auto open modal using URL param
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'login' && modalLogin) {
        modalLogin.classList.add('active');
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Abrir modal
    const btnAbrirLogin = document.getElementById('btn-abrir-login');
    if (btnAbrirLogin) {
        btnAbrirLogin.addEventListener('click', () => {
            // Limpiar errores anteriores al abrir el modal
            ocultarError('login-error');
            ocultarError('registro-error');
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
            // Limpiar errores al cambiar de pestaña
            ocultarError('login-error');
            ocultarError('registro-error');
        });
    });

    // Botón Login → POST /api/usuarios/login
    const btnLoginSubmit = document.getElementById('btn-login-submit');
    if (btnLoginSubmit) {
        btnLoginSubmit.addEventListener('click', async () => {
            ocultarError('login-error');

            const email = document.getElementById('login-email')?.value.trim();
            const contrasenia = document.getElementById('login-pass')?.value.trim();

            if (!email || !contrasenia) {
                mostrarError('login-error', 'Por favor, rellena todos los campos.');
                return;
            }

            // UI Feedback
            const textoOriginal = btnLoginSubmit.textContent;
            btnLoginSubmit.textContent = 'Iniciando...';
            btnLoginSubmit.disabled = true;

            try {
                // El login NO usa fetchWithAuth porque no hay token aún
                const res = await fetch(`${API_BASE}/usuarios/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, contrasenia })
                });

                if (res.ok) {
                    // El backend devuelve un UsuarioResponseDto con token
                    const usuario = await res.json();
                    guardarUsuario(usuario);
                    if (modalLogin) modalLogin.classList.remove('active');
                    actualizarHeaderSesion();
                    cargarWishlist();
                } else {
                    const err = await res.json();
                    mostrarError('login-error', err.mensaje || 'Error al iniciar sesión');
                }
            } catch (e) {
                mostrarError('login-error', 'No se puede conectar con el servidor.');
                console.error('[VaperMCF] Error en login:', e);
            } finally {
                btnLoginSubmit.textContent = textoOriginal;
                btnLoginSubmit.disabled = false;
            }
        });
    }

    // Botón Registro → POST /api/usuarios/registro
    const btnRegistroSubmit = document.getElementById('btn-registro-submit');
    if (btnRegistroSubmit) {
        btnRegistroSubmit.addEventListener('click', async () => {
            ocultarError('registro-error');

            const nombre = document.getElementById('reg-nombre')?.value.trim();
            const email = document.getElementById('reg-email')?.value.trim();
            const contrasenia = document.getElementById('reg-pass')?.value.trim();

            if (!nombre || !email || !contrasenia) {
                mostrarError('registro-error', 'Por favor, rellena todos los campos.');
                return;
            }

            // UI Feedback
            const textoOriginal = btnRegistroSubmit.textContent;
            btnRegistroSubmit.textContent = 'Registrando...';
            btnRegistroSubmit.disabled = true;

            try {
                // El registro NO usa fetchWithAuth
                const res = await fetch(`${API_BASE}/usuarios/registro`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nombre, email, contrasenia })
                });

                if (res.status === 201) {
                    // Registro correcto → iniciamos sesión directamente recibiendo el token
                    const usuario = await res.json();
                    guardarUsuario(usuario);
                    if (modalLogin) modalLogin.classList.remove('active');
                    actualizarHeaderSesion();
                    cargarWishlist();
                } else {
                    const err = await res.json();
                    mostrarError('registro-error', err.mensaje || 'No se pudo crear la cuenta');
                }
            } catch (e) {
                mostrarError('registro-error', 'No se puede conectar con el servidor.');
                console.error('[VaperMCF] Error en registro:', e);
            } finally {
                btnRegistroSubmit.textContent = textoOriginal;
                btnRegistroSubmit.disabled = false;
            }
        });
    }
}
