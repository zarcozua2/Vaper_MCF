import { fetchWithAuth, getUsuarioActual } from '../auth.js';
import { API_BASE } from '../config.js';
import { mostrarMensaje } from '../ui.js';

export function renderPerfil(u) {
    const inputNombre = document.getElementById('user-nombre');
    const inputFecha = document.getElementById('user-fecha-creacion');
    const avatarPreview = document.getElementById('avatar-preview');

    if (inputNombre) inputNombre.value = u.nombre || '';
    if (inputFecha && u.fechaCreacion) inputFecha.value = new Date(u.fechaCreacion).toLocaleDateString('es-ES');
    
    if (avatarPreview && u.avatar) {
        avatarPreview.style.backgroundImage = `url('${u.avatar}')`;
        avatarPreview.style.backgroundSize = 'cover';
        avatarPreview.textContent = '';
    } else if (avatarPreview) {
        avatarPreview.style.backgroundImage = '';
        avatarPreview.textContent = '👤';
    }
}

export function initPerfil(reloadCallback) {
    const btnEditPerfil = document.getElementById('btn-edit-perfil');
    const btnCancelPerfil = document.getElementById('btn-cancel-perfil');
    if (!btnEditPerfil) return;

    let modoPerfilEdicion = false;
    let avatarBase64 = null;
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
            reloadCallback();
        });
    }

    btnEditPerfil.addEventListener('click', async () => {
        if (modoPerfilEdicion) {
            const nombre = document.getElementById('user-nombre')?.value?.trim();
            if (!nombre) { mostrarMensaje('El nombre no puede estar vacío.', 'error'); return; }
            const dto = { nombre };
            if (avatarBase64) dto.avatar = avatarBase64;

            try {
                const currentUserId = getUsuarioActual().idUsuario;
                const resp = await fetchWithAuth(`${API_BASE}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                if (resp.ok) {
                    mostrarMensaje('Perfil actualizado correctamente.', 'success');
                    reloadCallback();
                } else {
                    mostrarMensaje('Error al actualizar el nombre.', 'error');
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
                    avatarBase64 = ev.target.result;
                    avatarPreview.style.backgroundImage = `url('${avatarBase64}')`;
                    avatarPreview.style.backgroundSize = 'cover';
                    avatarPreview.textContent = '';
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
}
