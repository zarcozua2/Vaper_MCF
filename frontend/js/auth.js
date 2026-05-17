import { API_BASE } from './config.js';
import { actualizarHeaderSesion, mostrarMensaje, validarEmail } from './ui.js';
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
    const protectedPages = ['perfil.html', 'checkout.html'];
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

// --- Control local de bloqueos de login ---
let intervaloBloqueo = null;

function verificarBloqueoLocal() {
    const bloqueo = JSON.parse(localStorage.getItem('vapermcf_login_bloqueo'));
    if (bloqueo && bloqueo.hasta) {
        const restante = Math.ceil((bloqueo.hasta - Date.now()) / 1000);
        if (restante > 0) {
            iniciarContadorBloqueo(restante);
            return true;
        } else {
            localStorage.removeItem('vapermcf_login_bloqueo');
        }
    }
    return false;
}

function registrarFalloLogin(mensajeBackend) {
    let bloqueo = JSON.parse(localStorage.getItem('vapermcf_login_bloqueo')) || { intentos: 0, hasta: null };
    bloqueo.intentos += 1;
    
    if (mensajeBackend.toLowerCase().includes('bloqueada') || bloqueo.intentos >= 3) {
        bloqueo.hasta = Date.now() + 30000;
        localStorage.setItem('vapermcf_login_bloqueo', JSON.stringify(bloqueo));
        iniciarContadorBloqueo(30);
    } else {
        localStorage.setItem('vapermcf_login_bloqueo', JSON.stringify(bloqueo));
        mostrarError('login-error', `${mensajeBackend} (${3 - bloqueo.intentos} intentos restantes)`);
    }
}

