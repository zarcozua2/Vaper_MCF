package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.DetallePedidoDto;
import tfg.vaperMCF.dto.request.DetallePedidoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;

import tfg.vaperMCF.mapper.DetallePedidoMapper;
import tfg.vaperMCF.model.DetallePedido;
import tfg.vaperMCF.model.Pedido;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.repository.DetallePedidoRepository;
import tfg.vaperMCF.repository.PedidoRepository;
import tfg.vaperMCF.repository.ProductoRepository;
import tfg.vaperMCF.service.DetallePedidoService;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DetallePedidoServiceImpl implements DetallePedidoService {

    @Autowired
    private DetallePedidoRepository detallepedidoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private DetallePedidoMapper detallepedidoMapper;

    @Override
    public DetallePedidoDto getDetallePedidoById(Long id) {
        DetallePedido entity = detallepedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado"));
        return detallepedidoMapper.toResponse(entity);
    }

    @Override
    public List<DetallePedidoDto> getAllDetallePedidos() {
        List<DetallePedido> entities = (List<DetallePedido>) detallepedidoRepository.findAll();
        return entities.stream()
                .map(e -> detallepedidoMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public DetallePedidoDto createDetallePedido(DetallePedidoRequestDto request) {
        Pedido pedido = pedidoRepository.findById(request.getIdPedido())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pedido no encontrado con id: " + request.getIdPedido()));

        Producto producto = productoRepository.findById(request.getIdProducto())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Producto no encontrado con id: " + request.getIdProducto()));

        if (producto.getStock() < request.getCantidad()) {
            throw new AppExceptions.BadRequestException("Stock insuficiente para el producto: " + producto.getNombre());
        }

        producto.setStock(producto.getStock() - request.getCantidad());
        productoRepository.save(producto);

        DetallePedido detalle = new DetallePedido();
        detalle.setPedido(pedido);
        detalle.setProducto(producto);
        detalle.setCantidad(request.getCantidad());

        // Usar el precio enviado desde el frontend (precio en el momento de la compra),
        // o el precio actual del producto como fallback.
        BigDecimal precio = (request.getPrecioUnitario() != null)
                ? request.getPrecioUnitario()
                : producto.getPrecio();
        detalle.setPrecioUnitarioFijo(precio);

        detalle = detallepedidoRepository.save(detalle);
        return detallepedidoMapper.toResponse(detalle);
    }

    @Override
    public DetallePedidoDto updateDetallePedido(Long id, DetallePedidoRequestDto request) {
        DetallePedido existing = detallepedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado"));
        if (request.getCantidad() != null) {
            existing.setCantidad(request.getCantidad());
        }
        return detallepedidoMapper.toResponse(detallepedidoRepository.save(existing));
    }

    @Override
    public void deleteDetallePedido(Long id) {
        if (!detallepedidoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("DetallePedido no encontrado");
        }
        detallepedidoRepository.deleteById(id);
    }
}

