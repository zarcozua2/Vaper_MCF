import { mostrarMensaje } from '../ui.js';

export function renderDirecciones(u) {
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
            mostrarMensaje('Las direcciones requieren un endpoint de actualización independiente. Funcionalidad en desarrollo.', 'info');
        }

        toggleEditDir(!modoDirEdicion);
    });
}
