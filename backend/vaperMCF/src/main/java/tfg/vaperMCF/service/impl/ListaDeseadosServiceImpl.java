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

@Service
public class ListaDeseadosServiceImpl implements ListaDeseadosService {

    @Autowired
    private ListaDeseadosRepository listadeseadosRepository;
    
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
}
