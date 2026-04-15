package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.ListaDeseados;
import tfg.vaperMCF.dto.response.ListaDeseadosDto;

@Mapper(componentModel = "spring")
public interface ListaDeseadosMapper {
    ListaDeseadosDto toResponse(ListaDeseados listaDeseados);
}
