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
import tfg.vaperMCF.service.PedidoService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PedidoServiceImpl implements PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;
    
    @Autowired
    private PedidoMapper pedidoMapper;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private DireccionRepository direccionRepository;

    @Autowired
    private DescuentoRepository descuentoRepository;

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
    public void deletePedido(Long id) {
        if (!pedidoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Pedido no encontrado");
        }
        pedidoRepository.deleteById(id);
    }
}
