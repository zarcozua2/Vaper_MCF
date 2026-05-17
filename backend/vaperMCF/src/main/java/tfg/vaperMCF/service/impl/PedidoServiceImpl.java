package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.PedidoDto;
import tfg.vaperMCF.dto.request.PedidoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.PedidoMapper;
import tfg.vaperMCF.model.Pedido;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.model.Direccion;
import tfg.vaperMCF.model.Descuento;
import tfg.vaperMCF.repository.UsuarioRepository;
import tfg.vaperMCF.repository.DireccionRepository;
import tfg.vaperMCF.repository.DescuentoRepository;
import tfg.vaperMCF.repository.PedidoRepository;
import tfg.vaperMCF.repository.ProductoRepository;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.model.DetallePedido;
import tfg.vaperMCF.service.PedidoService;
import tfg.vaperMCF.service.EmailService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PedidoServiceImpl implements PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;
    
    @Autowired
    private ProductoRepository productoRepository;
    
    @Autowired
    private PedidoMapper pedidoMapper;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private DireccionRepository direccionRepository;

    @Autowired
    private DescuentoRepository descuentoRepository;

    @Autowired
    private EmailService emailService;

    @Override
    public PedidoDto getPedidoById(Long id) {
        Pedido entity = pedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pedido no encontrado"));
        return pedidoMapper.toResponse(entity);
    }

    @Override
    public List<PedidoDto> getAllPedidos() {
        List<Pedido> entities = (List<Pedido>) pedidoRepository.findAll();
        return entities.stream()
                .map(e -> pedidoMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public PedidoDto createPedido(PedidoRequestDto request) {
        Pedido entity = pedidoMapper.toEntity(request);
        
        Usuario user = usuarioRepository.findById(request.getIdUsuario())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        
        // Guardar o actualizar la info del usuario si viene en el pedido
        boolean updatedUser = false;
        if (request.getDni() != null && !request.getDni().trim().isEmpty()) {
            user.setDni(request.getDni().trim());
            updatedUser = true;
        }
        if (request.getTelefonoContacto() != null && !request.getTelefonoContacto().trim().isEmpty()) {
            user.setTelefono(request.getTelefonoContacto().trim());
            updatedUser = true;
        }
        if (request.getGuardarTarjeta() != null && request.getGuardarTarjeta() && request.getTarjetaCredito() != null && !request.getTarjetaCredito().trim().isEmpty()) {
            user.setTarjetaCredito(request.getTarjetaCredito().trim());
            updatedUser = true;
        }
        if (request.getNombreReceptor() != null && !request.getNombreReceptor().trim().isEmpty()) {
            String fullName = request.getNombreReceptor().trim();
            int firstSpace = fullName.indexOf(' ');
            if (firstSpace > 0) {
                user.setNombreReal(fullName.substring(0, firstSpace));
                user.setApellidos(fullName.substring(firstSpace + 1).trim());
            } else {
                user.setNombreReal(fullName);
                user.setApellidos("");
            }
            updatedUser = true;
        }

        if (request.getGuardarDireccion() != null && request.getGuardarDireccion() && request.getDireccionCompleta() != null && !request.getDireccionCompleta().trim().isEmpty()) {
            tfg.vaperMCF.model.Direccion nuevaDir = new tfg.vaperMCF.model.Direccion();
            nuevaDir.setUsuario(user);
            nuevaDir.setCalle(request.getDireccionCompleta().trim());
            nuevaDir.setCiudad(request.getCiudadEnvio() != null ? request.getCiudadEnvio() : "");
            nuevaDir.setPais(request.getPaisEnvio() != null ? request.getPaisEnvio() : "España");
            nuevaDir.setTipo("Envio");
            try {
                if(request.getCodigoPostalEnvio() != null && !request.getCodigoPostalEnvio().isEmpty()) {
                    nuevaDir.setCodigoPostal(Integer.parseInt(request.getCodigoPostalEnvio().trim()));
                } else {
                    nuevaDir.setCodigoPostal(0);
                }
            } catch(NumberFormatException e) {
                nuevaDir.setCodigoPostal(0);
            }
            
            // Reemplazar la lista o añadirla: Lo hacemos sencillo añadiendo si no existe
            boolean existe = user.getDirecciones().stream().anyMatch(d -> d.getCalle().equals(nuevaDir.getCalle()));
            if (!existe) {
                user.getDirecciones().add(nuevaDir);
                // Direccion Repository should cascade because Usuario has CascadeType.ALL on direcciones
                updatedUser = true;
            }
        }

        if (updatedUser) {
            usuarioRepository.save(user);
        }

        entity.setUsuario(user);

        Direccion dir = null;
        if (request.getIdDireccion() != null && request.getIdDireccion() > 0) {
            dir = direccionRepository.findById(request.getIdDireccion()).orElse(null);
        }
        if (dir == null) {
            dir = new Direccion();
            dir.setUsuario(user);
            dir.setCalle(request.getDireccionCompleta());
            dir.setCiudad(request.getCiudadEnvio());
            try {
                dir.setCodigoPostal(Integer.parseInt(request.getCodigoPostalEnvio()));
            } catch (Exception e) {
                dir.setCodigoPostal(0);
            }
            dir.setPais(request.getPaisEnvio());
            dir.setTipo("Envío");
            dir = direccionRepository.save(dir);
        }
        entity.setDireccion(dir);
        
        // Billing Address Logic
        Direccion dirFact = null;
        if (request.getMismaDireccionFacturacion() != null && request.getMismaDireccionFacturacion()) {
            dirFact = dir;
        } else {
            dirFact = new Direccion();
            dirFact.setUsuario(user);
            dirFact.setCalle(request.getDireccionCompletaFacturacion());
            dirFact.setCiudad(request.getCiudadFacturacion());
            try {
                dirFact.setCodigoPostal(Integer.parseInt(request.getCodigoPostalFacturacion()));
            } catch (Exception e) {
                dirFact.setCodigoPostal(0);
            }
            dirFact.setPais(request.getPaisFacturacion());
            dirFact.setTipo("Facturación");
            dirFact = direccionRepository.save(dirFact);
        }
        entity.setDireccionFacturacion(dirFact);

        if (request.getIdDescuento() != null) {
            Descuento desc = descuentoRepository.findById(request.getIdDescuento()).orElse(null);
            entity.setDescuento(desc);
        } else {
            Descuento desc = descuentoRepository.findById(1L).orElse(null);
            if (desc == null) {
                desc = new Descuento();
                desc.setCodigo("SIN_DESC_" + System.currentTimeMillis());
                desc.setTipo("FIJO");
                desc.setValor(0.0);
                desc = descuentoRepository.save(desc);
        }
        entity.setDescuento(desc);
    }

    // Simulate Payment
    entity.setEstadoPago("PAGADO");
    tfg.vaperMCF.model.Pago pago = new tfg.vaperMCF.model.Pago();
    pago.setPedido(entity);
    pago.setMetodoPago("TARJETA");
    pago.setEstado("COMPLETADO");
    pago.setIdTransaccionExterna("SIM_PAGO_" + System.currentTimeMillis());
    entity.getPagos().add(pago);

    // Restar stock
    if (entity.getDetalles() != null) {
        for (DetallePedido dp : entity.getDetalles()) {
            if (dp.getProducto() != null && dp.getProducto().getIdProducto() != null) {
                Producto prod = productoRepository.findById(dp.getProducto().getIdProducto())
                        .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Producto no encontrado: " + dp.getProducto().getIdProducto()));
                
                if (prod.getStock() < dp.getCantidad()) {
                    throw new AppExceptions.BadRequestException("Stock insuficiente para el producto: " + prod.getNombre());
                }
                
                prod.setStock(prod.getStock() - dp.getCantidad());
                productoRepository.save(prod);
                
                // Asegurar que el detalle apunta a la instancia completa del producto
                dp.setProducto(prod);
                // Asegurar que el detalle tiene referencia al pedido
                dp.setPedido(entity);
            }
        }
    }

    entity = pedidoRepository.save(entity);
    return pedidoMapper.toResponse(entity);
    }

    @Override
    public PedidoDto updatePedido(Long id, PedidoRequestDto request) {
        Pedido existing = pedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pedido no encontrado"));
        // TODO: Actualizacion manual requerida
        return pedidoMapper.toResponse(existing);
    }

    @Override
    public PedidoDto avanzarEstadoEnvio(Long id) {
        Pedido entity = pedidoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pedido no encontrado"));
        
        String estado = entity.getEstadoEnvio();
        if (estado == null || estado.equals("PENDIENTE")) {
            entity.setEstadoEnvio("PROCESANDO");
        } else if (estado.equals("PROCESANDO")) {
            entity.setEstadoEnvio("ENVIADO");
        } else if (estado.equals("ENVIADO")) {
            entity.setEstadoEnvio("ENTREGADO");
        }
        
        entity = pedidoRepository.save(entity);
        return pedidoMapper.toResponse(entity);
    }

    @Override
    public void deletePedido(Long id) {
        if (!pedidoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Pedido no encontrado");
        }
        pedidoRepository.deleteById(id);
    }

    @Override
    public void enviarResumenPorEmail(Long idPedido) {
        Pedido entity = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Pedido no encontrado para enviar email"));
        
        String emailDestino = entity.getUsuario() != null ? entity.getUsuario().getEmail() : null;
        if (emailDestino == null || emailDestino.trim().isEmpty()) {
            System.err.println("No se pudo enviar el resumen: el pedido " + idPedido + " no tiene email asociado.");
            return;
        }
        
        PedidoDto dto = pedidoMapper.toResponse(entity);
        emailService.enviarResumenPedido(emailDestino, dto);
    }
}
