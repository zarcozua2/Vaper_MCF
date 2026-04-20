package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.PagoDto;
import tfg.vaperMCF.dto.request.PagoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.PagoMapper;
import tfg.vaperMCF.model.Pago;
import tfg.vaperMCF.repository.PagoRepository;
import tfg.vaperMCF.service.PagoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PagoServiceImpl implements PagoService {

    @Autowired
    private PagoRepository pagoRepository;
    
    @Autowired
    private PagoMapper pagoMapper;

    @Override
    public PagoDto getPagoById(Long id) {
        Pago entity = pagoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pago no encontrado"));
        return pagoMapper.toResponse(entity);
    }

    @Override
    public List<PagoDto> getAllPagos() {
        List<Pago> entities = (List<Pago>) pagoRepository.findAll();
        return entities.stream()
                .map(e -> pagoMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public PagoDto createPago(PagoRequestDto request) {
        
        Pago entity = pagoMapper.toEntity(request);
        entity = pagoRepository.save(entity);
        return pagoMapper.toResponse(entity);
        
    }

    @Override
    public PagoDto updatePago(Long id, PagoRequestDto request) {
        Pago existing = pagoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pago no encontrado"));
        // TODO: Actualizacion manual requerida
        return pagoMapper.toResponse(existing);
    }

    @Override
    public void deletePago(Long id) {
        if (!pagoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Pago no encontrado");
        }
        pagoRepository.deleteById(id);
    }
}
