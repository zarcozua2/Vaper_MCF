import { getUsuarioActual, cerrarSesion, fetchWithAuth } from './auth.js';
import { toggleWishlist } from './wishlist.js';

// ========================
// NAVEGACIÓN ENTRE SECCIONES
// ========================
const navLinks = document.querySelectorAll('.account-nav .nav-link[data-target]');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        const targetId = link.getAttribute('data-target');
        document.querySelectorAll('.profile-section').forEach(sec => {
            sec.style.display = 'none';
            sec.classList.remove('active');
        });
        const activeSection = document.getElementById(targetId);
        if (activeSection) {
            activeSection.style.display = 'block';
            activeSection.classList.add('active');
        }
        const sectionTitle = document.getElementById('section-title');
        if (sectionTitle) sectionTitle.textContent = link.getAttribute('data-title') || link.textContent.trim().substring(2);
    });
});

// Seleccionar la pestaña activa inicial en base al parámetro ?tab=X
const urlParams = new URLSearchParams(window.location.search);
const tabParam = urlParams.get('tab');
if (tabParam) {
    const targetLink = document.querySelector(`.account-nav .nav-link[data-target="section-${tabParam}"]`);
    if (targetLink) {
        setTimeout(() => targetLink.click(), 50); // Mínimo retardo para asegurar que el DOM esté listo
    }
}

// ========================
// CARGA DE DATOS INICIALES
// ========================
const usuario = getUsuarioActual();
let currentUserId = null;
let API_BASE_URL = null;

async function cargarDatosUsuario() {
    if (!usuario) return;
    const { API_BASE } = await import('./config.js');
    API_BASE_URL = API_BASE;

    try {
        const res = await fetchWithAuth(`${API_BASE}/usuarios/${usuario.idUsuario}`);
        if (!res.ok) return;
        const u = await res.json();
        currentUserId = u.idUsuario;

        // Perfil
        const inputNombre = document.getElementById('user-nombre');
        const inputFecha = document.getElementById('user-fecha-creacion');
        if (inputNombre) inputNombre.value = u.nombre || '';
        if (inputFecha && u.fechaCreacion) inputFecha.value = new Date(u.fechaCreacion).toLocaleDateString('es-ES');

        // Seguridad
        const secEmail = document.getElementById('sec-email');
        const secNombreReal = document.getElementById('sec-nombre-real');
        const secTelefono = document.getElementById('sec-telefono');
        const secApellidos = document.getElementById('sec-apellidos');
        const secDni = document.getElementById('sec-dni');
        if (secEmail) secEmail.value = u.email || '';
        if (secNombreReal) secNombreReal.value = u.nombreReal || '';
        if (secTelefono) {
            let t = u.telefono || '';
            if (t.startsWith('+34 ')) t = t.substring(4);
            else if (t.startsWith('+34')) t = t.substring(3);
            secTelefono.value = t;
        }
        if (secApellidos) secApellidos.value = u.apellidos || '';
        if (secDni) secDni.value = u.dni || '';

        // Pago - mostrar tarjeta enmascarada
        const pagoTarjeta = document.getElementById('pago-tarjeta');
        if (pagoTarjeta) {
            const t = u.tarjetaCredito || '';
            pagoTarjeta.value = t.length >= 4 ? '**** **** **** ' + t.slice(-4) : t;
            pagoTarjeta.dataset.real = t; // store real value for editing
        }

        // Direcciones
        if (u.direcciones && u.direcciones.length > 0) {
            const envio = u.direcciones.find(d => d.tipo === 'ENVIO') || u.direcciones[0];
            const fact = u.direcciones.find(d => d.tipo === 'FACTURACION') || u.direcciones[1];
            if (envio) {
                const ec = document.getElementById('dir-envio-calle');
                const eciu = document.getElementById('dir-envio-ciudad');
                const ecp = document.getElementById('dir-envio-cp');
                if (ec) ec.value = envio.calle || '';
                if (eciu) eciu.value = envio.ciudad || '';
                if (ecp) ecp.value = envio.codigoPostal || '';
            }
            if (fact) {
                const fc = document.getElementById('dir-fact-calle');
                const fciu = document.getElementById('dir-fact-ciudad');
                const fcp = document.getElementById('dir-fact-cp');
                if (fc) fc.value = fact.calle || '';
                if (fciu) fciu.value = fact.ciudad || '';
                if (fcp) fcp.value = fact.codigoPostal || '';
            }
        }
        // Pedidos
        if (u.pedidos) {
            todosLosPedidos = u.pedidos.map(p => {
                p._fechaTs = p.fechaPedido ? new Date(p.fechaPedido).getTime() : 0;
                return p;
            }).sort((a, b) => b._fechaTs - a._fechaTs);
            pedidosFiltrados = [...todosLosPedidos];
            renderListaPedidos();
        } else {
            todosLosPedidos = [];
            pedidosFiltrados = [];
            renderListaPedidos();
        }

        // Wishlist
        if (u.listaDeseados && u.listaDeseados.detalles) {
            todosLosDeseos = u.listaDeseados.detalles.map(d => ({
                ...d.producto,
                _fechaAgregadoTs: d.fechaAgregado ? new Date(d.fechaAgregado).getTime() : 0
            })).sort((a, b) => b._fechaAgregadoTs - a._fechaAgregadoTs);
            deseosFiltrados = [...todosLosDeseos];
            renderWishlistGrid();
        } else {
            todosLosDeseos = [];
            deseosFiltrados = [];
            renderWishlistGrid();
        }

    } catch (e) { console.error('Error cargando datos de usuario:', e); }
}
cargarDatosUsuario();

