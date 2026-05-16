import { fetchWithAuth, getUsuarioActual } from '../auth.js';
import { API_BASE } from '../config.js';
import { mostrarMensaje } from '../ui.js';

export function renderPago(u) {
    const pagoTarjeta = document.getElementById('pago-tarjeta');
    if (pagoTarjeta) {
        const t = u.tarjetaCredito || '';
        pagoTarjeta.value = t.length >= 4 ? '**** **** **** ' + t.slice(-4) : t;
        pagoTarjeta.dataset.real = t;
    }
}

export function initPago(reloadCallback) {
    const btnEditPago = document.getElementById('btn-edit-pago');
    const btnCancelPago = document.getElementById('btn-cancel-pago');
    if (!btnEditPago) return;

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
            reloadCallback();
        });
    }

    btnEditPago.addEventListener('click', async () => {
        if (modoPagoEdicion) {
            const tarjeta = pagoTarjetaInput?.value?.replace(/\s+/g, '');
            if (!tarjeta) { mostrarMensaje('Introduce el número de tarjeta.', 'error'); return; }
            try {
                const currentUserId = getUsuarioActual().idUsuario;
                const resp = await fetchWithAuth(`${API_BASE}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tarjetaCredito: tarjeta })
                });
                if (resp.ok) {
                    mostrarMensaje('Tarjeta actualizada.', 'success');
                    if (pagoTarjetaInput && tarjeta.length >= 4) {
                        pagoTarjetaInput.dataset.real = tarjeta;
                    }
                } else {
                    mostrarMensaje('Error al actualizar la tarjeta.', 'error');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPago(!modoPagoEdicion);
    });
}
