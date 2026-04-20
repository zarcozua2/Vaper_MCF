package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.CategoriaDto;

import tfg.vaperMCF.dto.request.CategoriaRequestDto;

public interface CategoriaService {
    CategoriaDto getCategoriaById(Long id);
    List<CategoriaDto> getAllCategorias();
    CategoriaDto createCategoria(CategoriaRequestDto request);
    CategoriaDto updateCategoria(Long id, CategoriaRequestDto request);
    void deleteCategoria(Long id);
}
