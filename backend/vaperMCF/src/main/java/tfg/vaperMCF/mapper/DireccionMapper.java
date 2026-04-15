package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Direccion;
import tfg.vaperMCF.dto.response.DireccionDto;
import tfg.vaperMCF.dto.request.DireccionRequestDto;

@Mapper(componentModel = "spring")
public interface DireccionMapper {
    @Mapping(target = "idDireccion", ignore = true)
    @Mapping(target = "usuario", ignore = true) // Set manually at service
    Direccion toEntity(DireccionRequestDto request);

    DireccionDto toResponse(Direccion direccion);
}
