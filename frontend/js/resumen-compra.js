import { API_BASE } from './config.js';
import { cart, guardarCarrito } from './cart.js';
import { fetchWithAuth } from './auth.js';
import { mostrarMensaje, validarCaducidad } from './ui.js';

let checkoutData = JSON.parse(sessionStorage.getItem('vapermcf_checkout_data'));

// Comprobar si venimos del skip flow de carrito
const userSummaryData = JSON.parse(sessionStorage.getItem('vapermcf_resumen_user'));
if (!checkoutData && userSummaryData) {
    const dir = userSummaryData.direcciones && userSummaryData.direcciones.length > 0 ? userSummaryData.direcciones[0] : null; 
    checkoutData = {
        idUsuario: userSummaryData.idUsuario,
        nombreReceptor: ((userSummaryData.nombreReal || '') + (userSummaryData.nombreReal && userSummaryData.apellidos ? ' ' : '') + (userSummaryData.apellidos || '')).trim(),
        direccionCompleta: dir ? dir.calle : "",
        ciudadEnvio: dir ? dir.ciudad : "",
        codigoPostalEnvio: dir ? dir.codigoPostal : "",
        paisEnvio: "España", 
        dni: userSummaryData.dni || "No especificado", 
        telefonoContacto: userSummaryData.telefono || "",
        tarjetaCredito: userSummaryData.tarjetaCredito || "",
        mismaDireccionFacturacion: true,
        direccionCompletaFacturacion: dir ? dir.calle : "",
        ciudadFacturacion: dir ? dir.ciudad : "",
        paisFacturacion: "España",
        precioTotal: cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0)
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
    
    if (checkoutData.precioOriginal && checkoutData.precioOriginal > total) {
        document.getElementById('resumen-total').innerHTML = `<span style="text-decoration: line-through; color: #7f8c8d; font-size: 0.8em; margin-right: 10px;">${checkoutData.precioOriginal.toLocaleString('es-ES')}€</span> ${total.toLocaleString('es-ES')}€`;
        const msgEl = document.getElementById('coupon-message');
        if (msgEl) {
            msgEl.textContent = `Cupón ${checkoutData.cupon} aplicado (-10%).`;
            msgEl.style.color = '#27ae60';
        }
        const codeInput = document.getElementById('coupon-code');
        if (codeInput) codeInput.value = checkoutData.cupon;
    } else {
        document.getElementById('resumen-total').textContent = total.toLocaleString('es-ES') + '€';
    }

    // Rellenar labels iniciales
    document.getElementById('lbl-nombre').textContent = checkoutData.nombreReceptor || '';
    document.getElementById('lbl-dni').textContent = checkoutData.dni || '';
    const lblTelefono = document.getElementById('lbl-telefono');
    if (lblTelefono) lblTelefono.textContent = checkoutData.telefonoContacto || '';
    document.getElementById('lbl-tarjeta').textContent = checkoutData.tarjetaCredito ? "**** **** **** " + checkoutData.tarjetaCredito.slice(-4) : "";
    
    document.getElementById('lbl-dir-calle').textContent = checkoutData.direccionCompleta || '';
    document.getElementById('lbl-dir-city').textContent = checkoutData.ciudadEnvio || '';
    document.getElementById('lbl-dir-cp').textContent = checkoutData.codigoPostalEnvio || '';

    // Pre-fill inputs
    document.getElementById('input-nombre-completo').value = checkoutData.nombreReceptor || '';
    document.getElementById('input-dni-nuevo').value = checkoutData.dni || '';
    document.getElementById('input-telefono-nuevo').value = checkoutData.telefonoContacto || '';
    
    document.getElementById('input-dir-calle').value = checkoutData.direccionCompleta || '';
    document.getElementById('input-dir-cp').value = checkoutData.codigoPostalEnvio || '';
    document.getElementById('input-dir-ciudad').value = checkoutData.ciudadEnvio || '';
    document.getElementById('input-tarjeta').value = checkoutData.tarjetaCredito || '';

    // Manejar Edición de Tarjeta
    const inputCaducidad = document.getElementById('input-caducidad');
    if (inputCaducidad) {
        inputCaducidad.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 2) {
                val = val.substring(0, 2) + '/' + val.substring(2, 4);
            }
            e.target.value = val;
        });
    }

    const btnSavePago = document.getElementById('btn-save-pago');
    if (btnSavePago) {
        btnSavePago.addEventListener('click', async () => {
            const nuevaTarjeta = document.getElementById('input-tarjeta').value;
            const caducidad = document.getElementById('input-caducidad').value;
            const cvv = document.getElementById('input-cvv').value;
            const guardarFuturo = document.getElementById('chk-guardar-tarjeta').checked;
            
            if (!nuevaTarjeta || nuevaTarjeta.trim() === '' || !caducidad || !cvv) {
                mostrarMensaje('Introduce correctamente todos los datos de la tarjeta.', 'error');
                return;
            }
            if (!validarCaducidad(caducidad)) {
                mostrarMensaje('La fecha de caducidad no es válida o la tarjeta está caducada.', 'error');
                return;
            }
            
            checkoutData.tarjetaCredito = nuevaTarjeta.replace(/\s+/g, '');
            checkoutData.guardarTarjeta = guardarFuturo;
            sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
            
            document.getElementById('lbl-tarjeta').textContent = "**** **** **** " + checkoutData.tarjetaCredito.slice(-4);
            document.getElementById('pago-edit').style.display = 'none';
            document.getElementById('pago-display').style.display = 'flex';
        });
    }
    
    document.getElementById('btn-cancel-pago')?.addEventListener('click', () => {
        document.getElementById('pago-edit').style.display = 'none';
        document.getElementById('pago-display').style.display = 'flex';
    });

    // Manejar Edición de Datos Personales
    const btnSaveDatos = document.getElementById('btn-save-datos');
    if (btnSaveDatos) {
        btnSaveDatos.addEventListener('click', () => {
            const nuevoNombre = document.getElementById('input-nombre-completo').value;
            const nuevoDni = document.getElementById('input-dni-nuevo').value;
            const nuevoTel = document.getElementById('input-telefono-nuevo').value;
            
            if (!nuevoNombre || !nuevoDni || !nuevoTel) {
                mostrarMensaje('Por favor, rellena todos los datos personales.', 'error');
                return;
            }
            
            checkoutData.nombreReceptor = nuevoNombre;
            checkoutData.dni = nuevoDni;
            checkoutData.telefonoContacto = nuevoTel;
            sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
            
            document.getElementById('lbl-nombre').textContent = checkoutData.nombreReceptor;
            document.getElementById('lbl-dni').textContent = checkoutData.dni;
            const lblTel = document.getElementById('lbl-telefono');
            if (lblTel) lblTel.textContent = checkoutData.telefonoContacto;
            
            document.getElementById('datos-edit').style.display = 'none';
            document.getElementById('datos-display').style.display = 'flex';
        });
    }
    
    document.getElementById('btn-cancel-datos')?.addEventListener('click', () => {
        document.getElementById('datos-edit').style.display = 'none';
        document.getElementById('datos-display').style.display = 'flex';
    });

    // Manejar Edición de Dirección
    const chkMismaFact = document.getElementById('chk-misma-facturacion');
    const sectFact = document.getElementById('sect-facturacion-edit');
    if (chkMismaFact && sectFact) {
        chkMismaFact.addEventListener('change', () => {
            sectFact.style.display = chkMismaFact.checked ? 'none' : 'block';
        });
    }

    const btnSaveDir = document.getElementById('btn-save-dir');
    if (btnSaveDir) {
        btnSaveDir.addEventListener('click', () => {
            let dirCalle = document.getElementById('input-dir-calle').value;
            const portal = document.getElementById('input-dir-portal').value;
            const piso = document.getElementById('input-dir-piso').value;
            const puerta = document.getElementById('input-dir-puerta').value;
            if (portal) dirCalle += `, Portal ${portal}`;
            if (piso) dirCalle += `, Piso ${piso}`;
            if (puerta) dirCalle += `, Puerta ${puerta}`;
            
            const dirCp = document.getElementById('input-dir-cp').value;
            const dirCity = document.getElementById('input-dir-ciudad').value;
            const guardarDireccionFuturo = document.getElementById('chk-guardar-direccion').checked;
            const isMismaFact = document.getElementById('chk-misma-facturacion').checked;
            
            if (!dirCalle || !dirCp || !dirCity) {
                mostrarMensaje('Introduce todos los campos de la dirección de envío.', 'error');
                return;
            }
            
            checkoutData.direccionCompleta = dirCalle;
            checkoutData.codigoPostalEnvio = dirCp;
            checkoutData.ciudadEnvio = dirCity;
            checkoutData.guardarDireccion = guardarDireccionFuturo;
            checkoutData.mismaDireccionFacturacion = isMismaFact;
            
            if (!isMismaFact) {
                let factCalle = document.getElementById('input-fact-calle').value;
                const fPortal = document.getElementById('input-fact-portal').value;
                const fPiso = document.getElementById('input-fact-piso').value;
                const fPuerta = document.getElementById('input-fact-puerta').value;
                if (fPortal) factCalle += `, Portal ${fPortal}`;
                if (fPiso) factCalle += `, Piso ${fPiso}`;
                if (fPuerta) factCalle += `, Puerta ${fPuerta}`;
                
                const factCp = document.getElementById('input-fact-cp').value;
                const factCity = document.getElementById('input-fact-ciudad').value;
                if (!factCalle || !factCp || !factCity) {
                    mostrarMensaje('Introduce la dirección de facturación.', 'error');
                    return;
                }
                checkoutData.direccionCompletaFacturacion = factCalle;
                checkoutData.codigoPostalFacturacion = factCp;
                checkoutData.ciudadFacturacion = factCity;
            } else {
                checkoutData.direccionCompletaFacturacion = dirCalle;
                checkoutData.codigoPostalFacturacion = dirCp;
                checkoutData.ciudadFacturacion = dirCity;
            }
            
            sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
            
            document.getElementById('lbl-dir-calle').textContent = checkoutData.direccionCompleta;
            document.getElementById('lbl-dir-city').textContent = checkoutData.ciudadEnvio;
            document.getElementById('lbl-dir-cp').textContent = checkoutData.codigoPostalEnvio;
            
            document.getElementById('dir-edit').style.display = 'none';
            document.getElementById('dir-display').style.display = 'flex';
        });
    }
    
    document.getElementById('btn-cancel-dir')?.addEventListener('click', () => {
        document.getElementById('dir-edit').style.display = 'none';
        document.getElementById('dir-display').style.display = 'flex';
    });
    
    const btnApplyCoupon = document.getElementById('apply-coupon');
    if (btnApplyCoupon) {
        btnApplyCoupon.addEventListener('click', () => {
            const code = document.getElementById('coupon-code')?.value.trim();
            const msgEl = document.getElementById('coupon-message');
            if (!code) {
                msgEl.textContent = 'Por favor, introduce un código.';
                msgEl.style.color = '#e74c3c';
            } else if (code.toUpperCase() === 'VAPER10') {
                if (checkoutData.cupon !== 'VAPER10') {
                    checkoutData.precioOriginal = total;
                    total = total * 0.9;
                    checkoutData.precioTotal = total;
                    checkoutData.cupon = 'VAPER10';
                    sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(checkoutData));
                    
                    document.getElementById('resumen-total').innerHTML = `<span style="text-decoration: line-through; color: #7f8c8d; font-size: 0.8em; margin-right: 10px;">${checkoutData.precioOriginal.toLocaleString('es-ES')}€</span> ${total.toLocaleString('es-ES')}€`;
                }
                msgEl.textContent = 'Cupón válido (10% Dto) aplicado al total.';
                msgEl.style.color = '#27ae60';
            } else {
                msgEl.textContent = 'Cupón no válido.';
                msgEl.style.color = '#e74c3c';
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
            paisFacturacion: checkoutData.paisFacturacion,
            guardarTarjeta: checkoutData.guardarTarjeta || false,
            guardarDireccion: checkoutData.guardarDireccion || false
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
                
                // Enviar Resumen por Email
                try {
                    await fetchWithAuth(`${API_BASE}/pedidos/${pedidoFinal.idPedido}/enviar-resumen`, {
                        method: 'POST'
                    });
                } catch(err) {
                    console.error("Error al enviar el resumen por correo:", err);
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
