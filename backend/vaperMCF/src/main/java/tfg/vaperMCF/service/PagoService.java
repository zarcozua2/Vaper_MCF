package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.PagoDto;

import tfg.vaperMCF.dto.request.PagoRequestDto;

public interface PagoService {
    PagoDto getPagoById(Long id);
    List<PagoDto> getAllPagos();
    PagoDto createPago(PagoRequestDto request);
    PagoDto updatePago(Long id, PagoRequestDto request);
    void deletePago(Long id);
}
