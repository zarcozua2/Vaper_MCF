package tfg.vaperMCF.service.impl;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.ProductoDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.ProductoMapper;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.repository.ProductoRepository;
import tfg.vaperMCF.service.ProductoService;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;

//TODO: terminar de crear todas las service implementation.
@Service
@Transactional
public class ProductoServiceImpl implements ProductoService {

    @Autowired
    private ProductoRepository productoRepository;
    
    @Autowired
    private ProductoMapper productoMapper;


    @Override
    public ProductoDto getProductoById(Long id) {
    	
    	Producto producto = productoRepository.findById(id).orElse(null);

        if (producto == null) {
            throw new AppExceptions.ResourceNotFoundException("Producto no encontrado");
        }

        ProductoDto productoTraducido = productoMapper.toResponse(producto);
       
        return productoTraducido;
    }

    @Override
    public List<ProductoDto> getAllProductos() {
    	
    	List<ProductoDto> productosDto = productoMapper
    			.toResponseList(productoRepository.findAll());

        return productosDto;
    }
}
