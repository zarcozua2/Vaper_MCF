package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.EnvioDto;

import tfg.vaperMCF.dto.request.EnvioRequestDto;

public interface EnvioService {
    EnvioDto getEnvioById(Long id);
    List<EnvioDto> getAllEnvios();
    EnvioDto createEnvio(EnvioRequestDto request);
    EnvioDto updateEnvio(Long id, EnvioRequestDto request);
    void deleteEnvio(Long id);
}
