package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.DetalleCarritoDto;

import tfg.vaperMCF.dto.request.DetalleCarritoRequestDto;

public interface DetalleCarritoService {
    DetalleCarritoDto getDetalleCarritoById(Long id);
    List<DetalleCarritoDto> getAllDetalleCarritos();
    DetalleCarritoDto createDetalleCarrito(DetalleCarritoRequestDto request);
    DetalleCarritoDto updateDetalleCarrito(Long id, DetalleCarritoRequestDto request);
    void deleteDetalleCarrito(Long id);
}
