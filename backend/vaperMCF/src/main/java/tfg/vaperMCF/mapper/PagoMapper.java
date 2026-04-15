package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Pago;
import tfg.vaperMCF.dto.response.PagoDto;
import tfg.vaperMCF.dto.request.PagoRequestDto;

@Mapper(componentModel = "spring")
public interface PagoMapper {
    @Mapping(target = "idPago", ignore = true)
    @Mapping(target = "pedido", ignore = true)
    @Mapping(target = "fechaPago", ignore = true)
    Pago toEntity(PagoRequestDto request);

    PagoDto toResponse(Pago pago);
}
