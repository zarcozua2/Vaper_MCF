package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Categoria;
import tfg.vaperMCF.dto.response.CategoriaDto;
import tfg.vaperMCF.dto.request.CategoriaRequestDto;

@Mapper(componentModel = "spring")
public interface CategoriaMapper {
    @Mapping(target = "idCategoria", ignore = true)
    Categoria toEntity(CategoriaRequestDto request);

    CategoriaDto toResponse(Categoria categoria);
}
