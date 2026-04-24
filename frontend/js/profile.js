import { getUsuarioActual, cerrarSesion } from './auth.js';

const btnEditProfile = document.getElementById('btn-edit-profile');
if (btnEditProfile) {
    let modoEdicion = false;

    const inputs = document.querySelectorAll('#user-profile-form input:not([type="file"]):not(.readonly-field)');
    const photoContainer = document.getElementById('photo-edit-container');
    const fileUpload = document.getElementById('file-upload');
    const avatarPreview = document.getElementById('avatar-preview');

    const usuario = getUsuarioActual();
    let currentUserId = null;

    if (usuario) {
        const inputNombre = document.getElementById('user-nombre');
        const inputEmail = document.getElementById('user-email');
        const inputFecha = document.getElementById('user-fecha-creacion');
        const inputTarjeta = document.getElementById('user-tarjeta');
        const inputCalle = document.getElementById('user-calle');
        const inputCiudad = document.getElementById('user-ciudad');
        const inputCp = document.getElementById('user-cp');
        const inputPass = document.getElementById('user-contrasenia');

        // Fetch fresh info
        import('./config.js').then(({API_BASE}) => {
            fetch(`${API_BASE}/usuarios/${usuario.idUsuario}`)
                .then(r => r.json())
                .then(u => {
                    currentUserId = u.idUsuario;
                    if (inputNombre) inputNombre.value = u.nombre || '';
                    if (inputEmail) inputEmail.value = u.email || '';
                    if (inputTarjeta) inputTarjeta.value = u.tarjetaCredito || '';
                    if (inputFecha && u.fechaCreacion) {
                        inputFecha.value = new Date(u.fechaCreacion).toLocaleDateString();
                    }
                    if (u.direcciones && u.direcciones.length > 0) {
                        const d = u.direcciones[0];
                        if (inputCalle) inputCalle.value = d.calle || '';
                        if (inputCiudad) inputCiudad.value = d.ciudad || '';
                        if (inputCp) inputCp.value = d.codigoPostal || '';
                    }
                }).catch(e => console.error("Error fetching user", e));
        });
    }

    btnEditProfile.addEventListener('click', async () => {
        if (modoEdicion) {
            // Guardar Cambios
            const requestDto = {
                nombre: document.getElementById('user-nombre').value,
                email: document.getElementById('user-email').value,
                contrasenia: document.getElementById('user-contrasenia').value,
                tarjetaCredito: document.getElementById('user-tarjeta').value,
                rol: "USER"
            };

            const dirCalle = document.getElementById('user-calle').value;
            if (dirCalle) {
                // If it fails to cascade, we would create it in DireccionController
            }

            try {
                const { API_BASE } = await import('./config.js');
                const resp = await fetch(`${API_BASE}/usuarios/${currentUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestDto)
                });
                
                if (resp.ok) {
                    alert('Perfil actualizado correctamente.');
                } else {
                    alert('Error al actualizar el perfil.');
                }
            } catch(e) {
                console.error(e);
            }
        }

        modoEdicion = !modoEdicion;

        inputs.forEach(input => {
            if (modoEdicion) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = '#fff';
                input.style.border = '1px solid #3498db';
            } else {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '#f9f9f9';
                input.style.border = '1px solid #ccc';
            }
        });

        if (photoContainer) photoContainer.style.display = modoEdicion ? 'block' : 'none';
        btnEditProfile.textContent = modoEdicion ? 'Guardar Cambios' : 'Editar Perfil';
        btnEditProfile.style.backgroundColor = modoEdicion ? '#27ae60' : '#3498db';
    });

    if (fileUpload && avatarPreview) {
        fileUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    avatarPreview.style.backgroundImage = `url('${ev.target.result}')`;
                    avatarPreview.textContent = '';
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
}

const btnSidebarLogout = document.getElementById('btn-sidebar-logout');
if (btnSidebarLogout) {
    btnSidebarLogout.addEventListener('click', (e) => {
        e.preventDefault();
        cerrarSesion();
        const campos = ['user-nombre', 'user-email', 'user-contrasenia', 'user-fecha-creacion'];
        campos.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        window.location.href = 'index.html'; // Go back to catalog after logout
    });
}
