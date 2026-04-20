package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DetalleCarritoDto;
import tfg.vaperMCF.dto.request.DetalleCarritoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;

import tfg.vaperMCF.model.DetalleCarrito;
import tfg.vaperMCF.repository.DetalleCarritoRepository;
import tfg.vaperMCF.service.DetalleCarritoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DetalleCarritoServiceImpl implements DetalleCarritoService {

    @Autowired
    private DetalleCarritoRepository detallecarritoRepository;
    
    
    

    @Override
    public DetalleCarritoDto getDetalleCarritoById(Long id) {
        DetalleCarrito entity = detallecarritoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetalleCarrito no encontrado"));
        return (DetalleCarritoDto) null;
    }

    @Override
    public List<DetalleCarritoDto> getAllDetalleCarritos() {
        List<DetalleCarrito> entities = (List<DetalleCarrito>) detallecarritoRepository.findAll();
        return entities.stream()
                .map(e -> (DetalleCarritoDto) null)
                .collect(Collectors.toList());
    }

    @Override
    public DetalleCarritoDto createDetalleCarrito(DetalleCarritoRequestDto request) {
        throw new UnsupportedOperationException("Faltan RequestDto o Mapper para crear");
    }

    @Override
    public DetalleCarritoDto updateDetalleCarrito(Long id, DetalleCarritoRequestDto request) {
        DetalleCarrito existing = detallecarritoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetalleCarrito no encontrado"));
        // TODO: Actualizacion manual requerida
        return (DetalleCarritoDto) null;
    }

    @Override
    public void deleteDetalleCarrito(Long id) {
        if (!detallecarritoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("DetalleCarrito no encontrado");
        }
        detallecarritoRepository.deleteById(id);
    }
}
