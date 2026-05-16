import { getUsuarioActual, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';
import { mostrarMensaje } from './ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    const usuario = getUsuarioActual();
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    const container = document.getElementById('invoice-content');
    if (!container) return;

    // Obtener ID de la URL
    const params = new URLSearchParams(window.location.search);
    const idPedido = params.get('id');

    if (!idPedido) {
        container.innerHTML = '<p class="form-error">No se ha especificado un ID de pedido.</p>';
        return;
    }

    try {
        container.innerHTML = '<p>Cargando detalles del pedido...</p>';
        const resp = await fetchWithAuth(`${API_BASE}/pedidos/${idPedido}`);

        if (!resp.ok) {
            if (resp.status === 404) {
                throw new Error("Pedido no encontrado.");
            }
            throw new Error(`Error en servidor (${resp.status})`);
        }

        const pedido = await resp.json();

        // Validar que el pedido pertenezca al usuario (opcional: backend should validate)
        if (pedido.usuario && pedido.usuario.idUsuario !== usuario.idUsuario) {
            throw new Error("No tienes permisos para ver este pedido.");
        }

        // Renderizar Detalle
        const fechaStr = pedido.fechaPedido ? new Date(pedido.fechaPedido).toLocaleString('es-ES') : 'N/A';
        const totalStr = pedido.precioTotal ? pedido.precioTotal.toLocaleString('es-ES') : '0,00';

        // Direcciones
        const dirEnvio = pedido.direccion || {};
        let strEnvio = dirEnvio.calle ? `${dirEnvio.calle}, ${dirEnvio.ciudad} (${dirEnvio.codigoPostal})` : 'No especificada';

        const dirFactura = pedido.direccionFacturacion || dirEnvio;
        let strFactura = dirFactura.calle ? `${dirFactura.calle}, ${dirFactura.ciudad} (${dirFactura.codigoPostal})` : 'Misma que el envío';

        let html = `
            <div class="invoice-box">
                <div class="invoice-header">
                    <div>
                        <h2 style="margin:0; color:#3498db;">Pedido #${pedido.idPedido}</h2>
                        <p style="margin:5px 0 0 0; color:#7f8c8d;">Fecha: ${fechaStr}</p>
                        <p style="margin:5px 0 0 0; color:#7f8c8d;">Estado Envío: <strong>${pedido.estadoEnvio || 'PENDIENTE'}</strong></p>
                        <p style="margin:5px 0 0 0; color:#7f8c8d;">Estado Pago: <strong>${pedido.estadoPago || 'PENDIENTE'}</strong></p>
                    </div>
                    <div>
                        <button class="btn-primary" id="btn-descargar-factura" data-id="${pedido.idPedido}" style="font-size: 0.9rem;">📄 Descargar Factura</button>
                    </div>
                </div>

                <div style="display:flex; gap: 20px; flex-wrap:wrap;">
                    <div class="buyer-details" style="flex:1; min-width: 250px;">
                        <h3>Detalles de Envío</h3>
                        <p><strong>Receptor:</strong> ${pedido.nombreReceptor || usuario.nombre}</p>
                        <p><strong>Dirección:</strong> ${strEnvio}</p>
                        <p><strong>Teléfono:</strong> ${pedido.telefonoContacto || 'No especificado'}</p>
                    </div>
                    <div class="buyer-details" style="flex:1; min-width: 250px;">
                        <h3>Detalles de Facturación</h3>
                        <p><strong>DNI/NIE:</strong> ${pedido.dni || 'No especificado'}</p>
                        <p><strong>Dirección:</strong> ${strFactura}</p>
                    </div>
                </div>

                <table class="invoice-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th class="text-center">Cant.</th>
                            <th class="text-right">Precio Unit.</th>
                            <th class="text-right">Subtotal</th>
                            <th class="text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        const detalles = pedido.detalles || [];
        if (detalles.length === 0) {
            html += `<tr><td colspan="5" class="text-center">No hay productos en este pedido</td></tr>`;
        } else {
            detalles.forEach(d => {
                const prod = d.producto || {};
                const subtotal = d.cantidad * (d.precioUnitarioFijo || 0);
                html += `
                    <tr>
                        <td>${prod.nombre || ('Producto #' + (prod.idProducto || 'N/A'))}</td>
                        <td class="text-center">${d.cantidad}</td>
                        <td class="text-right">${d.precioUnitarioFijo?.toLocaleString('es-ES')}€</td>
                        <td class="text-right">${subtotal.toLocaleString('es-ES')}€</td>
                        <td class="text-center">
                            <a href="mailto:vapermcf@gmail.com"><button class="btn-primary" style="font-size: 0.8rem; padding: 5px 10px; margin-right: 5px; background: #e67e22;">Devolución</button></a>
                            <a href="mailto:vapermcf@gmail.com"><button class="btn-primary" style="font-size: 0.8rem; padding: 5px 10px; background: #9b59b6;">Garantía</button></a>
                        </td>
                </tr>
            `;
            });
        }

        html += `
                    </tbody>
                </table>

                <div class="invoice-total">
                    TOTAL ABONADO: <span>${totalStr}€</span>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Añadir comportamiento al botón de descargar factura
        const btnFactura = document.getElementById('btn-descargar-factura');
        if (btnFactura) {
            btnFactura.addEventListener('click', async (e) => {
                const id = btnFactura.getAttribute('data-id');
                const prevTxt = btnFactura.textContent;
                btnFactura.textContent = "Generando PDF...";
                btnFactura.disabled = true;

                try {
                    const r = await fetchWithAuth(`${API_BASE}/pedidos/${id}/factura`);
                    if (r.ok) {
                        const blob = await r.blob();
                        const blobUrl = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = blobUrl;
                        a.download = `factura_${id}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(blobUrl);
                    } else {
                        mostrarMensaje('Error al descargar la factura.', 'error');
                    }
                } catch (error) {
                    mostrarMensaje('Error conectando al servidor.', 'error');
                } finally {
                    btnFactura.textContent = prevTxt;
                    btnFactura.disabled = false;
                }
            });
        }

        // --- Seguimiento de Envío ---
        if (pedido.estadoEnvio !== 'ENTREGADO') {
            const timerId = setInterval(async () => {
                try {
                    const updateResp = await fetchWithAuth(`${API_BASE}/pedidos/${idPedido}/avanzar-estado-envio`, {
                        method: 'PUT'
                    });
                    if (updateResp.ok) {
                        const updatedPedido = await updateResp.json();
                        if (updatedPedido.estadoEnvio === 'ENTREGADO') {
                            clearInterval(timerId);
                        }
                        // Refresh the page to show new state
                        window.location.reload();
                    }
                } catch (e) {
                    console.error('Error actualizando estado de envío', e);
                }
            }, 10000);
        }

    } catch (err) {
        console.error(err);
        container.innerHTML = `<p class="form-error">Error: ${err.message}</p>`;
    }

});
