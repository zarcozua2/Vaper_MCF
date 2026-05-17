import { fetchWithAuth, getUsuarioActual } from '../auth.js';
import { API_BASE } from '../config.js';
import { mostrarMensaje, validarEmail, validarDNI } from '../ui.js';

export function renderSeguridad(u) {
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
}

export function initSeguridad(reloadCallback) {
    const btnEditSeguridad = document.getElementById('btn-edit-seguridad');
    const btnCancelSeguridad = document.getElementById('btn-cancel-seguridad');
    if (!btnEditSeguridad) return;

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
        if (msg && modo) msg.style.display = 'none';
    }

    if (btnCancelSeguridad) {
        btnCancelSeguridad.addEventListener('click', () => {
            toggleEditSeguridad(false);
            reloadCallback();
            document.getElementById('sec-pass-nueva').value = '';
            document.getElementById('sec-pass-confirmar').value = '';
        });
    }

    btnEditSeguridad.addEventListener('click', async () => {
        if (modoSeguridadEdicion) {
            const email = document.getElementById('sec-email')?.value?.trim();
            if (email && !validarEmail(email)) {
                mostrarMensaje('Por favor, introduce un correo electrónico válido.', 'error');
                return;
            }
            
            const telRaw = document.getElementById('sec-telefono')?.value?.trim();
            const passNueva = document.getElementById('sec-pass-nueva')?.value;
            const passConfirmar = document.getElementById('sec-pass-confirmar')?.value;

            if (passNueva) {
                if (passNueva.length < 6) {
                    mostrarMensaje('La nueva contraseña debe tener al menos 6 caracteres.', 'error');
                    return;
                }
                if (passNueva !== passConfirmar) {
                    mostrarMensaje('Las contraseñas nuevas no coinciden.', 'error');
                    return;
                }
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
            if (dni !== undefined) {
                if (dni && !validarDNI(dni)) {
                    mostrarMensaje('El DNI/NIE introducido no es válido.', 'error');
                    return;
                }
                dto.dni = dni;
            }

            if (Object.keys(dto).length === 0) {
                toggleEditSeguridad(false);
                return;
            }

            try {
                const currentUserId = getUsuarioActual().idUsuario;
                const resp = await fetchWithAuth(`${API_BASE}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                const msg = document.getElementById('seguridad-msg');
                if (resp.ok) {
                    mostrarMensaje('Datos de seguridad guardados correctamente.', 'success');
                    if (msg) msg.style.display = 'none';
                    reloadCallback();
                } else {
                    mostrarMensaje('Error al guardar los datos de seguridad.', 'error');
                    if (msg) msg.style.display = 'none';
                }
            } catch (e) { console.error(e); }
        }

        toggleEditSeguridad(!modoSeguridadEdicion);
    });
}
