package tfg.vaperMCF.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.dto.response.ProductoDto;
import tfg.vaperMCF.dto.request.ProductoRequestDto;

@Mapper(componentModel = "spring")
public interface ProductoMapper {
	
    @Mapping(target = "idProducto", ignore = true)
    @Mapping(target = "categoria", ignore = true) // Categoria requires entity fetching, handled at service
    @Mapping(target = "resenas", ignore = true) // Ignored on creation
    Producto toEntity(ProductoRequestDto request);

    @Mapping(target = "promedioPuntuacion", expression = "java(producto.getPromedioPuntuacion())")
    ProductoDto toResponse(Producto producto);
    List<ProductoDto> toResponseList(List<Producto> productos);
}
