package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.mapper.DetalleListaDeseadosMapper;
import tfg.vaperMCF.model.ListaDeseados;
import tfg.vaperMCF.dto.response.ListaDeseadosDto;

@Mapper(componentModel = "spring", uses = {DetalleListaDeseadosMapper.class})
public interface ListaDeseadosMapper {
    ListaDeseadosDto toResponse(ListaDeseados listaDeseados);
}
