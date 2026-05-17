import { mostrarMensaje } from '../ui.js';
import { getUsuarioActual, fetchWithAuth } from '../auth.js';
import { API_BASE } from '../config.js';

export function renderDirecciones(u) {
    if (u.direcciones && u.direcciones.length > 0) {
        const envio = u.direcciones.find(d => d.tipo === 'ENVIO') || u.direcciones[0];
        const fact = u.direcciones.find(d => d.tipo === 'FACTURACION') || u.direcciones[1];
        if (envio) {
            const ec = document.getElementById('dir-envio-calle');
            const eciu = document.getElementById('dir-envio-ciudad');
            const ecp = document.getElementById('dir-envio-cp');
            if (ec) {
                ec.value = envio.calle || '';
                ec.dataset.id = envio.idDireccion;
            }
            if (eciu) eciu.value = envio.ciudad || '';
            if (ecp) ecp.value = envio.codigoPostal || '';
        }
        if (fact) {
            const fc = document.getElementById('dir-fact-calle');
            const fciu = document.getElementById('dir-fact-ciudad');
            const fcp = document.getElementById('dir-fact-cp');
            if (fc) {
                fc.value = fact.calle || '';
                fc.dataset.id = fact.idDireccion;
            }
            if (fciu) fciu.value = fact.ciudad || '';
            if (fcp) fcp.value = fact.codigoPostal || '';
        }
    }
}

export function initDirecciones(reloadCallback) {
    const btnEditDirecciones = document.getElementById('btn-edit-direcciones');
    const btnCancelDirecciones = document.getElementById('btn-cancel-direcciones');
    if (!btnEditDirecciones) return;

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
            reloadCallback();
        });
    }

    btnEditDirecciones.addEventListener('click', async () => {
        if (modoDirEdicion) {
            const currentUserId = getUsuarioActual().idUsuario;
            
            // Envío
            const ec = document.getElementById('dir-envio-calle');
            const eciu = document.getElementById('dir-envio-ciudad');
            const ecp = document.getElementById('dir-envio-cp');
            
            // Facturación
            const fc = document.getElementById('dir-fact-calle');
            const fciu = document.getElementById('dir-fact-ciudad');
            const fcp = document.getElementById('dir-fact-cp');

            const hasEnvio = ec?.value?.trim() || eciu?.value?.trim() || ecp?.value?.trim();
            const hasFact = fc?.value?.trim() || fciu?.value?.trim() || fcp?.value?.trim();

            const requests = [];

            if (hasEnvio) {
                if (!ec.value.trim() || !eciu.value.trim() || !ecp.value.trim()) {
                    mostrarMensaje('Rellena todos los campos de la dirección de envío.', 'error');
                    return;
                }
                const body = {
                    calle: ec.value.trim(),
                    ciudad: eciu.value.trim(),
                    codigoPostal: parseInt(ecp.value.trim()),
                    pais: 'España',
                    tipo: 'ENVIO',
                    idUsuario: currentUserId
                };
                if (ec.dataset.id) {
                    requests.push(fetchWithAuth(`${API_BASE}/direcciones/${ec.dataset.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
                } else {
                    requests.push(fetchWithAuth(`${API_BASE}/direcciones`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
                }
            }

            if (hasFact) {
                if (!fc.value.trim() || !fciu.value.trim() || !fcp.value.trim()) {
                    mostrarMensaje('Rellena todos los campos de la dirección de facturación.', 'error');
                    return;
                }
                const body = {
                    calle: fc.value.trim(),
                    ciudad: fciu.value.trim(),
                    codigoPostal: parseInt(fcp.value.trim()),
                    pais: 'España',
                    tipo: 'FACTURACION',
                    idUsuario: currentUserId
                };
                if (fc.dataset.id) {
                    requests.push(fetchWithAuth(`${API_BASE}/direcciones/${fc.dataset.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
                } else {
                    requests.push(fetchWithAuth(`${API_BASE}/direcciones`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
                }
            }

            if (requests.length > 0) {
                try {
                    const responses = await Promise.all(requests);
                    if (responses.every(r => r.ok)) {
                        mostrarMensaje('Direcciones guardadas correctamente.', 'success');
                        reloadCallback();
                    } else {
                        mostrarMensaje('Error al guardar algunas direcciones.', 'error');
                    }
                } catch (e) {
                    console.error(e);
                    mostrarMensaje('Error de conexión.', 'error');
                }
            }
        }

        toggleEditDir(!modoDirEdicion);
    });
}
