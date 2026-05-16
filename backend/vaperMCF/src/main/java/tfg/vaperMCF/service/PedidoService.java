package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.PedidoDto;

import tfg.vaperMCF.dto.request.PedidoRequestDto;

public interface PedidoService {
    PedidoDto getPedidoById(Long id);

    List<PedidoDto> getAllPedidos();

    PedidoDto createPedido(PedidoRequestDto request);

    PedidoDto updatePedido(Long id, PedidoRequestDto request);

    PedidoDto avanzarEstadoEnvio(Long id);

    void deletePedido(Long id);

    void enviarResumenPorEmail(Long idPedido);
}
