package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DescuentoDto;
import tfg.vaperMCF.dto.request.DescuentoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.DescuentoMapper;
import tfg.vaperMCF.model.Descuento;
import tfg.vaperMCF.repository.DescuentoRepository;
import tfg.vaperMCF.service.DescuentoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DescuentoServiceImpl implements DescuentoService {

    @Autowired
    private DescuentoRepository descuentoRepository;
    
    @Autowired
    private DescuentoMapper descuentoMapper;

    @Override
    public DescuentoDto getDescuentoById(Long id) {
        Descuento entity = descuentoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Descuento no encontrado"));
        return descuentoMapper.toResponse(entity);
    }

    @Override
    public List<DescuentoDto> getAllDescuentos() {
        List<Descuento> entities = (List<Descuento>) descuentoRepository.findAll();
        return entities.stream()
                .map(e -> descuentoMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public DescuentoDto createDescuento(DescuentoRequestDto request) {
        
        Descuento entity = descuentoMapper.toEntity(request);
        entity = descuentoRepository.save(entity);
        return descuentoMapper.toResponse(entity);
        
    }

    @Override
    public DescuentoDto updateDescuento(Long id, DescuentoRequestDto request) {
        Descuento existing = descuentoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Descuento no encontrado"));
        // TODO: Actualizacion manual requerida
        return descuentoMapper.toResponse(existing);
    }

    @Override
    public void deleteDescuento(Long id) {
        if (!descuentoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Descuento no encontrado");
        }
        descuentoRepository.deleteById(id);
    }
}
