import { API_BASE } from './config.js';
import { getUsuarioActual } from './auth.js';
import { cart, guardarCarrito, actualizarCarritoUI } from './cart.js';

function mostrarErrorCheckout(msg) {
    const el = document.getElementById('checkout-error');
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    } else {
        alert(msg);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Si no hay nada en el carrito, mandar a inicio
    if (cart.length === 0) {
        window.location.href = 'index.html';
        return;
    }

    const usuario = getUsuarioActual();
    if (!usuario) {
        alert("Debes iniciar sesión para finalizar el pedido.");
        window.location.href = 'index.html';
        return;
    }

    const correoInput = document.getElementById('correo');
    if (correoInput && usuario.email) {
        correoInput.value = usuario.email;
        correoInput.readOnly = true;
    }

    // Calcular el resumen del pedido
    const summaryContainer = document.getElementById('checkout-summary');
    let total = 0;
    cart.forEach(item => {
        total += item.precio * item.cantidad;
        const div = document.createElement('div');
        div.className = 'checkout-summary-item';
        div.innerHTML = `<span>${item.cantidad}x ${item.nombre}</span> <span>${(item.precio * item.cantidad).toLocaleString('es-ES')}€</span>`;
        if (summaryContainer) summaryContainer.appendChild(div);
    });

    if (summaryContainer) {
        const totalDiv = document.createElement('div');
        totalDiv.className = 'checkout-total';
        totalDiv.innerHTML = `<span>TOTAL:</span> <span>${total.toLocaleString('es-ES')}€</span>`;
        summaryContainer.appendChild(totalDiv);
    }

    const btnApplyCoupon = document.getElementById('apply-coupon');
    if (btnApplyCoupon) {
        btnApplyCoupon.addEventListener('click', () => {
            const code = document.getElementById('coupon-code')?.value.trim();
            const msgEl = document.getElementById('coupon-message');
            if (!code) {
                msgEl.textContent = 'Por favor, introduce un código.';
                msgEl.style.color = '#e74c3c';
            } else if (code.toUpperCase() === 'VAPER10') {
                msgEl.textContent = 'Cupón simulado correctamente (10% Dto).';
                msgEl.style.color = '#27ae60';
            } else {
                msgEl.textContent = 'Cupón no válido.';
                msgEl.style.color = '#e74c3c';
            }
        });
    }

    const checkoutForm = document.getElementById('form-checkout') || document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Recoger campos (algunos inputs tienen id genérico, intentar varios ids según el HTML provisto)
            const getVal = (id) => {
                const el = document.getElementById(id);
                return el ? el.value.trim() : "";
            };

            const dni = getVal('dni');
            const portal = getVal('portal');
            const piso = getVal('piso');
            const puerta = getVal('puerta');
            
            // Usar 'chk-calle' o 'direccion'
            let direccion = getVal('chk-calle') || getVal('direccion');
            if (portal) direccion += `, Portal ${portal}`;
            if (piso) direccion += `, Piso ${piso}`;
            if (puerta) direccion += `, Puerta ${puerta}`;

            const cp = getVal('chk-cp') || getVal('cp');
            const ciudad = getVal('chk-ciudad') || getVal('ciudad');
            const pais = getVal('chk-pais') || 'España'; 

            // Leer tarjeta correctamente
            const tarjetaCredito = getVal('tarjeta-numero').replace(/\s+/g, '');
            const tarjetaCaducidad = getVal('tarjeta-caducidad');
            const cvv = getVal('tarjeta-cvv');

            // Validaciones sencillas en frontend
            if(!dni || !direccion || !cp || !ciudad) {
                mostrarErrorCheckout('Rellena todos los campos de direcciones y DNI.');
                return;
            }
            if(!tarjetaCredito || !tarjetaCaducidad || !cvv) {
                mostrarErrorCheckout('Rellena los datos de la tarjeta.');
                return;
            }

            const dto = {
                idUsuario: usuario.idUsuario,
                idDireccion: 1, // Fix temporal si no hay seleccion de direcciones
                nombreReceptor: usuario.nombre,
                direccionCompleta: direccion,
                ciudadEnvio: ciudad,
                codigoPostalEnvio: cp,
                paisEnvio: pais,
                dni: dni,
                tarjetaCredito: tarjetaCredito,
                precioTotal: total
            };

            try {
                const res = await fetch(`${API_BASE}/pedidos`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                
                if (res.ok) {
                    const pedidoFinal = await res.json();
                    
                    // Enviar todos los DetallePedido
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
                    
                    // Pasar datos del ID pedido a la otra pág
                    sessionStorage.setItem("last_pedido_id", pedidoFinal.idPedido);
                    window.location.href = 'pago-completado.html';

                } else {
                    const errorMsg = await res.json();
                    mostrarErrorCheckout(errorMsg.mensaje || 'Error al validar datos en el servidor.');
                }
            } catch (err) {
                console.error(err);
                mostrarErrorCheckout('Error de conexión con el backend.');
            }
        });
    }
});
