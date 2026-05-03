import { getUsuarioActual, cerrarSesion, fetchWithAuth } from './auth.js';

// ========================
// NAVEGACIÓN ENTRE SECCIONES
// ========================
const navLinks = document.querySelectorAll('.account-nav .nav-link[data-target]');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        const targetId = link.getAttribute('data-target');
        document.querySelectorAll('.profile-section').forEach(sec => {
            sec.style.display = 'none';
            sec.classList.remove('active');
        });
        const activeSection = document.getElementById(targetId);
        if (activeSection) {
            activeSection.style.display = 'block';
            activeSection.classList.add('active');
        }
        const sectionTitle = document.getElementById('section-title');
        if (sectionTitle) sectionTitle.textContent = link.getAttribute('data-title') || link.textContent.trim().substring(2);
    });
});

// Seleccionar la pestaña activa inicial en base al parámetro ?tab=X
const urlParams = new URLSearchParams(window.location.search);
const tabParam = urlParams.get('tab');
if (tabParam) {
    const targetLink = document.querySelector(`.account-nav .nav-link[data-target="section-${tabParam}"]`);
    if (targetLink) {
        setTimeout(() => targetLink.click(), 50); // Mínimo retardo para asegurar que el DOM esté listo
    }
}

// ========================
// CARGA DE DATOS INICIALES
// ========================
const usuario = getUsuarioActual();
let currentUserId = null;
let API_BASE_URL = null;

