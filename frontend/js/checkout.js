import { API_BASE } from './config.js';
import { getUsuarioActual, fetchWithAuth, refrescarUsuario } from './auth.js';
import { cart, guardarCarrito, actualizarCarritoUI } from './cart.js';
import { mostrarMensaje, validarCaducidad, validarEmail } from './ui.js';

function mostrarErrorCheckout(msg) {
    const el = document.getElementById('checkout-error');
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    } else {
        mostrarMensaje(msg, 'error');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // Si no hay nada en el carrito, mandar a inicio
    if (cart.length === 0) {
        window.location.href = 'index.html';
        return;
    }

    let usuario = getUsuarioActual();
    if (!usuario) {
        mostrarMensaje("Debes iniciar sesión para finalizar el pedido.", 'error');
        setTimeout(() => window.location.href = 'index.html', 1500);
        return;
    }

    // Refrescar usuario para tener los datos más recientes (como el nombreReal o DNI guardado)
    const uRefresh = await refrescarUsuario();
    if (uRefresh) usuario = uRefresh;

    const correoInput = document.getElementById('correo');
    if (correoInput && usuario.email) {
        correoInput.value = usuario.email;
        correoInput.readOnly = true;
    }

    const telefonoInput = document.getElementById('telefono');
    if (telefonoInput && usuario.telefono) {
        let t = usuario.telefono;
        if (t.startsWith('+34 ')) t = t.substring(4);
        else if (t.startsWith('+34')) t = t.substring(3);
        telefonoInput.value = t;
    }

    const dniInput = document.getElementById('dni');
    if (dniInput && usuario.dni) {
        dniInput.value = usuario.dni;
    }

    const nombreInput = document.getElementById('nombre');
    if (nombreInput) {
        const nr = usuario.nombreReal || '';
        const ap = usuario.apellidos || '';
        nombreInput.value = (nr + (nr && ap ? ' ' : '') + ap).trim();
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

    // Toggle Billing Address
    const chkFacturacion = document.getElementById('misma-facturacion');
    const seccionFacturacion = document.getElementById('facturacion-section');
    if (chkFacturacion && seccionFacturacion) {
        chkFacturacion.addEventListener('change', () => {
            seccionFacturacion.style.display = chkFacturacion.checked ? 'none' : 'block';
        });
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
                msgEl.textContent = 'Cupón válido (10% Dto). Se reflejará en el total.';
                msgEl.style.color = '#27ae60';
                const checkoutForm = document.getElementById('form-checkout') || document.getElementById('checkout-form');
                if (checkoutForm) checkoutForm.dataset.cupon = 'VAPER10';
            } else {
                msgEl.textContent = 'Cupón no válido.';
                msgEl.style.color = '#e74c3c';
            }
        });
    }

    const inputCaducidad = document.getElementById('tarjeta-caducidad');
    if (inputCaducidad) {
        inputCaducidad.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 2) {
                val = val.substring(0, 2) + '/' + val.substring(2, 4);
            }
            e.target.value = val;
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
            const nombreForm = getVal('nombre');

            // Leer tarjeta correctamente
            const tarjetaCredito = getVal('tarjeta-numero').replace(/\s+/g, '');
            const tarjetaCaducidad = getVal('tarjeta-caducidad');
            const cvv = getVal('tarjeta-cvv');

            // Leer Facturación
            const isMismaFacturacion = document.getElementById('misma-facturacion')?.checked ?? true;
            let dirFact = direccion;
            let cpFact = cp;
            let ciudadFact = ciudad;
            if (!isMismaFacturacion) {
                dirFact = getVal('direccion-fact');
                cpFact = getVal('cp-fact');
                ciudadFact = getVal('ciudad-fact');
                if (!dirFact || !cpFact || !ciudadFact) {
                    mostrarErrorCheckout('Rellena todos los campos de la dirección de facturación.');
                    return;
                }
            }

            // Validaciones sencillas en frontend
            const telInput = getVal('telefono');
            const prefijoTelefono = getVal('prefijo-telefono') || '+34';
            const telefonoContacto = telInput ? (prefijoTelefono + " " + telInput) : null;
            const correoVal = getVal('correo');

            if (!dni || !direccion || !cp || !ciudad || !telInput || !correoVal) {
                mostrarErrorCheckout('Rellena todos los campos obligatorios, incluyendo direcciones, DNI, correo y teléfono.');
                return;
            }
            if (!validarEmail(correoVal)) {
                mostrarErrorCheckout('El correo electrónico introducido no es válido.');
                return;
            }
            if (!tarjetaCredito || !tarjetaCaducidad || !cvv) {
                mostrarErrorCheckout('Rellena los datos de la tarjeta.');
                return;
            }
            if (!validarCaducidad(tarjetaCaducidad)) {
                mostrarErrorCheckout('La fecha de caducidad no es válida o la tarjeta está caducada.');
                return;
            }

            const dto = {
                idUsuario: usuario.idUsuario,
                idDireccion: 0, // Se usara 0 como señal temporal
                nombreReceptor: nombreForm || (usuario.nombreReal ? usuario.nombreReal + (usuario.apellidos ? ' ' + usuario.apellidos : '') : ''), // Sin fallback a username
                direccionCompleta: direccion,
                ciudadEnvio: ciudad,
                codigoPostalEnvio: cp,
                paisEnvio: pais,
                dni: dni,
                telefonoContacto: telefonoContacto,
                tarjetaCredito: tarjetaCredito,
                precioTotal: total,

                // Campos de facturación inventados para nuestra nueva lógica (se usarán en el DTO/backend)
                mismaDireccionFacturacion: isMismaFacturacion,
                direccionCompletaFacturacion: dirFact,
                ciudadFacturacion: ciudadFact,
                codigoPostalFacturacion: cpFact,
                paisFacturacion: 'España',
                
                guardarTarjeta: document.getElementById('chk-guardar-tarjeta')?.checked || false,
                cupon: checkoutForm.dataset.cupon || null
            };
            
            if (dto.cupon === 'VAPER10') {
                dto.precioOriginal = dto.precioTotal;
                dto.precioTotal = dto.precioTotal * 0.9;
            }

            // Guardamos en sesión y vamos a resumen-compra
            sessionStorage.setItem('vapermcf_checkout_data', JSON.stringify(dto));
            window.location.href = 'resumen-compra.html';
        });
    }
});
