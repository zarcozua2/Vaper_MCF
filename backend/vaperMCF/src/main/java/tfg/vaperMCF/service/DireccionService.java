package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.DireccionDto;

import tfg.vaperMCF.dto.request.DireccionRequestDto;

public interface DireccionService {
    DireccionDto getDireccionById(Long id);
    List<DireccionDto> getAllDireccions();
    DireccionDto createDireccion(DireccionRequestDto request);
    DireccionDto updateDireccion(Long id, DireccionRequestDto request);
    void deleteDireccion(Long id);
}
