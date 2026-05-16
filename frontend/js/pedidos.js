import { getUsuarioActual, cerrarSesion, fetchWithAuth } from './auth.js';
import { API_BASE } from './config.js';
import { mostrarMensaje } from './ui.js';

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

    let todosLosPedidos = [];
    let pedidosFiltrados = [];
    let pedidosMostrados = 0;
    const ITEMS_POR_PAGINA = 4;

    function renderBtnCargarMas() {
        const btnExistente = document.getElementById('btn-cargar-mas-pedidos');
        if (btnExistente) btnExistente.remove();

        if (pedidosMostrados >= pedidosFiltrados.length) return;

        const btn = document.createElement('div');
        btn.id = 'btn-cargar-mas-pedidos';
        btn.style.cssText = 'text-align:center; margin-top: 20px;';
        btn.innerHTML = `<button class="btn-primary" style="padding: 10px 30px; font-weight: 600;">Cargar más</button>`;
        btn.querySelector('button').addEventListener('click', cargarMas);
        listaPedidos.appendChild(btn);
    }

    function crearHtmlPedido(pedido) {
        return `
            <div style="border:1px solid #ddd; padding:15px; border-radius:8px; margin-bottom:15px; background:#fff; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                    <h3 style="margin-bottom:10px;">Pedido #${pedido.idPedido || '---'}</h3>
                    <p style="margin-bottom:5px;"><strong>Fecha:</strong> ${pedido.fechaPedido ? new Date(pedido.fechaPedido).toLocaleDateString('es-ES') : 'N/A'}</p>
                    <p style="margin-bottom:5px;"><strong>Total:</strong> ${pedido.precioTotal?.toLocaleString('es-ES')}€</p>
                    <p style="margin-bottom:5px;"><strong>Envío:</strong> ${pedido.estadoEnvio || 'PROCESANDO'}</p>
                    <p style="color: ${pedido.estadoPago === 'PAGADO' ? 'green' : 'orange'}; font-weight:bold;">Pago: ${pedido.estadoPago || 'PENDIENTE'}</p>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap:wrap;">
                    <a href="detalle-pedidos.html?id=${pedido.idPedido}" class="btn-primary" style="text-decoration:none; background-color: #34495e;">Ver Detalle</a>
                    <button class="btn-primary btn-descargar-factura" data-id="${pedido.idPedido}" style="text-decoration:none;">📄 Descargar Factura PDF</button>
                </div>
            </div>
        `;
    }

    function asignarEventosFacturas() {
        const botonesFactura = listaPedidos.querySelectorAll('.btn-descargar-factura:not(.listener-added)');
        botonesFactura.forEach(btn => {
            btn.classList.add('listener-added');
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
                        const a = document.createElement('a');
                        a.href = blobUrl;
                        a.download = `factura_${id}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(blobUrl);
                    } else {
                        mostrarMensaje('Error al descargar la factura: ' + (await resp.text()), 'error');
                    }
                } catch (error) {
                    console.error('[Factura] Error descargando factura:', error);
                    mostrarMensaje('No se pudo conectar con el servidor.', 'error');
                } finally {
                    btn.textContent = textoOriginal;
                    btn.disabled = false;
                }
            });
        });
    }

    function cargarMas() {
        const btnExistente = document.getElementById('btn-cargar-mas-pedidos');
        if (btnExistente) btnExistente.remove();

        const lote = pedidosFiltrados.slice(pedidosMostrados, pedidosMostrados + ITEMS_POR_PAGINA);
        let tempDiv = document.createElement('div');
        lote.forEach(pedido => {
            tempDiv.innerHTML += crearHtmlPedido(pedido);
        });

        while (tempDiv.firstChild) {
            listaPedidos.appendChild(tempDiv.firstChild);
        }

        pedidosMostrados += lote.length;
        asignarEventosFacturas();
        renderBtnCargarMas();
    }

    function renderListaPedidos() {
        listaPedidos.innerHTML = '';
        pedidosMostrados = 0;

        if (pedidosFiltrados.length === 0) {
            listaPedidos.innerHTML = '<p>No se encontraron pedidos con esos criterios.</p><a href="index.html" class="btn-primary" style="display:inline-block; margin-top:15px; text-decoration:none;">Ver Catálogo</a>';
            return;
        }

        const lote = pedidosFiltrados.slice(0, ITEMS_POR_PAGINA);
        lote.forEach(pedido => {
            listaPedidos.innerHTML += crearHtmlPedido(pedido);
        });

        pedidosMostrados = lote.length;
        asignarEventosFacturas();
        renderBtnCargarMas();
    }

    try {
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${usuario.idUsuario}`);
        if (!res.ok) throw new Error('Error recuperando perfil');
        const userDto = await res.json();

        // Convert dates to timestamps for sorting/filtering easily
        todosLosPedidos = (userDto.pedidos || []).map(p => {
            p._fechaTs = p.fechaPedido ? new Date(p.fechaPedido).getTime() : 0;
            return p;
        }).sort((a, b) => b._fechaTs - a._fechaTs); // Orden más reciente primero

        pedidosFiltrados = [...todosLosPedidos];
        renderListaPedidos();

        // Configurar filtros de fecha
        const btnBuscarFechas = document.getElementById('btn-buscar-fechas');
        const btnResetFechas = document.getElementById('btn-reset-fechas');

        if (btnBuscarFechas && btnResetFechas) {
            btnBuscarFechas.addEventListener('click', () => {
                const fInicioStr = document.getElementById('fecha-inicio').value;
                const fFinStr = document.getElementById('fecha-fin').value;

                if (!fInicioStr && !fFinStr) return;

                const tInicio = fInicioStr ? new Date(fInicioStr).setHours(0, 0, 0, 0) : 0;
                const tFin = fFinStr ? new Date(fFinStr).setHours(23, 59, 59, 999) : Infinity;

                pedidosFiltrados = todosLosPedidos.filter(p => {
                    return p._fechaTs >= tInicio && p._fechaTs <= tFin;
                });
                renderListaPedidos();
            });

            btnResetFechas.addEventListener('click', () => {
                document.getElementById('fecha-inicio').value = '';
                document.getElementById('fecha-fin').value = '';
                pedidosFiltrados = [...todosLosPedidos];
                renderListaPedidos();
            });
        }

    } catch (error) {
        console.error('[VaperMCF] Error cargando pedidos:', error);
        listaPedidos.innerHTML = '<p style="color:red;">Ocurrió un error al cargar tus pedidos. Por favor, inténtalo de nuevo más tarde.</p>';
    }
});
