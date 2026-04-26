package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.DetallePedido;
import tfg.vaperMCF.dto.response.DetallePedidoDto;

@Mapper(componentModel = "spring", uses = { ProductoMapper.class })
public interface DetallePedidoMapper {

    DetallePedidoDto toResponse(DetallePedido detalle);
}