// ========================
// SECCIÓN: PERFIL (solo nombre)
// ========================
const btnEditPerfil = document.getElementById('btn-edit-perfil');
const btnCancelPerfil = document.getElementById('btn-cancel-perfil');
if (btnEditPerfil) {
    let modoPerfilEdicion = false;
    const inputsPeril = document.querySelectorAll('#section-perfil input:not([type="file"]):not(.readonly-field)');
    const photoContainer = document.getElementById('photo-edit-container');
    const fileUpload = document.getElementById('file-upload');
    const avatarPreview = document.getElementById('avatar-preview');

    function toggleEditPerfil(modo) {
        modoPerfilEdicion = modo;
        inputsPeril.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        if (photoContainer) photoContainer.style.display = modo ? 'block' : 'none';
        btnEditPerfil.textContent = modo ? 'Guardar Nombre' : 'Editar Nombre';
        btnEditPerfil.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelPerfil) btnCancelPerfil.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelPerfil) {
        btnCancelPerfil.addEventListener('click', () => {
            toggleEditPerfil(false);
            cargarDatosUsuario();
        });
    }

    btnEditPerfil.addEventListener('click', async () => {
        if (modoPerfilEdicion) {
            const nombre = document.getElementById('user-nombre')?.value?.trim();
            if (!nombre) { alert('El nombre no puede estar vacío.'); return; }
            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nombre })
                });
                if (resp.ok) {
                    alert('Nombre actualizado correctamente.');
                } else {
                    alert('Error al actualizar el nombre.');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPerfil(!modoPerfilEdicion);
    });

    if (fileUpload && avatarPreview) {
        fileUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    avatarPreview.style.backgroundImage = `url('${ev.target.result}')`;
                    avatarPreview.style.backgroundSize = 'cover';
                    avatarPreview.textContent = '';
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
}

