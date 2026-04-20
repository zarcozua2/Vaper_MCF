package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.DescuentoDto;

import tfg.vaperMCF.dto.request.DescuentoRequestDto;

public interface DescuentoService {
    DescuentoDto getDescuentoById(Long id);
    List<DescuentoDto> getAllDescuentos();
    DescuentoDto createDescuento(DescuentoRequestDto request);
    DescuentoDto updateDescuento(Long id, DescuentoRequestDto request);
    void deleteDescuento(Long id);
}
