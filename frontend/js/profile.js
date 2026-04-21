import { getUsuarioActual, cerrarSesion } from './auth.js';

const btnEditProfile = document.getElementById('btn-edit-profile');
if (btnEditProfile) {
    let modoEdicion = false;

    const inputs = document.querySelectorAll('#user-profile-form input:not([type="file"]):not(.readonly-field)');
    const photoContainer = document.getElementById('photo-edit-container');
    const fileUpload = document.getElementById('file-upload');
    const avatarPreview = document.getElementById('avatar-preview');

    const usuario = getUsuarioActual();
    if (usuario) {
        const inputNombre = document.getElementById('user-nombre');
        const inputEmail = document.getElementById('user-email');
        const inputFecha = document.getElementById('user-fecha-creacion');
        if (inputNombre) inputNombre.value = usuario.nombre;
        if (inputEmail) inputEmail.value = usuario.email;
        if (inputFecha && usuario.fechaCreacion) {
            inputFecha.value = new Date(usuario.fechaCreacion).toLocaleDateString('es-ES', {
                year: 'numeric', month: 'long', day: 'numeric'
            });
        }
    }

    btnEditProfile.addEventListener('click', () => {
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

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        cerrarSesion();
        const campos = ['user-nombre', 'user-email', 'user-contrasenia', 'user-fecha-creacion'];
        campos.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        window.location.href = 'index.html'; // Go back to catalog after logout
    });
}
