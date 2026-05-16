import { fetchWithAuth, getUsuarioActual, cerrarSesion } from '../auth.js';
import { API_BASE } from '../config.js';
import { mostrarMensaje } from '../ui.js';

export function initCuenta() {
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
                const currentUserId = getUsuarioActual().idUsuario;
                const resp = await fetchWithAuth(`${API_BASE}/usuarios/${currentUserId}/solicitar-borrado`, { method: 'POST' });
                
                if (resp.ok) {
                    modalDeleteConfirm.style.display = 'none';
                    if (modalDeleteVerify) {
                        modalDeleteVerify.style.display = 'flex';
                        if (inputDeleteCode) inputDeleteCode.value = '';
                    }
                } else {
                    mostrarMensaje('Error al solicitar el código de borrado.', 'error');
                }
            } catch (e) {
                console.error(e);
                mostrarMensaje('Error de red al solicitar el código.', 'error');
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
                mostrarMensaje('Por favor, introduce el código.', 'error');
                return;
            }

            try {
                btnModalVerificarDelete.disabled = true;
                btnModalVerificarDelete.textContent = "Verificando...";
                const currentUserId = getUsuarioActual().idUsuario;
                const resp = await fetchWithAuth(`${API_BASE}/usuarios/${currentUserId}?codigo=${code}`, { method: 'DELETE' });
                if (resp.ok || resp.status === 204) {
                    mostrarMensaje('Tu cuenta ha sido eliminada con éxito.', 'success');
                    setTimeout(() => {
                        cerrarSesion();
                        window.location.href = 'index.html';
                    }, 1500);
                } else {
                    let errText = await resp.text();
                    try {
                        const errObj = JSON.parse(errText);
                        errText = errObj.message || errText;
                    } catch(e) {}
                    mostrarMensaje('Error al borrar la cuenta: ' + errText, 'error');
                }
            } catch (e) {
                console.error(e);
                mostrarMensaje('Error de red al verificar el código.', 'error');
            } finally {
                btnModalVerificarDelete.disabled = false;
                btnModalVerificarDelete.textContent = "Confirmar Borrado";
            }
        });
    }

    const btnSidebarLogout = document.getElementById('btn-sidebar-logout');
    if (btnSidebarLogout) {
        btnSidebarLogout.addEventListener('click', (e) => {
            e.preventDefault();
            cerrarSesion();
            window.location.href = 'index.html';
        });
    }
}