async function cargarDatosUsuario() {
    if (!usuario) return;
    const { API_BASE } = await import('./config.js');
    API_BASE_URL = API_BASE;

    try {
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${usuario.idUsuario}`);
        if (!res.ok) return;
        const u = await res.json();
        currentUserId = u.idUsuario;

        // Perfil
        const inputNombre = document.getElementById('user-nombre');
        const inputFecha = document.getElementById('user-fecha-creacion');
        if (inputNombre) inputNombre.value = u.nombre || '';
        if (inputFecha && u.fechaCreacion) inputFecha.value = new Date(u.fechaCreacion).toLocaleDateString('es-ES');

        // Seguridad
        const secEmail = document.getElementById('sec-email');
        const secNombreReal = document.getElementById('sec-nombre-real');
        const secTelefono = document.getElementById('sec-telefono');
        const secApellidos = document.getElementById('sec-apellidos');
        const secDni = document.getElementById('sec-dni');
        if (secEmail) secEmail.value = u.email || '';
        if (secNombreReal) secNombreReal.value = u.nombreReal || '';
        if (secTelefono) {
            let t = u.telefono || '';
            if (t.startsWith('+34 ')) t = t.substring(4);
            else if (t.startsWith('+34')) t = t.substring(3);
            secTelefono.value = t;
        }
        if (secApellidos) secApellidos.value = u.apellidos || '';
        if (secDni) secDni.value = u.dni || '';

        // Pago - mostrar tarjeta enmascarada
        const pagoTarjeta = document.getElementById('pago-tarjeta');
        if (pagoTarjeta) {
            const t = u.tarjetaCredito || '';
            pagoTarjeta.value = t.length >= 4 ? '**** **** **** ' + t.slice(-4) : t;
            pagoTarjeta.dataset.real = t; // store real value for editing
        }

        // Direcciones
        if (u.direcciones && u.direcciones.length > 0) {
            const envio = u.direcciones.find(d => d.tipo === 'ENVIO') || u.direcciones[0];
            const fact = u.direcciones.find(d => d.tipo === 'FACTURACION') || u.direcciones[1];
            if (envio) {
                const ec = document.getElementById('dir-envio-calle');
                const eciu = document.getElementById('dir-envio-ciudad');
                const ecp = document.getElementById('dir-envio-cp');
                if (ec) ec.value = envio.calle || '';
                if (eciu) eciu.value = envio.ciudad || '';
                if (ecp) ecp.value = envio.codigoPostal || '';
            }
            if (fact) {
                const fc = document.getElementById('dir-fact-calle');
                const fciu = document.getElementById('dir-fact-ciudad');
                const fcp = document.getElementById('dir-fact-cp');
                if (fc) fc.value = fact.calle || '';
                if (fciu) fciu.value = fact.ciudad || '';
                if (fcp) fcp.value = fact.codigoPostal || '';
            }
        }

    } catch (e) { console.error('Error cargando datos de usuario:', e); }
}
cargarDatosUsuario();

// ========================
// SECCIÓN: PERFIL (solo nombre)
// ========================
const btnEditPerfil = document.getElementById('btn-edit-perfil');
const btnCancelPerfil = document.getElementById('btn-cancel-perfil');
if (btnEditPerfil) {
    let modoPerfilEdicion = false;
    const inputsPeril = document.querySelectorAll('#section-perfil input:not([type="file"]):not(.readonly-field)');
    const photoContainer = document.getElementById('photo-edit-container');
    const fileUpload = document.getElementById('file-upload');
    const avatarPreview = document.getElementById('avatar-preview');

    function toggleEditPerfil(modo) {
        modoPerfilEdicion = modo;
        inputsPeril.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        if (photoContainer) photoContainer.style.display = modo ? 'block' : 'none';
        btnEditPerfil.textContent = modo ? 'Guardar Nombre' : 'Editar Nombre';
        btnEditPerfil.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelPerfil) btnCancelPerfil.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelPerfil) {
        btnCancelPerfil.addEventListener('click', () => {
            toggleEditPerfil(false);
            cargarDatosUsuario();
        });
    }

    btnEditPerfil.addEventListener('click', async () => {
        if (modoPerfilEdicion) {
            const nombre = document.getElementById('user-nombre')?.value?.trim();
            if (!nombre) { alert('El nombre no puede estar vacío.'); return; }
            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nombre })
                });
                if (resp.ok) {
                    alert('Nombre actualizado correctamente.');
                } else {
                    alert('Error al actualizar el nombre.');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPerfil(!modoPerfilEdicion);
    });

    if (fileUpload && avatarPreview) {
        fileUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    avatarPreview.style.backgroundImage = `url('${ev.target.result}')`;
                    avatarPreview.style.backgroundSize = 'cover';
                    avatarPreview.textContent = '';
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
}

// ========================
// SECCIÓN: SEGURIDAD (email, teléfono, contraseña)
// ========================
const btnEditSeguridad = document.getElementById('btn-edit-seguridad');
const btnCancelSeguridad = document.getElementById('btn-cancel-seguridad');
if (btnEditSeguridad) {
    let modoSeguridadEdicion = false;
    const inputsSeguridad = ['sec-email', 'sec-nombre-real', 'sec-apellidos', 'sec-dni', 'sec-telefono', 'sec-pass-nueva', 'sec-pass-confirmar']
        .map(id => document.getElementById(id)).filter(Boolean);

    function toggleEditSeguridad(modo) {
        modoSeguridadEdicion = modo;
        inputsSeguridad.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        btnEditSeguridad.textContent = modo ? 'Guardar Seguridad' : 'Editar Seguridad';
        btnEditSeguridad.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelSeguridad) btnCancelSeguridad.style.display = modo ? 'inline-block' : 'none';
        const msg = document.getElementById('seguridad-msg');
        if (msg && modo) msg.style.display = 'none'; // ocultar mensaje al editar
    }

    if (btnCancelSeguridad) {
        btnCancelSeguridad.addEventListener('click', () => {
            toggleEditSeguridad(false);
            cargarDatosUsuario();
            document.getElementById('sec-pass-nueva').value = '';
            document.getElementById('sec-pass-confirmar').value = '';
        });
    }

    btnEditSeguridad.addEventListener('click', async () => {
        if (modoSeguridadEdicion) {
            const email = document.getElementById('sec-email')?.value?.trim();
            const telRaw = document.getElementById('sec-telefono')?.value?.trim();
            const passNueva = document.getElementById('sec-pass-nueva')?.value;
            const passConfirmar = document.getElementById('sec-pass-confirmar')?.value;

            if (passNueva && passNueva !== passConfirmar) {
                alert('Las contraseñas nuevas no coinciden.');
                return;
            }

            const dto = {};
            if (email) dto.email = email;
            if (telRaw) dto.telefono = '+34 ' + telRaw;
            if (passNueva) dto.contrasenia = passNueva;
            const nombreReal = document.getElementById('sec-nombre-real')?.value?.trim();
            const apellidos = document.getElementById('sec-apellidos')?.value?.trim();
            const dni = document.getElementById('sec-dni')?.value?.trim();
            if (nombreReal !== undefined) dto.nombreReal = nombreReal;
            if (apellidos !== undefined) dto.apellidos = apellidos;
            if (dni !== undefined) dto.dni = dni;

            if (Object.keys(dto).length === 0) {
                toggleEditSeguridad(false);
                return;
            }

            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                const msg = document.getElementById('seguridad-msg');
                if (resp.ok) {
                    if (msg) { msg.textContent = '✅ Datos guardados correctamente.'; msg.style.display = 'block'; msg.style.color = 'green'; }
                } else {
                    if (msg) { msg.textContent = '❌ Error al guardar.'; msg.style.display = 'block'; msg.style.color = 'red'; }
                }
            } catch (e) { console.error(e); }
        }

        toggleEditSeguridad(!modoSeguridadEdicion);
    });
}

// ========================
// SECCIÓN: PAGO (tarjeta)
// ========================
const btnEditPago = document.getElementById('btn-edit-pago');
const btnCancelPago = document.getElementById('btn-cancel-pago');
if (btnEditPago) {
    let modoPagoEdicion = false;
    const pagoTarjetaInput = document.getElementById('pago-tarjeta');

    function toggleEditPago(modo) {
        modoPagoEdicion = modo;
        if (pagoTarjetaInput) {
            if (modo) {
                pagoTarjetaInput.value = pagoTarjetaInput.dataset.real || '';
                pagoTarjetaInput.removeAttribute('readonly');
                pagoTarjetaInput.style.backgroundColor = '#fff';
                pagoTarjetaInput.style.border = '1px solid #3498db';
            } else {
                const real = (pagoTarjetaInput.value || '').replace(/\s+/g, '');
                pagoTarjetaInput.value = real.length >= 4 ? '**** **** **** ' + real.slice(-4) : real;
                pagoTarjetaInput.setAttribute('readonly', true);
                pagoTarjetaInput.style.backgroundColor = '';
                pagoTarjetaInput.style.border = '';
            }
        }
        btnEditPago.textContent = modo ? 'Guardar Pago' : 'Editar Pago';
        btnEditPago.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelPago) btnCancelPago.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelPago) {
        btnCancelPago.addEventListener('click', () => {
            if (pagoTarjetaInput) pagoTarjetaInput.value = pagoTarjetaInput.dataset.real || '';
            toggleEditPago(false);
            cargarDatosUsuario();
        });
    }

    btnEditPago.addEventListener('click', async () => {
        if (modoPagoEdicion) {
            const tarjeta = pagoTarjetaInput?.value?.replace(/\s+/g, '');
            if (!tarjeta) { alert('Introduce el número de tarjeta.'); return; }
            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tarjetaCredito: tarjeta })
                });
                if (resp.ok) {
                    alert('Tarjeta actualizada.');
                    if (pagoTarjetaInput && tarjeta.length >= 4) {
                        pagoTarjetaInput.dataset.real = tarjeta;
                    }
                } else {
                    alert('Error al actualizar la tarjeta.');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPago(!modoPagoEdicion);
    });
}

// ========================
// SECCIÓN: DIRECCIONES
// ========================
const btnEditDirecciones = document.getElementById('btn-edit-direcciones');
const btnCancelDirecciones = document.getElementById('btn-cancel-direcciones');
if (btnEditDirecciones) {
    let modoDirEdicion = false;
    const inputsDir = ['dir-envio-calle', 'dir-envio-ciudad', 'dir-envio-cp', 'dir-fact-calle', 'dir-fact-ciudad', 'dir-fact-cp']
        .map(id => document.getElementById(id)).filter(Boolean);

    function toggleEditDir(modo) {
        modoDirEdicion = modo;
        inputsDir.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        btnEditDirecciones.textContent = modo ? 'Guardar Direcciones' : 'Editar Direcciones';
        btnEditDirecciones.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelDirecciones) btnCancelDirecciones.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelDirecciones) {
        btnCancelDirecciones.addEventListener('click', () => {
            toggleEditDir(false);
            cargarDatosUsuario();
        });
    }

    btnEditDirecciones.addEventListener('click', async () => {
        if (modoDirEdicion) {
            alert('Las direcciones requieren un endpoint de actualización independiente. Funcionalidad en desarrollo.');
        }

        toggleEditDir(!modoDirEdicion);
    });
}

// ========================
// SECCIÓN: OPCIONES DE CUENTA (borrar)
// ========================
const btnDeleteAccount = document.getElementById('btn-delete-account');

const modalDeleteConfirm = document.getElementById('modal-delete-confirm');
const btnModalCancelarDelete = document.getElementById('btn-modal-cancelar-delete');
const btnModalConfirmarDelete = document.getElementById('btn-modal-confirmar-delete');

const modalDeleteVerify = document.getElementById('modal-delete-verify');
const btnModalCancelarVerify = document.getElementById('btn-modal-cancelar-verify');
const btnModalVerificarDelete = document.getElementById('btn-modal-verificar-delete');
const inputDeleteCode = document.getElementById('input-delete-code');

if (btnDeleteAccount) {
    btnDeleteAccount.addEventListener('click', () => {
        if (modalDeleteConfirm) modalDeleteConfirm.style.display = 'flex';
    });
}

if (btnModalCancelarDelete) {
    btnModalCancelarDelete.addEventListener('click', () => {
        modalDeleteConfirm.style.display = 'none';
    });
}

if (btnModalConfirmarDelete) {
    btnModalConfirmarDelete.addEventListener('click', async () => {
        try {
            btnModalConfirmarDelete.disabled = true;
            btnModalConfirmarDelete.textContent = "Solicitando...";
            const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}/solicitar-borrado`, { method: 'POST' });
            
            if (resp.ok) {
                modalDeleteConfirm.style.display = 'none';
                if (modalDeleteVerify) {
                    modalDeleteVerify.style.display = 'flex';
                    if (inputDeleteCode) inputDeleteCode.value = '';
                }
            } else {
                alert('Error al solicitar el código de borrado.');
            }
        } catch (e) {
            console.error(e);
            alert('Error de red al solicitar el código.');
        } finally {
            btnModalConfirmarDelete.disabled = false;
            btnModalConfirmarDelete.textContent = "Sí, quiero eliminarla";
        }
    });
}

