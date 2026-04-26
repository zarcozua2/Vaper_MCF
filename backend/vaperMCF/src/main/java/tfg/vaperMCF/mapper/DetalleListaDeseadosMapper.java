package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.DetalleListaDeseados;
import tfg.vaperMCF.dto.response.DetalleListaDeseadosDto;

@Mapper(componentModel = "spring")
public interface DetalleListaDeseadosMapper {

    @Mapping(target = "producto.promedioPuntuacion", constant = "0.0")
    @Mapping(target = "producto.categoria", ignore = true)
    DetalleListaDeseadosDto toResponse(DetalleListaDeseados detalle);
}
