package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DetalleListaDeseadosDto;

import tfg.vaperMCF.exception.AppExceptions;

import tfg.vaperMCF.model.DetalleListaDeseados;
import tfg.vaperMCF.repository.DetalleListaDeseadosRepository;
import tfg.vaperMCF.service.DetalleListaDeseadosService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DetalleListaDeseadosServiceImpl implements DetalleListaDeseadosService {

    @Autowired
    private DetalleListaDeseadosRepository detallelistadeseadosRepository;
    
    
    

    @Override
    public DetalleListaDeseadosDto getDetalleListaDeseadosById(Long id) {
        DetalleListaDeseados entity = detallelistadeseadosRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetalleListaDeseados no encontrado"));
        return (DetalleListaDeseadosDto) null;
    }

    @Override
    public List<DetalleListaDeseadosDto> getAllDetalleListaDeseadoss() {
        List<DetalleListaDeseados> entities = (List<DetalleListaDeseados>) detallelistadeseadosRepository.findAll();
        return entities.stream()
                .map(e -> (DetalleListaDeseadosDto) null)
                .collect(Collectors.toList());
    }

    @Override
    public DetalleListaDeseadosDto createDetalleListaDeseados(DetalleListaDeseadosDto request) {
        throw new UnsupportedOperationException("Faltan RequestDto o Mapper para crear");
    }

    @Override
    public DetalleListaDeseadosDto updateDetalleListaDeseados(Long id, DetalleListaDeseadosDto request) {
        DetalleListaDeseados existing = detallelistadeseadosRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetalleListaDeseados no encontrado"));
        // TODO: Actualizacion manual requerida
        return (DetalleListaDeseadosDto) null;
    }

    @Override
    public void deleteDetalleListaDeseados(Long id) {
        if (!detallelistadeseadosRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("DetalleListaDeseados no encontrado");
        }
        detallelistadeseadosRepository.deleteById(id);
    }
}
