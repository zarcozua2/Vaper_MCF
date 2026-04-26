package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.ListaDeseadosDto;

import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.ListaDeseadosMapper;
import tfg.vaperMCF.model.ListaDeseados;
import tfg.vaperMCF.repository.ListaDeseadosRepository;
import tfg.vaperMCF.service.ListaDeseadosService;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ListaDeseadosServiceImpl implements ListaDeseadosService {

    @Autowired
    private ListaDeseadosRepository listadeseadosRepository;
    
    @Autowired
    private tfg.vaperMCF.repository.ProductoRepository productoRepository;
    
    @Autowired
    private ListaDeseadosMapper listadeseadosMapper;

    @Override
    public ListaDeseadosDto getListaDeseadosById(Long id) {
        ListaDeseados entity = listadeseadosRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("ListaDeseados no encontrado"));
        return listadeseadosMapper.toResponse(entity);
    }

    @Override
    public List<ListaDeseadosDto> getAllListaDeseadoss() {
        List<ListaDeseados> entities = (List<ListaDeseados>) listadeseadosRepository.findAll();
        return entities.stream()
                .map(e -> listadeseadosMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public ListaDeseadosDto createListaDeseados(ListaDeseadosDto request) {
        throw new UnsupportedOperationException("Faltan RequestDto o Mapper para crear");
    }

    @Override
    public ListaDeseadosDto updateListaDeseados(Long id, ListaDeseadosDto request) {
        ListaDeseados existing = listadeseadosRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("ListaDeseados no encontrado"));
        // TODO: Actualizacion manual requerida
        return listadeseadosMapper.toResponse(existing);
    }

    @Override
    public void deleteListaDeseados(Long id) {
        if (!listadeseadosRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("ListaDeseados no encontrado");
        }
        listadeseadosRepository.deleteById(id);
    }
    
    @Override
    public void addProducto(Long idLista, Long idProducto) {
        ListaDeseados lista = listadeseadosRepository.findById(idLista)
            .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Lista de deseados no encontrada"));
        tfg.vaperMCF.model.Producto producto = productoRepository.findById(idProducto)
            .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Producto no encontrado"));
            
        boolean exists = lista.getDetalles().stream()
            .anyMatch(d -> d.getProducto().getIdProducto().equals(idProducto));
            
        if (!exists) {
            tfg.vaperMCF.model.DetalleListaDeseados detalle = new tfg.vaperMCF.model.DetalleListaDeseados();
            detalle.setListaDeseados(lista);
            detalle.setProducto(producto);
            detalle.setFechaAgregado(java.time.LocalDateTime.now());
            lista.getDetalles().add(detalle);
            listadeseadosRepository.save(lista);
        }
    }

    @Override
    public void removeProducto(Long idLista, Long idProducto) {
        ListaDeseados lista = listadeseadosRepository.findById(idLista)
            .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Lista de deseados no encontrada"));
            
        lista.getDetalles().removeIf(d -> d.getProducto().getIdProducto().equals(idProducto));
        listadeseadosRepository.save(lista);
    }
}
