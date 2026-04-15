package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Descuento;
import tfg.vaperMCF.dto.response.DescuentoDto;
import tfg.vaperMCF.dto.request.DescuentoRequestDto;

@Mapper(componentModel = "spring")
public interface DescuentoMapper {
    @Mapping(target = "idDescuento", ignore = true)
    Descuento toEntity(DescuentoRequestDto request);

    DescuentoDto toResponse(Descuento descuento);
}