if (btnModalCancelarVerify) {
    btnModalCancelarVerify.addEventListener('click', () => {
        modalDeleteVerify.style.display = 'none';
    });
}

if (btnModalVerificarDelete) {
    btnModalVerificarDelete.addEventListener('click', async () => {
        const code = inputDeleteCode?.value?.trim();
        if (!code) {
            alert('Por favor, introduce el código.');
            return;
        }

        try {
            btnModalVerificarDelete.disabled = true;
            btnModalVerificarDelete.textContent = "Verificando...";
            const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}?codigo=${code}`, { method: 'DELETE' });
            if (resp.ok || resp.status === 204) {
                alert('Tu cuenta ha sido eliminada con éxito.');
                cerrarSesion();
                window.location.href = 'index.html';
            } else {
                let errText = await resp.text();
                try {
                    const errObj = JSON.parse(errText);
                    errText = errObj.message || errText;
                } catch(e) {}
                alert('Error al borrar la cuenta: ' + errText);
            }
        } catch (e) {
            console.error(e);
            alert('Error de red al verificar el código.');
        } finally {
            btnModalVerificarDelete.disabled = false;
            btnModalVerificarDelete.textContent = "Confirmar Borrado";
        }
    });
}

// ========================
// LOGOUT
// ========================
const btnSidebarLogout = document.getElementById('btn-sidebar-logout');
if (btnSidebarLogout) {
    btnSidebarLogout.addEventListener('click', (e) => {
        e.preventDefault();
        cerrarSesion();
        window.location.href = 'index.html';
    });
}
