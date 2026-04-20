package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.PedidoDto;
import tfg.vaperMCF.dto.request.PedidoRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.PedidoMapper;
import tfg.vaperMCF.model.Pedido;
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
