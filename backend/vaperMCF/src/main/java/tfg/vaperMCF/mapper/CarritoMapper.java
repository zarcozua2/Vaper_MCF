package tfg.vaperMCF.mapper;

//TODO: Revisar todos los mapper.
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Carrito;
import tfg.vaperMCF.dto.response.CarritoDto;

@Mapper(componentModel = "spring")
public interface CarritoMapper {

    CarritoDto toResponse(Carrito carrito);
}
