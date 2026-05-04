package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.UsuarioResponseDto;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;

public interface UsuarioService {
    UsuarioResponseDto getUsuarioById(Long id);
    List<UsuarioResponseDto> getAllUsuarios();
    UsuarioResponseDto updateUsuario(Long id, UsuarioRequestDto request);
    void deleteUsuario(Long id);
    void solicitarBorrado(Long id);
    void confirmarBorrado(Long id, String codigo);
    // Autenticación
    UsuarioResponseDto login(UsuarioRequestDto request);
    UsuarioResponseDto registro(UsuarioRequestDto request);
    void solicitarRecuperacion(String email);
    boolean verificarCodigoRecuperacion(String email, String codigo);
    void resetPassword(String email, String codigo, String nuevaContrasenia);
}
