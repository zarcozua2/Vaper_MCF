package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.EnvioDto;
import tfg.vaperMCF.dto.request.EnvioRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.EnvioMapper;
import tfg.vaperMCF.model.Envio;
import tfg.vaperMCF.repository.EnvioRepository;
import tfg.vaperMCF.service.EnvioService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EnvioServiceImpl implements EnvioService {

    @Autowired
    private EnvioRepository envioRepository;
    
    @Autowired
    private EnvioMapper envioMapper;

    @Override
    public EnvioDto getEnvioById(Long id) {
        Envio entity = envioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Envio no encontrado"));
        return envioMapper.toResponse(entity);
    }

    @Override
    public List<EnvioDto> getAllEnvios() {
        List<Envio> entities = (List<Envio>) envioRepository.findAll();
        return entities.stream()
                .map(e -> envioMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public EnvioDto createEnvio(EnvioRequestDto request) {
        
        Envio entity = envioMapper.toEntity(request);
        entity = envioRepository.save(entity);
        return envioMapper.toResponse(entity);
        
    }

    @Override
    public EnvioDto updateEnvio(Long id, EnvioRequestDto request) {
        Envio existing = envioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Envio no encontrado"));
        // TODO: Actualizacion manual requerida
        return envioMapper.toResponse(existing);
    }

    @Override
    public void deleteEnvio(Long id) {
        if (!envioRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Envio no encontrado");
        }
        envioRepository.deleteById(id);
    }
}
