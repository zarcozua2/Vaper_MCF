package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.UsuarioResponseDto;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.UsuarioMapper;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.repository.UsuarioRepository;
import tfg.vaperMCF.service.UsuarioService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UsuarioServiceImpl implements UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private UsuarioMapper usuarioMapper;

    @Override
    public UsuarioResponseDto getUsuarioById(Long id) {
        Usuario entity = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        return usuarioMapper.toResponse(entity);
    }

    @Override
    public List<UsuarioResponseDto> getAllUsuarios() {
        List<Usuario> entities = (List<Usuario>) usuarioRepository.findAll();
        return entities.stream()
                .map(e -> usuarioMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public UsuarioResponseDto createUsuario(UsuarioRequestDto request) {
        
        Usuario entity = usuarioMapper.toEntity(request);
        entity = usuarioRepository.save(entity);
        return usuarioMapper.toResponse(entity);
        
    }

    @Override
    public UsuarioResponseDto updateUsuario(Long id, UsuarioRequestDto request) {
        Usuario existing = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        // TODO: Actualizacion manual requerida
        return usuarioMapper.toResponse(existing);
    }

    @Override
    public void deleteUsuario(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Usuario no encontrado");
        }
        usuarioRepository.deleteById(id);
    }
}
