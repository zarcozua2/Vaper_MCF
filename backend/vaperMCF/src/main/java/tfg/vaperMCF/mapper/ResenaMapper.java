package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Resena;
import tfg.vaperMCF.dto.response.ResenaDto;
import tfg.vaperMCF.dto.request.ResenaRequestDto;

@Mapper(componentModel = "spring")
public interface ResenaMapper {
    @Mapping(target = "idResena", ignore = true)
    @Mapping(target = "producto", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    @Mapping(target = "fecha", ignore = true)
    Resena toEntity(ResenaRequestDto request);

    ResenaDto toResponse(Resena resena);
}
