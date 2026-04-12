package tfg.vaperMCF.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.UsuarioDto;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.repository.UsuarioRepository;

import java.util.Map;
import java.util.Optional;

/**
 * Controlador REST para Usuario.
 *
 * Endpoints disponibles:
 *   POST /api/usuarios/registro  → crea un nuevo usuario
 *   POST /api/usuarios/login     → comprueba credenciales y devuelve el usuario
 *   GET  /api/usuarios/{id}      → devuelve los datos públicos de un usuario
 */
@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")   // Permite peticiones desde el frontend (cualquier origen)
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;

    // Spring inyecta el repositorio automáticamente (inyección por constructor)
    public UsuarioController(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    // ----------------------------------------------------------------
    // POST /api/usuarios/registro
    // Body JSON: { "nombre": "...", "email": "...", "contrasenia": "..." }
    // Devuelve 201 con el UsuarioDto o 409 si el email ya existe.
    // ----------------------------------------------------------------
    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@RequestBody Map<String, String> body) {
        String nombre     = body.get("nombre");
        String email      = body.get("email");
        String contrasenia = body.get("contrasenia");

        // Validación básica de campos obligatorios
        if (nombre == null || nombre.isBlank() ||
            email  == null || email.isBlank()  ||
            contrasenia == null || contrasenia.isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("error", "Los campos nombre, email y contrasenia son obligatorios"));
        }

        // Comprobar que el email no esté ya registrado
        if (usuarioRepository.findByEmail(email).isPresent()) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Ya existe una cuenta con ese correo electrónico"));
        }

        // Crear y guardar el usuario
        // TODO: aplicar BCrypt sobre la contraseña antes de guardar
        //   ejemplo: contrasenia = new BCryptPasswordEncoder().encode(contrasenia);
        Usuario nuevo = new Usuario(email, nombre, contrasenia);
        usuarioRepository.save(nuevo);

        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(nuevo));
    }

    // ----------------------------------------------------------------
    // POST /api/usuarios/login
    // Body JSON: { "email": "...", "contrasenia": "..." }
    // Devuelve 200 con el UsuarioDto o 401 si las credenciales no coinciden.
    // ----------------------------------------------------------------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email      = body.get("email");
        String contrasenia = body.get("contrasenia");

        if (email == null || contrasenia == null) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("error", "Se requieren email y contrasenia"));
        }

        Optional<Usuario> opt = usuarioRepository.findByEmail(email);

        // Si no existe el email o la contraseña no coincide → 401
        if (opt.isEmpty() || !opt.get().getContrasenia().equals(contrasenia)) {
            // TODO: cuando uses BCrypt, compara con:
            //   !passwordEncoder.matches(contrasenia, opt.get().getContrasenia())
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciales incorrectas"));
        }

        return ResponseEntity.ok(toDto(opt.get()));
    }

    // ----------------------------------------------------------------
    // GET /api/usuarios/{id}
    // Devuelve los datos públicos de un usuario o 404 si no existe.
    // ----------------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        return usuarioRepository.findById(id)
                .map(u -> ResponseEntity.ok(toDto(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ----------------------------------------------------------------
    // Método privado: convierte un Usuario (entidad JPA) en UsuarioDto
    // NUNCA incluir la contraseña en la respuesta al frontend.
    // ----------------------------------------------------------------
    private UsuarioDto toDto(Usuario u) {
        UsuarioDto dto = new UsuarioDto();
        dto.setIdUsuario(u.getIdUsuario());
        dto.setNombre(u.getNombre());
        dto.setEmail(u.getEmail());
        // Convertir LocalDateTime a String ISO-8601 para el JSON
        dto.setFechaCreacion(
            u.getFechaCreacion() != null ? u.getFechaCreacion().toString() : null
        );
        return dto;
    }
}