// ========================
// SECCIÓN: SEGURIDAD (email, teléfono, contraseña)
// ========================
const btnEditSeguridad = document.getElementById('btn-edit-seguridad');
const btnCancelSeguridad = document.getElementById('btn-cancel-seguridad');
if (btnEditSeguridad) {
    let modoSeguridadEdicion = false;
    const inputsSeguridad = ['sec-email', 'sec-nombre-real', 'sec-apellidos', 'sec-dni', 'sec-telefono', 'sec-pass-nueva', 'sec-pass-confirmar']
        .map(id => document.getElementById(id)).filter(Boolean);

    function toggleEditSeguridad(modo) {
        modoSeguridadEdicion = modo;
        inputsSeguridad.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        btnEditSeguridad.textContent = modo ? 'Guardar Seguridad' : 'Editar Seguridad';
        btnEditSeguridad.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelSeguridad) btnCancelSeguridad.style.display = modo ? 'inline-block' : 'none';
        const msg = document.getElementById('seguridad-msg');
        if (msg && modo) msg.style.display = 'none'; // ocultar mensaje al editar
    }

    if (btnCancelSeguridad) {
        btnCancelSeguridad.addEventListener('click', () => {
            toggleEditSeguridad(false);
            cargarDatosUsuario();
            document.getElementById('sec-pass-nueva').value = '';
            document.getElementById('sec-pass-confirmar').value = '';
        });
    }

    btnEditSeguridad.addEventListener('click', async () => {
        if (modoSeguridadEdicion) {
            const email = document.getElementById('sec-email')?.value?.trim();
            const telRaw = document.getElementById('sec-telefono')?.value?.trim();
            const passNueva = document.getElementById('sec-pass-nueva')?.value;
            const passConfirmar = document.getElementById('sec-pass-confirmar')?.value;

            if (passNueva && passNueva !== passConfirmar) {
                alert('Las contraseñas nuevas no coinciden.');
                return;
            }

            const dto = {};
            if (email) dto.email = email;
            if (telRaw) dto.telefono = '+34 ' + telRaw;
            if (passNueva) dto.contrasenia = passNueva;
            const nombreReal = document.getElementById('sec-nombre-real')?.value?.trim();
            const apellidos = document.getElementById('sec-apellidos')?.value?.trim();
            const dni = document.getElementById('sec-dni')?.value?.trim();
            if (nombreReal !== undefined) dto.nombreReal = nombreReal;
            if (apellidos !== undefined) dto.apellidos = apellidos;
            if (dni !== undefined) dto.dni = dni;

            if (Object.keys(dto).length === 0) {
                toggleEditSeguridad(false);
                return;
            }

            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                const msg = document.getElementById('seguridad-msg');
                if (resp.ok) {
                    if (msg) { msg.textContent = '✅ Datos guardados correctamente.'; msg.style.display = 'block'; msg.style.color = 'green'; }
                } else {
                    if (msg) { msg.textContent = '❌ Error al guardar.'; msg.style.display = 'block'; msg.style.color = 'red'; }
                }
            } catch (e) { console.error(e); }
        }

        toggleEditSeguridad(!modoSeguridadEdicion);
    });
}

// ========================
// SECCIÓN: PAGO (tarjeta)
// ========================
const btnEditPago = document.getElementById('btn-edit-pago');
const btnCancelPago = document.getElementById('btn-cancel-pago');
if (btnEditPago) {
    let modoPagoEdicion = false;
    const pagoTarjetaInput = document.getElementById('pago-tarjeta');

    function toggleEditPago(modo) {
        modoPagoEdicion = modo;
        if (pagoTarjetaInput) {
            if (modo) {
                pagoTarjetaInput.value = pagoTarjetaInput.dataset.real || '';
                pagoTarjetaInput.removeAttribute('readonly');
                pagoTarjetaInput.style.backgroundColor = '#fff';
                pagoTarjetaInput.style.border = '1px solid #3498db';
            } else {
                const real = (pagoTarjetaInput.value || '').replace(/\s+/g, '');
                pagoTarjetaInput.value = real.length >= 4 ? '**** **** **** ' + real.slice(-4) : real;
                pagoTarjetaInput.setAttribute('readonly', true);
                pagoTarjetaInput.style.backgroundColor = '';
                pagoTarjetaInput.style.border = '';
            }
        }
        btnEditPago.textContent = modo ? 'Guardar Pago' : 'Editar Pago';
        btnEditPago.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelPago) btnCancelPago.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelPago) {
        btnCancelPago.addEventListener('click', () => {
            if (pagoTarjetaInput) pagoTarjetaInput.value = pagoTarjetaInput.dataset.real || '';
            toggleEditPago(false);
            cargarDatosUsuario();
        });
    }

    btnEditPago.addEventListener('click', async () => {
        if (modoPagoEdicion) {
            const tarjeta = pagoTarjetaInput?.value?.replace(/\s+/g, '');
            if (!tarjeta) { alert('Introduce el número de tarjeta.'); return; }
            try {
                const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tarjetaCredito: tarjeta })
                });
                if (resp.ok) {
                    alert('Tarjeta actualizada.');
                    if (pagoTarjetaInput && tarjeta.length >= 4) {
                        pagoTarjetaInput.dataset.real = tarjeta;
                    }
                } else {
                    alert('Error al actualizar la tarjeta.');
                }
            } catch (e) { console.error(e); }
        }

        toggleEditPago(!modoPagoEdicion);
    });
}

