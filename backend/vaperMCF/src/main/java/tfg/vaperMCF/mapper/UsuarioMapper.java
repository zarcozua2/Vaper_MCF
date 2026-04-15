package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import tfg.vaperMCF.model.*;
import tfg.vaperMCF.dto.response.*;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    // 1. De Entidad a Response (Muestra el perfil completo)
    UsuarioResponseDto toResponse(Usuario usuario);

    // 2. De Request a Entidad (Para guardar un nuevo registro en BD)
    Usuario toEntity(UsuarioRequestDto request);

    // 3. Métodos auxiliares para que MapStruct sepa cómo convertir las listas y relaciones internas
    DireccionDto mapDireccion(Direccion direccion);
    PedidoDto mapPedido(Pedido pedido);
    ResenaDto mapResena(Resena resena);
    CarritoDto mapCarrito(Carrito carrito);
    ListaDeseadosDto mapListaDeseados(ListaDeseados listaDeseados);
}