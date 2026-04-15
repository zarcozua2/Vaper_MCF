package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Envio;
import tfg.vaperMCF.dto.response.EnvioDto;
import tfg.vaperMCF.dto.request.EnvioRequestDto;

@Mapper(componentModel = "spring")
public interface EnvioMapper {
    @Mapping(target = "idEnvio", ignore = true)
    @Mapping(target = "pedido", ignore = true)
    Envio toEntity(EnvioRequestDto request);

    EnvioDto toResponse(Envio envio);
}
