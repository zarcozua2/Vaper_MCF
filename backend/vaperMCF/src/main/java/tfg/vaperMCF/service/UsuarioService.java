package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.UsuarioResponseDto;
import tfg.vaperMCF.dto.request.LoginRequestDto;
import tfg.vaperMCF.dto.request.RegistroRequestDto;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;

public interface UsuarioService {
    UsuarioResponseDto getUsuarioById(Long id);
    List<UsuarioResponseDto> getAllUsuarios();
    UsuarioResponseDto createUsuario(UsuarioRequestDto request);
    UsuarioResponseDto updateUsuario(Long id, UsuarioRequestDto request);
    void deleteUsuario(Long id);

    // Autenticación
    UsuarioResponseDto login(LoginRequestDto request);
    UsuarioResponseDto registro(RegistroRequestDto request);
}
