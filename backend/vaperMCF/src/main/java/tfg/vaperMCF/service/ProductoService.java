package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.request.ProductoRequestDto;
import tfg.vaperMCF.dto.response.ProductoDto;

public interface ProductoService {
    ProductoDto getProductoById(Long id);

    List<ProductoDto> getAllProductos();
}