// ========================
// SECCIÓN: DIRECCIONES
// ========================
const btnEditDirecciones = document.getElementById('btn-edit-direcciones');
const btnCancelDirecciones = document.getElementById('btn-cancel-direcciones');
if (btnEditDirecciones) {
    let modoDirEdicion = false;
    const inputsDir = ['dir-envio-calle', 'dir-envio-ciudad', 'dir-envio-cp', 'dir-fact-calle', 'dir-fact-ciudad', 'dir-fact-cp']
        .map(id => document.getElementById(id)).filter(Boolean);

    function toggleEditDir(modo) {
        modoDirEdicion = modo;
        inputsDir.forEach(input => {
            if (modo) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '';
                input.style.border = '';
            }
        });
        btnEditDirecciones.textContent = modo ? 'Guardar Direcciones' : 'Editar Direcciones';
        btnEditDirecciones.style.backgroundColor = modo ? '#27ae60' : '';
        if (btnCancelDirecciones) btnCancelDirecciones.style.display = modo ? 'inline-block' : 'none';
    }

    if (btnCancelDirecciones) {
        btnCancelDirecciones.addEventListener('click', () => {
            toggleEditDir(false);
            cargarDatosUsuario();
        });
    }

    btnEditDirecciones.addEventListener('click', async () => {
        if (modoDirEdicion) {
            alert('Las direcciones requieren un endpoint de actualización independiente. Funcionalidad en desarrollo.');
        }

        toggleEditDir(!modoDirEdicion);
    });
}

// ========================
// SECCIÓN: OPCIONES DE CUENTA (borrar)
// ========================
const btnDeleteAccount = document.getElementById('btn-delete-account');

const modalDeleteConfirm = document.getElementById('modal-delete-confirm');
const btnModalCancelarDelete = document.getElementById('btn-modal-cancelar-delete');
const btnModalConfirmarDelete = document.getElementById('btn-modal-confirmar-delete');

const modalDeleteVerify = document.getElementById('modal-delete-verify');
const btnModalCancelarVerify = document.getElementById('btn-modal-cancelar-verify');
const btnModalVerificarDelete = document.getElementById('btn-modal-verificar-delete');
const inputDeleteCode = document.getElementById('input-delete-code');

if (btnDeleteAccount) {
    btnDeleteAccount.addEventListener('click', () => {
        if (modalDeleteConfirm) modalDeleteConfirm.style.display = 'flex';
    });
}

if (btnModalCancelarDelete) {
    btnModalCancelarDelete.addEventListener('click', () => {
        modalDeleteConfirm.style.display = 'none';
    });
}

