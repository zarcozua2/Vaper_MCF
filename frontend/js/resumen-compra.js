import { API_BASE } from './config.js';
import { cart, guardarCarrito } from './cart.js';

let userInfo = JSON.parse(sessionStorage.getItem('vapermcf_resumen_user'));
let customDni = sessionStorage.getItem('vapermcf_resumen_dni') || '12345678Z';

document.addEventListener('DOMContentLoaded', () => {

    if (!userInfo || cart.length === 0) {
        window.location.href = 'index.html';
        return;
    }

    // Calcular Total
    let total = 0;
    cart.forEach(i => total += i.precio * i.cantidad);
    document.getElementById('resumen-total').textContent = total.toLocaleString('es-ES') + '€';

    // Rellenar labels iniciales
    document.getElementById('lbl-nombre').textContent = userInfo.nombre;
    document.getElementById('lbl-dni').textContent = customDni;
    document.getElementById('lbl-tarjeta').textContent = userInfo.tarjetaCredito ? "**** **** **** " + userInfo.tarjetaCredito.slice(-4) : "No registrada";
    
    let dir = userInfo.direcciones && userInfo.direcciones.length > 0 ? userInfo.direcciones[0] : null;
    if (dir) {
        document.getElementById('lbl-dir-calle').textContent = dir.calle;
        document.getElementById('lbl-dir-city').textContent = dir.ciudad;
        document.getElementById('lbl-dir-cp').textContent = dir.codigoPostal;
        
        // Ponerlos en los inputs para edición rápida
        document.getElementById('inp-calle').value = dir.calle || '';
        document.getElementById('inp-ciudad').value = dir.ciudad || '';
        document.getElementById('inp-cp').value = dir.codigoPostal || '';
        document.getElementById('inp-pais').value = dir.pais || 'España';
    }

    // Funciones globales para botones (usando bind al window si es necesario o manejadores)
    window.guardarDni = () => {
        const d = document.getElementById('inp-dni').value.trim();
        if (d.length > 0) {
            customDni = d;
            sessionStorage.setItem('vapermcf_resumen_dni', d);
            document.getElementById('lbl-dni').textContent = d;
            alert('DNI guardado temporalmente.');
        }
    };

    window.guardarPago = () => {
        const t = document.getElementById('inp-tarjeta').value.trim().replace(/\s+/g,'');
        if (t.length >= 13) {
            userInfo.tarjetaCredito = t;
            sessionStorage.setItem('vapermcf_resumen_user', JSON.stringify(userInfo));
            document.getElementById('lbl-tarjeta').textContent = "**** **** **** " + t.slice(-4);
            alert('Método de pago actualizado localmente para esta compra.');
        } else {
            alert('Tarjeta inválida.');
        }
    };

    window.guardarDireccion = () => {
        const c = document.getElementById('inp-calle').value.trim();
        const ci = document.getElementById('inp-ciudad').value.trim();
        const cp = document.getElementById('inp-cp').value.trim();
        const p = document.getElementById('inp-pais').value.trim();
        if (c && ci && cp) {
            if (!userInfo.direcciones) userInfo.direcciones = [];
            if (userInfo.direcciones.length === 0) userInfo.direcciones.push({});
            userInfo.direcciones[0].calle = c;
            userInfo.direcciones[0].ciudad = ci;
            userInfo.direcciones[0].codigoPostal = cp;
            userInfo.direcciones[0].pais = p;
            sessionStorage.setItem('vapermcf_resumen_user', JSON.stringify(userInfo));
            
            document.getElementById('lbl-dir-calle').textContent = c;
            document.getElementById('lbl-dir-city').textContent = ci;
            document.getElementById('lbl-dir-cp').textContent = cp;
            alert('Dirección actualizada localmente para esta compra.');
        } else {
            alert('Rellena todos los campos de la dirección.');
        }
    };

    // Tramitar Pedido (Llamar a API)
    document.getElementById('btn-finalizar-compra').addEventListener('click', async () => {
        const errorEl = document.getElementById('resumen-error');
        errorEl.style.display = 'none';

        if (!userInfo.tarjetaCredito) {
            errorEl.textContent = 'Falta rellenar la tarjeta de crédito.';
            errorEl.style.display = 'block';
            return;
        }

        const dirE = userInfo.direcciones[0];
        if (!dirE || !dirE.calle) {
            errorEl.textContent = 'Faltan datos de dirección.';
            errorEl.style.display = 'block';
            return;
        }

        const pedReq = {
            idUsuario: userInfo.idUsuario,
            idDireccion: dirE.idDireccion || 0, // 0 = Backend should create new
            nombreReceptor: userInfo.nombre,
            direccionCompleta: dirE.calle,
            ciudadEnvio: dirE.ciudad,
            codigoPostalEnvio: dirE.codigoPostal,
            paisEnvio: dirE.pais || 'España',
            dni: customDni, // Validadores might check
            tarjetaCredito: userInfo.tarjetaCredito,
            precioTotal: total
        };

        try {
            const resp = await fetch(`${API_BASE}/pedidos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedReq)
            });

            if (resp.ok) {
                const pedidoFinal = await resp.json();
                
                // Detalles
                for (let item of cart) {
                    try {
                        await fetch(`${API_BASE}/detalles-pedido`, {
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
                sessionStorage.removeItem('vapermcf_resumen_user');
                sessionStorage.setItem("last_pedido_id", pedidoFinal.idPedido);
                window.location.href = 'pago-completado.html';
            } else {
                const e = await resp.json();
                errorEl.textContent = e.mensaje || 'Error del servidor.';
                errorEl.style.display = 'block';
            }
        } catch (error) {
            errorEl.textContent = 'Error de conexión.';
            errorEl.style.display = 'block';
        }
    });

});
