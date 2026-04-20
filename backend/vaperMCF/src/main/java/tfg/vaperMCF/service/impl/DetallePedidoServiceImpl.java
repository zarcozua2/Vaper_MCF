package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DetallePedidoDto;
import tfg.vaperMCF.dto.request.DetallePedidoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;

import tfg.vaperMCF.model.DetallePedido;
import tfg.vaperMCF.repository.DetallePedidoRepository;
import tfg.vaperMCF.service.DetallePedidoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DetallePedidoServiceImpl implements DetallePedidoService {

    @Autowired
    private DetallePedidoRepository detallepedidoRepository;
    
    
    

    @Override
    public DetallePedidoDto getDetallePedidoById(Long id) {
        DetallePedido entity = detallepedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado"));
        return (DetallePedidoDto) null;
    }

    @Override
    public List<DetallePedidoDto> getAllDetallePedidos() {
        List<DetallePedido> entities = (List<DetallePedido>) detallepedidoRepository.findAll();
        return entities.stream()
                .map(e -> (DetallePedidoDto) null)
                .collect(Collectors.toList());
    }

    @Override
    public DetallePedidoDto createDetallePedido(DetallePedidoRequestDto request) {
        throw new UnsupportedOperationException("Faltan RequestDto o Mapper para crear");
    }

    @Override
    public DetallePedidoDto updateDetallePedido(Long id, DetallePedidoRequestDto request) {
        DetallePedido existing = detallepedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado"));
        // TODO: Actualizacion manual requerida
        return (DetallePedidoDto) null;
    }

    @Override
    public void deleteDetallePedido(Long id) {
        if (!detallepedidoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado");
        }
        detallepedidoRepository.deleteById(id);
    }
}