if (btnModalConfirmarDelete) {
    btnModalConfirmarDelete.addEventListener('click', async () => {
        try {
            btnModalConfirmarDelete.disabled = true;
            btnModalConfirmarDelete.textContent = "Solicitando...";
            const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}/solicitar-borrado`, { method: 'POST' });
            
            if (resp.ok) {
                modalDeleteConfirm.style.display = 'none';
                if (modalDeleteVerify) {
                    modalDeleteVerify.style.display = 'flex';
                    if (inputDeleteCode) inputDeleteCode.value = '';
                }
            } else {
                alert('Error al solicitar el código de borrado.');
            }
        } catch (e) {
            console.error(e);
            alert('Error de red al solicitar el código.');
        } finally {
            btnModalConfirmarDelete.disabled = false;
            btnModalConfirmarDelete.textContent = "Sí, quiero eliminarla";
        }
    });
}

if (btnModalCancelarVerify) {
    btnModalCancelarVerify.addEventListener('click', () => {
        modalDeleteVerify.style.display = 'none';
    });
}

if (btnModalVerificarDelete) {
    btnModalVerificarDelete.addEventListener('click', async () => {
        const code = inputDeleteCode?.value?.trim();
        if (!code) {
            alert('Por favor, introduce el código.');
            return;
        }

        try {
            btnModalVerificarDelete.disabled = true;
            btnModalVerificarDelete.textContent = "Verificando...";
            const resp = await fetchWithAuth(`${API_BASE_URL}/usuarios/${currentUserId}?codigo=${code}`, { method: 'DELETE' });
            if (resp.ok || resp.status === 204) {
                alert('Tu cuenta ha sido eliminada con éxito.');
                cerrarSesion();
                window.location.href = 'index.html';
            } else {
                let errText = await resp.text();
                try {
                    const errObj = JSON.parse(errText);
                    errText = errObj.message || errText;
                } catch(e) {}
                alert('Error al borrar la cuenta: ' + errText);
            }
        } catch (e) {
            console.error(e);
            alert('Error de red al verificar el código.');
        } finally {
            btnModalVerificarDelete.disabled = false;
            btnModalVerificarDelete.textContent = "Confirmar Borrado";
        }
    });
}

// ========================
// LOGOUT
// ========================
const btnSidebarLogout = document.getElementById('btn-sidebar-logout');
if (btnSidebarLogout) {
    btnSidebarLogout.addEventListener('click', (e) => {
        e.preventDefault();
        cerrarSesion();
        window.location.href = 'index.html';
    });
}

// ========================
// SECCIÓN: PEDIDOS
// ========================
let todosLosPedidos = [];
let pedidosFiltrados = [];
let pedidosMostrados = 0;
const ITEMS_POR_PAGINA = 4;

function renderBtnCargarMas() {
    const listaPedidos = document.getElementById('pedidos-list');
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
    const listaPedidos = document.getElementById('pedidos-list');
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
                const resp = await fetchWithAuth(`${API_BASE_URL}/pedidos/${id}/factura`);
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
}

function cargarMas() {
    const listaPedidos = document.getElementById('pedidos-list');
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
    const listaPedidos = document.getElementById('pedidos-list');
    if (!listaPedidos) return;
    listaPedidos.innerHTML = '';
    pedidosMostrados = 0;
    if (pedidosFiltrados.length === 0) {
        listaPedidos.innerHTML = '<p>No se encontraron pedidos con esos criterios.</p>';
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

// Filtros Pedidos
const btnBuscarFechas = document.getElementById('btn-buscar-fechas');
const btnResetFechas = document.getElementById('btn-reset-fechas');
if (btnBuscarFechas && btnResetFechas) {
    btnBuscarFechas.addEventListener('click', () => {
        const fInicioStr = document.getElementById('fecha-inicio').value;
        const fFinStr = document.getElementById('fecha-fin').value;
        if (!fInicioStr && !fFinStr) return;
        const tInicio = fInicioStr ? new Date(fInicioStr).setHours(0, 0, 0, 0) : 0;
        const tFin = fFinStr ? new Date(fFinStr).setHours(23, 59, 59, 999) : Infinity;
        pedidosFiltrados = todosLosPedidos.filter(p => p._fechaTs >= tInicio && p._fechaTs <= tFin);
        renderListaPedidos();
    });
    btnResetFechas.addEventListener('click', () => {
        document.getElementById('fecha-inicio').value = '';
        document.getElementById('fecha-fin').value = '';
        pedidosFiltrados = [...todosLosPedidos];
        renderListaPedidos();
    });
}

// ========================
// SECCIÓN: LISTA DE DESEOS
// ========================
let todosLosDeseos = [];
let deseosFiltrados = [];


function renderWishlistGrid() {
    const container = document.getElementById('wishlist-grid');
    if (!container) return;
    container.innerHTML = '';
    
    if (deseosFiltrados.length === 0) {
        container.innerHTML = '<p style="grid-column: 1 / -1; margin-top:20px;">No se encontraron productos en tu lista.</p>';
        return;
    }
    
    deseosFiltrados.forEach(item => {
        const el = document.createElement('div');
        el.className = 'product-card';
        el.style.cssText = 'border: 1px solid #ddd; border-radius: 8px; padding: 15px; text-align: center; position: relative; background: #fff; display: flex; flex-direction: column; justify-content: space-between; height: 100%;';
        el.innerHTML = `
            <span class="btn-delete-wishlist-js" data-id="${item.idProducto}" style="cursor: pointer; position: absolute; top: 10px; right: 10px; font-size: 1.5em; background: rgba(255,255,255,0.8); border-radius: 50%; padding: 5px; line-height: 1;" title="Eliminar de la lista">🗑️</span>
            <img src="${item.imageUrl || 'https://via.placeholder.com/150'}" alt="${item.nombre}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
            <div style="flex-grow: 1; display: flex; flex-direction: column; justify-content: flex-end;">
                <h4 style="margin: 0 0 10px 0; font-size: 1.1em; color: #333;">${item.nombre}</h4>
                <p style="font-weight: bold; color: #c0392b; font-size: 1.2em; margin-bottom: 15px;">${item.precio?.toLocaleString('es-ES')}€</p>
                <div style="display: flex; gap: 5px; flex-direction: column;">
                    <button class="btn-primary btn-add-cart-js" data-id="${item.idProducto}" style="padding: 10px; font-size: 0.9em; width: 100%;">Añadir al carrito</button>
                    <a href="producto.html?id=${item.idProducto}" class="btn-primary" style="padding: 10px; font-size: 0.9em; background-color: #34495e; text-decoration: none; width: 100%; box-sizing: border-box; display: inline-block;">Ver Detalle</a>
                </div>
            </div>
        `;
        
        el.querySelector('.btn-delete-wishlist-js').addEventListener('click', async () => {
             await toggleWishlist(item);
             cargarDatosUsuario();
        });
        
        const btnCart = el.querySelector('.btn-add-cart-js');
        if(btnCart) {
             btnCart.addEventListener('click', async () => {
                 try {
                     const { addProductoAlCarrito } = await import('./cart.js');
                     await addProductoAlCarrito(item.idProducto, 1);
                 } catch(e) {
                     console.error('Error adding to cart from wishlist:', e);
                 }
             });
        }
        
        container.appendChild(el);
    });
}

// Filtros Wishlist
const btnBuscarFechasWish = document.getElementById('btn-buscar-fechas-wish');
const btnResetFechasWish = document.getElementById('btn-reset-fechas-wish');
if (btnBuscarFechasWish && btnResetFechasWish) {
    btnBuscarFechasWish.addEventListener('click', () => {
        const fInicioStr = document.getElementById('fecha-inicio-wish').value;
        const fFinStr = document.getElementById('fecha-fin-wish').value;
        if (!fInicioStr && !fFinStr) return;
        const tInicio = fInicioStr ? new Date(fInicioStr).setHours(0, 0, 0, 0) : 0;
        const tFin = fFinStr ? new Date(fFinStr).setHours(23, 59, 59, 999) : Infinity;
        deseosFiltrados = todosLosDeseos.filter(p => p._fechaAgregadoTs >= tInicio && p._fechaAgregadoTs <= tFin);
        renderWishlistGrid();
    });
    btnResetFechasWish.addEventListener('click', () => {
        document.getElementById('fecha-inicio-wish').value = '';
        document.getElementById('fecha-fin-wish').value = '';
        deseosFiltrados = [...todosLosDeseos];
        renderWishlistGrid();
    });
}
