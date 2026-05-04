package tfg.vaperMCF.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.UsuarioResponseDto;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;
import tfg.vaperMCF.service.UsuarioService;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    // ==================== AUTENTICACIÓN ====================

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDto> login(@Valid @RequestBody UsuarioRequestDto request) {
        return ResponseEntity.ok(usuarioService.login(request));
    }

    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponseDto> registro(@Valid @RequestBody UsuarioRequestDto request) {
        return new ResponseEntity<>(usuarioService.registro(request), HttpStatus.CREATED);
    }

    // ==================== RECUPERAR CONTRASEÑA ====================

    @PostMapping("/recuperar-password/solicitar")
    public ResponseEntity<Void> solicitarRecuperacion(@RequestBody java.util.Map<String, String> request) {
        usuarioService.solicitarRecuperacion(request.get("email"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/recuperar-password/verificar")
    public ResponseEntity<Boolean> verificarCodigoRecuperacion(@RequestBody java.util.Map<String, String> request) {
        boolean valido = usuarioService.verificarCodigoRecuperacion(request.get("email"), request.get("codigo"));
        return ResponseEntity.ok(valido);
    }

    @PostMapping("/recuperar-password/reset")
    public ResponseEntity<Void> resetPassword(@RequestBody java.util.Map<String, String> request) {
        usuarioService.resetPassword(request.get("email"), request.get("codigo"), request.get("nuevaContrasenia"));
        return ResponseEntity.ok().build();
    }

    // ==================== CRUD ====================

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDto> getUsuarioById(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.getUsuarioById(id));
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDto>> getAllUsuarios() {
        return ResponseEntity.ok(usuarioService.getAllUsuarios());
    }


    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDto> updateUsuario(@PathVariable Long id, @RequestBody UsuarioRequestDto request) {
        return ResponseEntity.ok(usuarioService.updateUsuario(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUsuario(@PathVariable Long id, @RequestParam(required = false) String codigo) {
        if (codigo != null && !codigo.isEmpty()) {
            usuarioService.confirmarBorrado(id, codigo);
        } else {
            usuarioService.deleteUsuario(id);
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/solicitar-borrado")
    public ResponseEntity<Void> solicitarBorrado(@PathVariable Long id) {
        usuarioService.solicitarBorrado(id);
        return ResponseEntity.ok().build();
    }
}
