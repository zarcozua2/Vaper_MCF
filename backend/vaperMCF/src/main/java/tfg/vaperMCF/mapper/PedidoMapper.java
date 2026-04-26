package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Pedido;
import tfg.vaperMCF.dto.response.PedidoDto;
import tfg.vaperMCF.dto.request.PedidoRequestDto;

@Mapper(componentModel = "spring", uses = {DescuentoMapper.class, DireccionMapper.class, DetallePedidoMapper.class})
public interface PedidoMapper {
    @Mapping(target = "idPedido", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    @Mapping(target = "direccion", ignore = true)
    @Mapping(target = "descuento", ignore = true)
    @Mapping(target = "fechaPedido", ignore = true)
    @Mapping(target = "detalles", ignore = true)
    @Mapping(target = "pagos", ignore = true)
    @Mapping(target = "envios", ignore = true)
    @Mapping(target = "estadoPago", ignore = true)
    @Mapping(target = "estadoEnvio", ignore = true)
    Pedido toEntity(PedidoRequestDto request);

    PedidoDto toResponse(Pedido pedido);
}
