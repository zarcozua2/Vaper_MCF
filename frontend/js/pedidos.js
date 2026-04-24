import { getUsuarioActual, cerrarSesion } from './auth.js';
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
        // En el futuro, endpoint /api/pedidos/usuario/{id}
        // const response = await fetch(`${API_BASE}/pedidos/usuario/${usuario.idUsuario}`);
        // const pedidos = await response.json();
        
        // Mock de datos mientras tanto
        const pedidos = [];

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
                        <p style="margin-bottom:5px;"><strong>Fecha:</strong> ${pedido.fecha ? new Date(pedido.fecha).toLocaleDateString('es-ES') : 'N/A'}</p>
                        <p style="margin-bottom:5px;"><strong>Total:</strong> ${pedido.precioTotal?.toLocaleString('es-ES')}€</p>
                        <p style="color: ${pedido.estado === 'COMPLETADO' ? 'green' : 'orange'}; font-weight:bold;">${pedido.estado || 'PROCESANDO'}</p>
                    </div>
                    <div>
                        <a href="http://localhost:8080/api/pedidos/${pedido.idPedido}/factura" target="_blank" class="btn-primary" style="text-decoration:none;">📄 Descargar Factura PDF</a>
                    </div>
                </div>
            `;
        });
        listaPedidos.innerHTML = html;

    } catch (error) {
        console.error('[VaperMCF] Error cargando pedidos:', error);
        listaPedidos.innerHTML = '<p style="color:red;">Ocurrió un error al cargar tus pedidos. Por favor, inténtalo de nuevo más tarde.</p>';
    }
});
