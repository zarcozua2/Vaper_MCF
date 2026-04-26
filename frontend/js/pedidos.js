import { getUsuarioActual, cerrarSesion, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';

document.addEventListener('DOMContentLoaded', async () => {
    const usuario = getUsuarioActual();
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Configurar logout de la sidebar
    const btnLogout = document.getElementById('btn-sidebar-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            cerrarSesion();
        });
    }

    const listaPedidos = document.getElementById('pedidos-list');
    if (!listaPedidos) return;

    try {
        // Cargar usuario para sacar sus pedidos
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${usuario.idUsuario}`);
        if (!res.ok) throw new Error('Error recuperando perfil');
        const userDto = await res.json();
        const pedidos = userDto.pedidos || [];

        if (pedidos.length === 0) {
            listaPedidos.innerHTML = '<p>No has realizado ningún pedido todavía.</p><a href="index.html" class="btn-primary" style="display:inline-block; margin-top:15px; text-decoration:none;">Ver Catálogo</a>';
            return;
        }

        let html = '';
        pedidos.forEach(pedido => {
            html += `
                <div style="border:1px solid #ddd; padding:15px; border-radius:8px; margin-bottom:15px; background:#fff; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h3 style="margin-bottom:10px;">Pedido #${pedido.idPedido || '---'}</h3>
                        <p style="margin-bottom:5px;"><strong>Fecha:</strong> ${pedido.fechaPedido ? new Date(pedido.fechaPedido).toLocaleDateString('es-ES') : 'N/A'}</p>
                        <p style="margin-bottom:5px;"><strong>Total:</strong> ${pedido.precioTotal?.toLocaleString('es-ES')}€</p>
                        <p style="margin-bottom:5px;"><strong>Envío:</strong> ${pedido.estadoEnvio || 'PROCESANDO'}</p>
                        <p style="color: ${pedido.estadoPago === 'PAGADO' ? 'green' : 'orange'}; font-weight:bold;">Pago: ${pedido.estadoPago || 'PENDIENTE'}</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <a href="detalle-pedidos.html?id=${pedido.idPedido}" class="btn-primary" style="text-decoration:none; background-color: #34495e;">Ver Detalle</a>
                        <button class="btn-primary btn-descargar-factura" data-id="${pedido.idPedido}" style="text-decoration:none;">📄 Descargar Factura PDF</button>
                    </div>
                </div>
            `;
        });
        listaPedidos.innerHTML = html;

        // Añadir listeners para los botones de factura
        const botonesFactura = listaPedidos.querySelectorAll('.btn-descargar-factura');
        botonesFactura.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const id = btn.getAttribute('data-id');
                const textoOriginal = btn.textContent;
                btn.textContent = "Generando PDF...";
                btn.disabled = true;

                try {
                    const resp = await fetchWithAuth(`${API_BASE}/pedidos/${id}/factura`);
                    if (resp.ok) {
                        const blob = await resp.blob();
                        const blobUrl = URL.createObjectURL(blob);
                        // Crear elemento a (invisible) para forzar descarga
                        const a = document.createElement('a');
                        a.href = blobUrl;
                        a.download = `factura_${id}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(blobUrl);
                    } else {
                        alert('Error al descargar la factura: ' + (await resp.text()));
                    }
                } catch (error) {
                    console.error('[Factura] Error descargando factura:', error);
                    alert('No se pudo conectar con el servidor.');
                } finally {
                    btn.textContent = textoOriginal;
                    btn.disabled = false;
                }
            });
        });

    } catch (error) {
        console.error('[VaperMCF] Error cargando pedidos:', error);
        listaPedidos.innerHTML = '<p style="color:red;">Ocurrió un error al cargar tus pedidos. Por favor, inténtalo de nuevo más tarde.</p>';
    }
});
