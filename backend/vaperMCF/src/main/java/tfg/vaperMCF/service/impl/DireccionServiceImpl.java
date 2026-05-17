package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DireccionDto;
import tfg.vaperMCF.dto.request.DireccionRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.DireccionMapper;
import tfg.vaperMCF.model.Direccion;
import tfg.vaperMCF.repository.DireccionRepository;
import tfg.vaperMCF.repository.UsuarioRepository;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.service.DireccionService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DireccionServiceImpl implements DireccionService {

    @Autowired
    private DireccionRepository direccionRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private DireccionMapper direccionMapper;

    @Override
    public DireccionDto getDireccionById(Long id) {
        Direccion entity = direccionRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Direccion no encontrado"));
        return direccionMapper.toResponse(entity);
    }

    @Override
    public List<DireccionDto> getAllDireccions() {
        List<Direccion> entities = (List<Direccion>) direccionRepository.findAll();
        return entities.stream()
                .map(e -> direccionMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public DireccionDto createDireccion(DireccionRequestDto request) {
        if (request.getIdUsuario() == null) {
            throw new AppExceptions.BadRequestException("El ID del usuario es obligatorio");
        }
        Usuario usuario = usuarioRepository.findById(request.getIdUsuario())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        
        Direccion entity = direccionMapper.toEntity(request);
        entity.setUsuario(usuario);
        entity = direccionRepository.save(entity);
        return direccionMapper.toResponse(entity);
    }

    @Override
    public DireccionDto updateDireccion(Long id, DireccionRequestDto request) {
        Direccion existing = direccionRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Direccion no encontrada"));
        
        if (request.getCalle() != null) existing.setCalle(request.getCalle());
        if (request.getCiudad() != null) existing.setCiudad(request.getCiudad());
        if (request.getCodigoPostal() != null) existing.setCodigoPostal(request.getCodigoPostal());
        if (request.getPais() != null) existing.setPais(request.getPais());
        if (request.getTipo() != null) existing.setTipo(request.getTipo());
        
        return direccionMapper.toResponse(direccionRepository.save(existing));
    }

    @Override
    public void deleteDireccion(Long id) {
        if (!direccionRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Direccion no encontrado");
        }
        direccionRepository.deleteById(id);
    }
}
