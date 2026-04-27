import { API_BASE } from './config.js';
import { cart, guardarCarrito } from './cart.js';
import { fetchWithAuth } from './auth.js';

let checkoutData = JSON.parse(sessionStorage.getItem('vapermcf_checkout_data'));

// Comprobar si venimos del skip flow de carrito
const userSummaryData = JSON.parse(sessionStorage.getItem('vapermcf_resumen_user'));
if (!checkoutData && userSummaryData) {
    const dir = userSummaryData.direcciones && userSummaryData.direcciones.length > 0 ? userSummaryData.direcciones[0] : null; 
    checkoutData = {
        idUsuario: userSummaryData.idUsuario,
        nombreReceptor: userSummaryData.apellidos
            ? `${userSummaryData.nombre} ${userSummaryData.apellidos}`.trim()
            : userSummaryData.nombre,
        direccionCompleta: dir ? dir.calle : "",
        ciudadEnvio: dir ? dir.ciudad : "",
        codigoPostalEnvio: dir ? dir.codigoPostal : "",
        paisEnvio: "España", 
        dni: "No especificado", 
        telefonoContacto: userSummaryData.telefono || "",
        tarjetaCredito: userSummaryData.tarjetaCredito || "",
        mismaDireccionFacturacion: true,
        direccionCompletaFacturacion: dir ? dir.calle : "",
        ciudadFacturacion: dir ? dir.ciudad : "",
        codigoPostalFacturacion: dir ? dir.codigoPostal : "",
        paisFacturacion: "España"
    };
    sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
}

document.addEventListener('DOMContentLoaded', () => {

    if (!checkoutData || cart.length === 0) {
        window.location.href = 'index.html';
        return;
    }

    // Calcular Total
    let total = checkoutData.precioTotal || 0;
    document.getElementById('resumen-total').textContent = total.toLocaleString('es-ES') + '€';

    // Rellenar labels iniciales
    document.getElementById('lbl-nombre').textContent = checkoutData.nombreReceptor || '';
    document.getElementById('lbl-dni').textContent = checkoutData.dni || '';
    document.getElementById('lbl-tarjeta').textContent = checkoutData.tarjetaCredito ? "**** **** **** " + checkoutData.tarjetaCredito.slice(-4) : "";
    
    document.getElementById('lbl-dir-calle').textContent = checkoutData.direccionCompleta || '';
    document.getElementById('lbl-dir-city').textContent = checkoutData.ciudadEnvio || '';
    document.getElementById('lbl-dir-cp').textContent = checkoutData.codigoPostalEnvio || '';

    // Manejar Edición de Tarjeta
    const btnSavePago = document.getElementById('btn-save-pago');
    if (btnSavePago) {
        btnSavePago.addEventListener('click', async () => {
            const nuevaTarjeta = document.getElementById('input-tarjeta').value;
            const guardarFuturo = document.getElementById('chk-guardar-tarjeta').checked;
            
            if (!nuevaTarjeta || nuevaTarjeta.trim() === '') {
                alert('Introduce una tarjeta válida.');
                return;
            }
            
            checkoutData.tarjetaCredito = nuevaTarjeta.replace(/\s+/g, '');
            sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
            
            document.getElementById('lbl-tarjeta').textContent = "**** **** **** " + checkoutData.tarjetaCredito.slice(-4);
            document.getElementById('pago-edit').style.display = 'none';
            document.getElementById('pago-display').style.display = 'flex';
            
            if (guardarFuturo) {
                try {
                    await fetchWithAuth(`${API_BASE}/usuarios/${checkoutData.idUsuario}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ tarjetaCredito: checkoutData.tarjetaCredito })
                    });
                } catch(e) { console.error('Error guardando tarjeta:', e); }
            }
        });
    }

    // Si existen inputs para editar, los ignoramos o los rellenamos (desactivamos su logica temporal aquí para resumir flow)
    // El objetivo principal es efectuar el pedido.

    // Tramitar Pedido (Llamar a API)
    document.getElementById('btn-finalizar-compra').addEventListener('click', async () => {
        const errorEl = document.getElementById('resumen-error');
        if (errorEl) errorEl.style.display = 'none';

        const pedReq = {
            idUsuario: checkoutData.idUsuario,
            idDireccion: 0, 
            nombreReceptor: checkoutData.nombreReceptor,
            direccionCompleta: checkoutData.direccionCompleta,
            ciudadEnvio: checkoutData.ciudadEnvio,
            codigoPostalEnvio: checkoutData.codigoPostalEnvio,
            paisEnvio: checkoutData.paisEnvio,
            dni: checkoutData.dni,
            telefonoContacto: checkoutData.telefonoContacto,
            tarjetaCredito: checkoutData.tarjetaCredito,
            precioTotal: total,
            
            // Los campos de facturación se envian al backend
            mismaDireccionFacturacion: checkoutData.mismaDireccionFacturacion,
            direccionCompletaFacturacion: checkoutData.direccionCompletaFacturacion,
            ciudadFacturacion: checkoutData.ciudadFacturacion,
            codigoPostalFacturacion: checkoutData.codigoPostalFacturacion,
            paisFacturacion: checkoutData.paisFacturacion
        };

        try {
            // UI Feedback
            const btn = document.getElementById('btn-finalizar-compra');
            const txtOriginal = btn.textContent;
            btn.textContent = 'Procesando...';
            btn.disabled = true;

            const resp = await fetchWithAuth(`${API_BASE}/pedidos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedReq)
            });

            if (resp.ok) {
                const pedidoFinal = await resp.json();
                
                // Detalles
                for (let item of cart) {
                    try {
                        await fetchWithAuth(`${API_BASE}/detalles-pedido`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                idPedido: pedidoFinal.idPedido,
                                idProducto: item.idProducto,
                                cantidad: item.cantidad,
                                precioUnitario: item.precio
                            })
                        });
                    } catch(err) {
                        console.error("No se pudo añadir detalle producto:", item.nombre);
                    }
                }

                // Limpiar carrito
                cart.length = 0;
                guardarCarrito();
                sessionStorage.removeItem('vapermcf_checkout_data');
                sessionStorage.setItem("last_pedido_id", pedidoFinal.idPedido);
                window.location.href = 'pago-completado.html';
            } else {
                const e = await resp.json();
                if (errorEl) {
                    errorEl.textContent = e.mensaje || 'Error del servidor.';
                    errorEl.style.display = 'block';
                }
                btn.textContent = txtOriginal;
                btn.disabled = false;
            }
        } catch (error) {
            console.error(error);
            if (errorEl) {
                errorEl.textContent = 'Error de conexión.';
                errorEl.style.display = 'block';
            }
        }
    });

});
