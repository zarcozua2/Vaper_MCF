package tfg.vaperMCF.service.impl;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.ProductoDto;
import tfg.vaperMCF.mapper.ProductoMapper;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.repository.ProductoRepository;
import tfg.vaperMCF.service.ProductoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductoServiceImpl implements ProductoService {

    @Autowired
    private ProductoRepository productoRepository;
    
    @Autowired
    private ProductoMapper productoMapper;


    @Override
    public ProductoDto getProductoById(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        return productoMapper.toResponse(producto);
    }

    @Override
    public List<ProductoDto> getAllProductos() {
        return productoRepository.findAll()
                .stream()
                .map(productoMapper::toResponse)
                .collect(Collectors.toList());
    }
}
