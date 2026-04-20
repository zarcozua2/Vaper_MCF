package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.CategoriaDto;
import tfg.vaperMCF.dto.request.CategoriaRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.CategoriaMapper;
import tfg.vaperMCF.model.Categoria;
import tfg.vaperMCF.repository.CategoriaRepository;
import tfg.vaperMCF.service.CategoriaService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoriaServiceImpl implements CategoriaService {

    @Autowired
    private CategoriaRepository categoriaRepository;
    
    @Autowired
    private CategoriaMapper categoriaMapper;

    @Override
    public CategoriaDto getCategoriaById(Long id) {
        Categoria entity = categoriaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Categoria no encontrado"));
        return categoriaMapper.toResponse(entity);
    }

    @Override
    public List<CategoriaDto> getAllCategorias() {
        List<Categoria> entities = (List<Categoria>) categoriaRepository.findAll();
        return entities.stream()
                .map(e -> categoriaMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public CategoriaDto createCategoria(CategoriaRequestDto request) {
        
        Categoria entity = categoriaMapper.toEntity(request);
        entity = categoriaRepository.save(entity);
        return categoriaMapper.toResponse(entity);
        
    }

    @Override
    public CategoriaDto updateCategoria(Long id, CategoriaRequestDto request) {
        Categoria existing = categoriaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Categoria no encontrado"));
        // TODO: Actualizacion manual requerida
        return categoriaMapper.toResponse(existing);
    }

    @Override
    public void deleteCategoria(Long id) {
        if (!categoriaRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Categoria no encontrado");
        }
        categoriaRepository.deleteById(id);
    }
}
