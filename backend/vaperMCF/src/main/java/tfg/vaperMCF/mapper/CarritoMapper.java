package tfg.vaperMCF.mapper;
//TODO: Revisar todos los mapper.
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Carrito;
import tfg.vaperMCF.dto.response.CarritoDto;

@Mapper(componentModel = "spring")
public interface CarritoMapper {
    // Para carrito, generalmente no se crea desde RequestDto sino internamente al registrar el usuario, 
    // pero si hiciera falta lo mapearíamos aquí. En este caso nos centramos en Response.

    CarritoDto toResponse(Carrito carrito);
}
