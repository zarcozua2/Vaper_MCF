import { fetchWithAuth, getUsuarioActual } from '../auth.js';
import { API_BASE } from '../config.js';
import { mostrarMensaje, validarCaducidad } from '../ui.js';

export function renderPago(u) {
    const pagoTarjeta = document.getElementById('pago-tarjeta');
    const pagoCaducidad = document.getElementById('pago-caducidad');
    const pagoCvv = document.getElementById('pago-cvv');
    
    if (pagoTarjeta) {
        const t = u.tarjetaCredito || '';
        pagoTarjeta.value = t.length >= 4 ? '**** **** **** ' + t.slice(-4) : t;
        pagoTarjeta.dataset.real = t;
    }
    if (pagoCaducidad) {
        pagoCaducidad.value = u.tarjetaCredito ? '**/**' : '';
    }
    if (pagoCvv) {
        pagoCvv.value = u.tarjetaCredito ? '***' : '';
    }
}

export function initPago(reloadCallback) {
    const btnEditPago = document.getElementById('btn-edit-pago');
    const btnCancelPago = document.getElementById('btn-cancel-pago');
    if (!btnEditPago) return;

    let modoPagoEdicion = false;
    const pagoTarjetaInput = document.getElementById('pago-tarjeta');
    const pagoCaducidadInput = document.getElementById('pago-caducidad');
    const pagoCvvInput = document.getElementById('pago-cvv');

    // Auto-formato de caducidad
    if (pagoCaducidadInput) {
        pagoCaducidadInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 2) {
                val = val.substring(0, 2) + '/' + val.substring(2, 4);
            }
            e.target.value = val;
        });
    }

    function toggleEditPago(modo) {
        modoPagoEdicion = modo;
        const inputs = [pagoTarjetaInput, pagoCaducidadInput, pagoCvvInput];
        
        if (modo) {
            if (pagoTarjetaInput) pagoTarjetaInput.value = pagoTarjetaInput.dataset.real || '';
            if (pagoCaducidadInput) pagoCaducidadInput.value = '';
            if (pagoCvvInput) pagoCvvInput.value = '';
            
            inputs.forEach(input => {
                if (input) {
                    input.removeAttribute('readonly');
                    input.style.backgroundColor = '#fff';
                    input.style.border = '1px solid #3498db';
                }
            });
        } else {
            if (pagoTarjetaInput) {
                const real = (pagoTarjetaInput.value || '').replace(/\s+/g, '');
                pagoTarjetaInput.value = real.length >= 4 ? '**** **** **** ' + real.slice(-4) : real;
            }
            if (pagoCaducidadInput) pagoCaducidadInput.value = pagoTarjetaInput && pagoTarjetaInput.dataset.real ? '**/**' : '';
            if (pagoCvvInput) pagoCvvInput.value = pagoTarjetaInput && pagoTarjetaInput.dataset.real ? '***' : '';
            
            inputs.forEach(input => {
                if (input) {
                    input.setAttribute('readonly', true);
                    input.style.backgroundColor = '';
                    input.style.border = '';
                }
            });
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
            const caducidad = pagoCaducidadInput?.value;
            const cvv = pagoCvvInput?.value;
            
            if (!tarjeta) { mostrarMensaje('Introduce el número de tarjeta.', 'error'); return; }
            if (!caducidad || caducidad.length < 5) { mostrarMensaje('Introduce una fecha de caducidad válida.', 'error'); return; }
            if (!validarCaducidad(caducidad)) { mostrarMensaje('La fecha de caducidad no es válida o la tarjeta está caducada.', 'error'); return; }
            if (!cvv || cvv.length < 3) { mostrarMensaje('Introduce el CVV.', 'error'); return; }
            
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
                    reloadCallback();
                } else {
                    mostrarMensaje('Error al actualizar la tarjeta.', 'error');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPago(!modoPagoEdicion);
    });
}
