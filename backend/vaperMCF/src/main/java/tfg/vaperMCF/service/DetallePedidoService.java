package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.DetallePedidoDto;

import tfg.vaperMCF.dto.request.DetallePedidoRequestDto;

public interface DetallePedidoService {
    DetallePedidoDto getDetallePedidoById(Long id);
    List<DetallePedidoDto> getAllDetallePedidos();
    DetallePedidoDto createDetallePedido(DetallePedidoRequestDto request);
    DetallePedidoDto updateDetallePedido(Long id, DetallePedidoRequestDto request);
    void deleteDetallePedido(Long id);
}
