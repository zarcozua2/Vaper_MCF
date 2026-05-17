package tfg.vaperMCF.mapper;

import org.mapstruct.Mapper;
import tfg.vaperMCF.model.*;
import tfg.vaperMCF.dto.response.*;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;

@Mapper(componentModel = "spring", uses = { ListaDeseadosMapper.class, DetalleListaDeseadosMapper.class })
public interface UsuarioMapper {

    UsuarioResponseDto toResponse(Usuario usuario);

    Usuario toEntity(UsuarioRequestDto request);

    DireccionDto mapDireccion(Direccion direccion);

    PedidoDto mapPedido(Pedido pedido);

    ResenaDto mapResena(Resena resena);

    CarritoDto mapCarrito(Carrito carrito);
}