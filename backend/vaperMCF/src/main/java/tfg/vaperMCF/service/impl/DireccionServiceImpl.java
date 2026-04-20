package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DireccionDto;
import tfg.vaperMCF.dto.request.DireccionRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.DireccionMapper;
import tfg.vaperMCF.model.Direccion;
import tfg.vaperMCF.repository.DireccionRepository;
import tfg.vaperMCF.service.DireccionService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DireccionServiceImpl implements DireccionService {

    @Autowired
    private DireccionRepository direccionRepository;
    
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
        
        Direccion entity = direccionMapper.toEntity(request);
        entity = direccionRepository.save(entity);
        return direccionMapper.toResponse(entity);
        
    }

    @Override
    public DireccionDto updateDireccion(Long id, DireccionRequestDto request) {
        Direccion existing = direccionRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Direccion no encontrado"));
        // TODO: Actualizacion manual requerida
        return direccionMapper.toResponse(existing);
    }

    @Override
    public void deleteDireccion(Long id) {
        if (!direccionRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Direccion no encontrado");
        }
        direccionRepository.deleteById(id);
    }
}