function iniciarContadorBloqueo(segundosRestantes) {
    const btnLoginSubmit = document.getElementById('btn-login-submit');
    if (!btnLoginSubmit) return;
    
    btnLoginSubmit.disabled = true;
    if (intervaloBloqueo) clearInterval(intervaloBloqueo);
    
    let rest = segundosRestantes;
    btnLoginSubmit.textContent = `Bloqueado (${rest}s)`;
    mostrarError('login-error', `Demasiados intentos. Espera ${rest} segundos.`);
    
    intervaloBloqueo = setInterval(() => {
        rest--;
        if (rest > 0) {
            btnLoginSubmit.textContent = `Bloqueado (${rest}s)`;
            mostrarError('login-error', `Demasiados intentos. Espera ${rest} segundos.`);
        } else {
            clearInterval(intervaloBloqueo);
            btnLoginSubmit.disabled = false;
            btnLoginSubmit.textContent = 'Iniciar Sesión';
            ocultarError('login-error');
            
            const bloqueo = JSON.parse(localStorage.getItem('vapermcf_login_bloqueo'));
            if (bloqueo) {
                bloqueo.hasta = null;
                bloqueo.intentos = 0;
                localStorage.setItem('vapermcf_login_bloqueo', JSON.stringify(bloqueo));
            }
        }
    }, 1000);
}
// ------------------------------------------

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

    function limpiarModal() {
        if (!modalLogin) return;
        modalLogin.querySelectorAll('input').forEach(input => { input.value = ''; });
        ['login-error','registro-error','olvido-error','olvido-codigo-error','olvido-reset-error'].forEach(id => ocultarError(id));
        // Volver al tab de login
        document.querySelectorAll('.modal-form').forEach(f => f.classList.remove('active'));
        const tabLogin = document.getElementById('tab-login');
        if (tabLogin) tabLogin.classList.add('active');
        document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
        const firstTab = document.querySelector('.modal-tab[data-tab="tab-login"]');
        if (firstTab) firstTab.classList.add('active');
        
        verificarBloqueoLocal();
    }

    if (btnAbrirLogin) {
        btnAbrirLogin.addEventListener('click', () => {
            limpiarModal();
            if (modalLogin) modalLogin.classList.add('active');
        });
    }

    // Cerrar modal
    const btnCerrarLogin = document.getElementById('btn-cerrar-login');
    if (btnCerrarLogin) {
        btnCerrarLogin.addEventListener('click', () => {
            if (modalLogin) modalLogin.classList.remove('active');
            limpiarModal();
        });
    }

    // Cerrar modal al hacer clic en el overlay oscuro
    if (modalLogin) {
        modalLogin.addEventListener('click', (e) => {
            if (e.target === modalLogin) {
                modalLogin.classList.remove('active');
                limpiarModal();
            }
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
            if (verificarBloqueoLocal()) return;
            
            ocultarError('login-error');

            const email = document.getElementById('login-email')?.value.trim();
            const contrasenia = document.getElementById('login-pass')?.value.trim();

            if (!email || !contrasenia) {
                mostrarError('login-error', 'Por favor, rellena todos los campos.');
                return;
            }
            if (!validarEmail(email)) {
                mostrarError('login-error', 'Por favor, introduce un correo electrónico válido.');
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
                    localStorage.removeItem('vapermcf_login_bloqueo'); // Resetear intentos al tener éxito
                    if (modalLogin) modalLogin.classList.remove('active');
                    actualizarHeaderSesion();
                    cargarWishlist();
                } else {
                    const err = await res.json();
                    registrarFalloLogin(err.mensaje || 'Error al iniciar sesión');
                }
            } catch (e) {
                registrarFalloLogin('No se puede conectar con el servidor.');
                console.error('[VaperMCF] Error en login:', e);
            } finally {
                const bloqueo = JSON.parse(localStorage.getItem('vapermcf_login_bloqueo'));
                if (!bloqueo || !bloqueo.hasta) {
                    btnLoginSubmit.textContent = 'Iniciar Sesión';
                    btnLoginSubmit.disabled = false;
                }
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
            if (!validarEmail(email)) {
                mostrarError('registro-error', 'Por favor, introduce un correo electrónico válido.');
                return;
            }
            if (contrasenia.length < 6) {
                mostrarError('registro-error', 'La contraseña debe tener al menos 6 caracteres.');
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

    // ==========================================
    // FLUJO OLVIDO DE CONTRASEÑA
    // ==========================================
    const linkOlvidoPass = document.getElementById('link-olvido-pass');
    
    const formLogin = document.getElementById('tab-login');
    const formOlvidoEmail = document.getElementById('tab-olvido-email');
    const formOlvidoCodigo = document.getElementById('tab-olvido-codigo');
    const formOlvidoReset = document.getElementById('tab-olvido-reset');
    
    const btnOlvidoSolicitar = document.getElementById('btn-olvido-solicitar');
    const btnOlvidoCancelar = document.getElementById('btn-olvido-cancelar');
    const btnOlvidoVerificar = document.getElementById('btn-olvido-verificar');
    const btnOlvidoCodigoCancelar = document.getElementById('btn-olvido-codigo-cancelar');
    const btnOlvidoResetGuardar = document.getElementById('btn-olvido-reset');
    const btnOlvidoResetCancelar = document.getElementById('btn-olvido-reset-cancelar');

    let resetEmail = '';

    function showForm(formToShow) {
        document.querySelectorAll('.modal-form').forEach(f => f.classList.remove('active'));
        if (formToShow) formToShow.classList.add('active');
        ocultarError('login-error');
        ocultarError('olvido-error');
        ocultarError('olvido-codigo-error');
        ocultarError('olvido-reset-error');
    }

    if (linkOlvidoPass) {
        linkOlvidoPass.addEventListener('click', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('login-email')?.value.trim();
            if (emailInput) document.getElementById('olvido-email').value = emailInput;
            showForm(formOlvidoEmail);
        });
    }

    const cancelOlvido = (e) => {
        e.preventDefault();
        showForm(formLogin);
    };

    if (btnOlvidoCancelar) btnOlvidoCancelar.addEventListener('click', cancelOlvido);
    if (btnOlvidoCodigoCancelar) btnOlvidoCodigoCancelar.addEventListener('click', cancelOlvido);
    if (btnOlvidoResetCancelar) btnOlvidoResetCancelar.addEventListener('click', cancelOlvido);

    if (btnOlvidoSolicitar) {
        btnOlvidoSolicitar.addEventListener('click', async () => {
            ocultarError('olvido-error');
            resetEmail = document.getElementById('olvido-email')?.value.trim();
            if (!resetEmail) {
                mostrarError('olvido-error', 'Por favor, introduce tu correo electrónico.');
                return;
            }
            if (!validarEmail(resetEmail)) {
                mostrarError('olvido-error', 'Por favor, introduce un correo electrónico válido.');
                return;
            }
            
            const textoOriginal = btnOlvidoSolicitar.textContent;
            btnOlvidoSolicitar.textContent = 'Enviando...';
            btnOlvidoSolicitar.disabled = true;

            try {
                const res = await fetch(`${API_BASE}/usuarios/recuperar-password/solicitar`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: resetEmail })
                });

                if (res.ok) {
                    showForm(formOlvidoCodigo);
                } else {
                    mostrarError('olvido-error', 'Error al solicitar la recuperación.');
                }
            } catch (e) {
                mostrarError('olvido-error', 'No se puede conectar con el servidor.');
            } finally {
                btnOlvidoSolicitar.textContent = textoOriginal;
                btnOlvidoSolicitar.disabled = false;
            }
        });
    }

    if (btnOlvidoVerificar) {
        btnOlvidoVerificar.addEventListener('click', async () => {
            ocultarError('olvido-codigo-error');
            const codigo = document.getElementById('olvido-codigo')?.value.trim();
            if (!codigo) {
                mostrarError('olvido-codigo-error', 'Introduce el código.');
                return;
            }
            
            const textoOriginal = btnOlvidoVerificar.textContent;
            btnOlvidoVerificar.textContent = 'Verificando...';
            btnOlvidoVerificar.disabled = true;

            try {
                const res = await fetch(`${API_BASE}/usuarios/recuperar-password/verificar`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: resetEmail, codigo })
                });

                if (res.ok) {
                    const valido = await res.json();
                    if (valido) {
                        showForm(formOlvidoReset);
                    } else {
                        mostrarError('olvido-codigo-error', 'Código incorrecto o expirado.');
                    }
                } else {
                    mostrarError('olvido-codigo-error', 'Error al verificar el código.');
                }
            } catch (e) {
                mostrarError('olvido-codigo-error', 'No se puede conectar con el servidor.');
            } finally {
                btnOlvidoVerificar.textContent = textoOriginal;
                btnOlvidoVerificar.disabled = false;
            }
        });
    }

    if (btnOlvidoResetGuardar) {
        btnOlvidoResetGuardar.addEventListener('click', async () => {
            ocultarError('olvido-reset-error');
            const passNueva = document.getElementById('olvido-pass-nueva')?.value;
            const passConfirm = document.getElementById('olvido-pass-confirm')?.value;
            const codigo = document.getElementById('olvido-codigo')?.value.trim();

            if (!passNueva || !passConfirm) {
                mostrarError('olvido-reset-error', 'Rellena las contraseñas.');
                return;
            }
            if (passNueva !== passConfirm) {
                mostrarError('olvido-reset-error', 'Las contraseñas no coinciden.');
                return;
            }
            if (passNueva.length < 6) {
                mostrarError('olvido-reset-error', 'Mínimo 6 caracteres.');
                return;
            }
            
            const textoOriginal = btnOlvidoResetGuardar.textContent;
            btnOlvidoResetGuardar.textContent = 'Guardando...';
            btnOlvidoResetGuardar.disabled = true;

            try {
                const res = await fetch(`${API_BASE}/usuarios/recuperar-password/reset`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: resetEmail, codigo, nuevaContrasenia: passNueva })
                });

                if (res.ok) {
                    mostrarMensaje('Contraseña actualizada correctamente. Ya puedes iniciar sesión.', 'success');
                    showForm(formLogin);
                } else {
                    let errorMessage = 'Error al restablecer la contraseña.';
                    try {
                        const err = await res.json();
                        errorMessage = err.mensaje || errorMessage;
                    } catch(e) {}
                    mostrarError('olvido-reset-error', errorMessage);
                }
            } catch (e) {
                mostrarError('olvido-reset-error', 'No se puede conectar con el servidor.');
            } finally {
                btnOlvidoResetGuardar.textContent = textoOriginal;
                btnOlvidoResetGuardar.disabled = false;
            }
        });
    }
}

